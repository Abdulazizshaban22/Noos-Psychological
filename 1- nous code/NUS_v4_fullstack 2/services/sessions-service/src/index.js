
import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import fetch from 'node-fetch'
dotenv.config()
const app = express(); app.use(cors()); app.use(express.json())
const GAM = process.env.GAMIFICATION_URL || 'http://gamification-service:7006'

app.post('/api/sessions', async (req,res)=>{
  const { user_id, status } = req.body || {}
  if (status==='completed' && user_id){
    try{
      await fetch(`${GAM}/api/gamification/award`, {method:'POST', headers:{'content-type':'application/json'}, body: JSON.stringify({user_id, points:50, reason:'SESSION_ATTENDED'})})
    }catch(e){}
  }
  res.json({ok:true})
})
app.get('/health', (req,res)=>res.json({ok:true, service:'sessions-service'}))
app.listen(7013, ()=>console.log('sessions-service listening on 7013'))
