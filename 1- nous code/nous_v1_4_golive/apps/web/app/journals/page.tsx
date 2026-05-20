"use client";
import axios from "axios";
import { useEffect, useState } from "react";

export default function Journals() {
  const [entries,setEntries]=useState<any[]>([]);
  const [text,setText]=useState("");
  const [insight,setInsight]=useState<any>(null);

  const load = ()=>axios.get("http://localhost:4004/api/journals").then(r=>setEntries(r.data||[]));
  useEffect(()=>{load();},[]);

  const save = async ()=>{
    await axios.post("http://localhost:4004/api/journals",{ text });
    setText(""); load();
  };

  const analyze = async ()=>{
    const r = await axios.post("http://localhost:8000/analyze",{ text });
    setInsight(r.data);
  };

  return (
    <div className="max-w-3xl mx-auto px-6 py-12 space-y-8">
      <h2 className="text-3xl font-bold">اليوميات</h2>
      <div className="space-y-3">
        <textarea value={text} onChange={e=>setText(e.target.value)} className="w-full h-32 p-3 rounded bg-white/5 border border-white/10"/>
        <div className="flex gap-3">
          <button onClick={save} className="px-4 py-2 rounded bg-white text-zinc-900 font-semibold">حفظ</button>
          <button onClick={analyze} className="px-4 py-2 rounded border border-white/20">تحليل شعوري</button>
        </div>
        {insight && <pre className="bg-black/40 p-3 rounded border border-white/10 text-sm">{JSON.stringify(insight,null,2)}</pre>}
      </div>
      <ul className="space-y-3">
        {entries.map((e:any)=> <li key={e.id} className="p-3 bg-white/5 border border-white/10 rounded">{e.text}</li>)}
      </ul>
    </div>
  );
}
