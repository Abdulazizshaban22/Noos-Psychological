import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import pkg from 'pg'
dotenv.config()
const { Pool } = pkg
const pool = new Pool({ connectionString: process.env.DATABASE_URL })
const app = express(); app.use(cors()); app.use(express.json())
const clamp = (v,min,max)=> Math.max(min, Math.min(max, v))
const norm = (v, lo, hi)=> (v==null? null : clamp((v-lo)/(hi-lo), 0, 1))

app.get('/api/twin/state/:user_id', async (req,res)=>{
  const uid = req.params.user_id
  try{
    const wear = await pool.query(`SELECT AVG(steps)::int AS steps, AVG(hrv_ms)::float AS hrv_ms, AVG(sleep_minutes)::float AS sleep_minutes
      FROM wearable_metrics WHERE user_id=$1 AND metric_date >= (CURRENT_DATE - INTERVAL '7 day')`, [uid])
    const m = wear.rows[0] || {}
    const stepsN = norm(m.steps||0, 2000, 12000)
    const hrvN   = norm(m.hrv_ms||0, 20, 90)
    const sleepN = norm(m.sleep_minutes||0, 300, 540)
    const tone = await pool.query(`SELECT meta->>'tone' as tone FROM events WHERE user_id=$1 AND type='VOICE_TONE' AND created_at>now()-interval '7 day'`, [uid])
    let toneScore = 0.5; if (tone.rows.length){ const c = tone.rows.filter(t=>t.tone==='calm').length; const s = tone.rows.filter(t=>t.tone==='stressed').length; const tot=c+s||1; toneScore = clamp(c/tot,0,1)}
    const mood = await pool.query(`SELECT AVG((meta->>'score')::float) AS s FROM events WHERE user_id=$1 AND type='MOOD_SCORE' AND created_at>now()-interval '7 day'`, [uid])
    const moodN = mood.rows[0]?.s ?? 0.5
    const W = { mood:0.30, sleep:0.25, activity:0.20, hrv:0.15, voice:0.10 }
    const sub = { mood:moodN, sleep:sleepN ?? 0.5, activity:stepsN ?? 0.5, hrv:hrvN ?? 0.5, voice:toneScore }
    const wbi = Object.entries(W).reduce((a,[k,w])=> a + (sub[k]*w), 0)
    let avatar = 'neutral'; if (wbi>=0.75) avatar='thriving'; else if (wbi>=0.55) avatar='stable'; else if (wbi>=0.35) avatar='strained'; else avatar='overloaded'
    res.json({ user_id: uid, metrics: m, sub, wbi, avatar })
  }catch(e){ res.status(500).json({error:e.message}) }
})

app.get('/health', (req,res)=>res.json({ok:true, service:'twin-service'}))
app.listen(7009, ()=>console.log('twin-service listening on 7009'))
