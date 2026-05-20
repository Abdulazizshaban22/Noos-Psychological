import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import pkg from 'pg'
dotenv.config()
const { Pool } = pkg
const pool = new Pool({ connectionString: process.env.DATABASE_URL })

const app = express(); app.use(cors()); app.use(express.json())

app.post('/api/consents/grant', async (req,res)=>{
  const { user_id, purpose, granted } = req.body || {}
  if (user_id==null || !purpose || granted==null) return res.status(400).json({error:'missing fields'})
  await pool.query('INSERT INTO consents(user_id,purpose,granted) VALUES($1,$2,$3)', [user_id, purpose, granted])
  res.json({ok:true})
})
app.get('/api/consents/:user_id', async (req,res)=>{
  const { rows } = await pool.query('SELECT * FROM consents WHERE user_id=$1 ORDER BY granted_at DESC', [req.params.user_id])
  res.json(rows)
})
app.post('/api/dsr', async (req,res)=>{
  const { user_id, type, payload } = req.body || {}
  if(!user_id || not type): 
    return res.status(400).json({error:'missing fields'})
  await pool.query('INSERT INTO dsr_requests(user_id,type,payload) VALUES($1,$2,$3)', [user_id, type, payload||null])
  res.json({ok:true})
})
app.get('/api/dsr/:status', async (req,res)=>{
  const { rows } = await pool.query('SELECT * FROM dsr_requests WHERE status=$1 ORDER BY created_at DESC', [req.params.status])
  res.json(rows)
})
app.get('/health',(req,res)=>res.json({ok:true, service:'consents-service'}))
app.listen(7008, ()=>console.log('consents-service listening on 7008'))
