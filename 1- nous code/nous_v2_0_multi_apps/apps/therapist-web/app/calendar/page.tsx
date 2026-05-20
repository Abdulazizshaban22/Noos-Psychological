"use client";
import { useEffect, useState } from "react";
import axios from "axios";
export default function Calendar(){
  const [items,setItems]=useState<any[]>([]);
  useEffect(()=>{ axios.get("http://localhost:4002/api/sessions").then(r=>setItems(r.data||[])); },[]);
  return <div className="max-w-5xl mx-auto p-8 space-y-4">
    <h2 className="text-2xl font-bold">التقويم</h2>
    <ul className="space-y-3">{items.map(s=> <li key={s.id} className="p-3 bg-white/5 border border-white/10 rounded">
      <div className="font-semibold">{s.topic}</div><div className="text-sm text-zinc-400">{new Date(s.startsAt).toLocaleString("ar")}</div>
    </li>)}</ul>
  </div>
}
