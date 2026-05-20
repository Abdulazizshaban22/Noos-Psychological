const express = require('express');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const body = require('body-parser');
const cors = require('cors');

const app = express();
app.use(cors()); app.use(body.json());

const users = [{ id:1, email:'demo@nous.local', passwordHash: bcrypt.hashSync('password',10), role:'user' }];
const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret';

app.post('/api/auth/login', (req,res)=>{
  const {email,password} = req.body||{};
  const u = users.find(x=>x.email===email);
  if(!u || !bcrypt.compareSync(password, u.passwordHash)) return res.status(401).json({error:'Invalid'});
  const token = jwt.sign({sub:u.id, role:u.role}, JWT_SECRET, {expiresIn:'1d'});
  res.json({ token });
});

app.get('/api/auth/profile', (req,res)=>{
  const auth = req.headers.authorization||'';
  try{
    const token = auth.split(' ')[1]; const payload = jwt.verify(token, JWT_SECRET);
    res.json({ id: payload.sub, role: payload.role });
  }catch(e){ res.status(401).json({error:'Unauthorized'}); }
});

app.listen(4001, ()=>console.log('auth:4001'));

// RBAC scopes (demo)
const SCOPES = { RECORD:'sessions:record', COMPLIANCE:'compliance:read' };
