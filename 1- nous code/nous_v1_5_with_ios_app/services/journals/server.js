const express = require('express'); const cors = require('cors'); const body = require('body-parser'); const { v4:uuid } = require('uuid');
const app = express(); app.use(cors()); app.use(body.json());
let entries=[];
app.get('/api/journals', (req,res)=> res.json(entries));
app.post('/api/journals', (req,res)=>{ const j={id:uuid(), text:req.body.text||''}; entries.unshift(j); res.json(j); });
app.listen(4004, ()=>console.log('journals:4004'));
