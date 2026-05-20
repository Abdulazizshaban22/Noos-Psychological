
import { useEffect, useState } from 'react';
export default function Coaching(){
  const [list,setList]=useState([]);
  const [title,setTitle]=useState('Breathing 14d'); const [desc,setDesc]=useState('Resonant 6 bpm');
  async function load(){ const r = await fetch('/api/coaching/programs').then(r=>r.json()); setList(r.items||[]); }
  useEffect(()=>{ load(); },[]);
  return (<main style={{padding:24,fontFamily:'system-ui'}}>
    <h2>Programs</h2>
    <form onSubmit={async e=>{e.preventDefault(); await fetch('/api/coaching/program',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({title:title, description:desc, days:14})}); setTitle(''); setDesc(''); load();}}>
      <input value={title} onChange={e=>setTitle(e.target.value)} placeholder="title" />{" "}
      <input value={desc} onChange={e=>setDesc(e.target.value)} placeholder="description" />{" "}
      <button>Create</button>
    </form>
    <ul>{list.map(p=><li key={p.id}><b>{p.title}</b> — {p.description}</li>)}</ul>
  </main>);
}
