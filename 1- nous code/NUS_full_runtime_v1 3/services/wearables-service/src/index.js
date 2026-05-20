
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

app.post('/api/wearables/ingest', async (req,res)=>{
  try {
    const { user_id, source, metric_date, steps, heart_rate_avg, hrv_ms, sleep_minutes, sleep_quality } = req.body || {};
    if(!user_id || !source || !metric_date){
      return res.status(400).json({error:'missing fields user_id, source, metric_date'});
    }
    await pool.query(
      `INSERT INTO wearable_metrics (user_id, source, metric_date, steps, heart_rate_avg, hrv_ms, sleep_minutes, sleep_quality)
       VALUES ($1,$2,$3,$4,$5,$6,$7,$8)`,
      [user_id, source, metric_date, steps||null, heart_rate_avg||null, hrv_ms||null, sleep_minutes||null, sleep_quality||null]
    );
    // naive anxiety risk heuristic
    let risk = 0;
    if (hrv_ms && hrv_ms < 35) risk += 1;
    if (sleep_minutes && sleep_minutes < 360) risk += 1;
    const label = risk>=2 ? 'high' : risk===1 ? 'medium' : 'low';
    res.json({status:'ok', risk_label: label});
  } catch(e){
    res.status(500).json({error:e.message});
  }
});

app.get('/api/wearables/metrics/:user_id', async (req,res)=>{
  try {
    const { rows } = await pool.query('SELECT * FROM wearable_metrics WHERE user_id=$1 ORDER BY metric_date DESC LIMIT 30',[req.params.user_id]);
    res.json(rows);
  } catch(e){
    res.status(500).json({error:e.message});
  }
});


app.get('/health', (req,res)=>res.json({ok:true, service:"wearables-service"}));
const port = 7005;
app.listen(port, ()=>console.log('wearables-service listening on ' + port));
