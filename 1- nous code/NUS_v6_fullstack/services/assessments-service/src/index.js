
import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
dotenv.config()
const app = express(); app.use(cors()); app.use(express.json())
app.get('/api/assessments/spec/PHQ9', async (req,res)=>{
  res.json({code:'PHQ9', items: [ {id:1,text:'قلة الاهتمام أو المتعة'}, {id:2,text:'الشعور بالإحباط'} ]})
})
app.post('/api/assessments/submit/PHQ9', async (req,res)=>{
  res.json({ score: 5, band:'mild', flags:{ immediate_attention: false }, notice: 'أداة فحص وليست تشخيصًا' })
})
app.get('/health', (req,res)=>res.json({ok:true, service:'assessments-service'}))
app.listen(7205, ()=>console.log('assessments-service on 7205'))
