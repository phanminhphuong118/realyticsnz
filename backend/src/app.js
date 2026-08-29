import dotenv from 'dotenv';
dotenv.config();

import express from 'express';
import cors from "cors";

const PORT = process.env.PORT || 1433;

// Creates the express server
const app = express();

app.use(express.json());
app.use(cors());

// 🚧 MAINTENANCE MODE
const MAINTENANCE_MODE = false;

app.use((req, res, next) => {
  if (MAINTENANCE_MODE) {
    return res.status(503).json({ error: 'Service temporarily unavailable for maintenance' });
  }
  next();
});

// ── Routes ──
app.get("/", (req, res) => { res.send("API is running..."); });

import listinghistory from './routes/listingRoutes.js';
app.use('/api/listinghistory', listinghistory);

import property from './routes/propertyRoutes.js';
app.use('/api/property', property);

import capitalvalue from './routes/capitalvalueRoutes.js';
app.use('/api/propertycv', capitalvalue);

import propertyprice from './routes/priceRoutes.js';
app.use('/api/propertyprice', propertyprice);

import tableauRoutes from './routes/tableauRoutes.js';
app.use('/api/tableau', tableauRoutes);

// ✅ 404 fallback LAST
app.use((req, res) => {
  res.status(404).json({ error: 'Not found' });
});

// ✅ Only listen on a real port outside of Vercel's serverless runtime —
// Vercel invokes the exported app directly as a request handler.
if (!process.env.VERCEL) {
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
}

// ✅ DB connects separately — won't crash server if it fails
import { connectDB } from './config/db.js';

connectDB().catch(err => {
  console.error('❌ DB connection failed:', err.message);
  console.log('⚠️  Server still running — maintenance page is active');
});

export default app;