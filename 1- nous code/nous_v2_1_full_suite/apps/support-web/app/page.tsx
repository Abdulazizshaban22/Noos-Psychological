"use client";
import { useEffect, useState } from "react";
import axios from "axios";
export default function Support(){
  const [tickets,setTickets]=useState<any[]>([]);
  useEffect(()=>{ setTickets([{id:"T-001", subject:"مشكلة دخول", status:"open"}]); },[]);
  return <div className="max-w-6xl mx-auto p-8 space-y-6">
    <h1 className="text-3xl font-bold">خدمة العملاء</h1>
    <div className="p-4 bg-white/5 border border-white/10 rounded">
      <h3 className="font-semibold mb-3">التذاكر المفتوحة</h3>
      <ul className="space-y-2">{tickets.map(t=><li key={t.id} className="p-3 rounded bg-black/30 border border-white/10">
        <div className="font-semibold">{t.subject}</div><div className="text-sm text-zinc-400">{t.status}</div>
      </li>)}</ul>
      <p className="text-xs text-zinc-400 mt-3">هذه لوحة مبدئية — سنربط لاحقًا بـ CRM داخلي/خارجي مع احترام الخصوصية (بدون محتوى علاجي).</p>
    </div>
  </div>
}
