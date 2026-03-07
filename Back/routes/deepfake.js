const express = require('express');
const router = express.Router();
const { analyzeDeepfake } = require('../services/geminiService');

// POST /api/deepfake
// Analyze a video for deepfake indicators
router.post('/', async (req, res) => {
    try {
        const { videoUrl, description } = req.body;

        if (!videoUrl || !videoUrl.trim()) {
            return res.status(400).json({
                error: 'Video URL is required',
                message: 'Please provide a video URL or platform link to analyze.',
            });
        }

        console.log(`  🎬 Analyzing video for deepfake: ${videoUrl.substring(0, 60)}...`);
        const startTime = Date.now();

        const analysis = await analyzeDeepfake(videoUrl, description);

        const elapsed = ((Date.now() - startTime) / 1000).toFixed(1);
        console.log(`  ✅ Deepfake analysis complete in ${elapsed}s — Verdict: ${analysis.verdict}`);

        res.json({
            success: true,
            analysis,
            meta: {
                analysisTime: `${elapsed}s`,
                model: 'gemini-2.0-flash',
                videoUrl,
            },
        });
    } catch (error) {
        console.error('  ❌ Deepfake analysis error:', error.message);

        if (error.message.includes('API_KEY')) {
            return res.status(503).json({
                error: 'AI service not configured',
                message: 'The API key is not set. Please add it to the .env file.',
            });
        }

        res.status(500).json({
            error: 'Deepfake analysis failed',
            message: error.message || 'Failed to analyze video. Please try again.',
        });
    }
});

module.exports = router;
