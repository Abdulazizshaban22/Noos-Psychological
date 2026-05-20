
'use client'
import { useState } from 'react'
export default function ERx(){
  const [uid,setUid] = useState('00000000-0000-0000-0000-000000000001')
  const [pid,setPid] = useState('00000000-0000-0000-0000-0000000abcde')
  const [msg,setMsg] = useState('')
  async function send(){
    const r = await fetch('/api/erx/prescription',{method:'POST', headers:{'content-type':'application/json'}, body: JSON.stringify({
      user_id: uid, practitioner_id: pid, medication: 'Sertraline 50mg', dosage: '1 tab daily', instructions: 'after breakfast', icd10: 'F32.1'
    })})
    const j = await r.json(); setMsg(JSON.stringify(j))
  }
  return <main style={{padding:24}}>
    <h1>وصفة إلكترونية (FHIR)</h1>
    <div>
      <label>المستخدم UUID</label> <input value={uid} onChange={e=>setUid(e.target.value)} style={{width:420}}/>
      <label>المختص UUID</label> <input value={pid} onChange={e=>setPid(e.target.value)} style={{width:420}}/>
    </div>
    <button onClick={send}>إرسال وصفة (وضع {process.env.NEXT_PUBLIC_ERX_MODE||'STUB'})</button>
    <pre>{msg}</pre>
    <small>هذا جسر تقني فقط. التكامل الفعلي مع Wasfaty يتطلب اعتمادًا رسميًا وحسابات مزوّد مرخّص.</small>
  </main>
}
