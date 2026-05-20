
import { useEffect, useState } from 'react';
export default function Social(){
  const [items,setItems]=useState([]);
  const [body,setBody]=useState('');
  async function load(){ const r = await fetch('/api/social/feed').then(r=>r.json()); setItems(r.items||[]); }
  useEffect(()=>{ load(); },[]);
  return (<main style={{padding:24,fontFamily:'system-ui'}}>
    <h2>Feed</h2>
    <form onSubmit={async e=>{e.preventDefault(); await fetch('/api/social/post',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({body})}); setBody(''); load();}}>
      <textarea value={body} onChange={e=>setBody(e.target.value)} rows={3} style={{width:'100%'}} />
      <button>Post</button>
    </form>
    <ul>{items.map(it=><li key={it.id}><pre>{it.body}</pre><small>{new Date(it.created_at).toLocaleString()}</small></li>)}</ul>
  </main>);
}
