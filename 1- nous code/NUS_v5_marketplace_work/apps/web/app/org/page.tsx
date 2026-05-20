
'use client'
import { useState } from 'react'
export default function Org(){
  const [org,setOrg] = useState<any>(null)
  const [name,setName] = useState('Demo Co.')
  const [uid,setUid] = useState('00000000-0000-0000-0000-000000000002')
  const [dim,setDim] = useState({emotional:0.6, occupational:0.5, physical:0.7, social:0.55, personal_growth:0.5, financial:0.45})
  const [dash,setDash] = useState<any>(null)
  async function create(){ const r = await fetch('/api/org/create',{method:'POST', headers:{'content-type':'application/json'}, body: JSON.stringify({name})}); setOrg(await r.json()) }
  async function member(){ await fetch(`/api/org/${org.id}/member`,{method:'POST', headers:{'content-type':'application/json'}, body: JSON.stringify({user_id:uid,role:'employee'})}) }
  async function assess(){ await fetch(`/api/org/${org.id}/assess`,{method:'POST', headers:{'content-type':'application/json'}, body: JSON.stringify({user_id:uid, dim_scores:dim})}) }
  async function dashboard(){ const r = await fetch(`/api/org/${org.id}/dashboard`); setDash(await r.json()) }
  return <main style={{padding:24}}>
    <h1>NUS for Work — 6 Dimensions</h1>
    <button onClick={create} disabled={!!org}>+ أنشئ مؤسسة</button>
    {org && <>
      <p>ID: {org.id}</p>
      <button onClick={member}>+ أضف موظف</button>
      <button onClick={assess}>أرسل تقييمًا تجريبيًا</button>
      <button onClick={dashboard}>لوحة النتائج</button>
    </>}
    {dash && <pre>{JSON.stringify(dash,null,2)}</pre>}
  </main>
}
