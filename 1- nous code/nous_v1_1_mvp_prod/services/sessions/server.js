const express = require('express'); const cors = require('cors'); const body = require('body-parser'); const { v4:uuid } = require('uuid');
const app = express(); app.use(cors()); app.use(body.json());
let sessions=[{id:uuid(), topic:'جلسة تعريفية', startsAt: new Date().toISOString()}];
app.get('/api/sessions', (req,res)=> res.json(sessions));
app.post('/api/sessions', (req,res)=>{ const s = {id:uuid(), ...req.body}; sessions.push(s); res.json(s); });
app.listen(4002, ()=>console.log('sessions:4002'));
