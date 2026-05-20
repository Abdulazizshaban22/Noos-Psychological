
import express from 'express';
import { Pool } from 'pg';
import { z } from 'zod';
const app = express(); app.use(express.json());
const pool = new Pool({ connectionString: process.env.DB_URL });

app.post('/post', async (req,res)=>{
  const { user_id, body } = req.body;
  await pool.query('INSERT INTO post(user_id, body) VALUES($1,$2)', [user_id, body]);
  res.json({ok:true});
});
app.get('/feed', async (req,res)=>{
  const r = await pool.query('SELECT id, body, created_at FROM post ORDER BY created_at DESC LIMIT 50');
  res.json({ok:true, items:r.rows});
});
app.post('/comment', async (req,res)=>{
  const { post_id, user_id, body } = req.body;
  await pool.query('INSERT INTO comment(post_id, user_id, body) VALUES($1,$2,$3)', [post_id, user_id, body]);
  res.json({ok:true});
});
app.get('/health', (_,res)=>res.json({ok:true}));
app.listen(process.env.PORT||8030, ()=>console.log('social on', process.env.PORT||8030));
