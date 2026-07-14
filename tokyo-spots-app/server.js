require('dotenv').config();
const express = require('express');
const cors    = require('cors');
const path    = require('path');

const spotsRouter = require('./routes/spots');

const app  = express();
const PORT = process.env.PORT || 3000;

// ── ミドルウェア ──────────────────────────────────────────────
app.use(cors());
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// ── API ルート ────────────────────────────────────────────────
app.use('/api/spots', spotsRouter);

// ── SPA フォールバック ────────────────────────────────────────
app.get('*', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// ── 起動 ─────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`✅  Server running at http://localhost:${PORT}`);
});
