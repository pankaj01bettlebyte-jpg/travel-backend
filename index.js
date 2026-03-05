import path from 'path';
import { fileURLToPath } from 'url';
import dotenv from 'dotenv';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import mongoose from 'mongoose';
import blogrouter from './routes/blogRoutes.js';
import authRouter from './routes/authRoutes.js';
import offerRouter from './routes/offerRoutes.js';
import uploadRouter from './routes/uploadRoutes.js';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
dotenv.config({ path: path.join(__dirname, '.env') });

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware: Helmet + fully open CORS (for dev/debug)
app.use(
  helmet({
    crossOriginResourcePolicy: { policy: 'cross-origin' },
    crossOriginEmbedderPolicy: false,
  })
);
// Allow all origins and headers (no CORS restriction)
app.use(cors());
// #region agent log
app.use((req, res, next) => {
  const origin = req.headers.origin || '(none)';
  const data = { method: req.method, path: req.path, origin };
  fetch('http://127.0.0.1:7479/ingest/c43f454a-2b75-4e7e-8a3b-173fb7a44b86', { method: 'POST', headers: { 'Content-Type': 'application/json', 'X-Debug-Session-Id': '4dcbac' }, body: JSON.stringify({ sessionId: '4dcbac', location: 'index.js:request', message: 'backend request', data, timestamp: Date.now(), hypothesisId: 'H1-H2-H5' }) }).catch(() => {});
  next();
});
// #endregion
app.use(morgan('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use('/api/admin', authRouter);
app.use('/api/blogs', blogrouter);
app.use('/api/offers', offerRouter);
app.use('/api/upload', uploadRouter);

// Central error handler (so async route errors become JSON, not "next is not a function")
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ success: false, message: err.message || 'Server error' });
});

// MongoDB connection
const mongoUri = process.env.MONGO_URL || process.env.MONGODB_URI;
if (!mongoUri) {
  console.warn('Warning: MONGO_URL (or MONGODB_URI) not set in .env');
}

mongoose
  .connect(mongoUri)
  .then(() => console.log('MongoDB connected'))
  .catch((err) => {
    console.error('MongoDB connection error:', err.message);
    process.exit(1);
  });

app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
