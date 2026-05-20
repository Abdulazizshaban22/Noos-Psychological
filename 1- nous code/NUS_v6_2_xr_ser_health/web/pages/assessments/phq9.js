
import { useState } from 'react';
const items = [
  'Little interest or pleasure in doing things',
  'Feeling down, depressed, or hopeless',
  'Trouble falling or staying asleep, or sleeping too much',
  'Feeling tired or having little energy',
  'Poor appetite or overeating',
  'Feeling bad about yourself — or that you are a failure or have let yourself or your family down',
  'Trouble concentrating on things, such as reading the newspaper or watching television',
  'Moving or speaking so slowly that other people could have noticed? Or the opposite — being so fidgety or restless that you have been moving a lot more than usual',
  'Thoughts that you would be better off dead or of hurting yourself in some way'
];
const opt = [0,1,2,3];
export default function PHQ9(){
  const [a,setA] = useState(Array(9).fill(0));
  const score = a.reduce((s,v)=>s+v,0);
  function sev(x){ if(x<=4) return 'Minimal'; if(x<=9) return 'Mild'; if(x<=14) return 'Moderate'; if(x<=19) return 'Moderately Severe'; return 'Severe'; }
  return (
    <main style={{padding:24,fontFamily:'system-ui'}}>
      <h1>PHQ‑9</h1>
      {items.map((q,i)=>(
        <div key={i} style={{margin:'12px 0'}}>
          <div>{i+1}. {q}</div>
          <select value={a[i]} onChange={e=>{const x=[...a]; x[i]=parseInt(e.target.value); setA(x);}}>
            {opt.map(o=><option key={o} value={o}>{o}</option>)}
          </select>
        </div>
      ))}
      <h3>Total: {score} / 27 — {sev(score)}</h3>
      <p>{a[8]>0 ? '⚠️ Q9 indicates possible risk — immediate clinical follow‑up recommended.' : ''}</p>
      <p style={{fontSize:12,opacity:0.7}}>Free to use (Pfizer), screening only — not diagnostic.</p>
    </main>
  );
}
