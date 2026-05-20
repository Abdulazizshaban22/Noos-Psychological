
import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import pkg from 'pg'
import http from 'http'
import { WebSocketServer } from 'ws'
dotenv.config()
const { Pool } = pkg
const pool = new Pool({ connectionString: process.env.DATABASE_URL })
const app = express(); app.use(cors()); app.use(express.json())
const server = http.createServer(app)
const wss = new WebSocketServer({ server })
const RISK_WORDS = ['انتح', 'suicide', 'kill myself', 'harm myself', 'قتل نفسي']
function isRisk(text=''){ text = text.toLowerCase(); return RISK_WORDS.some(w=> text.includes(w)) }
app.post('/api/anon/room', async (req,res)=>{
  const { type='group', title='فضفضة' } = req.body||{}
  const { rows } = await pool.query("INSERT INTO anon_rooms(type,title) VALUES ($1,$2) RETURNING *", [type, title])
  res.json(rows[0])
})
app.post('/api/anon/join', async (req,res)=>{
  const { room_id, anon_key } = req.body||{}
  await pool.query("INSERT INTO anon_members(room_id,anon_key) VALUES ($1,$2)", [room_id, anon_key])
  res.json({ok:true})
})
const rooms = new Map()
wss.on('connection', (ws)=>{
  ws.on('message', async (m)=>{
    try{
      const msg = JSON.parse(m)
      if (msg.type==='join'){
        ws.room = msg.room; ws.anon = msg.anon || ('anon_'+Math.random().toString(36).slice(2,8))
        if (!rooms.has(ws.room)) rooms.set(ws.room, new Set())
        rooms.get(ws.room).add(ws)
        ws.send(JSON.stringify({type:'joined', room: ws.room, anon: ws.anon}))
      } else if (msg.type==='chat'){
        const text = String(msg.text||'').slice(0, 2000)
        await pool.query("INSERT INTO anon_messages(room_id,anon_key,content) VALUES ($1,$2,$3)", [ws.room, ws.anon, text])
        const payload = JSON.stringify({type:'chat', from: ws.anon, text, ts: Date.now(), risk: isRisk(text)})
        const set = rooms.get(ws.room)||new Set()
        set.forEach(peer=>{ try{ peer.send(payload) }catch(e){} })
      }
    }catch(e){}
  })
  ws.on('close', ()=>{ if (ws.room && rooms.has(ws.room)) rooms.get(ws.room).delete(ws) })
})
app.get('/health', (req,res)=>res.json({ok:true, service:'anon-service'}))
server.listen(7213, ()=>console.log('anon-service on 7213 (http+ws)'))
