const express = require('express'); const cors = require('cors'); const body = require('body-parser');
const app = express(); app.use(cors()); app.use(body.json());
app.post('/webhook', (req,res)=>{ console.log('payment webhook', req.body); res.json({received:true}); });
app.listen(4005, ()=>console.log('payments:4005'));
