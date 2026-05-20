"use client";
import Link from "next/link";
export default function Home(){
  return <div className="max-w-6xl mx-auto p-8 space-y-6">
    <h1 className="text-3xl font-bold">لوحة المعالج</h1>
    <div className="grid md:grid-cols-3 gap-4">
      <Link className="p-4 bg-white/5 border border-white/10 rounded" href="/calendar">تقويم الجلسات</Link>
      <Link className="p-4 bg-white/5 border border-white/10 rounded" href="/clients">ملفات العملاء</Link>
      <Link className="p-4 bg-white/5 border border-white/10 rounded" href="/notes">ملاحظات الجلسات</Link>
    </div>
  </div>
}
