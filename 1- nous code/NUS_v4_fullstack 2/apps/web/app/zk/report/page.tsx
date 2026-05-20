
'use client'
import { useState } from 'react'
export default function ZKReport(){
  const [key, setKey] = useState('daily_wbi')
  const [value, setValue] = useState(0.72)
  const [done, setDone] = useState<string>('')
  async function submit(){
    const s1 = Math.random()
    const s2 = value - s1
    await fetch('/zk/submit/a', {method:'POST', headers:{'content-type':'application/json'}, body: JSON.stringify({key, share: s1})})
    await fetch('/zk/submit/b', {method:'POST', headers:{'content-type':'application/json'}, body: JSON.stringify({key, share: s2})})
    setDone('تم الإرسال بأسلوب Secret Sharing (تجريبي)')
  }
  return <main style={{padding:24}}>
    <h1>ZK‑Privacy Aggregate (Demo)</h1>
    <p>أرسل قيمة مجمّعة دون كشفها لخادم واحد (تقسيم إلى حصتين).</p>
    <input value={key} onChange={e=>setKey(e.target.value)} style={{width:260}} />{' '}
    <input type="number" step="0.01" value={value} onChange={e=>setValue(parseFloat(e.target.value))} />
    <button onClick={submit} style={{marginInlineStart:12}}>إرسال</button>
    <p>{done}</p>
  </main>
}
