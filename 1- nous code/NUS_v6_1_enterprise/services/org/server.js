import express from 'express';
import { Pool } from 'pg';
import { z } from 'zod';
import dayjs from 'dayjs';
import { customAlphabet } from 'nanoid';
const nano = customAlphabet('ABCDEFGHJKLMNPQRSTUVWXYZ23456789', 10);

const pool = new Pool({ connectionString: process.env.DB_URL });

const app = express();
app.use(express.json({limit:'4mb'}));

// Create org
app.post('/org/init', async (req,res)=>{
  const schema = z.object({ name: z.string().min(2) });
  const { name } = schema.parse(req.body);
  const { rows } = await pool.query('INSERT INTO orgs(name) VALUES($1) RETURNING id', [name]);
  res.json({ok:true, org_id: rows[0].id});
});

// Add employee
app.post('/org/:orgId/employee', async (req,res)=>{
  const { orgId } = req.params;
  const schema = z.object({ email: z.string().email(), display_name: z.string().min(1) });
  const { email, display_name } = schema.parse(req.body);
  const { rows } = await pool.query('INSERT INTO employees(org_id,email,display_name) VALUES($1,$2,$3) ON CONFLICT(email) DO UPDATE SET display_name=EXCLUDED.display_name RETURNING id', [orgId,email,display_name]);
  res.json({ok:true, employee_id: rows[0].id});
});

// Create survey
app.post('/org/:orgId/survey', async (req,res)=>{
  const { orgId } = req.params;
  const schema = z.object({ title: z.string().min(2) });
  const { title } = schema.parse(req.body);
  const { rows } = await pool.query('INSERT INTO surveys(org_id,title) VALUES($1,$2) RETURNING id', [orgId,title]);
  res.json({ok:true, survey_id: rows[0].id});
});

// Submit response
app.post('/survey/:surveyId/respond', async (req,res)=>{
  const { surveyId } = req.params;
  const schema = z.object({ employee_id: z.string().uuid().optional(), scores: z.object({
    emotional: z.number().min(0).max(100),
    occupational: z.number().min(0).max(100),
    physical: z.number().min(0).max(100),
    social: z.number().min(0).max(100),
    growth: z.number().min(0).max(100),
    financial: z.number().min(0).max(100),
  })});
  const { employee_id, scores } = schema.parse(req.body);
  await pool.query('INSERT INTO survey_responses(survey_id,employee_id,scores) VALUES($1,$2,$3)', [surveyId, employee_id || null, scores]);
  res.json({ok:true});
});

// Create voucher type
app.post('/org/:orgId/voucher/type', async (req,res)=>{
  const { orgId } = req.params;
  const schema = z.object({ name: z.string().min(2), sessions: z.number().int().positive().default(1), expires_days: z.number().int().positive().default(90) });
  const { name, sessions, expires_days } = schema.parse(req.body);
  const { rows } = await pool.query('INSERT INTO voucher_types(org_id,name,sessions,expires_days) VALUES($1,$2,$3,$4) RETURNING id', [orgId,name,sessions,expires_days]);
  res.json({ok:true, type_id: rows[0].id});
});

// Mint vouchers
app.post('/org/:orgId/voucher/mint', async (req,res)=>{
  const { orgId } = req.params;
  const schema = z.object({ type_id: z.string().uuid(), count: z.number().int().positive().max(1000) });
  const { type_id, count } = schema.parse(req.body);
  const now = dayjs();
  const { rows: typeRows } = await pool.query('SELECT expires_days, sessions FROM voucher_types WHERE id=$1 AND org_id=$2',[type_id, orgId]);
  if(!typeRows.length) return res.status(404).json({ok:false, error:'type not found'});
  const { expires_days, sessions } = typeRows[0];
  const values = [];
  for(let i=0;i<count;i++){
    const code = nano();
    const expires_at = now.add(expires_days, 'day').toDate();
    values.push(`('${code}','${type_id}',NULL,${sessions},'${expires_at.toISOString()}',NULL)`);
  }
  await pool.query(`INSERT INTO vouchers(code,type_id,employee_id,sessions_left,expires_at,redeemed_at) VALUES ${values.join(',')}`);
  res.json({ok:true, minted: count});
});

// Redeem
app.post('/voucher/redeem', async (req,res)=>{
  const schema = z.object({ code: z.string().min(6), employee_id: z.string().uuid().optional() });
  const { code, employee_id } = schema.parse(req.body);
  const { rows } = await pool.query('SELECT * FROM vouchers WHERE code=$1',[code]);
  if(!rows.length) return res.status(404).json({ok:false, error:'invalid code'});
  const v = rows[0];
  if(new Date(v.expires_at) < new Date()) return res.status(400).json({ok:false, error:'expired'});
  if(v.sessions_left <= 0) return res.status(400).json({ok:false, error:'no sessions left'});
  await pool.query('UPDATE vouchers SET sessions_left=sessions_left-1, employee_id=COALESCE($2, employee_id), redeemed_at=now() WHERE code=$1',[code, employee_id || null]);
  res.json({ok:true});
});

// Aggregates
app.get('/org/:orgId/wbi', async (req,res)=>{
  const { orgId } = req.params;
  await pool.query('REFRESH MATERIALIZED VIEW wbi_aggregates');
  const { rows } = await pool.query('SELECT * FROM wbi_aggregates WHERE org_id=$1 ORDER BY week',[orgId]);
  res.json({ok:true, series: rows});
});

app.get('/health', (_,res)=>res.json({ok:true}));

const port = process.env.PORT || 8020;
app.listen(port, ()=>console.log('org-service listening on', port));
