
import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
dotenv.config()
const app = express(); app.use(cors()); app.use(express.json())
app.post('/api/erx/prescription', (req,res)=>res.json({ok:true, mode: (process.env.ERX_MODE||'STUB')}))
app.get('/health', (req,res)=>res.json({ok:true, service:'erx-service'}))
app.listen(7208, ()=>console.log('erx-service on 7208'))
