
import { useState } from 'react';
export default function DemoSafety(){
  const [text,setText] = useState('');
  const [res,setRes] = useState(null);
  return (
    <main style={{padding:24,fontFamily:'system-ui'}}>
      <h1>Safety ML — Tone & Risk</h1>
      <textarea value={text} onChange={e=>setText(e.target.value)} rows={6} style={{width:'100%'}} placeholder="اكتب رسالة لاختبار الفلتر..." />
      <button onClick={async()=>{
        const r = await fetch('/api/safety/score', {method:'POST', headers:{'content-type':'application/json'}, body: JSON.stringify({text})}).then(r=>r.json());
        setRes(r);
      }}>Score</button>
      <pre>{res ? JSON.stringify(res,null,2) : null}</pre>
    </main>
  );
}
