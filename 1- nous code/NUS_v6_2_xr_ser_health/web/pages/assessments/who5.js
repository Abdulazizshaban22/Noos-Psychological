
import { useState } from 'react';
const items = [
  'I have felt cheerful and in good spirits.',
  'I have felt calm and relaxed.',
  'I have felt active and vigorous.',
  'I woke up feeling fresh and rested.',
  'My daily life has been filled with things that interest me.'
];
const options = [5,4,3,2,1,0];
export default function WHO5(){
  const [a,setA] = useState(Array(5).fill(3));
  const score = a.reduce((s,v)=>s+v,0);
  const pct = score*4;
  return (
    <main style={{padding:24,fontFamily:'system-ui'}}>
      <h1>WHO‑5 Well‑Being Index</h1>
      {items.map((q,i)=>(
        <div key={i} style={{margin:'12px 0'}}>
          <div>{i+1}. {q}</div>
          <select value={a[i]} onChange={e=>{const x=[...a]; x[i]=parseInt(e.target.value); setA(x);}}>
            {options.map(o=><option key={o} value={o}>{o}</option>)}
          </select>
        </div>
      ))}
      <h3>Raw: {score} / 25 &nbsp; | &nbsp; Percent: {pct} / 100</h3>
      <p>{pct<50 ? '⚠️ Score < 50 suggests low well‑being — consider follow‑up.' : '✅ Within typical range'}</p>
      <p style={{fontSize:12,opacity:0.7}}>Screening only — not a diagnosis.</p>
    </main>
  );
}
