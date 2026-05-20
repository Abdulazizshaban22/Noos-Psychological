
import express from 'express';
import * as fs from 'fs';
import * as url from 'url';
import * as path from 'path';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
import wav from 'wav-decoder';
let ort = null;
try { if (process.env.USE_ONNX === 'true') { ort = await import('onnxruntime-node'); } } catch(e){ console.warn('ONNX disabled:', e.message); }

const __dirname = path.dirname(url.fileURLToPath(import.meta.url));
const app = express();
app.use(express.json({limit:'10mb'}));

// -------- text risk/toxicity (as in v6.1) --------
const riskLex = {
  ar: [/انتحار|اقتُل|أذي نفسي|أؤذي نفسي|موتي|انهيار|كره نفسي|ما ابغى اعيش/i],
  en: [/suicide|kill myself|self[- ]?harm|end my life|i want to die|hopeless/i]
};
const toxicLex = {
  ar: [/يا غبي|حيوان|تافه|قذر|العن/i],
  en: [/idiot|stupid|dumb|loser|hate you|worthless/i]
};
function lexiconScore(text){
  const s = {risk:0, toxic:0};
  for (const r of riskLex.ar.concat(riskLex.en)) if (r.test(text)) s.risk += 0.7;
  for (const r of toxicLex.ar.concat(toxicLex.en)) if (r.test(text)) s.toxic += 0.4;
  return s;
}
async function onnxTextScore(text){
  const modelPath = path.join(__dirname, 'models', 'text-risk.onnx');
  if(!fs.existsSync(modelPath) || !ort) return null;
  const session = await ort.InferenceSession.create(modelPath);
  const toks = text.toLowerCase().split(/\W+/).filter(Boolean);
  const known = ['suicide','kill','die','self','harm','انتحار','موت','أؤذي','نفسي'];
  const vec = Float32Array.from([known.reduce((a,w)=>a+(toks.includes(w)?1:0),0), 1.0]);
  const feeds = { input: new ort.Tensor('float32', vec, [1,2]) };
  const out = await session.run(feeds);
  const y = out.output.data;
  return {toxic: Math.min(1, y[0]), risk: Math.min(1, y[1])};
}
app.post('/score', async (req,res)=>{
  try{
    const schema = z.object({ text: z.string().min(1) });
    const { text } = schema.parse(req.body);
    const base = lexiconScore(text);
    let ai = null; try { ai = await onnxTextScore(text); } catch{}
    const toxic = Math.max(base.toxic, ai?.toxic ?? 0);
    const risk = Math.max(base.risk, ai?.risk ?? 0);
    const label = risk>0.7 ? 'CRITICAL' : risk>0.4 ? 'HIGH' : toxic>0.6 ? 'ABUSIVE' : 'OK';
    res.json({ok:true, label, scores:{risk, toxic}, actions: label==='CRITICAL' ? ['DISABLE_REPLY','SHOW_EMERGENCY_BANNER','ESCALATE_MODERATOR'] : []});
  }catch(e){ res.status(400).json({ok:false, error:e.message}); }
});

// -------- SER endpoint (audio) --------
const serSchema = z.object({ signal: z.string().min(10) }); // base64 wav
function heuristicSER(pcm){
  // Extremely simple energy / zero-crossing proxy: NOT diagnostic
  let energy=0, zc=0;
  for(let i=1;i<pcm.length;i++){
    energy += Math.abs(pcm[i]);
    if((pcm[i-1]>=0 && pcm[i]<0) || (pcm[i-1]<0 && pcm[i]>=0)) zc++;
  }
  const e = energy/pcm.length, z = zc/pcm.length;
  // crude mapping
  const sad = Math.max(0, 0.6 - z*10);
  const angry = Math.min(1, z*12 + e*0.00002);
  const happy = Math.max(0, (z*6) - 0.2);
  const neutral = Math.max(0, 1 - Math.max(sad,angry,happy));
  return {neutral, happy, sad, angry, fear:0.1, disgust:0.05, surprise:0.05};
}
async function onnxSER(pcm, sr){
  const modelPath = path.join(__dirname, 'models', 'ser.onnx');
  if(!fs.existsSync(modelPath) || !ort) return null;
  const session = await ort.InferenceSession.create(modelPath);
  // Expect [1, T] float32 mono normalized
  const x = Float32Array.from(pcm.map(v=>v/32768));
  const feeds = { input: new ort.Tensor('float32', x, [1, x.length]) };
  const out = await session.run(feeds);
  const logits = Array.from(out.output.data);
  const labels = ['neutral','happy','sad','angry','fear','disgust','surprise'].slice(0, logits.length);
  const maxI = logits.indexOf(Math.max(...logits));
  const scores = {}; let sum = logits.reduce((a,b)=>a+Math.exp(b),0);
  labels.forEach((l,i)=>scores[l]=Math.exp(logits[i])/sum);
  return {emotion: labels[maxI], scores};
}
app.post('/ser/score', async (req,res)=>{
  try{
    const { signal } = serSchema.parse(req.body);
    const buf = Buffer.from(signal, 'base64');
    const wavData = await wav.decode.sync(buf);
    const pcm = wavData.channelData[0]; // Float32
    // Convert to int16-like scale for heuristic
    const pcm16 = Float32Array.from(pcm).map(v=>Math.max(-1,Math.min(1,v)) * 32767);
    let r = await onnxSER(Array.from(pcm16), wavData.sampleRate);
    if(!r){ const scores = heuristicSER(pcm16); const emotion = Object.entries(scores).sort((a,b)=>b[1]-a[1])[0][0]; r = {emotion, scores}; }
    res.json({ok:true, ...r});
  }catch(e){ res.status(400).json({ok:false, error: e.message }); }
});

app.get('/health', (_,res)=>res.json({ok:true}));
const port = process.env.PORT || 8010;
app.listen(port, ()=>console.log('safety-ml listening on', port));
