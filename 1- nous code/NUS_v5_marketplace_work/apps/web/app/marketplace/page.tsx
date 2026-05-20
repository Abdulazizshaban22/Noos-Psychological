
'use client'
import useSWR from 'swr'
import { useState } from 'react'
const fetcher = (u:string)=> fetch(u).then(r=>r.json())

export default function Marketplace(){
  const [q,setQ] = useState(''), [city,setCity] = useState(''), [spec,setSpec] = useState('')
  const {data} = useSWR(`/api/practitioners/?q=${encodeURIComponent(q)}&city=${encodeURIComponent(city)}&specialty=${encodeURIComponent(spec)}`, fetcher)
  return <main style={{padding:24}}>
    <h1>Marketplace — مختصّون</h1>
    <div style={{display:'flex', gap:8}}>
      <input placeholder="بحث بالاسم" value={q} onChange={e=>setQ(e.target.value)} />
      <input placeholder="مدينة" value={city} onChange={e=>setCity(e.target.value)} />
      <input placeholder="تخصص (CBT, ACT, ...)" value={spec} onChange={e=>setSpec(e.target.value)} />
    </div>
    <div style={{display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(280px,1fr))', gap:12, marginTop:12}}>
      {data?.map((p:any)=>(
        <div key={p.id} style={{border:'1px solid #eee', borderRadius:8, padding:12}}>
          <h3>{p.full_name} {p.is_verified?'✅':''}</h3>
          <p>{(p.specialties||[]).join(' • ')}</p>
          <p>المدينة: {p.city||'-'}</p>
          <p>فيديو: {p.price_video?`${p.price_video} SAR`:'—'}</p>
          <a href={`/marketplace/${p.id}`}>فتح الملف</a>
        </div>
      ))}
    </div>
  </main>
}
