
'use client'
import { useEffect, useState } from 'react'
export default function Webinars(){
  const [list,setList] = useState<any[]>([])
  const [uid,setUid] = useState('00000000-0000-0000-0000-000000000001')
  useEffect(()=>{ fetch('/api/webinars').then(r=>r.json()).then(setList) },[])
  async function rsvp(id:string){ await fetch(`/api/webinars/${id}/rsvp`,{method:'POST', headers:{'content-type':'application/json'}, body: JSON.stringify({user_id:uid})}) }
  return <main style={{padding:24}}>
    <h1>ويبينارات ومجموعات دعم</h1>
    <ul>{list.map(w=><li key={w.id}>
      <b>{w.title}</b> — {new Date(w.starts_at).toLocaleString()} — <a href={`/video/room/${w.room_id}`}>دخول</a> — <button onClick={()=>rsvp(w.id)}>سأسجّل</button>
    </li>)}</ul>
  </main>
}
