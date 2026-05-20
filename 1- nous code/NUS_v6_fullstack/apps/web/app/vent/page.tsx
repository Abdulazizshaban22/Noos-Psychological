'use client'
import { useEffect, useRef, useState } from 'react'

export default function Vent(){
  const [room,setRoom] = useState<any>(null)
  const [text,setText] = useState('')
  const [log,setLog] = useState<string[]>([])
  const [notice,setNotice] = useState('تنبيه: هذه مساحة فضفضة وليست علاجًا. لو شعرت بخطر على نفسك أو غيرك اطلب مساعدة طارئة فورًا.')
  const wsRef = useRef<WebSocket>()
  const anon = 'anon_'+Math.random().toString(36).slice(2,8)

  useEffect(()=>{
    async function init(){
      const r = await fetch('/api/anon/room',{method:'POST', headers:{'content-type':'application/json'}, body: JSON.stringify({type:'group', title:'مساحة فضفضة'})}).then(r=>r.json())
      setRoom(r)
      const url = (location.protocol==='https:'?'wss://':'ws://')+location.host
      const ws = new WebSocket(url)
      wsRef.current = ws
      ws.onopen = ()=>{
        ws.send(JSON.stringify({type:'join', room: r.id, anon}))
      }
      ws.onmessage = (ev)=>{
        const msg = JSON.parse(ev.data)
        if (msg.type==='chat'){
          setLog(l=>[...l, `${msg.from}: ${msg.text}${msg.risk?' ⚠️':''}`])
          if (msg.risk) setNotice('⚠️ إشارة خطر رُصدت. هذه المساحة ليست للحالات الطارئة — تواصل فورًا مع الدعم الطارئ أو مختص مرخّص.')
        }
      }
    }
    init()
    return ()=>{ try{ wsRef.current?.close() }catch{} }
  },[])

  function send(){
    wsRef.current?.send(JSON.stringify({type:'chat', text}))
    setText('')
  }

  return <main style={{padding:24}}>
    <h1>فضفضة مجهولة</h1>
    <p style={{color:'#a00'}}>{notice}</p>
    <div>Room: {room?.id}</div>
    <div style={{height:200, overflow:'auto', border:'1px solid #eee', padding:8, margin:'8px 0'}}>{log.map((l,i)=><div key={i}>{l}</div>)}</div>
    <input value={text} onChange={e=>setText(e.target.value)} style={{width:'80%'}}/>
    <button onClick={send}>إرسال</button>
  </main>
}
