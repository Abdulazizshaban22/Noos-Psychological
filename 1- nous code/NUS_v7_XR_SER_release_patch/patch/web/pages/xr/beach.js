
import { useEffect, useRef, useState } from 'react';

export default function BeachXR(){
  const [hrv,setHRV]=useState(0);
  const [hr,setHR]=useState(0);
  const wsRef = useRef(null);

  useEffect(()=>{
    if(typeof window === 'undefined') return;
    // load A-Frame from CDN
    const s=document.createElement('script');
    s.src='https://aframe.io/releases/1.5.0/aframe.min.js';
    s.onload=()=>console.log('A-Frame loaded');
    document.head.appendChild(s);

    // connect to /hrv WS
    const proto = location.protocol === 'https:' ? 'wss:' : 'ws:';
    wsRef.current = new WebSocket(proto+'//'+location.host+'/hrv');
    wsRef.current.onmessage = (ev)=>{
      try{
        const j = JSON.parse(ev.data);
        if(j?.hrv!==undefined) setHRV(j.hrv);
        if(j?.hr!==undefined) setHR(j.hr);
        // also write to entity if exists
        const ball = document.querySelector('#breath');
        if(ball){
          const scale = (Math.max(20,Math.min(120,(j.hrv||60)))-20)/100 + 0.6; // 0.6..1.6
          ball.setAttribute('scale', `${scale} ${scale} ${scale}`);
        }
      }catch(e){}
    };
    return ()=>{ wsRef.current && wsRef.current.close(); }
  }, []);

  return (
    <main style={{height:'100vh', margin:0, padding:0}}>
      <div style={{position:'fixed',zIndex:5, color:'#fff', padding:12, fontFamily:'system-ui', textShadow:'0 1px 2px #000'}}>
        <b>Beach XR</b> — HR: {hr} / HRV: {hrv}
      </div>
      <a-scene embedded vr-mode-ui="enabled: true">
        <a-entity position="0 1.6 0"></a-entity>
        <a-sky color="#88c" id="sky"></a-sky>
        <a-entity id="breath" geometry="primitive: sphere; radius: 0.8" position="0 1.6 -2"
                  material="color: #9cf; opacity: 0.8; metalness:0.1; roughness:0.2"></a-entity>
        <a-entity light="type: ambient; color: #BBB"></a-entity>
        <a-entity light="type: directional; color: #FFF; intensity: 0.6" position="1 3 -1"></a-entity>
        <a-plane position="0 0 -2" rotation="-90 0 0" width="50" height="50" color="#7ad"/>
      </a-scene>
    </main>
  );
}
