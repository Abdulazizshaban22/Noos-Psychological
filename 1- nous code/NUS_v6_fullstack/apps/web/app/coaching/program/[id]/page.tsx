'use client'
import { useState } from 'react'
export default function Program({ params }:{ params:{ id:string } }){
  const id = params.id
  const [uid,setUid] = useState('00000000-0000-0000-0000-000000000001')
  const [task,setTask] = useState('تنفّس 4-7-8')
  async function addTask(){
    await fetch(`/api/coaching/program/${id}/task`,{method:'POST', headers:{'content-type':'application/json'}, body: JSON.stringify({day_index:1, title:task})})
    alert('أُضيفت المهمّة')
  }
  async function enroll(){
    await fetch(`/api/coaching/enroll`,{method:'POST', headers:{'content-type':'application/json'}, body: JSON.stringify({program_id:id, user_id:uid, starts_at:new Date().toISOString()})})
    alert('تم الاشتراك')
  }
  return <main style={{padding:24}}>
    <h1>برنامج كوتشينق</h1>
    <div><input value={task} onChange={e=>setTask(e.target.value)} /> <button onClick={addTask}>+ مهمة</button></div>
    <div>
      <label>المستخدم</label> <input value={uid} onChange={e=>setUid(e.target.value)} />
      <button onClick={enroll}>اشترك</button>
    </div>
  </main>
}
