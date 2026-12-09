import dns from 'node:dns';
dns.setServers(['8.8.8.8', '1.1.1.1']);
import 'dotenv/config';
import mongoose from 'mongoose';
import app from './src/app.js';

const port = process.env.PORT || 5000;
mongoose.connect(process.env.MONGO_URI)
  .then(() => { console.log('MongoDB connected'); app.listen(port, () => console.log(`API on :${port}`)); })
  .catch((e) => { console.error('MongoDB connection failed:', e.message); process.exit(1); });