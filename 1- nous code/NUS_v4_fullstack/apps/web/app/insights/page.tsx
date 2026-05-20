
'use client'
import { useEffect, useState } from 'react'
export default function Insights(){
  const [uid,setUid] = useState('00000000-0000-0000-0000-000000000001')
  const [data,setData] = useState<any>(null)
  useEffect(()=>{ fetch('/api/twin/state/'+uid).then(r=>r.json()).then(setData) },[uid])
  return <main style={{padding:24}}>
    <h1>Well‑Being Index & Digital Twin</h1>
    <label>المستخدم (UUID): </label>
    <input value={uid} onChange={e=>setUid(e.target.value)} style={{width:420}}/>
    <section style={{marginTop:16}}>
      <pre>{JSON.stringify(data,null,2)}</pre>
      {data && <p>Avatar: <b>{data.avatar}</b> — WBI: <b>{(data.wbi*100).toFixed(0)}%</b></p>}
    </section>
  </main>
}
