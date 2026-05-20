
import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import fetch from 'node-fetch'
dotenv.config()
const app = express(); app.use(cors()); app.use(express.json())
const GAM = process.env.GAMIFICATION_URL || 'http://gamification-service:7006'

app.post('/api/journals', async (req,res)=>{
  const { user_id, streak=1 } = req.body || {}
  if (user_id && streak===7){
    try{
      await fetch(`${GAM}/api/gamification/badge`, {method:'POST', headers:{'content-type':'application/json'}, body: JSON.stringify({user_id, badge_code:'STREAK_7'})})
      await fetch(`${GAM}/api/gamification/award`, {method:'POST', headers:{'content-type':'application/json'}, body: JSON.stringify({user_id, points:100, reason:'JOURNAL_STREAK_7'})})
    }catch(e){}
  }
  res.json({ok:true})
})
app.get('/health', (req,res)=>res.json({ok:true, service:'journals-service'}))
app.listen(7014, ()=>console.log('journals-service listening on 7014'))
