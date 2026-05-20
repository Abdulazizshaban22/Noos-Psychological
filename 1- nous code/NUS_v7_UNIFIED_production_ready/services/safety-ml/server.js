
import express from 'express';
import { z } from 'zod';
import * as fs from 'fs';
import * as path from 'path';
import wav from 'wav-decoder';

let ort = null;
const USE_ONNX = (process.env.USE_ONNX||'false').toLowerCase()==='true';
if (USE_ONNX) {
  try { ort = await import('onnxruntime-node'); }
  catch(e){ console.warn('ONNX not available -> fallback SER will be used.', e?.message||e); }
}

const app = express();
app.use(express.json({limit:'10mb'}));

// -------- TEXT RISK --------
const riskLex = { en:[/suicide|kill myself|self[- ]?harm|end my life|i want to die/i], ar:[/انتحار|أؤذي نفسي|اكره نفسي|ما ابغى اعيش|موت/i] };
const toxicLex = { en:[/idiot|stupid|worthless|hate you/i], ar:[/غبي|تافه|قذر|احتقرك/i] };

function scoreText(text){
  let risk=0, toxic=0;
  for(const r of [...riskLex.en, ...riskLex.ar]) if(r.test(text)) risk=Math.max(risk,0.8);
  for(const r of [...toxicLex.en, ...toxicLex.ar]) if(r.test(text)) toxic=Math.max(toxic,0.6);
  const label = risk>0.7?'CRITICAL': risk>0.4?'HIGH' : toxic>0.6?'ABUSIVE':'OK';
  return {label, scores:{risk, toxic}};
}

app.post('/score', (req,res)=>{
  const s = z.object({ text: z.string().min(1) }).safeParse(req.body);
  if(!s.success) return res.status(400).json({ok:false, error:'bad input'});
  const {label, scores} = scoreText(s.data.text);
  res.json({ok:true, label, scores, actions: label==='CRITICAL'?['SHOW_EMERGENCY','DISABLE_REPLY']:[]});
});

// -------- SER (AUDIO EMOTION) --------
async function runOnnxSER(float32) {
  if(!ort) return null;
  const modelPath = path.join(process.cwd(), 'models', 'ser.onnx');
  if(!fs.existsSync(modelPath)) return null;
  const session = await ort.InferenceSession.create(modelPath);
  const input = new ort.Tensor('float32', float32, [1, float32.length]);
  const out = await session.run({ input });
  const logits = Object.values(out)[0].data;
  const labels = ['neutral','happy','sad','angry','fear','disgust','surprise'].slice(0, logits.length);
  const exps = logits.map(x=>Math.exp(x));
  const sum = exps.reduce((a,b)=>a+b,0);
  const scores = {}; labels.forEach((l,i)=>scores[l]=exps[i]/sum);
  const emotion = labels[exps.indexOf(Math.max(...exps))];
  return { emotion, scores };
}

function fallbackSER(float32){
  // Very light heuristic; not diagnostic
  let energy=0, zc=0;
  for(let i=1;i<float32.length;i++){
    energy += Math.abs(float32[i]);
    if((float32[i-1]>=0)!==(float32[i]>=0)) zc++;
  }
  const e = energy/float32.length, z = zc/float32.length;
  const happy = Math.max(0, z*6-0.2), angry = Math.min(1, z*12 + e*0.00002), sad = Math.max(0, 0.6 - z*10);
  const neutral = Math.max(0, 1 - Math.max(happy, angry, sad));
  const scores = {neutral, happy, sad, angry, fear:0.1, disgust:0.05, surprise:0.05};
  const emotion = Object.entries(scores).sort((a,b)=>b[1]-a[1])[0][0];
  return { emotion, scores };
}

app.post('/ser/score', async (req,res)=>{
  try{
    const { signal } = z.object({ signal: z.string().min(10) }).parse(req.body);
    const buf = Buffer.from(signal, 'base64');
    const wavData = wav.decode.sync(buf);
    const pcm = wavData.channelData[0]; // Float32 [-1,1]
    const float32 = Float32Array.from(pcm);
    const onnxRes = await runOnnxSER(float32);
    res.json({ok:true, ...(onnxRes || fallbackSER(float32))});
  }catch(e){
    res.status(400).json({ok:false, error:e?.message||'bad audio'});
  }
});

app.get('/health', (_,res)=>res.json({ok:true}));

const port = process.env.PORT||8010;
app.listen(port, ()=>console.log('safety-ml (SER ONNX ready) on', port));
