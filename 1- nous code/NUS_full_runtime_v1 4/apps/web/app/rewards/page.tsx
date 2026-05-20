
'use client'
import { useEffect, useState } from 'react'

export default function Rewards(){
  const [user,setUser] = useState<string>('00000000-0000-0000-0000-000000000001')
  const [points,setPoints]= useState<any>(null)
  const [badges,setBadges]= useState<any>(null)

  useEffect(()=>{
    fetch('/api/gamification/points/'+user).then(r=>r.json()).then(setPoints)
    fetch('/api/gamification/badges/'+user).then(r=>r.json()).then(setBadges)
  },[user])

  return <main style={{padding:24}}>
    <h1>المكافآت والنقاط</h1>
    <label>المستخدم (UUID): </label>
    <input value={user} onChange={e=>setUser(e.target.value)} style={{width:420}} />
    <section style={{marginTop:16}}>
      <h3>النقاط</h3>
      <pre>{JSON.stringify(points,null,2)}</pre>
      <h3>الأوسمة</h3>
      <pre>{JSON.stringify(badges,null,2)}</pre>
    </section>
  </main>
}
