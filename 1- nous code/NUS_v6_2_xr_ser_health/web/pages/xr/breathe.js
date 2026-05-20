
import { useEffect, useRef } from 'react';
export default function Breathe(){
  const ref = useRef(null);
  useEffect(()=>{
    const canvas = ref.current; const ctx = canvas.getContext('2d');
    let t=0, raf; let currentHRV=50;
    function draw(){
      ctx.clearRect(0,0,canvas.width,canvas.height);
      const cx=canvas.width/2, cy=canvas.height/2;
      // Base resonant frequency around 0.1 Hz (6 bpm), modulated by HRV
      const basePeriod = 10; // seconds per cycle
      const mod = Math.max(0.6, Math.min(1.4, 1 + (50-currentHRV)/200)); // adjust ±40%
      const phase = (t/(basePeriod*mod))*2*Math.PI;
      const r = 120 + Math.sin(phase)*60;
      ctx.beginPath(); ctx.arc(cx,cy,r,0,Math.PI*2); ctx.stroke();
      ctx.font='14px system-ui'; ctx.fillText('Inhale as the circle grows, exhale as it shrinks', 10,20);
      t += 1/60; raf = requestAnimationFrame(draw);
    }
    // HRV stream
    try{
      const ws = new WebSocket((location.protocol==='https:'?'wss':'ws')+'://'+location.host+'/hrv');
      ws.onmessage = ev => { const v = JSON.parse(ev.data); if(typeof v.hrv==='number') currentHRV=v.hrv; };
    }catch{}
    draw(); return ()=>cancelAnimationFrame(raf);
  },[]);
  return (<main style={{padding:24,fontFamily:'system-ui'}}>
    <h1>WebXR Breathe (2D fallback)</h1>
    <canvas ref={ref} width={900} height={500} style={{border:'1px solid #ddd', maxWidth:'100%'}} />
  </main>);
}
