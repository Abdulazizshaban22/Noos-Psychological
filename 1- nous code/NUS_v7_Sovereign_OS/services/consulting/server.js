
import express from 'express';
import { Pool } from 'pg';
import { WebSocket } from 'ws';
const app = express(); app.use(express.json());
const pool = new Pool({ connectionString: process.env.DB_URL });
const PAY_URL = process.env.PAY_URL || 'http://payments:8080';

app.post('/practitioner', async (req,res)=>{
  const { full_name, specialty, license_no, gender, languages, bio } = req.body;
  const r = await pool.query('INSERT INTO practitioner(full_name,specialty,license_no,gender,languages,bio) VALUES($1,$2,$3,$4,$5,$6) RETURNING id', [full_name, specialty, license_no, gender, languages, bio]);
  res.json({ok:true, practitioner_id:r.rows[0].id});
});
app.get('/practitioners', async (req,res)=>{
  const q = await pool.query('SELECT * FROM practitioner ORDER BY full_name');
  res.json({ok:true, items:q.rows});
});
app.post('/availability', async (req,res)=>{
  const { practitioner_id, start_ts, end_ts } = req.body;
  await pool.query('INSERT INTO availability(practitioner_id,start_ts,end_ts) VALUES($1,$2,$3)', [practitioner_id, start_ts, end_ts]);
  res.json({ok:true});
});
app.post('/book', async (req,res)=>{
  const { practitioner_id, user_id, start_ts, end_ts } = req.body;
  const room_id = 'room_'+Math.random().toString(36).slice(2,8);
  const b = await pool.query('INSERT INTO booking(practitioner_id,user_id,start_ts,end_ts,status,room_id,payment_status) VALUES($1,$2,$3,$4,$5,$6,$7) RETURNING id', [practitioner_id, user_id, start_ts, end_ts, 'pending', room_id, 'unpaid']);
  const pay = await fetch(PAY_URL+'/intent', {method:'POST', headers:{'content-type':'application/json'}, body: JSON.stringify({amount: 150})}).then(r=>r.json()).catch(()=>({client_secret:'demo'}));
  res.json({ok:true, booking_id:b.rows[0].id, room_id, client_secret: pay.client_secret});
});
app.get('/health', (_,res)=>res.json({ok:true}));
app.listen(process.env.PORT||8060, ()=>console.log('consulting on', process.env.PORT||8060));
