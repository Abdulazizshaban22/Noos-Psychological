import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import pkg from 'pg'
dotenv.config()
const { Pool } = pkg
const pool = new Pool({ connectionString: process.env.DATABASE_URL })
const app = express(); app.use(cors()); app.use(express.json())

app.post('/api/gamification/award', async (req,res)=>{
  const { user_id, points, reason } = req.body || {}
  await pool.query("INSERT INTO gamification_points(user_id, points, reason) VALUES ($1,$2,$3)", [user_id, points||0, reason||null])
  res.json({ok:true})
})
app.get('/api/gamification/points/:user_id', async (req,res)=>{
  const { rows } = await pool.query("SELECT COALESCE(SUM(points),0)::int AS total FROM gamification_points WHERE user_id=$1", [req.params.user_id])
  res.json(rows[0]||{total:0})
})
app.post('/api/gamification/badge', async (req,res)=>{
  const { user_id, badge_code } = req.body || {}
  await pool.query("INSERT INTO gamification_badges(user_id, badge_code) VALUES ($1,$2)", [user_id, badge_code])
  res.json({ok:true})
})
app.get('/health', (req,res)=>res.json({ok:true, service:'gamification-service'}))
app.listen(7006, ()=>console.log('gamification-service listening on 7006'))
