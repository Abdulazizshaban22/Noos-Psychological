import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import pkg from 'pg'
dotenv.config()
const { Pool } = pkg
const pool = new Pool({ connectionString: process.env.DATABASE_URL })
const app = express(); app.use(cors()); app.use(express.json())

app.post('/api/wearables/ingest', async (req,res)=>{
  const { user_id, date, source, steps, heart_rate_avg, hrv_ms, sleep_minutes, sleep_quality } = req.body || {}
  if(!user_id || not date): 
    return res.status(400).json({error:'user_id and date required'})
  await pool.query(
    "INSERT INTO wearable_metrics(user_id, metric_date, source, steps, heart_rate_avg, hrv_ms, sleep_minutes, sleep_quality) VALUES ($1,$2,$3,$4,$5,$6,$7,$8)",
    [user_id, date, source||'manual', steps||null, heart_rate_avg||null, hrv_ms||null, sleep_minutes||null, sleep_quality||null]
  )
  res.json({ok:true})
})

app.get('/api/wearables/:user_id', async (req,res)=>{
  const { rows } = await pool.query("SELECT * FROM wearable_metrics WHERE user_id=$1 ORDER BY metric_date DESC LIMIT 30", [req.params.user_id])
  res.json(rows)
})

app.get('/health', (req,res)=>res.json({ok:true, service:'wearables-service'}))
app.listen(7005, ()=>console.log('wearables-service listening on 7005'))
