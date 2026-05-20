
import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import pkg from 'pg'
dotenv.config()
const { Pool } = pkg
const pool = new Pool({ connectionString: process.env.DATABASE_URL })
const app = express(); app.use(cors()); app.use(express.json())
app.post('/api/coaching/program', async (req,res)=>{
  const { coach_id, title, description, duration_weeks=4, price=0 } = req.body||{}
  const { rows } = await pool.query(
    "INSERT INTO coaching_programs(coach_id,title,description,duration_weeks,price) VALUES ($1,$2,$3,$4,$5) RETURNING *",
    [coach_id, title, description, duration_weeks, price]
  )
  res.json(rows[0])
})
app.post('/api/coaching/program/:id/task', async (req,res)=>{
  const pid = req.params.id
  const { day_index, title, detail } = req.body||{}
  const { rows } = await pool.query("INSERT INTO coaching_tasks(program_id,day_index,title,detail) VALUES ($1,$2,$3,$4) RETURNING *",
    [pid, day_index, title, detail])
  res.json(rows[0])
})
app.post('/api/coaching/enroll', async (req,res)=>{
  const { program_id, user_id, starts_at } = req.body||{}
  const { rows } = await pool.query("INSERT INTO coaching_enrollments(program_id,user_id,starts_at) VALUES ($1,$2,$3) RETURNING *",
    [program_id, user_id, starts_at])
  res.json(rows[0])
})
app.post('/api/coaching/progress', async (req,res)=>{
  const { enrollment_id, task_id } = req.body||{}
  const { rows } = await pool.query("INSERT INTO coaching_progress(enrollment_id,task_id) VALUES ($1,$2) RETURNING *", [enrollment_id, task_id])
  res.json(rows[0])
})
app.get('/api/coaching/programs', async (req,res)=>{
  const { rows } = await pool.query("SELECT * FROM coaching_programs ORDER BY created_at DESC LIMIT 100")
  res.json(rows)
})
app.get('/api/coaching/enrollment/:id/progress', async (req,res)=>{
  const { rows } = await pool.query("SELECT * FROM coaching_progress WHERE enrollment_id=$1 ORDER BY done_at DESC", [req.params.id])
  res.json(rows)
})
app.get('/health', (req,res)=>res.json({ok:true, service:'coaching-service'}))
app.listen(7212, ()=>console.log('coaching-service on 7212'))
