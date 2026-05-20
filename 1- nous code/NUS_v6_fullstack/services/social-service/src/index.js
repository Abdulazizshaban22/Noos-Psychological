
import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import pkg from 'pg'
import http from 'http'
import { WebSocketServer } from 'ws'
import Filter from 'bad-words'
dotenv.config()
const { Pool } = pkg
const pool = new Pool({ connectionString: process.env.DATABASE_URL })
const app = express(); app.use(cors()); app.use(express.json())
const server = http.createServer(app)
const wss = new WebSocketServer({ server })
const filter = new Filter()
app.post('/api/social/post', async (req,res)=>{
  const { author_id, topic_slug, content, is_anonymous=false } = req.body||{}
  if (!content || typeof content!=='string') return res.status(400).json({error:'content_required'})
  const clean = filter.clean(content)
  let topic_id = null
  if (topic_slug){
    const t = await pool.query("INSERT INTO social_topics(slug,title) VALUES ($1,$2) ON CONFLICT(slug) DO UPDATE SET title=EXCLUDED.title RETURNING id",
      [topic_slug, topic_slug.replace('-', ' ')])
    topic_id = t.rows[0].id
  }
  const { rows } = await pool.query("INSERT INTO social_posts(author_id,topic_id,content,is_anonymous) VALUES ($1,$2,$3,$4) RETURNING *",
    [author_id||'00000000-0000-0000-0000-000000000001', topic_id, clean, is_anonymous])
  res.json(rows[0])
})
app.get('/api/social/feed', async (req,res)=>{
  const { rows } = await pool.query("SELECT p.*, t.slug FROM social_posts p LEFT JOIN social_topics t ON p.topic_id=t.id ORDER BY created_at DESC LIMIT 50")
  res.json(rows)
})
app.post('/api/social/comment', async (req,res)=>{
  const { post_id, author_id, content } = req.body||{}
  if (!post_id||!content) return res.status(400).json({error:'missing'})
  const clean = filter.clean(content)
  const { rows } = await pool.query("INSERT INTO social_comments(post_id,author_id,content) VALUES ($1,$2,$3) RETURNING *",
    [post_id, author_id||'00000000-0000-0000-0000-000000000001', clean])
  res.json(rows[0])
})
app.post('/api/social/follow', async (req,res)=>{
  const { follower, followee } = req.body||{}
  await pool.query("INSERT INTO social_follows(follower,followee) VALUES ($1,$2) ON CONFLICT DO NOTHING", [follower, followee])
  res.json({ok:true})
})
app.get('/api/social/room/new', async (req,res)=>{
  const { title='غرفة دعم', mode='text', created_by } = req.query
  const { rows } = await pool.query("INSERT INTO social_rooms(title,mode,created_by) VALUES ($1,$2,$3) RETURNING *",
    [title, mode, created_by||'00000000-0000-0000-0000-000000000001'])
  res.json(rows[0])
})
const rooms = new Map()
wss.on('connection', (ws)=>{
  ws.on('message', (m)=>{
    try{
      const msg = JSON.parse(m)
      if (msg.type==='join'){
        ws.room = msg.room
        if (!rooms.has(ws.room)) rooms.set(ws.room, new Set())
        rooms.get(ws.room).add(ws)
        ws.send(JSON.stringify({type:'joined', room: ws.room}))
      } else if (msg.type==='chat'){
        const safe = filter.clean(String(msg.text||'').slice(0, 2000))
        const payload = JSON.stringify({type:'chat', from: msg.from||'anon', text: safe, ts: Date.now()})
        const set = rooms.get(ws.room)||new Set()
        set.forEach(peer=>{ try{ peer.send(payload) }catch(e){} })
      }
    }catch(e){}
  })
  ws.on('close', ()=>{ if (ws.room && rooms.has(ws.room)) rooms.get(ws.room).delete(ws) })
})
app.get('/health', (req,res)=>res.json({ok:true, service:'social-service'}))
server.listen(7211, ()=>console.log('social-service on 7211 (http+ws)'))
