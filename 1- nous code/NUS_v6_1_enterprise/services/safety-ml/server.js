import express from 'express';
import * as fs from 'fs';
import * as url from 'url';
import * as path from 'path';
import jwt from 'jsonwebtoken';
import { z } from 'zod';
let ort = null;
try { if (process.env.USE_ONNX === 'true') { ort = await import('onnxruntime-node'); } } catch(e) { console.warn('ONNX disabled:', e.message); }

const __dirname = path.dirname(url.fileURLToPath(import.meta.url));
const app = express();
app.use(express.json({limit:'2mb'}));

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

async function onnxScore(text){
  const modelPath = path.join(__dirname, 'models', 'text-risk.onnx');
  if(!fs.existsSync(modelPath) || !ort) return null;
  const session = await ort.InferenceSession.create(modelPath);
  // Minimal toy example: bag-of-words to 2-dim input expected by toy model (not included).
  // In production, replace with real tokenizer/featurizer (e.g., WordPiece/BPE).
  const toks = text.toLowerCase().split(/\W+/).filter(Boolean);
  const known = ['suicide','kill','die','self','harm','انتحار','موت','أؤذي','نفسي'];
  const vec = Float32Array.from([known.reduce((a,w)=>a+(toks.includes(w)?1:0),0), 1.0]);
  const feeds = { input: new ort.Tensor('float32', vec, [1,2]) };
  const out = await session.run(feeds);
  const y = out.output.data; // assume [toxicity, risk]
  return {toxic: Math.min(1, y[0]), risk: Math.min(1, y[1])};
}

const reqSchema = z.object({
  text: z.string().min(1),
  langHint: z.enum(['ar','en']).optional()
});

app.post('/score', async (req,res)=>{
  try{
    const {text} = reqSchema.parse(req.body);
    const base = lexiconScore(text);
    let ai = null;
    try { ai = await onnxScore(text); } catch(e){ ai = null; }
    const toxic = Math.max(base.toxic, ai?.toxic ?? 0);
    const risk = Math.max(base.risk, ai?.risk ?? 0);
    const label = risk>0.7 ? 'CRITICAL' : risk>0.4 ? 'HIGH' : toxic>0.6 ? 'ABUSIVE' : 'OK';
    res.json({ok:true, label, scores:{risk, toxic}, actions: label==='CRITICAL' ? ['DISABLE_REPLY','SHOW_EMERGENCY_BANNER','ESCALATE_MODERATOR'] : []});
  }catch(e){
    res.status(400).json({ok:false, error:e.message});
  }
});

app.get('/health', (_,res)=>res.json({ok:true}));
const port = process.env.PORT || 8010;
app.listen(port, ()=>console.log('safety-ml listening on', port));
