require('dotenv').config();
const fs = require('fs');
const path = require('path');
const express = require('express');
const cors = require('cors');
const cookieParser = require('cookie-parser');
const mongoose = require('mongoose');
const authRoutes = require('./routes/auth');
const adminRoutes = require('./routes/admin');
const { router: requestRoutes } = require('./routes/requests');
const optionRoutes = require('./routes/options');

const app = express();
const port = Number(process.env.PORT || 4000);
const clientUrl =
  process.env.CLIENT_URL || process.env.RENDER_EXTERNAL_URL || 'http://localhost:5173';
const clientDist = process.env.CLIENT_DIST || path.join(__dirname, '../../client/dist');
const clientIndex = path.join(clientDist, 'index.html');

function shouldServeClient() {
  if (process.env.SERVE_CLIENT === 'true') return true;
  if (process.env.SERVE_CLIENT === 'false') return false;
  return process.env.NODE_ENV === 'production' && fs.existsSync(clientIndex);
}

app.use(
  cors({
    origin: clientUrl,
    credentials: true,
  })
);
app.use(express.json());
app.use(cookieParser());

app.get('/api/health', (req, res) => {
  res.json({ ok: true });
});

app.use('/api/auth', authRoutes);
app.use('/api/admin', adminRoutes);
app.use('/api/requests', requestRoutes);
app.use('/api/options', optionRoutes);

if (shouldServeClient()) {
  if (!fs.existsSync(clientIndex)) {
    throw new Error(`SERVE_CLIENT is enabled but ${clientIndex} was not found`);
  }

  app.use(express.static(clientDist));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    res.sendFile(clientIndex);
  });
}

app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Unexpected server error' });
});

async function start() {
  if (!process.env.MONGO_URI) {
    throw new Error('MONGO_URI is not set');
  }
  if (!process.env.JWT_SECRET) {
    throw new Error('JWT_SECRET is not set');
  }

  await mongoose.connect(process.env.MONGO_URI);
  app.listen(port, '0.0.0.0', () => {
    console.log(`HarborStay listening on http://0.0.0.0:${port}`);
    if (shouldServeClient()) {
      console.log(`Serving client from ${clientDist}`);
    }
  });
}

start().catch((err) => {
  console.error('Failed to start server:', err.message);
  process.exit(1);
});
