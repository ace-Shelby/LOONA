# LOONA 🚀

> "Describe your product once. Get everything you need to launch it."

LOONA is an AI-powered workspace that turns your rough startup idea into a comprehensive, ready-to-execute launch package. Simply describe what you are building, who it's for, and your goals, and LOONA's intelligent pipeline will generate your strategy, branding, landing page copy, marketing campaigns, SEO strategy, and pitch deck.

---

## 🌟 Features

- **Brainstorming & Strategy:** Defines your core problem statement, unique value proposition, business model, and pricing.
- **Brand Kit Generation:** Instantly creates a memorable startup name, tagline, brand story, and a stunning color palette with typography suggestions.
- **Landing Page Copy:** Generates conversion-optimized hero sections, features, benefits, FAQs, and testimonials.
- **Multi-channel Marketing:** Writes platform-native copy for Instagram, Twitter (X), LinkedIn, TikTok, and Reddit, along with paid ad variations and an email sequence.
- **SEO & Technical Content:** Builds out keyword clusters, meta data, content ideas, and competitor gap analysis.
- **Investor Pitch Deck:** Structures your narrative into slide-by-slide bullet points, ready to export and present.

---

## 🛠 Tech Stack

LOONA is built with a modern, high-performance stack:

### Frontend
- **React + Vite:** Fast, modern UI development.
- **Tailwind CSS / Vanilla CSS:** Custom "warm sunrise" glassmorphism design system.
- **Lucide React:** Beautiful, consistent iconography.

### Backend
- **Bun + Hono:** Blazing fast runtime and lightweight web framework.
- **LangChain / LangGraph:** Intelligent AI orchestration and pipeline management.
- **Google Gemini (Gemini 1.5 Flash):** The core AI engine powering the generation.
- **Supabase:** PostgreSQL database, authentication, and history storage.

---

## 🚀 Getting Started (Local Development)

### Prerequisites
- [Node.js](https://nodejs.org/) & npm
- [Bun](https://bun.sh/)
- A [Supabase](https://supabase.com/) project
- A [Google AI Studio (Gemini)](https://aistudio.google.com/) API Key

### 1. Clone the repository
```bash
git clone https://github.com/ace-Shelby/LOONA.git
cd LOONA
```

### 2. Backend Setup
```bash
cd backend
bun install
```
Create a `.env` file in the `backend` directory:
```env
SUPABASE_URL=your_supabase_url
SUPABASE_PUBLISHABLE_KEY=your_supabase_anon_key
SUPABASE_SECRET_KEY=your_supabase_service_role_key
SUPABASE_JWKS_URL=your_supabase_jwks_url
GOOGLE_GENERATIVE_AI_API_KEY=your_gemini_api_key
PORT=3000
```
Run the backend:
```bash
bun run dev
```

### 3. Frontend Setup
```bash
cd ../frontend
npm install
```
Create a `.env` file in the `frontend` directory:
```env
VITE_SUPABASE_URL=your_supabase_url
VITE_SUPABASE_ANON_KEY=your_supabase_anon_key
```
Run the frontend:
```bash
npm run dev
```
Open `http://localhost:5174` in your browser.

---

## 🤝 Credits & Team

LOONA was brought to life by this incredible team:

- **@hharryy (hharryy)**
- **Ritik Rikhi**
- **Ashutosh Yadav**
- **Bhoomika Chauhan**

---

## 📄 License

This project is open-sourced under the MIT License.
