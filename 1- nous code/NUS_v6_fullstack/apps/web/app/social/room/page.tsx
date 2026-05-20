'use client'
import { useEffect, useRef, useState } from 'react'

export default function Room(){
  const [room,setRoom] = useState<any>(null)
  const [text,setText] = useState('')
  const [log,setLog] = useState<string[]>([])
  const wsRef = useRef<WebSocket>()

  useEffect(()=>{
    async function init(){
      const r = await fetch('/api/social/room/new').then(r=>r.json())
      setRoom(r)
      const url = (location.protocol==='https:'?'wss://':'ws://')+location.host
      const ws = new WebSocket(url)
      wsRef.current = ws
      ws.onopen = ()=> ws.send(JSON.stringify({type:'join', room: r.id}))
      ws.onmessage = (ev)=>{ const m = JSON.parse(ev.data); if (m.type==='chat') setLog(l=>[...l, `${m.from}: ${m.text}`]) }
    }
    init()
    return ()=>{ try{ wsRef.current?.close() }catch{} }
  },[])

  function send(){
    wsRef.current?.send(JSON.stringify({type:'chat', text}))
    setText('')
  }

  return <main style={{padding:24}}>
    <h1>غرفة مجتمع نصّية</h1>
    <div>Room: {room?.id}</div>
    <div style={{height:200, overflow:'auto', border:'1px solid #eee', padding:8, margin:'8px 0'}}>{log.map((l,i)=><div key={i}>{l}</div>)}</div>
    <input value={text} onChange={e=>setText(e.target.value)} style={{width:'80%'}}/>
    <button onClick={send}>إرسال</button>
  </main>
}
