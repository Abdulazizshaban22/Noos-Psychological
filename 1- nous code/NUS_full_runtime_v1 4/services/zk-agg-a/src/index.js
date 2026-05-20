
import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
dotenv.config()
const app = express()
app.use(cors()); app.use(express.json())

const store = new Map() // key -> sum
app.post('/submit', (req,res)=>{
  const body = req.body || {}
  const key = body.key
  const share = body.share
  if (typeof key!=='string' || typeof share!=='number') return res.status(400).json({error:'key, share required'})
  store.set(key, (store.get(key)||0) + share)
  res.json({ok:true})
})
app.get('/sum/:key', (req,res)=>{
  res.json({ key: req.params.key, sum: store.get(req.params.key)||0 })
})
app.get('/health', (req,res)=>res.json({ok:true, service:'zk-agg-a'}))
app.listen(7011, ()=>console.log('zk-agg-a listening on 7011'))
