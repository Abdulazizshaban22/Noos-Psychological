
import express from 'express';
import { Pool } from 'pg';
const app = express(); app.use(express.json());
const pool = new Pool({ connectionString: process.env.DB_URL });
const SAFETY_URL = process.env.SAFETY_URL || 'http://safety-ml:8010';

app.post('/vent', async (req,res)=>{
  const { body, channel='general' } = req.body||{};
  const r = await fetch(SAFETY_URL+'/score', {method:'POST', headers:{'content-type':'application/json'}, body: JSON.stringify({text:body||''})}).then(r=>r.json()).catch(()=>({label:'OK',scores:{}}));
  await pool.query('INSERT INTO vent_message(channel, body, risk_label, scores) VALUES($1,$2,$3,$4)', [channel, body, r.label, r.scores]);
  res.json({ok:true, moderation:r});
});
app.get('/vent', async (req,res)=>{
  const chan = req.query.channel||'general';
  const r = await pool.query('SELECT channel, body, risk_label, created_at FROM vent_message WHERE channel=$1 ORDER BY created_at DESC LIMIT 50', [chan]);
  res.json({ok:true, items:r.rows});
});
app.get('/health', (_,res)=>res.json({ok:true}));
app.listen(process.env.PORT||8040, ()=>console.log('anon on', process.env.PORT||8040));
