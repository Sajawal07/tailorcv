# TailorCV

**Beat the ATS. Land the Interview.**

AI-powered resume tailoring web application. Upload or paste your resume, add a job description, and get an ATS-optimized tailored resume in seconds.

## Features

- **AI-Powered Tailoring** — Uses Groq (llama-3.3-70b-versatile) to rewrite resumes for specific job descriptions
- **ATS Score Checker** — Instant match score with missing/added keyword analysis
- **One-Click PDF Export** — Download tailored resumes as professional PDFs
- **Resume History** — Save and manage all your tailored resumes
- **Free Tier** — 5 tailorings per month (no credit card required)

## Tech Stack

| Layer | Technology |
|-------|-----------|
| Frontend | React.js + Tailwind CSS |
| Backend/DB | Supabase |
| AI | Groq API (llama-3.3-70b-versatile) |
| PDF Export | jsPDF + html2canvas |
| Resume Parsing | pdfjs-dist (browser) + pdf-parse (serverless) |
| State | Zustand |
| Routing | React Router v6 |
| Animations | Framer Motion |
| Hosting | Vercel |

## Getting Started

### Prerequisites

- Node.js 18+
- A [Supabase](https://supabase.com) project
- A [Groq](https://console.groq.com) API key (free)

### 1. Clone & Install

```bash
git clone <your-repo-url>
cd tailorcv
npm install
```

### 2. Environment Variables

Copy the example env file and fill in your keys:

```bash
cp .env.example .env
```

```env
REACT_APP_SUPABASE_URL=your_supabase_url
REACT_APP_SUPABASE_ANON_KEY=your_supabase_anon_key

# Server-side ONLY — set in Vercel dashboard (never REACT_APP_)
GROQ_API_KEY=your_groq_api_key
```

> **Security:** The Groq API key must **never** use the `REACT_APP_` prefix. It lives only in `api/tailor-resume.js` via `process.env.GROQ_API_KEY`. The browser calls `/api/tailor-resume`, not Groq directly.

### 3. Supabase Setup

A Supabase project **TailorCV** is configured for `muhammadsajawal070@gmail.com` (region: `ap-south-1`). Schema is already applied via migration.

1. Enable **Email/Password** auth under Authentication → Providers
2. Enable **Google OAuth** under Authentication → Providers (add your Google Client ID/Secret)
3. Add your site URL to Authentication → URL Configuration:
   - Site URL: `http://localhost:5173` (dev) or your Vercel URL (prod)
   - Redirect URLs: `http://localhost:5173/dashboard`, `https://your-app.vercel.app/dashboard`

### 4. Run Locally

**Frontend only** (no AI tailoring — API routes need Vercel):

```bash
npm run dev
```

**Full stack** (frontend + `/api/tailor-resume`):

```bash
npm run dev:full
```

Open [http://localhost:5173](http://localhost:5173) (or the port `vercel dev` prints).

### 5. Deploy to Vercel

```bash
npx vercel
```

Add environment variables in the Vercel dashboard:

| Variable | Where |
|----------|-------|
| `REACT_APP_SUPABASE_URL` | Frontend |
| `REACT_APP_SUPABASE_ANON_KEY` | Frontend |
| `GROQ_API_KEY` | Server only (no `REACT_APP_` prefix) |

## Project Structure

```
api/
├── tailor-resume.js   # Serverless — Groq key stays here (hidden)
└── parse-pdf.js       # Serverless PDF parsing fallback
src/
├── components/
│   ├── ui/          # Button, Card, Badge, Modal, Toast
│   ├── layout/      # Navbar, Footer, Sidebar
│   └── resume/      # ResumeEditor, MatchScore, KeywordBadge
├── pages/           # Landing, Login, Signup, Dashboard, Tailor, History, Settings
├── services/        # groqService, supabaseClient, pdfService, resumeParser
├── store/           # Zustand store
├── hooks/           # useAuth, useResume
└── utils/           # promptBuilder, helpers
```

## Free Tier Limits

- Free users get **5 tailorings per month**
- Usage tracked in `users.tailoring_count` (resets monthly)
- Upgrade modal shown when limit reached

## API Keys

| Service | Where to get |
|---------|-------------|
| Supabase URL & Anon Key | Supabase Dashboard → Settings → API |
| Groq API Key | [console.groq.com](https://console.groq.com) → set as `GROQ_API_KEY` in Vercel only |

## Security

```
Browser  →  POST /api/tailor-resume  →  Groq API (key on server)
                ↑
         No API key in JS bundle
```

## License

MIT
