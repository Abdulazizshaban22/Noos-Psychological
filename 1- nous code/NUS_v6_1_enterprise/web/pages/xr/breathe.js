import { useEffect, useRef } from 'react';

export default function Breathe(){
  const ref = useRef(null);
  useEffect(()=>{
    const canvas = ref.current;
    const ctx = canvas.getContext('2d');
    let t=0, raf;
    function draw(hrv=50){
      ctx.clearRect(0,0,canvas.width,canvas.height);
      const cx=canvas.width/2, cy=canvas.height/2;
      const amp = 40 + (hrv-30); // larger HRV => calmer => larger radius range
      const base = 80;
      const r = base + Math.sin(t)*amp;
      ctx.beginPath(); ctx.arc(cx,cy,r,0,Math.PI*2); ctx.stroke();
      ctx.font='14px system-ui'; ctx.fillText('Breathe — inhale when circle grows, exhale when it shrinks', 10,20);
      t += 0.02;
      raf = requestAnimationFrame(()=>draw(currentHRV));
    }
    let currentHRV=50;
    // HRV stream via WebSocket (optional)
    try{
      const ws = new WebSocket((location.protocol==='https:'?'wss':'ws')+'://'+location.host+'/hrv');
      ws.onmessage = ev => { const v = JSON.parse(ev.data); if(v.hrv) currentHRV = v.hrv; };
    }catch{}
    draw();
    return ()=>cancelAnimationFrame(raf);
  },[]);

  return (
    <main style={{padding:24,fontFamily:'system-ui'}}>
      <h1>WebXR Breathe (2D fallback)</h1>
      <p>Use a headset for immersive VR (WebXR). Without XR support, this 2D guide animates your breath. HRV can be streamed via WebSocket to adapt the pace.</p>
      <canvas ref={ref} width={900} height={500} style={{border:'1px solid #ddd', maxWidth:'100%'}} />
    </main>
  );
}
