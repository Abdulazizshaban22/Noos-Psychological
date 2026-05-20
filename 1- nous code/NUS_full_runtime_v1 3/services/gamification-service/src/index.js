
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());


import pkg from 'pg';
const { Pool } = pkg;
const pool = new Pool({ connectionString: process.env.DATABASE_URL });

app.post('/api/gamification/award', async (req,res)=>{
  try {
    const { user_id, points, reason } = req.body || {};
    if(!user_id || !points) return res.status(400).json({error:'user_id and points required'});
    await pool.query('INSERT INTO gamification_points (user_id, points, reason) VALUES ($1,$2,$3)', [user_id, points, reason||null]);
    res.json({status:'ok'});
  } catch(e){ res.status(500).json({error:e.message}); }
});

app.get('/api/gamification/points/:user_id', async (req,res)=>{
  try {
    const { rows } = await pool.query('SELECT total_points FROM v_user_points WHERE user_id=$1',[req.params.user_id]);
    res.json({user_id: req.params.user_id, total_points: rows[0]?.total_points || 0});
  } catch(e){ res.status(500).json({error:e.message}); }
});

app.post('/api/gamification/badge', async (req,res)=>{
  try {
    const { user_id, badge_code } = req.body || {};
    if(!user_id || !badge_code) return res.status(400).json({error:'user_id and badge_code required'});
    await pool.query('INSERT INTO gamification_badges (user_id, badge_code) VALUES ($1,$2)', [user_id, badge_code]);
    res.json({status:'ok'});
  } catch(e){ res.status(500).json({error:e.message}); }
});

app.get('/api/gamification/badges/:user_id', async (req,res)=>{
  try {
    const { rows } = await pool.query('SELECT badge_code, awarded_at FROM gamification_badges WHERE user_id=$1 ORDER BY awarded_at DESC',[req.params.user_id]);
    res.json({user_id: req.params.user_id, badges: rows});
  } catch(e){ res.status(500).json({error:e.message}); }
});


app.get('/health', (req,res)=>res.json({ok:true, service:"gamification-service"}));
const port = 7006;
app.listen(port, ()=>console.log('gamification-service listening on ' + port));
