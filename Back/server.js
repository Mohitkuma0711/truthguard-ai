const express = require('express');
const cors = require('cors');
require('dotenv').config();

const analyzeRoutes = require('./routes/analyze');
const threatsRoutes = require('./routes/threats');
const educateRoutes = require('./routes/educate');
const deepfakeRoutes = require('./routes/deepfake');

const app = express();
const PORT = process.env.PORT || 5000;

// ── Middleware ──
app.use(cors({
    origin: ['http://localhost:5173', 'http://localhost:3000'],
    methods: ['GET', 'POST'],
    credentials: true,
}));
app.use(express.json({ limit: '10mb' }));

// ── Request logger ──
app.use((req, _res, next) => {
    console.log(`[${new Date().toISOString()}] ${req.method} ${req.path}`);
    next();
});

// ── Routes ──
app.use('/api/analyze', analyzeRoutes);
app.use('/api/threats', threatsRoutes);
app.use('/api/educate', educateRoutes);
app.use('/api/deepfake', deepfakeRoutes);

// ── Health check ──
app.get('/api/health', (_req, res) => {
    res.json({
        status: 'OK',
        service: 'TruthGuard AI Backend',
        version: '1.0.0',
        timestamp: new Date().toISOString(),
        ai: process.env.GEMINI_API_KEY ? 'AI Provider Connected' : 'API Key Missing',
    });
});

// ── Error handler ──
app.use((err, _req, res, _next) => {
    console.error('Server Error:', err.message);
    res.status(500).json({
        error: 'Internal server error',
        message: process.env.NODE_ENV === 'development' ? err.message : 'Something went wrong',
    });
});

// ── Start ──
app.listen(PORT, () => {
    console.log(`\n  ╔══════════════════════════════════════════╗`);
    console.log(`  ║  🛡️  TruthGuard AI Backend               ║`);
    console.log(`  ║  🌐  http://localhost:${PORT}              ║`);
    console.log(`  ║  🤖  Gemini AI: ${process.env.GEMINI_API_KEY ? 'Connected ✅' : 'Not configured ❌'}       ║`);
    console.log(`  ╚══════════════════════════════════════════╝\n`);
});
