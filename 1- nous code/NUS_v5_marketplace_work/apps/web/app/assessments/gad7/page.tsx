
'use client'
import { useEffect, useState } from 'react'
export default function GAD7(){
  const [spec,setSpec] = useState<any>(null)
  const [ans,setAns] = useState<Record<number,number>>({})
  const [uid,setUid] = useState('00000000-0000-0000-0000-000000000001')
  const [res,setRes] = useState<any>(null)
  useEffect(()=>{ fetch('/api/assessments/spec/GAD7').then(r=>r.json()).then(setSpec) },[])
  const set = (id:number,v:number)=> setAns(a=>({...a,[id]:v}))
  async function submit(){
    const r = await fetch('/api/assessments/submit/GAD7',{method:'POST', headers:{'content-type':'application/json'}, body: JSON.stringify({user_id:uid,answers:ans})})
    setRes(await r.json())
  }
  return <main style={{padding:24}}>
    <h1>GAD‑7</h1>
    <p>الرجاء اختيار تكرار الأعراض خلال آخر أسبوعين (0=أبدًا .. 3=تقريبًا كل يوم)</p>
    {spec?.items?.map((it:any)=><div key={it.id} style={{margin:'8px 0'}}>
      <div>{it.id}. {it.text}</div>
      <select onChange={e=>set(it.id, parseInt(e.target.value))} defaultValue={0}>
        <option value={0}>0</option><option value={1}>1</option><option value={2}>2</option><option value={3}>3</option>
      </select>
    </div>)}
    <div>
      <label>المستخدم UUID</label> <input value={uid} onChange={e=>setUid(e.target.value)} style={{width:420}}/>
    </div>
    <button onClick={submit}>إرسال</button>
    {res && <pre>{JSON.stringify(res,null,2)}</pre>}
    <small>تنبيه: إن أجبت بإيجابية على السؤال 9 أو شعرت بخطر على نفسك/غيرك، تواصل فورًا مع الطوارئ أو مختص مرخّص.</small>
  </main>
}
