
'use client'
import { useEffect, useRef, useState } from 'react'

export default function Room({ params }:{ params:{ id: string } }){
  const room = params.id
  const localRef = useRef<HTMLVideoElement>(null)
  const remoteRef = useRef<HTMLVideoElement>(null)
  const [status,setStatus] = useState('idle')

  useEffect(()=>{
    let pc: RTCPeerConnection
    let ws: WebSocket
    async function start(){
      setStatus('starting')
      const conf = await fetch('/api/video/turn').then(r=>r.json())
      pc = new RTCPeerConnection(conf)
      pc.ontrack = ev => { (remoteRef.current as any).srcObject = ev.streams[0] }
      const stream = await navigator.mediaDevices.getUserMedia({video:true,audio:true})
      ;(localRef.current as any).srcObject = stream
      stream.getTracks().forEach(t=>pc.addTrack(t, stream))

      ws = new WebSocket((location.protocol==='https:'?'wss://':'ws://')+location.host.replace(/:\d+$/,'')+':80')
      ws.onopen = ()=> ws.send(JSON.stringify({type:'join', room}))
      ws.onmessage = async ev=>{
        const msg = JSON.parse(ev.data)
        if (msg.type==='joined'){ 
          const offer = await pc.createOffer(); await pc.setLocalDescription(offer)
          ws.send(JSON.stringify({type:'signal', data: offer}))
        } else if (msg.type==='signal'){
          if (msg.data.type==='offer'){ await pc.setRemoteDescription(new RTCSessionDescription(msg.data)); const ans = await pc.createAnswer(); await pc.setLocalDescription(ans); ws.send(JSON.stringify({type:'signal', data: ans})) }
          else if (msg.data.type==='answer'){ await pc.setRemoteDescription(new RTCSessionDescription(msg.data)) }
          else if (msg.data.candidate){ await pc.addIceCandidate(msg.data) }
        }
      }
      pc.onicecandidate = (e)=>{ if (e.candidate) ws.send(JSON.stringify({type:'signal', data: e.candidate})) }
      setStatus('on-air')
    }
    start()
    return ()=>{ try{ ws?.close() }catch{} try{ pc?.close() }catch{} }
  }, [room])

  return <main style={{padding:12}}>
    <h1>غرفة فيديو — {room}</h1>
    <p>الحالة: {status}</p>
    <div style={{display:'flex', gap:8}}>
      <video ref={localRef} autoPlay muted playsInline style={{width: '50%'}}/>
      <video ref={remoteRef} autoPlay playsInline style={{width: '50%'}}/>
    </div>
    <small>هذه إشارة تجريبية. للإنتاج ينصح باستخدام TURN آمن ودعم تسجيل/انتظار.</small>
  </main>
}
