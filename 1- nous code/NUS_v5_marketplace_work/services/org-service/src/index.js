import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import pkg from 'pg'
dotenv.config()
const { Pool } = pkg
const pool = new Pool({ connectionString: process.env.DATABASE_URL })
const app = express(); app.use(cors()); app.use(express.json())
const DIMS = (process.env.ORG_SIX_DIMENSIONS||'emotional,occupational,physical,social,personal_growth,financial').split(',')

app.post('/api/org/create', async (req,res)=>{
  const { name, sector, city } = req.body||{}
  const { rows } = await pool.query("INSERT INTO orgs(name,sector,city) VALUES ($1,$2,$3) RETURNING *", [name,sector,city])
  res.json(rows[0])
})

app.post('/api/org/:id/member', async (req,res)=>{
  const org_id = req.params.id
  const { user_id, role='employee' } = req.body||{}
  const anon = Math.random().toString(36).slice(2,10)
  const { rows } = await pool.query("INSERT INTO org_members(org_id,user_id,role,anonymous_key) VALUES ($1,$2,$3,$4) RETURNING *", [org_id,user_id,role,anon])
  res.json(rows[0])
})

app.post('/api/org/:id/assess', async (req,res)=>{
  const org_id = req.params.id
  const { user_id, dim_scores } = req.body||{}
  // expect dim_scores is object of six dims 0..1
  const { rows } = await pool.query("INSERT INTO org_assessments(org_id,user_id,dim_scores) VALUES ($1,$2,$3) RETURNING *", [org_id,user_id,dim_scores||{}])
  res.json(rows[0])
})

app.get('/api/org/:id/dashboard', async (req,res)=>{
  const org_id = req.params.id
  const { rows } = await pool.query("SELECT dim_scores FROM org_assessments WHERE org_id=$1", [org_id])
  const agg = {}; for(const d of DIMS){ agg[d]=[] }
  rows.forEach(r => { const s = r.dim_scores||{}; for(const d of DIMS){ if (s[d]!=null) agg[d].push(Number(s[d])) } })
  const avg = {}; for(const d of DIMS){ const arr = agg[d]; avg[d] = arr.length? (arr.reduce((a,b)=>a+b,0)/arr.length) : null }
  res.json({ dims: DIMS, averages: avg, count: rows.length })
})

app.get('/health', (req,res)=>res.json({ok:true, service:'org-service'}))
app.listen(7206, ()=>console.log('org-service on 7206'))
