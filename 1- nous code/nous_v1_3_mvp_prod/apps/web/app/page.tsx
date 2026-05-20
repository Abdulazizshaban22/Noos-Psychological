"use client";
import { motion } from "framer-motion";
import Link from "next/link";

export default function Home() {
  return (
    <main className="min-h-screen hero">
      <section className="max-w-6xl mx-auto px-6 py-24">
        <motion.h1 initial={{opacity:0,y:20}} animate={{opacity:1,y:0}} transition={{duration:0.8}} className="text-5xl md:text-6xl font-black leading-tight">
          نوس — وعيٌ أعمق، نفسٌ أهدأ
        </motion.h1>
        <p className="mt-6 text-lg text-zinc-300 max-w-2xl">
          منصة سعودية للذكاء العاطفي والعلاج الذاتي. جلسات آمنة، يوميات واعية، ومكتبة فلسفية عربية.
        </p>
        <div className="mt-10 flex gap-4">
          <Link href="/sessions" className="px-6 py-3 rounded-lg bg-white text-zinc-900 font-semibold">ابدأ جلسة</Link>
          <Link href="/journals" className="px-6 py-3 rounded-lg border border-white/20">افتح يومياتك</Link>
        </div>
      </section>
    </main>
  );
}
