import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import pkg from 'pg'
dotenv.config()
const { Pool } = pkg
const pool = new Pool({ connectionString: process.env.DATABASE_URL })
const app = express(); app.use(cors()); app.use(express.json())

app.post('/api/practitioners', async (req,res)=>{
  const p = req.body||{}
  const q = `INSERT INTO practitioners(full_name,gender,languages,specialties,license_no,license_body,city,bio,price_chat,price_voice,price_video,is_verified)
             VALUES ($1,$2,$3,$4,$5,$6,$7,$8,$9,$10,$11,$12) RETURNING *`
  const vals = [p.full_name,p.gender,p.languages||[],p.specialties||[],p.license_no,p.license_body,p.city,p.bio,p.price_chat,p.price_voice,p.price_video,p.is_verified||false]
  const {rows} = await pool.query(q, vals)
  res.json(rows[0])
})

app.get('/api/practitioners', async (req,res)=>{
  const { q, city, specialty } = req.query
  let sql = "SELECT * FROM practitioners WHERE 1=1"
  let vals = []
  if (q){ vals.push(`%${q}%`); sql += ` AND full_name ILIKE $${vals.length}` }
  if (city){ vals.push(city); sql += ` AND city = $${vals.length}` }
  if (specialty){ vals.push(specialty); sql += ` AND $${vals.length} = ANY(specialties)` }
  sql += " ORDER BY rating DESC NULLS LAST, created_at DESC LIMIT 50"
  const {rows} = await pool.query(sql, vals)
  res.json(rows)
})

app.post('/api/practitioners/:id/slots', async (req,res)=>{
  const id = req.params.id
  const slots = req.body.slots||[]
  const values = []; const params = []
  let i = 1
  for(const s of slots){
    values.push(`($${i++}, $${i++}, $${i++})`)
    params.push(id, s.starts_at, s.ends_at)
  }
  if (!values.length) return res.json({ok:true, inserted:0})
  await pool.query(`INSERT INTO availability_slots(practitioner_id, starts_at, ends_at) VALUES ${values.join(',')}`, params)
  res.json({ok:true, inserted: slots.length})
})

app.get('/api/practitioners/:id/slots', async (req,res)=>{
  const id = req.params.id
  const {rows} = await pool.query("SELECT * FROM availability_slots WHERE practitioner_id=$1 AND starts_at>now() ORDER BY starts_at", [id])
  res.json(rows)
})

app.get('/health', (req,res)=>res.json({ok:true, service:'practitioners-service'}))
app.listen(7201, ()=>console.log('practitioners-service on 7201'))
