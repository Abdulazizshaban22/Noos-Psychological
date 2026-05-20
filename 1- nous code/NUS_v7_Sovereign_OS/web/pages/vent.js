
import { useEffect, useState } from 'react';
export default function Vent(){
  const [text,setText]=useState(''); const [feed,setFeed]=useState([]); const [res,setRes]=useState(null);
  async function load(){ const r = await fetch('/api/anon/vent').then(r=>r.json()); setFeed(r.items||[]); }
  useEffect(()=>{ load(); },[]);
  return (<main style={{padding:24,fontFamily:'system-ui'}}>
    <h2>Anonymous Vent</h2>
    <form onSubmit={async e=>{e.preventDefault(); const r = await fetch('/api/anon/vent',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({body:text})}).then(r=>r.json()); setRes(r); setText(''); load();}}>
      <textarea rows={3} style={{width:'100%'}} value={text} onChange={e=>setText(e.target.value)} />
      <button>Send</button>
    </form>
    {res && <pre>{JSON.stringify(res.moderation,null,2)}</pre>}
    <ul>{feed.map((m,i)=><li key={i}><pre>{m.body}</pre> <b>{m.risk_label}</b> <small>{new Date(m.created_at).toLocaleString()}</small></li>)}</ul>
  </main>);
}
