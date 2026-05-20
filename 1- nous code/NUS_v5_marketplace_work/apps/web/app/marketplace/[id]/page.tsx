
'use client'
import useSWR from 'swr'
import { useState } from 'react'
const fetcher = (u:string)=> fetch(u).then(r=>r.json())

export default function Profile({ params }:{ params: { id: string } }){
  const id = params.id
  const {data:slots} = useSWR(`/api/practitioners/${id}/slots`, fetcher)
  const [mode,setMode] = useState<'video'|'voice'|'chat'>('video')
  const [uid,setUid] = useState('00000000-0000-0000-0000-000000000001')
  const [price,setPrice] = useState<number>(250)
  const [msg,setMsg] = useState('')
  async function book(starts_at: string){
    const ends_at = new Date(new Date(starts_at).getTime() + 50*60000).toISOString()
    const r = await fetch('/api/booking/create', {method:'POST', headers:{'content-type':'application/json'}, body: JSON.stringify({user_id: uid, practitioner_id: id, mode, starts_at, ends_at, price})})
    const j = await r.json(); setMsg(`تم إنشاء الحجز — ادفع هنا: ${j.payment.checkout_url}`)
  }
  return <main style={{padding:24}}>
    <h1>ملف المختص</h1>
    <div>
      <label>المستخدم (UUID) </label>
      <input value={uid} onChange={e=>setUid(e.target.value)} style={{width:420}}/>
      <label>الوضع</label>
      <select value={mode} onChange={e=>setMode(e.target.value as any)}>
        <option value="video">فيديو</option>
        <option value="voice">صوت</option>
        <option value="chat">دردشة</option>
      </select>
      <label>سعر</label>
      <input type="number" value={price} onChange={e=>setPrice(parseFloat(e.target.value))}/>
    </div>
    <h3>مواعيد متاحة</h3>
    <ul>{slots?.map((s:any)=><li key={s.id}>
      {new Date(s.starts_at).toLocaleString()} <button onClick={()=>book(s.starts_at)}>احجز</button>
    </li>)}</ul>
    <p>{msg}</p>
  </main>
}
