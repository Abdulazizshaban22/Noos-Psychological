
import express from 'express';
import { Pool } from 'pg';
const app = express(); app.use(express.json());
const pool = new Pool({ connectionString: process.env.DB_URL });

app.post('/program', async (req,res)=>{
  const { title, description, days=14 } = req.body;
  const r = await pool.query('INSERT INTO program(title,description,days) VALUES($1,$2,$3) RETURNING id', [title, description, days]);
  res.json({ok:true, program_id:r.rows[0].id});
});
app.post('/task', async (req,res)=>{
  const { program_id, day, title, kind } = req.body;
  await pool.query('INSERT INTO task(program_id,day,title,kind) VALUES($1,$2,$3,$4)', [program_id, day, title, kind]);
  res.json({ok:true});
});
app.get('/programs', async (req,res)=>{
  const r = await pool.query('SELECT * FROM program ORDER BY created_at DESC NULLS LAST');
  res.json({ok:true, items:r.rows});
});
app.post('/progress', async (req,res)=>{
  const { user_id, program_id, task_id, status, note } = req.body;
  await pool.query('INSERT INTO progress(user_id,program_id,task_id,status,note) VALUES($1,$2,$3,$4,$5)', [user_id, program_id, task_id, status, note]);
  res.json({ok:true});
});
app.get('/health', (_,res)=>res.json({ok:true}));
app.listen(process.env.PORT||8050, ()=>console.log('coaching on', process.env.PORT||8050));
