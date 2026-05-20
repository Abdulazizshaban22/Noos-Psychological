
import express from 'express';
import { WebSocket } from 'ws';
const app = express(); app.use(express.json());
const HRV_WS = process.env.HRV_WS || 'ws://web:3000/hrv';

let sock=null, queue=[];
function ensureWS(){
  if(sock && sock.readyState===1) return;
  sock = new WebSocket(HRV_WS);
  sock.on('open', ()=>{ while(queue.length){ sock.send(JSON.stringify(queue.shift())); } });
  sock.on('close', ()=>{ setTimeout(ensureWS, 1000); });
  sock.on('error', ()=>{});
}
ensureWS();

app.post('/ingest', (req,res)=>{
  const payload = { t: Date.now(), hr: req.body?.hr||0, hrv: req.body?.hrv||0, source: (req.body?.source||'unknown') };
  if(sock && sock.readyState===1) sock.send(JSON.stringify(payload)); else queue.push(payload);
  res.json({ok:true});
});
app.get('/health', (_,res)=>res.json({ok:true}));

const port = process.env.PORT||8090;
app.listen(port, ()=>console.log('bio-bridge on', port));
