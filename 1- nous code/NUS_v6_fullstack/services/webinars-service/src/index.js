
import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
dotenv.config()
const app = express(); app.use(cors()); app.use(express.json())
app.get('/api/webinars', (req,res)=>res.json([]))
app.get('/health', (req,res)=>res.json({ok:true, service:'webinars-service'}))
app.listen(7207, ()=>console.log('webinars-service on 7207'))
