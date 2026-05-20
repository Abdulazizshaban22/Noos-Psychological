"use client";
import { useParams } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import io from "socket.io-client";

export default function RoomPage(){
  const { id } = useParams<{id:string}>();
  const [consented, setConsented] = useState(false);
  const [allConsented, setAllConsented] = useState(false);
  const [participants, setParticipants] = useState<any[]>([]);
  const mediaRef = useRef<MediaStream|null>(null);
  const recRef = useRef<MediaRecorder|null>(null);
  const sockRef = useRef<any>(null);
  const sessionId = useRef<string>(Math.random().toString(36).slice(2));

  useEffect(()=>{
    const sock = io("http://localhost:4003");
    sockRef.current = sock;
    sock.on("connect", ()=>{
      const fakeToken = "Bearer faketoken";
      sock.emit("join", { roomId: id, token: fakeToken.split(' ')[1], displayName: "أنت" });
    });
    sock.on("participants", setParticipants);
    sock.on("consent-status", (p:any)=> setAllConsented(!!p.all));
    return ()=>{ sock.disconnect(); }
  }, [id]);

  const requestMedia = async ()=>{
    mediaRef.current = await navigator.mediaDevices.getUserMedia({audio:true, video:true});
    const stream = mediaRef.current!;
    const el = document.querySelector("video") as HTMLVideoElement;
    if (el) el.srcObject = stream;
  };

  const giveConsent = ()=>{
    setConsented(true);
    sockRef.current?.emit("set-recording-consent", { roomId: id, consent: true });
  };

  const startRecording = ()=>{
    if (!mediaRef.current) return;
    const rec = new MediaRecorder(mediaRef.current!, { mimeType: "video/webm;codecs=vp8,opus" });
    let seq = 0;
    rec.ondataavailable = async (ev)=>{
      if(ev.data && ev.data.size>0){
        const fd = new FormData();
        fd.append("chunk", ev.data, `chunk-${seq}.webm`);
        fd.append("roomId", String(id));
        fd.append("sessionId", sessionId.current);
        fd.append("seq", String(seq++));
        await fetch("http://localhost:4003/recordings", { method: "POST", body: fd });
      }
    };
    rec.start(3000); // chunk every 3s
    recRef.current = rec;
  };

  const stopRecording = ()=>{
    recRef.current?.stop();
  };

  return (
    <div className="max-w-4xl mx-auto px-6 py-10 space-y-6">
      <h1 className="text-2xl font-bold">غرفة الجلسة #{id}</h1>
      <video autoPlay playsInline muted className="w-full rounded-lg border border-white/10 bg-black/40"></video>

      <div className="space-x-3 rtl:space-x-reverse">
        <button onClick={requestMedia} className="px-4 py-2 rounded bg-white text-zinc-900">تفعيل الكاميرا/المايك</button>
        {!consented && <button onClick={giveConsent} className="px-4 py-2 rounded border border-white/20">أوافق على التسجيل</button>}
        <button disabled={!consented || !allConsented} onClick={startRecording} className="px-4 py-2 rounded bg-green-600 disabled:opacity-40">بدء التسجيل</button>
        <button onClick={stopRecording} className="px-4 py-2 rounded bg-red-700">إيقاف</button>
      </div>

      <div className="p-4 rounded bg-white/5 border border-white/10">
        <div>المشاركون ({participants.length}): {participants.map(p=>p.name).join(", ")}</div>
        <div className="mt-2">حالة الموافقات: {allConsented? "جميع المشاركين وافقوا ✅":"بانتظار موافقة الجميع ⏳"}</div>
        <p className="text-sm text-zinc-400 mt-2">لن يبدأ التسجيل إلا بعد موافقة جميع المشاركين.</p>
      </div>
    </div>
  );
}
