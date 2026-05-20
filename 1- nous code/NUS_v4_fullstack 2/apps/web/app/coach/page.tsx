
'use client'
import { useEffect, useState } from 'react'
export default function Coach(){
  const [uid,setUid] = useState('00000000-0000-0000-0000-000000000001')
  const [twin,setTwin] = useState<any>(null)
  const [plan,setPlan] = useState<any>(null)
  useEffect(()=>{
    fetch('/api/twin/state/'+uid).then(r=>r.json()).then(d=>{
      setTwin(d)
      fetch('/api/therapist/plan', {method:'POST', headers:{'content-type':'application/json'},
        body: JSON.stringify({ text:'أشعر بتوتر اليوم ولازم أكون كامل', tone: (d.sub?.hrv??0.5)<0.5?'stressed':'neutral', wbi: d.wbi||0.5 })
      }).then(r=>r.json()).then(setPlan)
    })
  },[uid])
  return <main style={{padding:24}}>
    <h1>Coach — المدرب الذكي</h1>
    <label>المستخدم (UUID): </label>
    <input value={uid} onChange={e=>setUid(e.target.value)} style={{width:420}}/>
    <section style={{display:'grid', gridTemplateColumns:'1fr 1fr', gap:24, marginTop:16}}>
      <div style={{padding:16, border:'1px solid #eee', borderRadius:8}}>
        <h2>Well‑Being Index</h2>
        {twin && <>
          <p>Avatar: <b>{twin.avatar}</b> — WBI: <b>{(twin.wbi*100).toFixed(0)}%</b></p>
          <ul>
            <li>Mood: {(twin.sub.mood*100).toFixed(0)}%</li>
            <li>Sleep: {(twin.sub.sleep*100).toFixed(0)}%</li>
            <li>Activity: {(twin.sub.activity*100).toFixed(0)}%</li>
            <li>HRV: {(twin.sub.hrv*100).toFixed(0)}%</li>
            <li>Voice: {(twin.sub.voice*100).toFixed(0)}%</li>
          </ul>
        </>}
        <a href="/bio-vr">ادخل إلى Bio‑VR</a>
      </div>
      <div style={{padding:16, border:'1px solid #eee', borderRadius:8}}>
        <h2>خطة علاجية (CBT/ACT)</h2>
        {plan && <>
          <p>وضع الخطة: <b>{plan.mode}</b></p>
          <h3>CBT Tips</h3>
          <ul>{plan.cbt.tips.map((t: string, i: number)=><li key={i}>{t}</li>)}</ul>
          <h3>ACT</h3>
          <ul>{plan.act.map((t: any, i:number)=><li key={i}>{t.text}</li>)}</ul>
          <small>{plan.safety}</small>
        </>}
      </div>
    </section>
  </main>
}
