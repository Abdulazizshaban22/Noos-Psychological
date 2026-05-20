const express = require('express'); const cors = require('cors'); const body = require('body-parser');
const app = express(); app.use(cors()); app.use(body.json());
app.post('/aggregate', (req,res)=>{
  // Would read journals_insights and roll up to metrics_daily (stub)
  res.json({ ok:true, updated: new Date().toISOString() });
});
app.listen(8300, ()=>console.log('metrics:8300'));
