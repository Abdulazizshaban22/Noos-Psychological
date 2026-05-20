
// Next.js custom server with HRV WS + ingest
const { createServer } = require('http');
const next = require('next');
const WebSocket = require('ws');

const dev = false;
const app = next({ dev });
const handle = app.getRequestHandler();

app.prepare().then(()=>{
  const server = createServer(async (req,res)=>{
    if(req.method==='POST' && req.url==='/api/hrv/ingest'){
      let body=''; req.on('data', c=>body+=c); req.on('end', ()=>{
        try{
          const j = JSON.parse(body||'{}');
          const msg = JSON.stringify({hr:j.hr||null, hrv:j.hrv||null, source:j.source||'external'});
          wss.clients.forEach(c=>{ if(c.readyState===1) c.send(msg); });
          res.writeHead(200, {'content-type':'application/json'}); res.end(JSON.stringify({ok:true}));
        }catch(e){
          res.writeHead(400, {'content-type':'application/json'}); res.end(JSON.stringify({ok:false, error:e.message}));
        }
      });
      return;
    }
    handle(req,res);
  });
  const wss = new WebSocket.Server({ server, path: '/hrv' });
  const port = process.env.PORT || 3000;
  server.listen(port, ()=>console.log('web+ws listening on', port));
});
