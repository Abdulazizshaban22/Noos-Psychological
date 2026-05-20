const express = require('express'); const http = require('http'); const { Server } = require('socket.io'); const cors = require('cors');
const body = require('body-parser'); const jwt = require('jsonwebtoken');
const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret';
const app = express(); app.use(cors()); app.use(body.json());
const srv = http.createServer(app);
const io = new Server(srv, { cors: { origin: "*" } });

io.on('connection', (socket)=>{
  socket.on('auth', (token)=>{
    try { jwt.verify(token, JWT_SECRET); socket.join('auth'); socket.emit('auth-ok'); }
    catch(e){ socket.emit('auth-fail'); }
  });
  socket.on('signal', (payload)=>{
    socket.broadcast.emit('signal', payload); // naive broadcast for demo
  });
});
app.get('/health', (_,res)=>res.json({ok:true}));
srv.listen(4003, ()=>console.log('rtc:4003'));
