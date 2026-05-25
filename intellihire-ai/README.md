# 🧠 IntelliHire AI — Backend API

> Spring Boot 4 REST API powering AI-driven resume screening, real-time WebSocket updates, and JWT-secured authentication.

---

## 📋 Overview

This is the backend service for the IntelliHire platform. It exposes a RESTful API for resume upload, AI-powered analysis via the Groq LLaMA 3.1 model, JWT authentication, and real-time WebSocket status broadcasting.

---

## 🛠️ Tech Stack

| Technology | Version | Purpose |
|---|---|---|
| Java | 17 | Language runtime |
| Spring Boot | 4.0.6 | Application framework |
| Spring Security | — | JWT-based stateless authentication |
| Spring Data JPA | — | ORM & repository abstraction |
| Hibernate | 7.2.x | JPA implementation |
| Spring WebSocket | — | Real-time status updates |
| PostgreSQL | — | Relational database |
| Groq API | LLaMA 3.1 8B | AI resume analysis engine |
| Apache PDFBox | 3.0.2 | PDF text extraction |
| JJWT | 0.12.6 | JWT token generation & validation |
| Lombok | — | Boilerplate code reduction |
| SpringDoc OpenAPI | 2.8.9 | Swagger API documentation |
| Maven Wrapper | — | Build tool (no global Maven install required) |

---

## 🚀 Getting Started

### Prerequisites

