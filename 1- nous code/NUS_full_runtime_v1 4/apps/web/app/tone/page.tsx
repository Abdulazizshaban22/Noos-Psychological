
'use client'
import { useState } from 'react'

export default function TonePage(){
  const [res,setRes]=useState<any>(null)
  const [loading,setLoading]=useState(false)

  const onChange= async (e: any)=>{
    const file = e.target.files?.[0]
    if(!file) return
    setLoading(true)
    const form = new FormData()
    form.append('file', file)
    const r = await fetch('/ai/audio/tone',{method:'POST', body: form})
    const j = await r.json()
    setRes(j)
    setLoading(false)
  }

  return <main style={{padding:24}}>
    <h1>تحليل نبرة الصوت</h1>
    <p>ارفع ملف WAV/FLAC قصير لتحليل أولي (تجريبي).</p>
    <input type="file" accept="audio/*" onChange={onChange} />
    {loading && <p>جارٍ التحليل…</p>}
    {res && <pre>{JSON.stringify(res,null,2)}</pre>}
  </main>
}
