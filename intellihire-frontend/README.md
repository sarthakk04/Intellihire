# 🎨 IntelliHire Frontend

> Premium glassmorphic React dashboard for AI-powered resume screening and talent intelligence.

---

## 📋 Overview

This is the frontend client for the **IntelliHire AI** platform. Built with React 19 and Vite, it provides a premium dark-mode interface for recruiters to upload resumes, monitor real-time AI processing, explore analytics, and leverage AI-generated interview prep and email templates.

---

## 🛠️ Tech Stack

| Technology | Version | Purpose |
|---|---|---|
| React | 19.2.x | Component-based UI framework |
| Vite | 8.x | Lightning-fast build tool & dev server |
| Axios | 1.16.x | HTTP client for REST API communication |
| WebSocket (native) | — | Real-time status updates from backend |
| react-hot-toast | 2.6.x | Elegant toast notifications |
| jsPDF | 4.2.x | Client-side PDF report generation |
| Vanilla CSS | — | Custom glassmorphic dark-mode design system |

---

## 🚀 Getting Started

### Prerequisites

- **Node.js 18+** and **npm**
- Backend server running at `http://localhost:8080` (see [backend README](../intellihire-ai/README.md))

### Setup

```bash
# Install dependencies
npm install

# Start the development server
npm run dev
```

The app launches at **http://localhost:5173** with Hot Module Replacement (HMR) enabled.

### Build for Production

```bash
npm run build
npm run preview    # Preview the production build
```

---

## ✨ Features

### 🔐 Authentication
- **Login & Registration** with JWT-based security
- Role-based access: `RECRUITER` and `ADMIN`
- Persistent sessions via `localStorage`
- Automatic token injection in all API requests via Axios interceptors

### 📤 Resume Upload
- **Single Upload** — Enter candidate name, select target role, attach a PDF
- **Bulk Upload** — Drag-and-drop multiple PDFs or ZIP archives
- **Job Description** — Optional JD input for ATS-style match scoring
- **Custom Roles** — Predefined roles (Frontend, Backend, Full Stack, etc.) or enter a custom role

### ⚡ Real-Time Pipeline
- **WebSocket connection** to `ws://localhost:8080/ws-status`
- Live status transitions: `PENDING → PROCESSING → COMPLETED / FAILED`
- Auto-reconnect on connection loss (5-second retry)
- Toast notifications on completion or failure
- 30-second polling fallback for reliability

### 📊 Resume Cards
- Structured display of AI analysis results:
  - Candidate demographics (name, email, phone, experience)
  - Color-coded fit score badge (green ≥80, yellow ≥60, red <60)
  - Skill pills with matched and missing skill tags
  - Processing thread name and duration metrics
- **Parsed Markdown rendering** — AI responses display as clean formatted text with proper headings, lists, and bold elements
- **PDF Export** — Download individual analysis reports as PDF

### 📈 Analytics Dashboard
- **Average Score KPI** with gauge bar
- **Score Distribution** — visual breakdown across score ranges
- **Role Pipeline** — bar chart of resumes per target role
- **Completion Metrics** — total processed, success rate, pass rate

### 🤖 Smart AI Actions Modal
- **Interview Prep** — AI generates 5 tailored technical questions with model answers
- **Email Templates** — AI drafts professional invitation or rejection emails
- Copy-to-clipboard functionality
- Rich markdown rendering for all AI-generated content

### 🔍 Search & Filtering
- Client-side text search across candidate name, email, skills, and target role
- Experience range filter: Entry Level (0-2), Mid-Weight (3-5), Senior (6+)

---

## 📂 Project Structure

```
intellihire-frontend/
├── index.html                      # HTML entry point
├── package.json                    # Dependencies & scripts
├── vite.config.js                  # Vite config with React plugin
├── eslint.config.js                # ESLint configuration
├── public/                         # Static assets
└── src/
    ├── main.jsx                    # React DOM render entry
    ├── App.jsx                     # Root component (routing, state, WebSocket)
    ├── App.css                     # Complete design system (1200+ lines)
    │
    ├── components/
    │   ├── AnalyticsDashboard.jsx  # KPI cards, score distribution, role charts
    │   ├── LoginView.jsx           # Authentication form (login/register toggle)
    │   ├── PageHeader.jsx          # Hero section with app branding
    │   ├── ResumeActionsModal.jsx  # Interview prep & email generator modal
    │   ├── ResumeCard.jsx          # Individual resume display with AI analysis
    │   ├── ResumeFeed.jsx          # Resume list container with empty state
    │   ├── ResumeSummary.jsx       # Pipeline status count cards
    │   └── ResumeUploadForm.jsx    # Single & bulk upload form with drag-and-drop
    │
    └── utils/
        ├── resume.js               # Sorting (newest-first) & status counting
        └── textParser.jsx          # Markdown-to-JSX rendering utility
```

---

## 🎨 Design System

The application uses a custom **glassmorphic dark-mode** design system built entirely with vanilla CSS:

| Token | Description |
|---|---|
| **Background** | Deep navy (`rgba(11, 18, 32)`) with blur overlays |
| **Cards** | Semi-transparent glass panels with `backdrop-filter: blur(20px)` |
| **Primary** | Blue gradient (`#3b82f6` → `#2563eb` → `#0ea5e9`) |
| **Success** | Emerald (`#10b981`) |
| **Warning** | Amber (`#f59e0b`) |
| **Danger** | Red (`#ef4444`) |
| **Text** | Light slate scale (`#f8fbff` → `#9fb0c8` → `#64748b`) |
| **Borders** | Subtle white-alpha borders (`rgba(148, 163, 184, 0.16)`) |
| **Shadows** | Deep layered shadows (`0 24px 60px rgba(2, 8, 23, 0.38)`) |
| **Animations** | Fade-in, scale-up, spinner, and hover micro-interactions |
| **Border Radius** | Consistent rounded corners (16px–28px) |

### Key Visual Patterns
- **Ambient gradients** — Blurred colored orbs in the background
- **Pill badges** — Rounded indicators for status, score, skills
- **Glassmorphic cards** — Frosted glass effect with border highlights
- **Micro-animations** — Hover lifts, fade-ins, scale transitions

---

## ⚙️ Configuration

### API Base URL

The backend API URL is configured in `App.jsx`:

```javascript
const API_BASE_URL = "http://localhost:8080/api/resumes";
```

### WebSocket URL

```javascript
const wsUrl = "ws://localhost:8080/ws-status";
```

For production, update these to your deployed backend URL.

---

## 📜 Available Scripts

| Script | Command | Description |
|---|---|---|
| Dev Server | `npm run dev` | Start Vite dev server with HMR |
| Build | `npm run build` | Production build to `dist/` |
| Preview | `npm run preview` | Preview the production build |
| Lint | `npm run lint` | Run ESLint checks |

---

## 📄 License

Part of the [IntelliHire](https://github.com/sarthakk04/Intellihire) project. MIT License.
