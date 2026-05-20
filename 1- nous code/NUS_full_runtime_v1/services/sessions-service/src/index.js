
import express from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// JWT validation (Keycloak)
import jwksClient from 'jwks-rsa';
import * as jose from 'jose';

const issuer = process.env.JWT_ISSUER;
const audience = process.env.JWT_AUDIENCE;

const client = jwksClient({
  jwksUri: `${issuer}/protocol/openid-connect/certs`
});

async function getKey(header) {
  const keys = await client.getKeys();
  const kid = (header && header.kid) ? header.kid : (keys[0] ? keys[0].kid : undefined);
  const key = await client.getSigningKey(kid);
  return key.getPublicKey();
}

async function authMiddleware(req, res, next) {
  try {
    const auth = req.headers.authorization || '';
    const token = auth.startsWith('Bearer ') ? auth.slice(7) : null;
    if (!token) return res.status(401).json({error:'missing token'});
    const verified = await jose.jwtVerify(token, await jose.importSPKI(await getKey({}), 'RS256'), {
      issuer, audience
    });
    req.user = verified.payload;
    next();
  } catch (e) {
    res.status(401).json({error:'invalid token', detail: e.message});
  }
}

app.get('/health', (req,res)=>res.json({ok:true, service:"sessions-service"}));
app.get('/api/sessions', (req,res)=>res.json([]));
app.post('/api/sessions', (req,res)=>res.json({id:'new-session'}));
const port = 7002;
app.listen(port, ()=>console.log('sessions-service listening on ' + port));
