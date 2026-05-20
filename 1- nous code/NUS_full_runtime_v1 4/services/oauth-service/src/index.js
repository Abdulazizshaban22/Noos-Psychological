
import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import fetch from 'node-fetch'
import pkg from 'pg'
dotenv.config()
const { Pool } = pkg

const app = express()
app.use(cors())
app.use(express.json())
const pool = new Pool({ connectionString: process.env.DATABASE_URL })

const GOOGLE_TOKEN_URL = 'https://oauth2.googleapis.com/token'
const GOOGLE_AUTH_URL = 'https://accounts.google.com/o/oauth2/v2/auth'
const SCOPES = (process.env.GOOGLE_FIT_SCOPES || '').split(' ').join(' ')

app.get('/oauth/google/authorize', (req,res)=>{
  const user_id = req.query.user_id
  if(!user_id) return res.status(400).send('user_id required')
  const params = new URLSearchParams({
    client_id: process.env.GOOGLE_CLIENT_ID,
    redirect_uri: process.env.GOOGLE_REDIRECT_URI,
    response_type: 'code',
    access_type: 'offline',
    prompt: 'consent',
    scope: SCOPES,
    state: user_id
  })
  res.redirect(`${GOOGLE_AUTH_URL}?${params.toString()}`)
})

app.get('/oauth/google/callback', async (req,res)=>{
  try{
    const code = req.query.code
    const user_id = req.query.state
    const params = new URLSearchParams({
      client_id: process.env.GOOGLE_CLIENT_ID,
      client_secret: process.env.GOOGLE_CLIENT_SECRET,
      redirect_uri: process.env.GOOGLE_REDIRECT_URI,
      grant_type: 'authorization_code',
      code
    })
    const r = await fetch(GOOGLE_TOKEN_URL, {method:'POST', headers:{'content-type':'application/x-www-form-urlencoded'}, body: params.toString()})
    const j = await r.json()
    const expires_at = new Date(Date.now() + (j.expires_in || 0)*1000).toISOString()
    await pool.query(
      "INSERT INTO oauth_tokens(user_id, provider, access_token, refresh_token, scope, expires_at) VALUES($1,'google_fit',$2,$3,$4,$5)",
      [user_id, j.access_token, j.refresh_token, SCOPES, expires_at]
    )
    res.send('Google Fit linked. You can close this window.')
  } catch(e){
    res.status(500).send(e.message)
  }
})

app.get('/health', (req,res)=>res.json({ok:true, service:'oauth-service'}))

app.listen(7007, ()=>console.log('oauth-service listening on 7007'))
