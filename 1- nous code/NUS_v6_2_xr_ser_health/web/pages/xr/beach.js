
import Head from 'next/head';
import { useEffect } from 'react';
export default function Beach(){
  useEffect(()=>{
    // Hook HRV → breathing sphere scale
    const ws = new WebSocket((location.protocol==='https:'?'wss':'ws')+'://'+location.host+'/hrv');
    ws.onmessage = ev => {
      const v = JSON.parse(ev.data);
      window.currentHRV = typeof v.hrv==='number' ? v.hrv : 50;
    };
    let t=0;
    const id = setInterval(()=>{
      const el = document.querySelector('#breath');
      if(!el) return;
      const base = 10, mod = Math.max(0.6, Math.min(1.4, 1 + (50-(window.currentHRV||50))/200));
      const phase = (t/(base*mod))*2*Math.PI;
      const s = 1.0 + 0.3*Math.sin(phase);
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
      <a-scene>
        <a-sky color="#88ccee"></a-sky>
        <a-entity position="0 1.6 0">
          <a-camera wasd-controls-enabled="false"></a-camera>
        </a-entity>
        <a-entity id="breath" geometry="primitive: sphere; radius: 0.5" material="color: #fff; opacity: 0.5" position="0 1.6 -2"></a-entity>
        <a-entity light="type: ambient; intensity: 0.6"></a-entity>
        <a-entity light="type: directional; intensity: 0.8" position="1 3 2"></a-entity>
        <!-- Simple beach: plane sand + plane water -->
        <a-plane position="0 0 -4" rotation="-90 0 0" width="30" height="30" color="#f7eac6"></a-plane>
        <a-plane position="0 -0.02 -8" rotation="-90 0 0" width="60" height="60" color="#7ecbe6" opacity="0.9"></a-plane>
      </a-scene>
    </main>
  );
}
