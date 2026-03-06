const express = require('express');
const router = express.Router();
const { analyzeContent } = require('../services/geminiService');

// POST /api/analyze
// Analyze content for misinformation using Gemini AI
router.post('/', async (req, res) => {
    try {
        const { content, contentType = 'text' } = req.body;

        if (!content || !content.trim()) {
            return res.status(400).json({
                error: 'Content is required',
                message: 'Please provide text content to analyze.',
            });
        }

        if (content.length > 10000) {
            return res.status(400).json({
                error: 'Content too long',
                message: 'Please limit content to 10,000 characters.',
            });
        }

        console.log(`  📡 Analyzing ${contentType} content (${content.length} chars)...`);
        const startTime = Date.now();

        const analysis = await analyzeContent(content, contentType);

        const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);
        console.log(`  ✅ Analysis complete in ${elapsed}s — Verdict: ${analysis.verdict}`);

        res.json({
            success: true,
            analysis,
            meta: {
                analysisTime: `${elapsed}s`,
                model: 'gemini-2.0-flash',
                contentLength: content.length,
            },
        });
    } catch (error) {
        console.error('  ❌ Analysis error:', error.message);

        if (error.message.includes('API_KEY')) {
            return res.status(503).json({
                error: 'AI service not configured',
                message: 'The Gemini API key is not set. Please add GEMINI_API_KEY to the .env file.',
            });
        }

        res.status(500).json({
            error: 'Analysis failed',
            message: error.message || 'Failed to analyze content. Please try again.',
        });
    }
});

// POST /api/analyze/url
// Analyze a URL for misinformation
router.post('/url', async (req, res) => {
    try {
        const { url } = req.body;

        if (!url || !url.trim()) {
            return res.status(400).json({ error: 'URL is required' });
        }

        // For now, analyze the URL as text context
        const content = `Analyze this URL and its likely content for misinformation: ${url}`;
        const analysis = await analyzeContent(content, 'url');

        res.json({
            success: true,
            analysis,
            meta: { model: 'gemini-2.0-flash', url },
        });
    } catch (error) {
        console.error('  ❌ URL analysis error:', error.message);
        res.status(500).json({ error: 'URL analysis failed', message: error.message });
    }
});

module.exports = router;
