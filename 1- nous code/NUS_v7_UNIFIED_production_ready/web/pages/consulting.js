
import { useEffect, useState } from 'react';
export default function Consulting(){
  const [items,setItems]=useState([]);
  const [name,setName]=useState('Dr. Noor'); const [spec,setSpec]=useState('CBT'); const [lic,setLic]=useState('SCFHS-000');
  async function load(){ const r = await fetch('/api/consulting/practitioners').then(r=>r.json()); setItems(r.items||[]); }
  useEffect(()=>{ load(); },[]);
  return (<main style={{padding:24,fontFamily:'system-ui'}}>
    <h2>Practitioners</h2>
    <form onSubmit={async e=>{e.preventDefault(); await fetch('/api/consulting/practitioner',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({full_name:name, specialty:spec, license_no:lic})}); load();}}>
      <input value={name} onChange={e=>setName(e.target.value)} placeholder="name" />{" "}
      <input value={spec} onChange={e=>setSpec(e.target.value)} placeholder="specialty" />{" "}
      <input value={lic} onChange={e=>setLic(e.target.value)} placeholder="license" />{" "}
      <button>Add</button>
    </form>
    <ul>{items.map(p=><li key={p.id}><b>{p.full_name}</b> — {p.specialty} — {p.license_no}</li>)}</ul>
  </main>);
}
