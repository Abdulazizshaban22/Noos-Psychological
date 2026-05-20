import http from 'http'
import { WebSocketServer } from 'ws'
import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
dotenv.config()

const app = express(); app.use(cors()); app.use(express.json())
app.get('/api/video/turn', (req,res)=>{
  res.json({
    iceServers: [
      { urls: process.env.STUN_URL || 'stun:stun.l.google.com:19302' },
      ...(process.env.TURN_URL? [{ urls: process.env.TURN_URL, username: process.env.TURN_USER, credential: process.env.TURN_PASS }]: [])
    ]
  })
})
app.get('/health', (req,res)=>res.json({ok:true, service:'video-service'}))

const server = http.createServer(app)
const wss = new WebSocketServer({ server })
const rooms = new Map() // roomId -> Set(ws)

wss.on('connection', (ws)=>{
  ws.on('message', (msg)=>{
    try{
      const data = JSON.parse(msg)
      if (data.type==='join'){
        const room = data.room
        if (!rooms.has(room)) rooms.set(room, new Set())
        rooms.get(room).add(ws); ws.room = room
        ws.send(JSON.stringify({type:'joined', room}))
      } else if (data.type==='signal'){
        const peers = rooms.get(ws.room)||new Set()
        peers.forEach(p=>{ if (p!==ws) p.send(JSON.stringify({type:'signal', data: data.data})) })
      }
    }catch(e){}
  })
  ws.on('close', ()=>{ if (ws.room && rooms.has(ws.room)){ rooms.get(ws.room).delete(ws) } })
})
server.listen(7204, ()=>console.log('video-service on 7204'))
