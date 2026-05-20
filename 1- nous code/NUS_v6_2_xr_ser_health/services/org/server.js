
import express from 'express';
import { Pool } from 'pg';
import { z } from 'zod';
import dayjs from 'dayjs';
import { customAlphabet } from 'nanoid';
const nano = customAlphabet('ABCDEFGHJKLMNPQRSTUVWXYZ23456789', 10);
const pool = new Pool({ connectionString: process.env.DB_URL });
const app = express();
app.use(express.json({limit:'4mb'}));

app.get('/health', (_,res)=>res.json({ok:true}));
const port = process.env.PORT || 8020;
app.listen(port, ()=>console.log('org-service listening on', port));
