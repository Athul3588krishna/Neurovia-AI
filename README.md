# Neurovia AI: Multimodal Mental Wellness Assessment and AI Counselling Platform

> **IMPORTANT MEDICAL DISCLAIMER**:  
> **Neurovia AI DOES NOT diagnose mental illness or provide medical psychiatric treatment.**  
> This platform provides AI-assisted mental wellness self-assessment, emotional risk estimation, acoustic voice stress feedback, and supportive AI counselling. It is designed solely for informational and wellness self-awareness purposes. If you or someone you know is in crisis, please seek immediate help from a certified medical professional or contact emergency helplines.

---

## 🌟 Overview

**Neurovia AI** is a production-grade, multimodal AI platform designed to evaluate emotional well-being using four complementary data streams:
1. **Psychometric Behaviour Assessment**: Clinical self-report questionnaires (PHQ-9 / GAD-7 adapted).
2. **Facial Emotion Recognition**: Real-time facial expression analysis and emotional valence tracking.
3. **Voice Stress Analysis**: Acoustic speech signal analysis (pitch variance, jitter, shimmer, RMS energy).
4. **AI Counselling Chat**: Empathetic, real-time streaming conversational assistance powered by Google Gemini LLM with safety guardrails.

A centralized **Unified Severity Engine** fuses these modalities to calculate a composite Wellness Index score and categorize risk levels (Minimal, Mild, Moderate, Severe), providing actionable wellness recommendations and automated emergency crisis intervention protocols.

---

## 📸 Screenshots

### Landing Page
![Neurovia AI Landing Page](docs/screenshots/landing.png)

### Login Page
![Neurovia AI Login Page](docs/screenshots/login.png)

### Wellness Intelligence Dashboard
![Neurovia AI Dashboard](docs/screenshots/dashboard.png)

### AI Counsellor Chat (Malayalam & English)
![Neurovia AI Counsellor Chat](docs/screenshots/chat.png)

### Psychometric Behavioral Assessment
![Neurovia AI Behavioral Assessment](docs/screenshots/behavioral.png)

### Assessment Result & Recommendations
![Neurovia AI Assessment Report](docs/screenshots/behavioral_report.png)

---

## 🛠️ Tech Stack

### Frontend
- **Framework**: React 19 + Vite
- **Styling**: Tailwind CSS + Custom Glassmorphism UI
- **Animations**: Framer Motion
- **Routing**: React Router DOM (v7)
- **Data Visualization**: Recharts
- **Form Management**: React Hook Form
- **Computer Vision**: face-api.js (TinyFaceDetector + FaceExpressionNet)

### Backend
- **Framework**: FastAPI (Python 3.11+)
- **Async Runtime**: Uvicorn
- **Security**: JWT (OAuth2 with Password Bearer), Bcrypt
- **Database Driver**: Motor (Async MongoDB Driver)

### Database
- **Primary Database**: MongoDB Atlas / Local MongoDB

### AI / ML & Signal Processing
- **LLM**: Google Gemini API (`google-genai`)
- **Acoustic Signal Processing**: NumPy, SoundFile

---

## 🏗️ Clean Architecture & Project Structure

```
Neurovia-AI/
├── frontend/             # React 18 SPA UI with Tailwind CSS Glassmorphism
├── backend/              # FastAPI Async Micro-service REST APIs & SSE endpoints
│   ├── app/              # Clean Architecture (API, Core, Services, Repositories, Schemas)
│   └── ml_models/        # Pre-trained ML weights & feature extractors
└── README.md
```

---

## 🚀 Getting Started

### Prerequisites
- Node.js (v18+) & npm
- Python (v3.10+)
- MongoDB (Local or MongoDB Atlas connection string)
- Google Gemini API Key

---

## 📜 License
This project is developed for educational and MCA Final Year Project research purposes.
