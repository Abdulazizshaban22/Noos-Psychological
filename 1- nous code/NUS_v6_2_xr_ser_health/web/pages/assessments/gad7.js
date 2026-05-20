
import { useState } from 'react';
const items = [
  'Feeling nervous, anxious, or on edge',
  'Not being able to stop or control worrying',
  'Worrying too much about different things',
  'Trouble relaxing',
  'Being so restless that it is hard to sit still',
  'Becoming easily annoyed or irritable',
  'Feeling afraid as if something awful might happen'
];
const opt = [0,1,2,3];
export default function GAD7(){
  const [a,setA] = useState(Array(7).fill(0));
  const score = a.reduce((s,v)=>s+v,0);
  function sev(x){ if(x<=4) return 'Minimal'; if(x<=9) return 'Mild'; if(x<=14) return 'Moderate'; return 'Severe'; }
  return (
    <main style={{padding:24,fontFamily:'system-ui'}}>
      <h1>GAD‑7</h1>
      {items.map((q,i)=>(
        <div key={i} style={{margin:'12px 0'}}>
          <div>{i+1}. {q}</div>
          <select value={a[i]} onChange={e=>{const x=[...a]; x[i]=parseInt(e.target.value); setA(x);}}>
            {opt.map(o=><option key={o} value={o}>{o}</option>)}
          </select>
        </div>
      ))}
      <h3>Total: {score} / 21 — {sev(score)}</h3>
      <p style={{fontSize:12,opacity:0.7}}>Free to use, screening only — not diagnostic.</p>
    </main>
  );
}
