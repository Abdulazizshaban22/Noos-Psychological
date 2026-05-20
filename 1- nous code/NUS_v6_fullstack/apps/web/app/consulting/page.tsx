'use client'
import useSWR from 'swr'
const fetcher = (u:string)=> fetch(u).then(r=>r.json())
export default function Consulting(){
  const {data} = useSWR('/api/practitioners', fetcher)
  return <main style={{padding:24}}>
    <h1>نوس للاستشارات — سوق المختصّين</h1>
    <div style={{display:'grid', gridTemplateColumns:'repeat(auto-fill, minmax(280px,1fr))', gap:12}}>
      {(data||[]).map((p:any)=> <div key={p.id} style={{border:'1px solid #eee', borderRadius:8, padding:12}}>
        <h3>{p.full_name} {p.is_verified?'✅':''}</h3>
        <p>{(p.specialties||[]).join(' • ')}</p>
        <p>المدينة: {p.city||'-'}</p>
        <p>فيديو: {p.price_video?`${p.price_video} SAR`:'—'}</p>
      </div>)}
    </div>
  </main>
}
