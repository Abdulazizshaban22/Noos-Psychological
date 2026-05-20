
import express from 'express';
import http from 'http';
import { WebSocketServer } from 'ws';
const app = express();
const server = http.createServer(app);
const wss = new WebSocketServer({ server, path: '/signal' });

const rooms = new Map(); // roomId -> Set(ws)

wss.on('connection', (ws, req)=>{
  const params = new URLSearchParams(req.url.split('?')[1]||'');
  const room = params.get('room') || 'default';
  if(!rooms.has(room)) rooms.set(room, new Set());
  rooms.get(room).add(ws);
  ws.on('message', (msg)=>{
    for(const peer of rooms.get(room)) if(peer!==ws && peer.readyState===1) peer.send(msg);
  });
  ws.on('close', ()=>rooms.get(room).delete(ws));
});
app.get('/health', (_,res)=>res.json({ok:true}));
const port = process.env.PORT||8070;
server.listen(port, ()=>console.log('video-signal on', port));
