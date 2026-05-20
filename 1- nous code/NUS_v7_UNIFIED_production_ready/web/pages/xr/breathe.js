
import { useEffect, useRef, useState } from 'react';

export default function BreatheRoom(){
  const [hrv,setHRV]=useState(60);
  const [phase,setPhase]=useState('inhale'); // inhale/exhale
  const lastTick = useRef(Date.now());
  const wsRef = useRef(null);

  useEffect(()=>{
    if(typeof window === 'undefined') return;
    // Load A-Frame
    const s=document.createElement('script');
    s.src='https://aframe.io/releases/1.5.0/aframe.min.js';
    document.head.appendChild(s);

    // WS
    const proto = location.protocol === 'https:' ? 'wss:' : 'ws:';
    wsRef.current = new WebSocket(proto+'//'+location.host+'/hrv');
    wsRef.current.onmessage = (ev)=>{
      try{ const j = JSON.parse(ev.data);
        if(j?.hrv!==undefined) setHRV(j.hrv);
      }catch(_){}
    };
    return ()=> wsRef.current && wsRef.current.close();
  },[]);

  useEffect(()=>{
    const el = document.getElementById('orb');
    const breathe = ()=>{
      const rr = Math.max(4.0, Math.min(8.0, 6.0 + (hrv-60)/30.0)); // resonant ≈ 6 bpm
      const half = 60.0/rr/2.0; // seconds
      const now = Date.now()/1000;
      if(!el) return;
      el.setAttribute('animation__scale', `property: scale; dir: alternate; loop: true; dur: ${half*1000}; from: 0.8 0.8 0.8; to: 1.4 1.4 1.4`);
    };
    const t = setInterval(breathe, 1500);
    return ()=>clearInterval(t);
  }, [hrv]);

  return (
    <main style={{height:'100vh', margin:0, padding:0}}>
      <div style={{position:'fixed', zIndex:5, color:'#fff', padding:12, fontFamily:'system-ui', textShadow:'0 1px 2px #000'}}>
        <b>Breathe Room</b> — HRV: {hrv} → cadence ~ {(6.0 + (hrv-60)/30.0).toFixed(1)} bpm
      </div>
      <a-scene embedded>
        <a-sky color="#001a33"></a-sky>
        <a-entity id="orb" geometry="primitive: icosahedron; radius: 1.0" position="0 1.6 -2"
                  material="color: #aaf; metalness:0.2; roughness:0.1; opacity:0.9"></a-entity>
        <a-entity light="type: ambient; color: #334"></a-entity>
        <a-entity light="type: point; intensity: 0.6" position="1 2 -1"></a-entity>
        <a-plane position="0 0 -2" rotation="-90 0 0" width="30" height="30" color="#012"/>
      </a-scene>
    </main>
  );
}
