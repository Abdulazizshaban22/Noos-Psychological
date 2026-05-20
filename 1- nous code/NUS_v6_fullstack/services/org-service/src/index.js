
import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
dotenv.config()
const app = express(); app.use(cors()); app.use(express.json())
const DIMS = (process.env.ORG_SIX_DIMENSIONS||'emotional,occupational,physical,social,personal_growth,financial').split(',')
app.get('/api/org/ping', (req,res)=>res.json({ok:true, dims:DIMS}))
app.get('/health', (req,res)=>res.json({ok:true, service:'org-service'}))
app.listen(7206, ()=>console.log('org-service on 7206'))
