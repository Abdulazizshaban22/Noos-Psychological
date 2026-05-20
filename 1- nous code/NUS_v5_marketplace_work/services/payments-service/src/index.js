import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
dotenv.config()
const app = express(); app.use(cors()); app.use(express.json())
const provider = (process.env.PAYMENT_PROVIDER||'STUB').toUpperCase()

function fakeId(prefix){ return prefix + '_' + Math.random().toString(36).slice(2,10) }

app.post('/api/payments/intent', async (req,res)=>{
  const { amount, currency='SAR', meta } = req.body || {}
  // In production: create session/intent using TAP/HYPERPAY etc.
  const id = fakeId('pi')
  const url = 'https://example-pay/checkout/'+id
  res.json({ id, provider, amount, currency, checkout_url: url, meta })
})

app.post('/api/payments/webhook', async (req,res)=>{
  // Validate signature in production
  const event = req.body||{}
  res.json({ok:true})
})

app.get('/health', (req,res)=>res.json({ok:true, service:'payments-service', provider}))
app.listen(7203, ()=>console.log('payments-service on 7203'))
