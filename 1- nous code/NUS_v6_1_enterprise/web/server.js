// Next.js custom server to expose /hrv websocket demo
const { createServer } = require('http');
const next = require('next');
const WebSocket = require('ws');

const dev = false;
const app = next({ dev });
const handle = app.getRequestHandler();

app.prepare().then(()=>{
  const server = createServer((req,res)=>handle(req,res));
  const wss = new WebSocket.Server({ server, path: '/hrv' });
  wss.on('connection', ws => {
    // send a synthetic HRV stream around 50-70
    let t=0;
    const id = setInterval(()=>{
      t+=1;
      const hrv = 55 + 10*Math.sin(t/5);
      ws.send(JSON.stringify({hrv}));
    }, 1000);
    ws.on('close', ()=>clearInterval(id));
  });
  const port = process.env.PORT || 3000;
  server.listen(port, ()=>console.log('web with WS listening on', port));
});
