const express = require('express');
const router = express.Router();
const { generateThreats } = require('../services/geminiService');

// In-memory cache for threats (refreshes every 5 minutes)
let cachedThreats = null;
let cacheTimestamp = 0;
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes

// Fallback threats when API is unavailable
const fallbackThreats = {
    threats: [
        { level: 'high', title: 'Viral WhatsApp message claiming government water contamination — Maharashtra', platform: 'WhatsApp', shares: '847K', timeAgo: '14 minutes ago', fakeProbability: 94, category: 'health' },
        { level: 'high', title: 'Deepfake video of PM announcing emergency currency demonetization', platform: 'YouTube', shares: '1.2M', timeAgo: '2 hours ago', fakeProbability: 97, category: 'deepfake' },
        { level: 'medium', title: 'Misleading statistics on election vote counts shared across news channels', platform: 'Twitter', shares: '340K', timeAgo: '6 hours ago', fakeProbability: 67, category: 'political' },
        { level: 'medium', title: 'Unverified health claim about garlic curing dengue fever going viral in Tamil', platform: 'Facebook', shares: '220K', timeAgo: '8 hours ago', fakeProbability: 72, category: 'health' },
        { level: 'low', title: 'Slightly misleading headline about RBI interest rate changes', platform: 'News Sites', shares: '45K', timeAgo: '12 hours ago', fakeProbability: 31, category: 'financial' },
    ],
    lastUpdated: new Date().toISOString(),
};

// GET /api/threats
// Get current trending misinformation threats
router.get('/', async (_req, res) => {
    try {
        const now = Date.now();

        // Return cached if fresh
        if (cachedThreats && (now - cacheTimestamp) < CACHE_DURATION) {
            return res.json({ success: true, ...cachedThreats, cached: true });
        }

        console.log('  📡 Fetching AI-generated threats...');
        const threats = await generateThreats();

        cachedThreats = threats;
        cacheTimestamp = now;

        res.json({ success: true, ...threats, cached: false });
    } catch (error) {
        console.error('  ⚠️ Threats fetch failed, using fallback:', error.message);
        res.json({ success: true, ...fallbackThreats, fallback: true });
    }
});

// POST /api/threats/refresh
// Force refresh threats cache
router.post('/refresh', async (_req, res) => {
    try {
        console.log('  🔄 Force refreshing threats...');
        const threats = await generateThreats();
        cachedThreats = threats;
        cacheTimestamp = Date.now();
        res.json({ success: true, ...threats, cached: false });
    } catch (error) {
        console.error('  ❌ Refresh failed:', error.message);
        res.status(500).json({ error: 'Failed to refresh threats' });
    }
});

module.exports = router;
