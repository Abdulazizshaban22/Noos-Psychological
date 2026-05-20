'use client'
import useSWR from 'swr'
import { useState } from 'react'
const fetcher = (u:string)=> fetch(u).then(r=>r.json())

export default function Social(){
  const {data} = useSWR('/api/social/feed', fetcher)
  const [text,setText] = useState('اليوم أنجزت تمرين التنفّس 3x3')
  async function post(){
    await fetch('/api/social/post',{method:'POST', headers:{'content-type':'application/json'}, body: JSON.stringify({content:text, topic_slug:'daily', is_anonymous:false})})
    location.reload()
  }
  return <main style={{padding:24}}>
    <h1>نوس سوشيال</h1>
    <div style={{display:'flex', gap:8}}>
      <input value={text} onChange={e=>setText(e.target.value)} style={{flex:1}}/>
      <button onClick={post}>نشر</button>
    </div>
    <div style={{marginTop:12}}>
      {(data||[]).map((p:any)=> <div key={p.id} style={{border:'1px solid #eee', padding:12, borderRadius:8, marginBottom:8}}>
        <div><b>منشور</b> — {new Date(p.created_at).toLocaleString()}</div>
        <div>{p.content}</div>
      </div>)}
    </div>
    <p><a href="/social/room">افتح غرفة نصّية</a></p>
  </main>
}
