const express = require('express'); const http = require('http'); const { Server } = require('socket.io');
const cors = require('cors'); const body = require('body-parser'); const jwt = require('jsonwebtoken');
const multer = require('multer'); const fse = require('fs-extra'); const path = require('path');
const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret';

const app = express(); app.use(cors()); app.use(body.json());
const srv = http.createServer(app);
const io = new Server(srv, { cors: { origin: "*" } });

// In-memory room state (replace with Redis in prod)
const rooms = new Map();

io.on('connection', (socket)=>{
  socket.on('join', ({roomId, token, displayName})=>{
    try { jwt.verify(token, JWT_SECRET); } catch(e){ return socket.emit('error','unauthorized'); }
    socket.join(roomId);
    const room = rooms.get(roomId) || { participants:{}, recordingConsent:{} };
    room.participants[socket.id] = { id: socket.id, name: displayName||'مشارك' };
    rooms.set(roomId, room);
    io.to(roomId).emit('participants', Object.values(room.participants));
  });

  socket.on('signal', ({roomId, data})=>{
    socket.to(roomId).emit('signal', { from: socket.id, data });
  });

  socket.on('set-recording-consent', ({roomId, consent})=>{
    const room = rooms.get(roomId); if(!room) return;
    room.recordingConsent[socket.id] = !!consent;
    const allConsented = Object.keys(room.participants).length>0 &&
      Object.keys(room.participants).every(pid => room.recordingConsent[pid]);
    io.to(roomId).emit('consent-status', { all: allConsented, map: room.recordingConsent });
  });

  socket.on('disconnect', ()=>{
    for (const [roomId, room] of rooms) {
      if (room.participants[socket.id]) {
        delete room.participants[socket.id];
        delete room.recordingConsent[socket.id];
        io.to(roomId).emit('participants', Object.values(room.participants));
      }
    }
  });
});

// Recording upload (client sends chunks after explicit consent)
const upload = multer({ dest: '/tmp' });
app.post('/recordings', upload.single('chunk'), async (req,res)=>{
  const { roomId, sessionId, seq } = req.body || {};
  if(!req.file) return res.status(400).json({error:'no file'});
  const dir = path.join(__dirname, 'recordings', roomId||'default', sessionId||'s');
  await fse.ensureDir(dir);
  const target = path.join(dir, `part-${String(seq||0).padStart(6,'0')}.webm`);
  await fse.move(req.file.path, target, { overwrite: true });
  res.json({ok:true});
});

app.get('/health', (_,res)=>res.json({ok:true}));
srv.listen(4003, ()=>console.log('rtc:4003 (rooms+consent+uploads)'));
