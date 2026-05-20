
const { createServer } = require('http');
const next = require('next');
const WebSocket = require('ws');

const dev = false;
const app = next({ dev });
const handle = app.getRequestHandler();

app.prepare().then(()=>{
  const server = createServer(async (req,res)=>{ handle(req,res); });
  const wss = new WebSocket.Server({ server, path: '/hrv' });
  const port = process.env.PORT || 3000;
  server.listen(port, ()=>console.log('web+ws listening on', port));
});
