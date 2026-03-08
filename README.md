# 🛡️ TruthGuard AI

**AI-powered misinformation detection platform built for India.**

TruthGuard combines Google Gemini AI with real-time threat intelligence to help users identify fake news, deepfakes, and manipulative propaganda — with a focus on the Indian information landscape.

![TruthGuard](https://img.shields.io/badge/TruthGuard-AI%20Powered-00ff88?style=for-the-badge)
![React](https://img.shields.io/badge/React-19-61DAFB?style=flat-square&logo=react)
![Express](https://img.shields.io/badge/Express-5-000000?style=flat-square&logo=express)
![Gemini](https://img.shields.io/badge/Gemini-2.0--flash-4285F4?style=flat-square&logo=google)
![TypeScript](https://img.shields.io/badge/TypeScript-5.9-3178C6?style=flat-square&logo=typescript)

---

## ✨ Features

### 🔍 Content Analysis
Paste any text and get an instant AI-powered breakdown — fake probability score, bias level, trust score, manipulation techniques detected, and a clear verdict.

### 🎭 Deepfake Video Detection
Analyze videos for AI-generated content. Detects facial inconsistencies, lip-sync issues, lighting anomalies, audio cloning, and metadata problems.

### 📡 Real-Time Threat Intelligence
Live feed of trending misinformation across WhatsApp, YouTube, Twitter, Facebook, Telegram, and Instagram — categorized by threat level.

### 📚 Educational Hub
10 interactive modules covering manipulation techniques like emotional manipulation, source spoofing, deepfakes, statistical deception, astroturfing, and more — each with real Indian examples and quizzes.

### 🌐 Multi-Language Support
Available in **English**, **Hindi** (हिन्दी), **Tamil** (தமிழ்), **Telugu** (తెలుగు), **Bengali** (বাংলা), and **Marathi** (मराठी).

### 🎨 Interactive UI
- Custom animated robot cursor
- Canvas-based liquid background & pixel shield animations
- Magnetic buttons and parallax effects
- Dark / Light theme toggle

---

## 🛠️ Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React 19, TypeScript, Vite 7 |
| Backend | Express 5, Node.js |
| AI | Google Gemini 2.0-flash (primary), Groq LLaMA 3.3-70b (fallback) |
| Styling | Custom CSS with Canvas animations |

---

## 📡 API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| `POST` | `/api/analyze` | Analyze text for misinformation |
| `POST` | `/api/analyze/url` | Analyze a URL |
| `POST` | `/api/deepfake` | Deepfake video detection |
| `GET` | `/api/threats` | Trending misinformation threats |
| `POST` | `/api/threats/refresh` | Force-refresh threat cache |
| `GET` | `/api/educate` | List educational topics |
| `GET` | `/api/educate/:topic` | Get topic content + quiz |
| `GET` | `/api/health` | Health check |

---

## 🚀 Getting Started

### Prerequisites
- Node.js 18+
- A [Google Gemini API key](https://aistudio.google.com/apikey)

### 1. Clone the repo

```bash
git clone https://github.com/Mohitkuma0711/truthguard-ai.git
cd truthguard-ai
```

### 2. Setup the backend

```bash
cd Back
npm install
```

Create a `.env` file in the `Back/` directory:

```env
GEMINI_API_KEY=your_gemini_api_key_here
PORT=5000
```

Start the server:

```bash
npm run dev
```

### 3. Setup the frontend

```bash
cd front
npm install
npm run dev
```

The app will be running at **http://localhost:5173** with the API at **http://localhost:5000**.

---

## 📁 Project Structure

```
truthguard/
├── Back/
│   ├── server.js              # Express server & middleware
│   ├── routes/
│   │   ├── analyze.js         # Text & URL analysis
│   │   ├── deepfake.js        # Deepfake video detection
│   │   ├── educate.js         # Educational content
│   │   └── threats.js         # Threat intelligence
│   └── services/
│       └── geminiService.js   # Gemini & Groq AI integration
├── front/
│   ├── src/
│   │   ├── App.tsx            # Main app component
│   │   ├── translations.ts   # Multi-language support
│   │   ├── index.css          # Styles & animations
│   │   └── main.tsx           # Entry point
│   └── vite.config.ts
└── README.md
```

---

## 📄 License

ISC
