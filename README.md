# TSP Pilot Assistant

An **agentic conversational AI assistant** for piloting TSP (Triple Super Phosphate) production operations. Built for the **OCP Industrial AI Hackathon 2025**.

![Next.js](https://img.shields.io/badge/Next.js-15.5.6-black?logo=next.js)
![TypeScript](https://img.shields.io/badge/TypeScript-5.0-blue?logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind-4.0-38B2AC?logo=tailwind-css)
![Python](https://img.shields.io/badge/Python-3.x-blue?logo=python)

## 🎯 Project Overview

This platform enables operators to interact with TSP process data using **natural language**. It provides:

- **Real-time KPI monitoring** (P2O5, acidité libre, granulométrie, humidité, température)
- **Anomaly detection** on sensor feeds and lab analyses
- **Safe, actionable recommendations** with impact analysis, risk assessment, and procedure references
- **Trend visualization** and interactive dashboards
- **RAG-powered knowledge base** with citations from TSP procedures and logigrammes
- **AI-powered conversational interface** with intent detection and contextual responses

### Demo Scenario
> *"Pourquoi le rendement baisse depuis 30 min ?"*
> 
> The assistant computes 30-min KPIs, detects drift in acid debit and rise in bouillie temperature, proposes 2-3 corrective actions, and visualizes trends.

---

## 🏗️ Tech Stack

### Frontend
|       Layer        |              Technology                |
|--------------------|----------------------------------------|
| **Framework**      | Next.js 15 (App Router, Turbopack)     |
| **Language**       | TypeScript                             |
| **Styling**        | Tailwind CSS 4, shadcn/ui              |
| **Authentication** | Auth.js (NextAuth) v5 with Credentials |
| **Database**       | SQLite + Drizzle ORM                   |
| **Charts**         | Recharts                               |
| **State**          | React Hooks                            |
| **i18n**           | Custom language provider (EN/FR)       |
| **AI SDK**         | Vercel AI SDK                          |

### Backend (AI Model)
|       Layer        |              Technology                |
|--------------------|----------------------------------------|
| **Framework**      | FastAPI                                |
| **Language**       | Python 3.x                             |
| **Vector DB**      | ChromaDB                               |
| **Embeddings**     | Custom embeddings pipeline             |
| **LLM**            | Configurable LLM integration           |

---

## 📁 Project Structure

```
next-ai/
├── app/
│   ├── (auth)/                     # Protected routes (require login)
│   │   ├── dashboard/
│   │   │   ├── page.tsx            # Dashboard home
│   │   │   ├── overview/           # Main dashboard overview
│   │   │   ├── line-d/             # Line 107D view
│   │   │   ├── line-e/             # Line 107E view
│   │   │   ├── line-f/             # Line 107F view
│   │   │   └── models/             # AI models interface
│   │   └── layout.tsx              # Sidebar + Navbar layout
│   ├── (public)/                   # Public routes
│   │   ├── page.tsx                # Landing page
│   │   ├── layout.tsx              # Public layout
│   │   ├── login/                  # Login page
│   │   └── register/               # Registration page
│   ├── api/
│   │   └── auth/                   # Auth.js API routes
│   ├── favicon.ico
│   ├── globals.css
│   └── layout.tsx                  # Root layout
│
├── components/
│   ├── ai-elements/                # AI conversation components
│   │   ├── conversation.tsx        # Chat conversation container
│   │   ├── loader.tsx              # Loading states
│   │   ├── message.tsx             # Chat message component
│   │   ├── prompt-input.tsx        # User input field
│   │   ├── reasoning.tsx           # AI reasoning display
│   │   ├── shimmer.tsx             # Loading shimmer effect
│   │   └── suggestion.tsx          # Suggested prompts
│   ├── dashboard/                  # Dashboard page components
│   │   ├── line-page.tsx           # Line page layout
│   │   ├── line-page-new.tsx       # Updated line page
│   │   ├── model-page.tsx          # AI model page
│   │   ├── overview-page.tsx       # Overview dashboard
│   │   └── line/                   # Line-specific components
│   │       ├── index.ts
│   │       ├── chart-configs.ts    # Chart configurations
│   │       ├── granulometry-progress.tsx
│   │       ├── line-header.tsx
│   │       ├── quick-stats.tsx
│   │       ├── shared-components.tsx
│   │       ├── stat-card.tsx
│   │       └── tabs/               # Tab components
│   ├── landing/                    # Landing page components
│   │   ├── landing-about.tsx
│   │   ├── landing-contact.tsx
│   │   ├── landing-hero.tsx
│   │   ├── landing-navbar.tsx
│   │   └── landing-team.tsx
│   ├── login-register/             # Auth form components
│   │   ├── login-form.tsx
│   │   ├── login-hero-panel.tsx
│   │   ├── register-form.tsx
│   │   ├── register-form-fields.tsx
│   │   └── register-hero-panel.tsx
│   ├── providers/                  # Context providers
│   │   ├── AuthProvider.tsx        # Authentication context
│   │   ├── LayoutWrapper.tsx       # Layout wrapper
│   │   └── ThemeProvider.tsx       # Theme context
│   ├── ui/                         # shadcn/ui components (36 components)
│   │   ├── alert-dialog.tsx
│   │   ├── avatar.tsx
│   │   ├── button.tsx
│   │   ├── card.tsx
│   │   ├── chart.tsx
│   │   ├── dialog.tsx
│   │   ├── dropdown-menu.tsx
│   │   ├── form.tsx
│   │   ├── input.tsx
│   │   ├── select.tsx
│   │   ├── sidebar.tsx
│   │   ├── tabs.tsx
│   │   └── ... (and more)
│   ├── AppSideBar.tsx              # Main sidebar navigation
│   └── NavBar.tsx                  # Top navigation bar
│
├── lib/
│   ├── auth/                       # Auth.js configuration
│   │   ├── index.ts                # Main auth exports
│   │   └── config.ts               # Edge-compatible config
│   ├── db/                         # Database
│   │   ├── index.ts                # Drizzle + SQLite connection
│   │   └── schema.ts               # Database schema
│   ├── data/                       # Static KPI data
│   │   ├── 107D.json               # Line 107D data
│   │   ├── 107E.json               # Line 107E data
│   │   ├── 107F.json               # Line 107F data
│   │   ├── LD_PI.json              # Line D process indicators
│   │   ├── LE_PI.json              # Line E process indicators
│   │   └── LF_PI.json              # Line F process indicators
│   ├── kpi/                        # KPI utilities
│   │   └── tsp-data.ts             # TSP data processing
│   ├── i18n/                       # Internationalization
│   │   ├── index.ts                # i18n exports
│   │   ├── LanguageProvider.tsx    # Language context
│   │   └── translations.ts         # Translation strings
│   └── utils/
│       └── index.ts                # Utility functions
│
├── model/                          # Python AI Backend
│   ├── api/
│   │   ├── server.py               # FastAPI server
│   │   ├── requirements.txt        # Python dependencies
│   │   └── README.md               # API documentation
│   ├── core/                       # Core AI modules
│   │   ├── config.py               # Configuration
│   │   ├── embeddings.py           # Embedding generation
│   │   ├── handlers.py             # Request handlers
│   │   ├── intent.py               # Intent detection
│   │   ├── kpi.py                  # KPI processing
│   │   └── llm.py                  # LLM integration
│   ├── config/                     # Model configuration
│   │   ├── processing_mode.json
│   │   └── sensors.json
│   ├── chroma_db/                  # ChromaDB vector store
│   ├── chunked_docs/               # Processed document chunks
│   ├── extracted_docs/             # Extracted documents
│   ├── raw_pdfs/                   # Source PDF documents
│   ├── Doc_Tsp/                    # TSP documentation
│   ├── notebooks/                  # Jupyter notebooks
│   ├── Multi-computing/            # Distributed processing
│   ├── check_db.py                 # Database verification
│   └── README.md                   # Model documentation
│
├── hooks/
│   └── use-mobile.ts               # Mobile detection hook
│
├── types/
│   └── next-auth.d.ts              # NextAuth type extensions
│
├── public/                         # Static assets
│   ├── logo-white.svg
│   ├── ocp-group-logo.png
│   └── team photos...
│
├── middleware.ts                   # Route protection
├── drizzle.config.ts               # Drizzle Kit config
├── components.json                 # shadcn/ui config
├── next.config.ts                  # Next.js config
├── tailwind.config.ts              # Tailwind config
├── tsconfig.json                   # TypeScript config
├── eslint.config.mjs               # ESLint config
├── postcss.config.mjs              # PostCSS config
└── sqlite.db                       # SQLite database file
```

---

## 🚀 Getting Started

### Prerequisites

- Node.js 18+
- npm or pnpm
- Python 3.x (for AI model backend)

### Installation

```bash
# Clone the repository
git clone https://github.com/Phos4Code/next-ai.git
cd next-ai

# Install dependencies
npm install

# Set up environment variables
cp .env.example .env.local
# Edit .env.local with your AUTH_SECRET
```

### Environment Variables

Create a `.env.local` file:

```env
AUTH_SECRET="your-secret-key-here"  # Generate with: openssl rand -base64 32
AUTH_URL="http://localhost:3000"
```

### Database Setup

```bash
# Push schema to SQLite database
npm run db:push

# (Optional) Open Drizzle Studio to manage data
npm run db:studio
```

### AI Model Backend Setup

```bash
# Navigate to model directory
cd model

# Create virtual environment
python -m venv venv
source venv/bin/activate  # On Windows: venv\Scripts\activate

# Install Python dependencies
cd api
pip install -r requirements.txt

# Start the AI server
python server.py
```

### Development

```bash
# Start Next.js development server
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) in your browser.

---

## 📜 Available Scripts

### Frontend (Next.js)
|         Script       |              Description               |
|----------------------|----------------------------------------|
| `npm run dev`        | Start development server with Turbopack|
| `npm run build`      | Build for production                   |
| `npm run start`      | Start production server                |
| `npm run lint`       | Run ESLint                             |
| `npm run db:push`    | Push schema changes to database        |
| `npm run db:studio`  | Open Drizzle Studio (database UI)      |
| `npm run db:generate`| Generate migrations                    |
| `npm run db:migrate` | Run migrations                         |

### Backend (Python)
|         Script            |              Description           |
|---------------------------|------------------------------------|
| `python server.py`        | Start FastAPI server               |
| `python check_db.py`      | Verify ChromaDB vector store       |

---

## 🔐 Authentication

The app uses **Auth.js (NextAuth) v5** with:
- **Credentials provider** (email/password)
- **JWT sessions** (Edge-compatible)
- **Drizzle adapter** for SQLite
- **bcryptjs** for password hashing

### Protected Routes
All routes under `/dashboard/*` require authentication. Unauthenticated users are redirected to `/login`.

---

## 📊 KPI Data Structure

KPI data is stored in `lib/data/` as JSON files:

|            File          |          Description              |
|--------------------------|-----------------------------------|
| `107D.json`              | Line 107D production data         |
| `107E.json`              | Line 107E production data         |
| `107F.json`              | Line 107F production data         |
| `LD_PI.json`             | Line D process indicators         |
| `LE_PI.json`             | Line E process indicators         |
| `LF_PI.json`             | Line F process indicators         |

---

## 🤖 AI Agent Architecture

The AI backend provides:
- **Intent Detection**: Classifies user queries (troubleshooting, KPI query, documentation, etc.)
- **RAG Pipeline**: Retrieves relevant documentation from ChromaDB
- **KPI Analysis**: Real-time sensor data processing
- **Contextual Responses**: LLM-powered responses with citations

---

## 🌍 Internationalization

The app supports:
- 🇬🇧 English (default)
- 🇫🇷 French

Language can be switched from the sidebar menu.

---

## 👥 Team

|       Name        |             Role             |
|-------------------|------------------------------|
| Ahmad Bahja       | AI Developer                 |
| Hatim Abdellaoui  | Full-Stack        |
| Ayoub Diri        | AI Developer                  |
| Mohammed Akarkaou | Front-end Developer |

---

## 📄 License

This project was created for the **OCP Industrial AI Hackathon 2025**.

---

## 🔗 Links

- [OCP Group](https://www.ocpgroup.ma/)
- [Next.js Documentation](https://nextjs.org/docs)
- [shadcn/ui](https://ui.shadcn.com/)
- [Drizzle ORM](https://orm.drizzle.team/)
- [FastAPI](https://fastapi.tiangolo.com/)
- [ChromaDB](https://www.trychroma.com/)

