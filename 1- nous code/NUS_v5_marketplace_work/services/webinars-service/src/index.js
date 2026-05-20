import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import pkg from 'pg'
dotenv.config()
const { Pool } = pkg
const pool = new Pool({ connectionString: process.env.DATABASE_URL })
const app = express(); app.use(cors()); app.use(express.json())

app.post('/api/webinars', async (req,res)=>{
  const w = req.body||{}
  const { rows } = await pool.query("INSERT INTO webinars(title,description,starts_at,ends_at,host_practitioner_id,room_id) VALUES ($1,$2,$3,$4,$5,$6) RETURNING *",
    [w.title,w.description,w.starts_at,w.ends_at,w.host_practitioner_id,w.room_id||('room_'+Math.random().toString(36).slice(2,8))])
  res.json(rows[0])
})
app.get('/api/webinars', async (req,res)=>{
  const { rows } = await pool.query("SELECT * FROM webinars WHERE starts_at > now() - interval '30 day' ORDER BY starts_at")
  res.json(rows)
})
app.post('/api/webinars/:id/rsvp', async (req,res)=>{
  const { user_id, status='going' } = req.body||{}
  const id = req.params.id
  const { rows } = await pool.query("INSERT INTO webinar_rsvps(webinar_id,user_id,status) VALUES ($1,$2,$3) RETURNING *", [id,user_id,status])
  res.json(rows[0])
})
app.get('/health', (req,res)=>res.json({ok:true, service:'webinars-service'}))
app.listen(7207, ()=>console.log('webinars-service on 7207'))
