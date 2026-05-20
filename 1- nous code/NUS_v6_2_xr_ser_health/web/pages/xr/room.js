
import Head from 'next/head';
import { useEffect } from 'react';
export default function Room(){
  useEffect(()=>{
    const ws = new WebSocket((location.protocol==='https:'?'wss':'ws')+'://'+location.host+'/hrv');
    ws.onmessage = ev => {
      const v = JSON.parse(ev.data); window.currentHRV = typeof v.hrv==='number' ? v.hrv : 50;
    };
    let t=0;
    const id = setInterval(()=>{
      const el = document.querySelector('#breath');
      if(!el) return;
      const base = 10, mod = Math.max(0.6, Math.min(1.4, 1 + (50-(window.currentHRV||50))/200));
      const phase = (t/(base*mod))*2*Math.PI;
      const s = 1.0 + 0.25*Math.sin(phase);
      el.setAttribute('scale', `${s} ${s} ${s}`);
      t+=0.1;
    },100);
    return ()=>clearInterval(id);
  },[]);
  return (
    <main>
      <Head>
        <script src="https://aframe.io/releases/1.5.0/aframe.min.js"></script>
      </Head>
      <a-scene background="color: #111922">
        <!-- room box -->
        <a-box position="0 1 -3" depth="6" height="3" width="6" color="#1b2636" material="side: back; opacity: 0.9"></a-box>
        <a-entity id="breath" geometry="primitive: sphere; radius: 0.4" material="color: #7ecbe6; opacity: 0.7" position="0 1.5 -2"></a-entity>
        <a-entity light="type: ambient; intensity: 0.5"></a-entity>
        <a-entity light="type: point; intensity: 0.6" position="0 2 -2"></a-entity>
      </a-scene>
    </main>
  );
}
