<p align="center">
  <h1 align="center">🧠 IntelliHire AI</h1>
  <p align="center">
    <strong>AI-Powered Resume Screening & Talent Intelligence Platform</strong>
  </p>
  <p align="center">
    Built with Spring Boot 4 · React 19 · Groq LLaMA 3.1 · PostgreSQL · WebSockets
  </p>
</p>

---

## 📋 Overview

**IntelliHire AI** is a full-stack intelligent recruitment platform that automates resume screening using AI. Recruiters can upload individual or bulk resumes (PDF/ZIP), and the system automatically extracts text, sends it to the Groq AI API (LLaMA 3.1 8B), and returns a structured candidate analysis — including fit scores, skill mapping, strengths/weaknesses, and actionable recommendations.

The platform features **real-time status updates** via WebSockets, **JWT-secured authentication**, an **analytics dashboard**, and AI-powered tools for generating **custom interview questions** and **professional email drafts**.

---

## ✨ Key Features

| Feature | Description |
|---|---|
| **AI Resume Analysis** | Automated structured analysis using Groq LLaMA 3.1 — extracts name, email, phone, experience, skills, and computes a fit score out of 100 |
| **Single & Bulk Upload** | Upload individual PDFs or ZIP archives containing multiple resumes for batch processing |
| **Job Description Matching** | Optional JD input for ATS-style matching — computes a JD match score and identifies missing skills |
| **Real-Time Pipeline** | WebSocket-driven live status updates (PENDING → PROCESSING → COMPLETED/FAILED) |
| **Async Multi-Threaded Processing** | Configurable thread pool executor for parallel resume analysis |
| **JWT Authentication** | Secure registration & login with role-based access (RECRUITER / ADMIN) |
| **Interview Prep Generator** | AI generates 5 tailored technical interview questions with model answers per candidate |
| **Email Draft Generator** | AI drafts professional interview invitation or polite rejection emails |
| **Analytics Dashboard** | Visual KPIs — average score, score distribution, role breakdown charts |
| **Search & Filtering** | Client-side search by name/email/skills and experience-range filtering |
| **PDF Report Export** | One-click download of candidate analysis as a formatted PDF |
| **Swagger API Docs** | Auto-generated OpenAPI documentation at `/swagger-ui.html` |

---

## 🏗️ Architecture

```
┌─────────────────────────────────────────────────────────────┐
│                     React Frontend (Vite)                   │
│         http://localhost:5173                                │
│  ┌──────────┐ ┌──────────┐ ┌────────────┐ ┌──────────────┐ │
│  │LoginView │ │UploadForm│ │ResumeFeed  │ │ Analytics    │ │
│  │          │ │          │ │& ResumeCard│ │ Dashboard    │ │
│  └──────────┘ └──────────┘ └────────────┘ └──────────────┘ │
│         │            │              ▲               │       │
│         └────────────┴──── REST ────┴───────────────┘       │
│                            & WebSocket                      │
└──────────────────────────┬──────────────────────────────────┘
                           │
                           ▼
┌─────────────────────────────────────────────────────────────┐
│              Spring Boot 4 Backend API                      │
│         http://localhost:8080                                │
│                                                             │
│  ┌────────────┐  ┌───────────────┐  ┌───────────────────┐  │
│  │AuthController│ │ResumeController│ │  AIController     │  │
│  │  /api/auth  │ │ /api/resumes  │  │  /api/ai          │  │
│  └──────┬─────┘  └──────┬────────┘  └────────┬──────────┘  │
│         │               │                     │             │
│  ┌──────▼─────┐  ┌──────▼────────┐  ┌────────▼──────────┐  │
│  │ JwtFilter  │  │AsyncProcessor │  │   AIService       │  │
│  │ Security   │  │ (ThreadPool)  │  │  (Groq LLaMA 3.1) │  │
│  └────────────┘  └──────┬────────┘  └───────────────────┘  │
│                         │                                   │
│              ┌──────────▼──────────┐                        │
│              │ WebSocket Handler   │                        │
│              │  /ws-status         │                        │
│              └─────────────────────┘                        │
│                         │                                   │
│              ┌──────────▼──────────┐                        │
│              │  PostgreSQL (JPA)   │                        │
│              │  Supabase / Local   │                        │
│              └─────────────────────┘                        │
└─────────────────────────────────────────────────────────────┘
```

