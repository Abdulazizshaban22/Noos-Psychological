import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import pkg from 'pg'
dotenv.config()
const { Pool } = pkg
const pool = new Pool({ connectionString: process.env.DATABASE_URL })
const app = express(); app.use(cors()); app.use(express.json())

const PHQ = {"code": "PHQ9", "lang": "ar", "items": [{"id": 1, "text": "قلّة الاهتمام أو المتعة في فعل الأشياء", "score_map": {"0": 0, "1": 1, "2": 2, "3": 3}}, {"id": 2, "text": "الشعور بالإحباط أو الاكتئاب أو اليأس", "score_map": {"0": 0, "1": 1, "2": 2, "3": 3}}, {"id": 3, "text": "صعوبة النوم أو كثرة النوم", "score_map": {"0": 0, "1": 1, "2": 2, "3": 3}}, {"id": 4, "text": "التعب أو قلّة الطاقة", "score_map": {"0": 0, "1": 1, "2": 2, "3": 3}}, {"id": 5, "text": "ضعف الشهية أو الإفراط في الأكل", "score_map": {"0": 0, "1": 1, "2": 2, "3": 3}}, {"id": 6, "text": "الشعور بسوء عن نفسك (أنت فاشل… أو خذلت نفسك)", "score_map": {"0": 0, "1": 1, "2": 2, "3": 3}}, {"id": 7, "text": "مشكلات في التركيز", "score_map": {"0": 0, "1": 1, "2": 2, "3": 3}}, {"id": 8, "text": "الحركة أو الكلام ببطء شديد… أو العكس (توتر زائد)", "score_map": {"0": 0, "1": 1, "2": 2, "3": 3}}, {"id": 9, "text": "أفكار بأنك ستكون أفضل حالًا لو متّ أو بإيذاء نفسك", "score_map": {"0": 0, "1": 1, "2": 2, "3": 3}, "is_risk": true}], "bands": [{"min": 0, "max": 4, "label": "minimal"}, {"min": 5, "max": 9, "label": "mild"}, {"min": 10, "max": 14, "label": "moderate"}, {"min": 15, "max": 19, "label": "moderately_severe"}, {"min": 20, "max": 27, "label": "severe"}]}
const GAD = {"code": "GAD7", "lang": "ar", "items": [{"id": 1, "text": "الشعور بالتوتر أو القلق أو العصبية", "score_map": {"0": 0, "1": 1, "2": 2, "3": 3}}, {"id": 2, "text": "عدم القدرة على التوقف عن القلق أو التحكّم فيه", "score_map": {"0": 0, "1": 1, "2": 2, "3": 3}}, {"id": 3, "text": "القلق المفرط بشأن أمور مختلفة", "score_map": {"0": 0, "1": 1, "2": 2, "3": 3}}, {"id": 4, "text": "صعوبة الاسترخاء", "score_map": {"0": 0, "1": 1, "2": 2, "3": 3}}, {"id": 5, "text": "التململ لدرجة صعوبة الجلوس ساكنًا", "score_map": {"0": 0, "1": 1, "2": 2, "3": 3}}, {"id": 6, "text": "الانزعاج السريع أو التهيّج", "score_map": {"0": 0, "1": 1, "2": 2, "3": 3}}, {"id": 7, "text": "الشعور بالخوف كما لو أن شيئًا سيئًا قد يحدث", "score_map": {"0": 0, "1": 1, "2": 2, "3": 3}}], "bands": [{"min": 0, "max": 4, "label": "minimal"}, {"min": 5, "max": 9, "label": "mild"}, {"min": 10, "max": 14, "label": "moderate"}, {"min": 15, "max": 21, "label": "severe"}]}

async function ensureSpecs(){
  await pool.query("INSERT INTO assessments(code,lang,spec) VALUES($1,$2,$3) ON CONFLICT DO NOTHING", [PHQ.code, PHQ.lang, PHQ])
  await pool.query("INSERT INTO assessments(code,lang,spec) VALUES($1,$2,$3) ON CONFLICT DO NOTHING", [GAD.code, GAD.lang, GAD])
}
ensureSpecs().catch(()=>{})

function score(spec, answers){
  let total = 0; let risk = false
  for (const item of spec.items){
    const v = parseInt(answers[item.id]||0)
    total += (item.score_map[String(v)] ?? 0)
    if (item.is_risk && v>0) risk = true
  }
  let band = spec.bands.find(b=> total>=b.min && total<=b.max)?.label||'unknown'
  return { total, band, risk }
}

app.get('/api/assessments/spec/:code', async (req,res)=>{
  const c = req.params.code.toUpperCase()
  if (c==='PHQ9') return res.json(PHQ)
  if (c==='GAD7') return res.json(GAD)
  res.status(404).json({error:'unknown'})
})

app.post('/api/assessments/submit/:code', async (req,res)=>{
  const c = req.params.code.toUpperCase()
  const { user_id, answers } = req.body||{}
  const spec = (c==='PHQ9')? PHQ : (c==='GAD7')? GAD : null
  if (!spec) return res.status(404).json({error:'unknown'})
  const s = score(spec, answers||{})
  const flags = { immediate_attention: s.risk }
  await pool.query("INSERT INTO assessment_responses(user_id, assessment_code, answers, score, flags) VALUES ($1,$2,$3,$4,$5)",
    [user_id, c, answers||{}, s.total, flags])
  res.json({ score: s.total, band: s.band, flags, notice: "هذه أداة فحص وليست تشخيصًا. اطلب مساعدة مختص عند الحاجة." })
})

app.get('/health', (req,res)=>res.json({ok:true, service:'assessments-service'}))
app.listen(7205, ()=>console.log('assessments-service on 7205'))
