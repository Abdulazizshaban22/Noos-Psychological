
import express from 'express';
const app = express(); app.use(express.json());
app.post('/intent', (req,res)=>{
  res.json({ok:true, client_secret:'demo_client_secret_'+Math.random().toString(36).slice(2,8)});
});
app.post('/webhook', (req,res)=>{ res.json({ok:true}); });
app.get('/health', (_,res)=>res.json({ok:true}));
app.listen(process.env.PORT||8080, ()=>console.log('payments on', process.env.PORT||8080));
