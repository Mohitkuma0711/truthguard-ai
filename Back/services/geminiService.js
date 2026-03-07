const { GoogleGenerativeAI } = require('@google/generative-ai');
const Groq = require('groq-sdk');

// ── Initialize AI Clients ──
let geminiModel = null;
let groqClient = null;

function getAIClient() {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey || apiKey === 'your_gemini_api_key_here') {
    throw new Error('API_KEY is not configured. Add it to your .env file.');
  }

  // Detect key type
  if (apiKey.startsWith('AIza')) {
    if (!geminiModel) {
      const genAI = new GoogleGenerativeAI(apiKey);
      geminiModel = genAI.getGenerativeModel({ model: 'gemini-2.0-flash' });
    }
    return { type: 'gemini', client: geminiModel };
  } else if (apiKey.startsWith('gsk_')) {
    if (!groqClient) {
      groqClient = new Groq({ apiKey });
    }
    return { type: 'groq', client: groqClient };
  } else {
    throw new Error('Unknown API key format. Please provide a Gemini (AIza...) or Groq (gsk_...) key.');
  }
}

// ──────────────────────────────────────────
//  HELPER: GENERATE CONTENT (ABSTRACTED)
// ──────────────────────────────────────────
async function generateWithAI(prompt) {
  const { type, client } = getAIClient();

  if (type === 'gemini') {
    const result = await client.generateContent(prompt);
    return result.response.text();
  } else if (type === 'groq') {
    const chatCompletion = await client.chat.completions.create({
      messages: [{ role: 'user', content: prompt }],
      model: 'llama-3.3-70b-versatile',
      response_format: { type: 'json_object' },
    });
    return chatCompletion.choices[0].message.content;
  }
}

function parseJSON(text) {
  let cleaned = text.trim();
  if (cleaned.startsWith('```json')) cleaned = cleaned.slice(7);
  if (cleaned.startsWith('```')) cleaned = cleaned.slice(3);
  if (cleaned.endsWith('```')) cleaned = cleaned.slice(0, -3);
  cleaned = cleaned.trim();
  try {
    return JSON.parse(cleaned);
  } catch (e) {
    console.error('Failed to parse AI JSON:', cleaned);
    throw e;
  }
}

// ──────────────────────────────────────────
//  ANALYZE CONTENT FOR MISINFORMATION
// ──────────────────────────────────────────
async function analyzeContent(content, contentType = 'text') {
  const prompt = `You are TruthGuard AI, an expert misinformation detection system specialized in Indian context.

Analyze the following ${contentType} content for misinformation, fake news, and manipulative techniques.

CONTENT TO ANALYZE:
"""
${content}
"""

Respond in STRICT JSON format (no markdown, no code fences) with this exact structure:
{
  "overallScore": <number 0-100>,
  "fakeProbability": <number 0-100>,
  "biasLevel": "<LOW | MEDIUM | HIGH>",
  "trustScore": "<LOW | MEDIUM | HIGH>",
  "verdict": "<CREDIBLE | LIKELY_CREDIBLE | UNCERTAIN | LIKELY_FAKE | FAKE>",
  "summary": "<2-3 sentence analysis summary>",
  "manipulationTechniques": [
    {
      "technique": "<name>",
      "description": "<brief description>",
      "severity": "<LOW | MEDIUM | HIGH>"
    }
  ],
  "redFlags": ["<list of specific red flags found>"],
  "credibilitySignals": ["<list of any credibility indicators found>"],
  "sourceReliability": "<assessment of source>",
  "recommendation": "<what to do>",
  "educationalNote": "<brief explanation spotting manipulation techniques>"
}`;

  const text = await generateWithAI(prompt);
  return parseJSON(text);
}

// ──────────────────────────────────────────
//  GENERATE TRENDING THREATS
// ──────────────────────────────────────────
async function generateThreats() {
  const prompt = `You are TruthGuard AI. Generate a list of 5 trending misinformation threats in India. Respond in STRICT JSON only:
{
  "threats": [
    {
      "level": "<high | medium | low>",
      "title": "<threat headline>",
      "platform": "<WhatsApp | YouTube | Twitter | Facebook | Telegram | Instagram>",
      "shares": "<number with K or M suffix>",
      "timeAgo": "<e.g. 14 minutes ago>",
      "fakeProbability": <number 60-99>,
      "category": "<health | political | financial | social | deepfake>"
    }
  ],
  "lastUpdated": "<ISO timestamp>"
}`;

  const text = await generateWithAI(prompt);
  return parseJSON(text);
}

// ──────────────────────────────────────────
//  EDUCATIONAL CONTENT
// ──────────────────────────────────────────
async function getEducationalContent(topic) {
  const prompt = `You are TruthGuard AI's media literacy engine. Provide content about: "${topic}" in Indian context. Respond in STRICT JSON only:
{
  "topic": "${topic}",
  "title": "<engaging title>",
  "description": "<2-3 paragraph explanation>",
  "indianExamples": ["<3 real-world Indian examples>"],
  "howToSpot": ["<5 tips>"],
  "whatToDo": ["<3 steps>"],
  "quiz": {
    "question": "<a quiz question>",
    "options": ["<4 options>"],
    "correctIndex": <0-3>,
    "explanation": "<why correct>"
  }
}`;

  const text = await generateWithAI(prompt);
  return parseJSON(text);
}

// ──────────────────────────────────────────
//  DEEPFAKE VIDEO ANALYSIS
// ──────────────────────────────────────────
async function analyzeDeepfake(videoUrl, description = '') {
  const prompt = `You are TruthGuard AI, an expert deepfake detection system specialized in analyzing videos for AI-generated or manipulated content.

You are given the following information about a video:
- Video URL or source: ${videoUrl}
- User description: ${description || 'No description provided'}

Based on common deepfake indicators, analyze this video for potential manipulation. Consider:
1. Facial inconsistencies (unnatural blinking, lip-sync issues, skin texture anomalies)
2. Lighting and shadow inconsistencies
3. Audio-visual sync issues
4. Metadata anomalies (resolution changes, compression artifacts)
5. Background warping or morphing
6. Temporal inconsistencies (flickering, frame jumps)
7. Source credibility and context

Respond in STRICT JSON format (no markdown, no code fences) with this exact structure:
{
  "deepfakeScore": <number 0-100, 0=authentic, 100=definitely fake>,
  "verdict": "<AUTHENTIC | LIKELY_AUTHENTIC | UNCERTAIN | LIKELY_DEEPFAKE | DEEPFAKE>",
  "confidence": <number 0-100>,
  "summary": "<2-3 sentence summary of findings>",
  "indicators": [
    {
      "type": "<indicator name>",
      "description": "<what was detected>",
      "severity": "<LOW | MEDIUM | HIGH | CRITICAL>"
    }
  ],
  "facialAnalysis": {
    "lipSyncScore": <number 0-100>,
    "blinkPatternScore": <number 0-100>,
    "skinTextureScore": <number 0-100>,
    "overallFacialScore": <number 0-100>
  },
  "audioAnalysis": {
    "syncScore": <number 0-100>,
    "naturalness": <number 0-100>,
    "cloneDetection": <number 0-100>
  },
  "techniquesDetected": ["<list of AI generation techniques possibly used>"],
  "recommendation": "<what the user should do>",
  "educationalNote": "<brief explanation of deepfake indicators for media literacy>"
}`;

  const text = await generateWithAI(prompt);
  return parseJSON(text);
}

module.exports = {
  analyzeContent,
  generateThreats,
  getEducationalContent,
  analyzeDeepfake,
};
