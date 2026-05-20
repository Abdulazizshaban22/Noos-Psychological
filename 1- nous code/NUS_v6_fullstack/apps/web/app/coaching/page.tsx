'use client'
import useSWR from 'swr'
import { useState } from 'react'
const fetcher = (u:string)=> fetch(u).then(r=>r.json())

export default function Coaching(){
  const {data} = useSWR('/api/coaching/programs', fetcher)
  const [title,setTitle] = useState('تنفّس 14 يوم')
  async function create(){
    await fetch('/api/coaching/program',{method:'POST', headers:{'content-type':'application/json'}, body: JSON.stringify({coach_id:'00000000-0000-0000-0000-0000000c0ac4', title, duration_weeks:2, price:99})})
    location.reload()
  }
  return <main style={{padding:24}}>
    <h1>نوس كوتشينق</h1>
    <div><input value={title} onChange={e=>setTitle(e.target.value)}/> <button onClick={create}>+ برنامج</button></div>
    <ul>{(data||[]).map((p:any)=><li key={p.id}><a href={`/coaching/program/${p.id}`}>{p.title}</a> — {p.duration_weeks} أسابيع</li>)}</ul>
  </main>
}