---

## 🛠️ Tech Stack

### Backend (`intellihire-ai/`)
| Technology | Purpose |
|---|---|
| Java 17 | Language runtime |
| Spring Boot 4.0.6 | Application framework |
| Spring Security | JWT-based authentication & authorization |
| Spring Data JPA + Hibernate | ORM & database access |
| Spring WebSocket | Real-time status broadcasting |
| PostgreSQL | Relational database (hosted on Supabase) |
| Groq API (LLaMA 3.1 8B) | AI-powered resume analysis |
| Apache PDFBox 3.0 | PDF text extraction |
| Lombok | Boilerplate reduction |
| SpringDoc OpenAPI | Swagger API documentation |

### Frontend (`intellihire-frontend/`)
| Technology | Purpose |
|---|---|
| React 19 | UI framework |
| Vite 8 | Build tool & dev server |
| Axios | HTTP client for REST API calls |
| WebSocket (native) | Real-time status updates |
| react-hot-toast | Toast notifications |
| jsPDF | Client-side PDF report generation |
| Vanilla CSS | Custom glassmorphic dark-mode design system |

---

## 🚀 Getting Started

### Prerequisites

- **Java 17+** (JDK)
- **Node.js 18+** and **npm**
- **PostgreSQL** database (or a Supabase project)
- **Groq API Key** — get one free at [console.groq.com](https://console.groq.com)

### 1. Clone the Repository

```bash
git clone https://github.com/sarthakk04/Intellihire.git
cd Intellihire
```

### 2. Backend Setup

```bash
cd intellihire-ai
```

**Configure environment variables** — create a `.env` file in the `intellihire-ai/` root:

```env
groq.api.key=gsk_YOUR_GROQ_API_KEY_HERE
```

**Configure database** — edit `src/main/resources/application.properties`:

```properties
spring.datasource.url=jdbc:postgresql://YOUR_HOST:5432/YOUR_DATABASE
spring.datasource.username=YOUR_USERNAME
spring.datasource.password=YOUR_PASSWORD
```

**Run the backend:**

```bash
./mvnw spring-boot:run
```

The API server starts at **http://localhost:8080**.

> **Windows note:** Use `.\mvnw` in PowerShell. The standard `mvn` command requires a global Maven installation.

### 3. Frontend Setup

```bash
cd intellihire-frontend
npm install
npm run dev
```

The development server starts at **http://localhost:5173**.

### 4. Open the Application

Navigate to **http://localhost:5173** in your browser. Register a new account and start uploading resumes!

---

## 📡 API Reference

### Authentication

| Method | Endpoint | Description | Auth |
|---|---|---|---|
| `POST` | `/api/auth/register` | Register a new user | ❌ |
| `POST` | `/api/auth/login` | Login and receive JWT token | ❌ |

**Request body** (both endpoints):
```json
{
  "username": "recruiter1",
  "password": "securepassword",
  "role": "RECRUITER"
}
```

### Resume Operations

| Method | Endpoint | Description | Auth |
|---|---|---|---|
| `GET` | `/api/resumes` | List all resumes | ✅ JWT |
| `POST` | `/api/resumes/upload` | Upload a single resume PDF | ✅ JWT |
| `POST` | `/api/resumes/upload-bulk` | Upload multiple PDFs or ZIP files | ✅ JWT |
| `GET` | `/api/resumes/{id}/interview-prep` | Generate AI interview questions | ✅ JWT |
| `GET` | `/api/resumes/{id}/email-draft?type=INVITATION` | Generate email draft | ✅ JWT |

### AI Analysis

| Method | Endpoint | Description | Auth |
|---|---|---|---|
| `POST` | `/api/ai/analyze` | Direct resume analysis | ✅ JWT |

### WebSocket

| Endpoint | Description |
|---|---|
| `ws://localhost:8080/ws-status` | Real-time resume processing status broadcasts |

### Swagger UI

Interactive API documentation is available at:
```
http://localhost:8080/swagger-ui.html
```

---

## 📂 Project Structure

```
Intellihire/
├── intellihire-ai/                    # Spring Boot Backend
│   ├── .env                           # Environment variables (Groq API key)
│   ├── mvnw / mvnw.cmd               # Maven wrapper scripts
│   ├── pom.xml                        # Maven dependencies
│   └── src/main/java/com/sarthak/intellihire_ai/
│       ├── IntellihireAiApplication.java   # Entry point (.env loader)
│       ├── config/
│       │   ├── AsyncConfig.java            # Thread pool configuration
│       │   ├── StatusWebSocketHandler.java # WebSocket session manager
│       │   └── WebSocketConfig.java        # WebSocket endpoint registration
│       ├── controller/
│       │   ├── AIController.java           # Direct AI analysis endpoint
│       │   ├── AuthController.java         # Login & registration
│       │   └── ResumeController.java       # Resume CRUD & upload
│       ├── dto/
│       │   ├── AuthRequest.java            # Login/register request DTO
│       │   ├── AuthResponse.java           # JWT token response DTO
│       │   └── ExtractedFile.java          # Extracted PDF file DTO
│       ├── entity/
│       │   ├── Resume.java                 # Resume JPA entity
│       │   └── User.java                   # User JPA entity
│       ├── repository/                     # Spring Data JPA repositories
│       ├── security/
│       │   ├── JwtFilter.java              # JWT authentication filter
│       │   ├── JwtUtil.java                # JWT token utility
│       │   └── SecurityConfig.java         # Spring Security configuration
│       └── service/
│           ├── AIService.java              # Groq API integration
│           ├── AsyncResumeProcessor.java   # Async resume processing pipeline
│           ├── PDFService.java             # PDF text extraction
│           ├── ResumeService.java          # Resume data access
│           └── ZipService.java             # ZIP file extraction
│
├── intellihire-frontend/              # React Frontend
│   ├── index.html                     # HTML entry point
│   ├── package.json                   # NPM dependencies
│   ├── vite.config.js                 # Vite configuration
│   └── src/
│       ├── App.jsx                    # Main application component
│       ├── App.css                    # Global stylesheet (dark mode design system)
│       ├── components/
│       │   ├── AnalyticsDashboard.jsx # Analytics KPIs & charts
│       │   ├── LoginView.jsx          # Authentication form
│       │   ├── PageHeader.jsx         # Hero header section
│       │   ├── ResumeActionsModal.jsx # Interview prep & email generator modal
│       │   ├── ResumeCard.jsx         # Individual resume display card
│       │   ├── ResumeFeed.jsx         # Resume list container
│       │   ├── ResumeSummary.jsx      # Pipeline status summary
│       │   └── ResumeUploadForm.jsx   # Single & bulk upload form
│       └── utils/
│           ├── resume.js              # Sorting & counting utilities
│           └── textParser.jsx         # Markdown-to-JSX rendering utility
│
└── README.md                          # This file
```

---

## ⚙️ Configuration

### Thread Pool (Async Processing)

The backend uses a configurable `ThreadPoolTaskExecutor` for parallel resume processing:

| Parameter | Value | Description |
|---|---|---|
| Core Pool Size | 5 | Minimum active threads |
| Max Pool Size | 10 | Maximum threads under load |
| Queue Capacity | 100 | Pending tasks before rejection |
| Thread Prefix | `AI-Thread-` | Thread naming for debugging |

### Environment Variables

| Variable | Description |
|---|---|
| `groq.api.key` | Your Groq API key for LLaMA 3.1 access |

### Application Properties

| Property | Default | Description |
|---|---|---|
| `server.port` | `8080` | Backend server port |
| `spring.datasource.url` | — | PostgreSQL connection URL |
| `spring.datasource.username` | — | Database username |
| `spring.datasource.password` | — | Database password |
| `spring.jpa.hibernate.ddl-auto` | `update` | Schema auto-migration strategy |

---

## 🤝 Contributing

1. Fork the repository
2. Create a feature branch (`git checkout -b feature/amazing-feature`)
3. Commit your changes (`git commit -m 'Add amazing feature'`)
4. Push to the branch (`git push origin feature/amazing-feature`)
5. Open a Pull Request

---

## 📄 License

This project is open source and available under the [MIT License](LICENSE).

---

## 👤 Author

**Sarthak Shinde**
- GitHub: [@sarthakk04](https://github.com/sarthakk04)
- Email: shindesarthakk04@gmail.com

---

<p align="center">
  Built with ❤️ using Spring Boot, React & Groq AI
</p>
