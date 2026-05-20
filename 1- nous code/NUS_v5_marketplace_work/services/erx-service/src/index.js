import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import pkg from 'pg'
import fetch from 'node-fetch'
dotenv.config()
const { Pool } = pkg
const pool = new Pool({ connectionString: process.env.DATABASE_URL })
const app = express(); app.use(cors()); app.use(express.json())

const MODE = (process.env.ERX_MODE||'STUB').toUpperCase()

app.post('/api/erx/prescription', async (req,res)=>{
  const { user_id, practitioner_id, medication, dosage, instructions, icd10 } = req.body||{}
  const fhir = {
    resourceType: "MedicationRequest",
    status: "active",
    intent: "order",
    subject: { reference: `Patient/${user_id}` },
    requester: { reference: `Practitioner/${practitioner_id}` },
    medicationCodeableConcept: { text: medication },
    dosageInstruction: [{ text: `${dosage} — ${instructions||''}` }],
    reasonCode: icd10? [{ coding:[{ system:"http://hl7.org/fhir/sid/icd-10", code: icd10 }]}] : undefined
  }
  if (MODE==='WASFATY'){
    // Placeholder call — requires official onboarding/credentials
    try{
      const r = await fetch((process.env.WASFATY_BASE_URL||'') + '/fhir/MedicationRequest', {
        method:'POST', headers:{'content-type':'application/fhir+json','authorization':'Bearer '+(process.env.WASFATY_CLIENT_ID||'')}, body: JSON.stringify(fhir)
      })
      const j = await r.json()
      await pool.query("INSERT INTO medical_reports(user_id, practitioner_id, type, payload, status) VALUES ($1,$2,'prescription',$3,$4)", [user_id, practitioner_id, fhir, String(r.status)])
      return res.json({ ok:true, mode: MODE, wasfaty_status: r.status, response: j })
    }catch(e){
      return res.status(502).json({ error:'WASFATY_CONNECT_FAILED', detail: e.message })
    }
  } else {
    await pool.query("INSERT INTO medical_reports(user_id, practitioner_id, type, payload, status) VALUES ($1,$2,'prescription',$3,'draft')", [user_id, practitioner_id, fhir])
    return res.json({ ok:true, mode: MODE, fhir })
  }
})

app.post('/api/erx/report', async (req,res)=>{
  const { user_id, practitioner_id, text } = req.body||{}
  const payload = { type:"report", text, created_at: new Date().toISOString() }
  await pool.query("INSERT INTO medical_reports(user_id, practitioner_id, type, payload, status) VALUES ($1,$2,'report',$3,'signed')", [user_id, practitioner_id, payload])
  res.json({ ok:true })
})

app.get('/health', (req,res)=>res.json({ok:true, service:'erx-service', mode: MODE}))
app.listen(7208, ()=>console.log('erx-service on 7208'))
