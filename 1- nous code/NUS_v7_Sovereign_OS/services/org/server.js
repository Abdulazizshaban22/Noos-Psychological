
import express from 'express';
import { Pool } from 'pg';
import { z } from 'zod';
const app = express(); app.use(express.json());
const pool = new Pool({ connectionString: process.env.DB_URL });

app.post('/init', async (req,res)=>{
  const name = (req.body?.name||'Org').toString();
  const r = await pool.query('INSERT INTO org(name) VALUES($1) RETURNING id', [name]);
  res.json({ok:true, org_id: r.rows[0].id});
});

app.post('/:orgId/survey/respond', async (req,res)=>{
  const { orgId } = req.params;
  const { employee_token, scores } = req.body;
  await pool.query('INSERT INTO survey_response(org_id, employee_token, scores) VALUES($1,$2,$3)', [orgId, employee_token, scores]);
  res.json({ok:true});
});

app.get('/:orgId/wbi', async (req,res)=>{
  const { orgId } = req.params;
  const r = await pool.query('SELECT date_trunc('week', created_at) w, avg((scores->>'emotional')::float) em FROM survey_response WHERE org_id=$1 GROUP BY 1 ORDER BY 1', [orgId]);
  res.json({ok:true, series:r.rows});
});

app.get('/health', (_,res)=>res.json({ok:true}));
app.listen(process.env.PORT||8020, ()=>console.log('org on', process.env.PORT||8020));
