
import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
dotenv.config()
const app = express(); app.use(cors()); app.use(express.json())
const distortions = [
  {key:'all_or_nothing', rx: /(always|never|completely|totally|دائمًا|أبدًا)/i, tip:'استبدل العبارات المطلقة بتدرّجات واقعية (“أحيانًا”، “غالبًا”).'},
  {key:'should', rx: /(should|must|لازم|ينبغي)/i, tip:'حوّل “لازم” إلى “أفضل/أرغب” لتقليل الضغط.'},
  {key:'mind_reading', rx: /(أعرف|متأكد|I know).*(يفكر|تفكر|thinking)/i, tip:'اطلب توضيح بدل افتراض النوايا.'},
  {key:'catastrophizing', rx: /(كارثة|خراب|disaster|مستحيل|هضيع)/i, tip:'قيّم أسوأ/أفضل/أغلب سيناريو واحتمالاته.'}
]
const act_skills = [
  {key:'defusion', text:'سمِّ الفكرة: “لاحظت فكرة…” وتخيلها كسحابة عابرة.'},
  {key:'present', text:'تنفّس 4‑7‑8 دقيقتين + تمرين 5‑4‑3‑2‑1 حسي.'},
  {key:'values', text:'اكتب قيمة محورية اليوم، وحدد فعلًا صغيرًا يعبّر عنها.'},
  {key:'commit', text:'التزم بخطوة 10 دقائق الآن بغض النظر عن الشعور.'}
]
app.post('/api/therapist/plan', (req,res)=>{
  const { text='', tone='neutral', wbi=0.6 } = req.body || {}
  const found = distortions.filter(d=>d.rx.test(text)).map(d=>d.key)
  const tips = distortions.filter(d=>d.rx.test(text)).map(d=>d.tip)
  let mode='balanced'; if (tone==='stressed' || wbi<0.5) mode='grounding'
  const act = mode==='grounding'? act_skills.slice(0,2): act_skills
  res.json({ mode, cbt:{distortions:found, tips}, act, safety:'هذه إرشادات عامة وليست بديلاً عن الاستشارة.' })
})
app.get('/health', (req,res)=>res.json({ok:true, service:'therapist-service'}))
app.listen(7010, ()=>console.log('therapist-service listening on 7010'))
