import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'
import fetch from 'node-fetch'
import pkg from 'pg'
dotenv.config()
const { Pool } = pkg
const pool = new Pool({ connectionString: process.env.DATABASE_URL })
const app = express(); app.use(cors()); app.use(express.json())

const PAY = process.env.PAYMENTS_URL || 'http://payments-service:7203'

app.post('/api/booking/create', async (req,res)=>{
  const { user_id, practitioner_id, mode, starts_at, ends_at, price } = req.body||{}
  const { rows } = await pool.query(
    "INSERT INTO bookings(user_id, practitioner_id, mode, starts_at, ends_at, price) VALUES ($1,$2,$3,$4,$5,$6) RETURNING *",
    [user_id, practitioner_id, mode, starts_at, ends_at, price]
  )
  const b = rows[0]
  const pay = await fetch(PAY+'/api/payments/intent', {method:'POST', headers:{'content-type':'application/json'}, body: JSON.stringify({amount: price, currency:'SAR', meta:{ booking_id: b.id }})}).then(r=>r.json())
  await pool.query("UPDATE bookings SET payment_intent_id=$1 WHERE id=$2", [pay.id, b.id])
  res.json({ booking: b, payment: pay })
})

app.post('/api/booking/confirm', async (req,res)=>{
  const { booking_id } = req.body||{}
  // In production: verify via payments webhook/status API
  const video_room_id = 'room_'+Math.random().toString(36).slice(2,8)
  await pool.query("UPDATE bookings SET status='paid', video_room_id=$1 WHERE id=$2", [video_room_id, booking_id])
  res.json({ok:true, video_room_id})
})

app.get('/api/booking/by-user/:uid', async (req,res)=>{
  const { rows } = await pool.query("SELECT * FROM bookings WHERE user_id=$1 ORDER BY starts_at DESC", [req.params.uid])
  res.json(rows)
})

app.get('/health', (req,res)=>res.json({ok:true, service:'booking-service'}))
app.listen(7202, ()=>console.log('booking-service on 7202'))
