const express = require('express');
const router = express.Router();
const { getEducationalContent } = require('../services/geminiService');

// In-memory cache for educational content
const eduCache = new Map();

const VALID_TOPICS = [
    'emotional-manipulation',
    'source-spoofing',
    'out-of-context-imagery',
    'statistical-deception',
    'astroturfing',
    'deepfake',
    'clickbait',
    'fear-mongering',
    'cherry-picking',
    'whataboutism',
];

// GET /api/educate/:topic
router.get('/:topic', async (req, res) => {
    try {
        const { topic } = req.params;
        const topicKey = topic.toLowerCase().replace(/\s+/g, '-');

        // Return cached
        if (eduCache.has(topicKey)) {
            return res.json({ success: true, data: eduCache.get(topicKey), cached: true });
        }

        const topicTitle = topic.replace(/-/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
        console.log(`  📚 Generating educational content: "${topicTitle}"`);

        const content = await getEducationalContent(topicTitle);

        eduCache.set(topicKey, content);

        res.json({ success: true, data: content, cached: false });
    } catch (error) {
        console.error('  ❌ Education error:', error.message);
        res.status(500).json({ error: 'Failed to generate educational content', message: error.message });
    }
});

// GET /api/educate
// List available topics
router.get('/', (_req, res) => {
    res.json({
        success: true,
        topics: VALID_TOPICS,
        description: 'Use GET /api/educate/:topic to get AI-generated educational content about a misinformation technique.',
    });
});

module.exports = router;
