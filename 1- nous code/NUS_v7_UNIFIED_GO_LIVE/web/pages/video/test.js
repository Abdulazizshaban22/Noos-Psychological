
import { useEffect, useRef, useState } from 'react';

export default function VideoTest(){
  const localRef = useRef(null);
  const remoteRef = useRef(null);
  const [room, setRoom] = useState('demo');
  const [status,setStatus] = useState('idle');

  useEffect(()=>{
    return ()=>{};
  },[]);

  async function start(){
    setStatus('starting');
    const proto = location.protocol === 'https:' ? 'wss:' : 'ws:';
    const ws = new WebSocket(`${proto}//${location.host}/signal?room=${room}`);

    const creds = await fetch('/api/consulting/turn/credentials').then(r=>r.json()).catch(()=>null);
    const iceServers = [
      { urls: ['stun:stun.l.google.com:19302'] },
      creds ? { urls: [creds.url], username: creds.username, credential: creds.credential } : null
    ].filter(Boolean);

    const pc = new RTCPeerConnection({ iceServers });
    pc.ontrack = e => { remoteRef.current.srcObject = e.streams[0]; };
    const ms = await navigator.mediaDevices.getUserMedia({ audio: true, video: true });
    localRef.current.srcObject = ms;
    ms.getTracks().forEach(t=>pc.addTrack(t, ms));

    ws.onmessage = async (ev)=>{
      const msg = JSON.parse(ev.data);
      if(msg.answer){ await pc.setRemoteDescription(msg.answer); }
      if(msg.candidate){ await pc.addIceCandidate(msg.candidate); }
      if(msg.offer){
        await pc.setRemoteDescription(msg.offer);
        const ans = await pc.createAnswer();
        await pc.setLocalDescription(ans);
        ws.send(JSON.stringify({ answer: ans }));
      }
    };

    pc.onicecandidate = e => { if(e.candidate) ws.send(JSON.stringify({ candidate: e.candidate })); };

    const offer = await pc.createOffer();
    await pc.setLocalDescription(offer);
    ws.onopen = ()=> ws.send(JSON.stringify({ offer }));

    setStatus('connected');
  }

  return (
    <main style={{padding:24,fontFamily:'system-ui'}}>
      <h1>WebRTC Test</h1>
      <input value={room} onChange={e=>setRoom(e.target.value)} />{" "}
      <button onClick={start}>Start</button>
      <div><b>Status:</b> {status}</div>
      <div style={{display:'flex', gap:12, marginTop:12}}>
        <video ref={localRef} autoPlay playsInline muted style={{width:320, background:'#000'}} />
        <video ref={remoteRef} autoPlay playsInline style={{width:320, background:'#000'}} />
      </div>
    </main>
  );
}
