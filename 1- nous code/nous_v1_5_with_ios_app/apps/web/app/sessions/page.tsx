"use client";
import axios from "axios";
import { useEffect, useState } from "react";

export default function Sessions() {
  const [sessions, setSessions] = useState<any[]>([]);
  useEffect(()=>{
    axios.get("http://localhost:4002/api/sessions").then(r=>setSessions(r.data||[])).catch(()=>{});
  },[]);
  return (
    <div className="max-w-4xl mx-auto px-6 py-12">
      <h2 className="text-3xl font-bold mb-6">جلساتك</h2>
      <ul className="space-y-3">
        {sessions.map(s => (
          <li key={s.id} className="p-4 rounded-lg bg-white/5 border border-white/10">
            <div className="font-semibold">{s.topic}</div>
            <div className="text-sm text-zinc-300">موعد: {new Date(s.startsAt).toLocaleString("ar")}</div>
          </li>
        ))}
      </ul>
    </div>
  );
}