- **Java 17+** JDK installed
- **PostgreSQL** database (local or hosted — e.g., Supabase)
- **Groq API Key** from [console.groq.com](https://console.groq.com)

### Setup

**1. Configure the `.env` file** in the project root:

```env
groq.api.key=gsk_YOUR_GROQ_API_KEY_HERE
```

> The application's `main()` method automatically loads this file into system properties at startup. No third-party dotenv library is needed.

**2. Configure the database** in `src/main/resources/application.properties`:

```properties
spring.datasource.url=jdbc:postgresql://YOUR_HOST:5432/YOUR_DATABASE
spring.datasource.username=YOUR_USERNAME
spring.datasource.password=YOUR_PASSWORD
spring.jpa.hibernate.ddl-auto=update
```

**3. Run the application:**

```bash
# Linux / macOS
./mvnw spring-boot:run

# Windows PowerShell
.\mvnw spring-boot:run
```

The server starts at **http://localhost:8080**.

---

## 📡 API Endpoints

### Authentication (`/api/auth`)

| Method | Endpoint | Description | Auth Required |
|---|---|---|---|
| `POST` | `/api/auth/register` | Register a new user account | ❌ |
| `POST` | `/api/auth/login` | Login and receive a JWT token | ❌ |

**Request Body:**
```json
{
  "username": "recruiter1",
  "password": "password123",
  "role": "RECRUITER"
}
```

**Response:**
```json
{
  "token": "eyJhbGciOiJIUzI1NiJ9...",
  "username": "recruiter1",
  "role": "ROLE_RECRUITER"
}
```

### Resume Operations (`/api/resumes`)

All resume endpoints require `Authorization: Bearer <JWT_TOKEN>` header.

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/resumes` | Retrieve all resumes |
| `POST` | `/api/resumes/upload` | Upload a single resume PDF |
| `POST` | `/api/resumes/upload-bulk` | Upload multiple PDFs or ZIP archives |
| `GET` | `/api/resumes/{id}/interview-prep` | Generate 5 AI interview questions for a candidate |
| `GET` | `/api/resumes/{id}/email-draft?type=INVITATION` | Generate an interview invitation email |
| `GET` | `/api/resumes/{id}/email-draft?type=REJECTION` | Generate a polite rejection email |

**Single Upload (`multipart/form-data`):**

| Field | Type | Required | Description |
|---|---|---|---|
| `file` | File (PDF) | ✅ | Resume PDF file |
| `candidateName` | String | ✅ | Candidate's full name |
| `recruiterType` | String | ✅ | Target role (e.g., "Full Stack", "Frontend") |
| `jobDescription` | String | ❌ | Optional JD for ATS matching |

**Bulk Upload (`multipart/form-data`):**

| Field | Type | Required | Description |
|---|---|---|---|
| `files` | File[] (PDF/ZIP) | ✅ | One or more PDF or ZIP files |
| `recruiterType` | String | ✅ | Target role for all resumes |
| `jobDescription` | String | ❌ | Optional JD for ATS matching |

### Direct AI Analysis (`/api/ai`)

| Method | Endpoint | Description |
|---|---|---|
| `POST` | `/api/ai/analyze` | Analyze raw resume text directly |

### WebSocket

| Endpoint | Description |
|---|---|
| `ws://localhost:8080/ws-status` | Real-time resume status broadcasts |

**Status Lifecycle:**
```
PENDING → PROCESSING → COMPLETED (with score & analysis)
                     → FAILED (on error)
```

### Swagger Documentation

```
http://localhost:8080/swagger-ui.html
```

---

## 📂 Project Structure

```
intellihire-ai/
├── .env                                    # Groq API key (gitignored)
├── mvnw / mvnw.cmd                        # Maven wrapper
├── pom.xml                                # Dependencies & build config
└── src/
    ├── main/
    │   ├── java/com/sarthak/intellihire_ai/
    │   │   ├── IntellihireAiApplication.java    # Entry point + .env loader
    │   │   ├── config/
    │   │   │   ├── AsyncConfig.java             # Thread pool (5-10 threads)
    │   │   │   ├── StatusWebSocketHandler.java  # WebSocket session manager
    │   │   │   └── WebSocketConfig.java         # WebSocket endpoint config
    │   │   ├── controller/
    │   │   │   ├── AIController.java            # POST /api/ai/analyze
    │   │   │   ├── AuthController.java          # POST /api/auth/*
    │   │   │   └── ResumeController.java        # GET/POST /api/resumes/*
    │   │   ├── dto/
    │   │   │   ├── AuthRequest.java             # Login/register DTO
    │   │   │   ├── AuthResponse.java            # JWT response DTO
    │   │   │   └── ExtractedFile.java           # ZIP extraction DTO
    │   │   ├── entity/
    │   │   │   ├── Resume.java                  # Resume JPA entity (15+ fields)
    │   │   │   └── User.java                    # User entity (username, password, role)
    │   │   ├── repository/
    │   │   │   ├── ResumeRepository.java        # JpaRepository<Resume, Long>
    │   │   │   └── UserRepository.java          # JpaRepository<User, Long>
    │   │   ├── security/
    │   │   │   ├── JwtFilter.java               # OncePerRequestFilter for JWT
    │   │   │   ├── JwtUtil.java                 # Token generate/validate/extract
    │   │   │   └── SecurityConfig.java          # Filter chain, CORS, BCrypt
    │   │   └── service/
    │   │       ├── AIService.java               # Groq API client & response parser
    │   │       ├── AsyncResumeProcessor.java    # @Async pipeline + WebSocket notify
    │   │       ├── PDFService.java              # PDFBox text extraction
    │   │       ├── ResumeService.java           # Resume CRUD operations
    │   │       └── ZipService.java              # ZIP archive extraction
    │   └── resources/
    │       └── application.properties           # DB config, server port, API key
    └── test/                                    # Unit tests
```

---

## ⚙️ Configuration Reference

### Thread Pool (`AsyncConfig`)

| Property | Value | Description |
|---|---|---|
| Core Pool Size | `5` | Base number of active threads |
| Max Pool Size | `10` | Maximum threads under load |
| Queue Capacity | `100` | Buffered pending tasks |
| Thread Name Prefix | `AI-Thread-` | For log identification |

### Security

- **Password Encoding:** BCrypt
- **Session Policy:** Stateless (no server-side sessions)
- **Public Endpoints:** `/api/auth/**`, `/ws-status/**`, `/swagger-ui/**`
- **CORS Origin:** `http://localhost:5173`

### Database Schema (Auto-Generated)

**`resumes` table:**

| Column | Type | Description |
|---|---|---|
| `id` | BIGINT (PK) | Auto-generated ID |
| `candidate_name` | VARCHAR | Candidate's full name |
| `recruiter_type` | VARCHAR | Target role category |
| `resume_text` | VARCHAR(100000) | Extracted PDF text |
| `ai_analysis` | VARCHAR(100000) | Markdown analysis report |
| `score` | INTEGER | AI fit score (0-100) |
| `status` | VARCHAR | PENDING / PROCESSING / COMPLETED / FAILED |
| `thread_name` | VARCHAR | Processing thread identifier |
| `processing_time` | BIGINT | Processing duration (ms) |
| `email` | VARCHAR | Extracted candidate email |
| `phone` | VARCHAR | Extracted candidate phone |
| `experience_years` | INTEGER | Estimated years of experience |
| `skills` | TEXT | Comma-separated skill list |
| `job_description` | TEXT | Optional JD for matching |
| `missing_skills` | TEXT | Skills missing vs. JD |
| `strengths` | TEXT | AI-identified strengths |
| `weaknesses` | TEXT | AI-identified weaknesses |
| `suggested_improvements` | TEXT | Recommended improvements |
| `recommended_tech` | TEXT | Technologies to learn |

**`users` table:**

| Column | Type | Description |
|---|---|---|
| `id` | BIGINT (PK) | Auto-generated ID |
| `username` | VARCHAR (UNIQUE) | Login username |
| `password` | VARCHAR | BCrypt-hashed password |
| `role` | VARCHAR | `ROLE_RECRUITER` or `ROLE_ADMIN` |

---

## 🔒 Security Notes

- The `.env` file contains your Groq API key and is listed in `.gitignore` — **never commit it**.
- Database credentials in `application.properties` should ideally be moved to environment variables for production.
- JWT tokens expire based on the configured TTL in `JwtUtil.java`.

---

## 📄 License

Part of the [IntelliHire](https://github.com/sarthakk04/Intellihire) project. MIT License.
