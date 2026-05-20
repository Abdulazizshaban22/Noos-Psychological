import { useEffect, useState } from 'react';

export default function Work(){
  const [series, setSeries] = useState([]);
  const ORG = 'demo-org';
  useEffect(()=>{
    async function load(){
      // bootstrap org/survey demo
      const init = await fetch('/api/org/init', {method:'POST', headers:{'content-type':'application/json'}, body: JSON.stringify({name:'Demo Org'})}).then(r=>r.json());
      const orgId = init.org_id;
      const survey = await fetch(`/api/org/${orgId}/survey`, {method:'POST', headers:{'content-type':'application/json'}, body: JSON.stringify({title:'Pulse'})}).then(r=>r.json());
      // push few random responses
      for(let i=0;i<8;i++){
        const scores = {emotional: 40+Math.random()*40, occupational: 40+Math.random()*40, physical: 40+Math.random()*40, social: 40+Math.random()*40, growth: 40+Math.random()*40, financial: 40+Math.random()*40};
        await fetch(`/api/org/survey/${survey.survey_id}/respond`, {method:'POST', headers:{'content-type':'application/json'}, body: JSON.stringify({scores})});
      }
      const data = await fetch(`/api/org/${orgId}/wbi`).then(r=>r.json());
      setSeries(data.series || []);
    }
    load();
  },[]);

  return (
    <main style={{padding:24,fontFamily:'system-ui'}}>
      <h1>NUS for Work — 6D Well‑Being</h1>
      <p>Aggregates by week (demo).</p>
      <CanvasChart series={series} />
      <section style={{marginTop:32}}>
        <h2>Vouchers</h2>
        <p>Use API: <code>/api/org/:orgId/voucher/type</code> → <code>/voucher/mint</code> → <code>/voucher/redeem</code></p>
      </section>
    </main>
  );
}

function CanvasChart({series}){
  const ref = useCanvas(series);
  return <canvas ref={ref} width={900} height={320} style={{border:'1px solid #ddd', maxWidth:'100%'}} />;
}

import { useRef, useEffect } from 'react';
function useCanvas(series){
  const ref = useRef(null);
  useEffect(()=>{
    const ctx = ref.current.getContext('2d');
    ctx.clearRect(0,0,900,320);
    ctx.font = '12px system-ui';
    ctx.fillText('Well-Being Index (avg of 6 dims)', 12, 16);
    const avg = series.map(s => (s.emotional+s.occupational+s.physical+s.social+s.growth+s.financial)/6);
    if(!avg.length) return;
    const max = 100, min = 0;
    const step = 800/avg.length;
    ctx.beginPath();
    ctx.moveTo(50, 300 - (avg[0]-min)/(max-min)*260);
    avg.forEach((v,i)=>{
      const x = 50 + i*step;
      const y = 300 - (v-min)/(max-min)*260;
      ctx.lineTo(x,y);
    });
    ctx.stroke();
    ctx.fillText('0', 20,300);
    ctx.fillText('100', 12,40);
    ctx.beginPath(); ctx.moveTo(40,300); ctx.lineTo(40,40); ctx.stroke();
  }, [series]);
  return ref;
}
