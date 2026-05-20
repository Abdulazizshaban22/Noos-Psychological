
import express from 'express';
import { z } from 'zod';
import wav from 'wav-decoder';
const app = express();
app.use(express.json({limit:'10mb'}));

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

app.post('/ser/score', async (req,res)=>{
  try{
    const { signal } = z.object({ signal: z.string().min(10) }).parse(req.body);
    const buf = Buffer.from(signal, 'base64');
    const wavData = wav.decode.sync(buf);
    const pcm = wavData.channelData[0];
    // very light heuristic emotion
    let energy=0, zc=0;
    for(let i=1;i<pcm.length;i++){ energy += Math.abs(pcm[i]); if((pcm[i-1]>=0)!==(pcm[i]>=0)) zc++; }
    const e = energy/pcm.length, z = zc/pcm.length;
    const happy = Math.max(0, z*6-0.2), angry = Math.min(1, z*12 + e*0.00002), sad = Math.max(0, 0.6 - z*10);
    const neutral = Math.max(0, 1 - Math.max(happy, angry, sad));
    const scores = {neutral, happy, sad, angry, fear:0.1, disgust:0.05, surprise:0.05};
    const emotion = Object.entries(scores).sort((a,b)=>b[1]-a[1])[0][0];
    res.json({ok:true, emotion, scores});
  }catch(e){ res.status(400).json({ok:false, error:e.message}); }
});

app.get('/health', (req,res)=>res.json({ok:true}));
app.listen(process.env.PORT||8010, ()=>console.log('safety-ml on', process.env.PORT||8010));
