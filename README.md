# Employee Hub — AI-Driven Employee Management System

A modern, full-stack Employee Management System built with an automation-centric development workflow integrated with Jira and Claude Code.

![TypeScript](https://img.shields.io/badge/TypeScript-5.x-blue)
![React](https://img.shields.io/badge/React-19-61DAFB)
![Vite](https://img.shields.io/badge/Vite-8-646CFF)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-38BDF8)
![Express](https://img.shields.io/badge/Express-5-000000)
![Playwright](https://img.shields.io/badge/Playwright-E2E-45BA63)

---

## ✨ Features

- **CRUD Operations** — Create, read, update, and delete employee records
- **Modern Dark UI** — Glassmorphism design with smooth animations
- **Responsive Layout** — Desktop table view + mobile card layout
- **Search & Filter** — Real-time search, filter by department/status
- **Data Persistence** — JSON file storage on the server
- **E2E Testing** — Playwright automated test framework
- **Jira Integration** — Auto bug creation from failed tests
- **Workflow Automation** — Ticket-driven development pipeline

---

## 🏗️ Architecture

```
┌─────────────┐     API Proxy      ┌─────────────────┐     JSON File
│   Frontend   │ ◄────────────────► │     Backend      │ ◄─────────────► employees.json
│  React+Vite  │    /api/*          │  Express API     │
│  Tailwind v4 │                    │  Port 3001       │
│  Port 5173   │                    └─────────────────┘
└─────────────┘                             ▲
       ▲                                    │
       │                            ┌───────┴────────┐
       │                            │  Playwright     │
       └────────────────────────────│  E2E Tests      │
                                    └───────┬────────┘
                                            │ On Failure
                                    ┌───────▼────────┐
                                    │  Jira Service   │
                                    │  Bug Reporter   │
                                    └────────────────┘
```

---

## 📁 Folder Structure

```
root/
├── app/
│   ├── client/          # React + Vite + Tailwind CSS v4 frontend
│   │   └── src/
│   │       ├── components/   # Reusable UI components
│   │       ├── pages/        # Page-level components
│   │       ├── services/     # API service layer
│   │       ├── hooks/        # Custom React hooks
│   │       └── types/        # TypeScript interfaces
│   └── server/          # Express API backend
│       └── src/
│           ├── routes/       # API endpoints
│           ├── services/     # Business logic
│           ├── middleware/   # Error handling
│           ├── types/        # TypeScript interfaces
│           └── data/         # JSON data store
├── tests/
│   ├── e2e/             # Playwright test specs
│   ├── helpers/         # Reusable test utilities
│   └── playwright.config.ts
├── jira/                # Jira integration service
│   ├── jira.service.ts       # REST API client
│   ├── bug-reporter.ts       # Auto bug creation
│   └── duplicate-checker.ts  # Duplicate prevention
├── scripts/             # Automation scripts
│   ├── workflow.ts           # Claude Code workflow orchestrator
│   ├── run-tests.ts          # Test runner with Jira reporting
│   └── setup.ts              # Project setup
├── reports/             # Test reports (gitignored)
├── screenshots/         # Failure screenshots (gitignored)
├── docs/                # Documentation
├── .env.example         # Environment template
└── package.json         # Root workspace config
```

---

## 🚀 Quick Start

### Prerequisites

- **Node.js** 18+ and npm
- (Optional) Jira Cloud account for bug reporting

### 1. Install & Setup

```bash
# Clone the repository
cd SQET

# Run the setup script (installs deps + Playwright browsers)
npm run setup

# Or install manually
npm install
npx playwright install chromium
```

### 2. Configure Environment

```bash
# Copy the example env file
cp .env.example .env

# Edit .env with your settings
```

| Variable | Description | Default |
|---|---|---|
| `PORT` | Backend server port | `3001` |
| `JIRA_BASE_URL` | Your Jira instance URL | — |
| `JIRA_EMAIL` | Your Jira email | — |
| `JIRA_API_TOKEN` | Jira API token | — |
| `JIRA_PROJECT_KEY` | Jira project key | `TODO` |

### 3. Start Development

```bash
# Start both frontend and backend
npm run dev

# Or start individually
npm run dev:client    # Frontend on http://localhost:5173
npm run dev:server    # Backend on http://localhost:3001
```

### 4. Run Tests

```bash
# Run Playwright E2E tests (headless)
npm test

# Run tests in browser
npm run test:headed

# View HTML test report
npm run test:report

# Run with Jira bug reporting
npm run test:with-jira
```

---

## 🧪 Test Scenarios

| # | Scenario | Description |
|---|---|---|
| 1 | Create Employee | Fill form, submit, verify in list |
| 2 | Edit Employee | Modify fields, verify changes |
| 3 | Delete Employee | Delete with confirmation |
| 4 | View Employee List | Table renders with correct columns |
| 5 | Persist after Refresh | Data survives page reload |

---

## 🔄 Automation Workflow

### Ticket-Driven Development

```
Jira Ticket Created
       │
       ▼
  Claude Reads Ticket ──► Generate Implementation Plan
       │
       ▼
  Move → In Progress
       │
       ▼
  Generate Code + Tests
       │
       ▼
  Execute Playwright Tests
       │
   ┌───┴───┐
   │       │
  PASS    FAIL
   │       │
   ▼       ▼
  Done   Retry Once
           │
       ┌───┴───┐
       │       │
      PASS    FAIL
       │       │
       ▼       ▼
      Done   Create Jira Bug
             + Attach Logs
             + Link to Story
```

### Run the Workflow

```bash
npx tsx scripts/workflow.ts TODO-5
```

---

## 🐛 Auto Bug Reporting

Failed Playwright tests automatically create Jira bug tickets:

**Title:** `[AUTO][PLAYWRIGHT][FAILED] <Scenario Name>`

**Labels:** `auto-generated`, `playwright`, `bug`

**Fields:**
- Scenario Name
- Expected vs Actual Result
- Error Logs
- Screenshot Path
- Execution Time
- Environment

**Features:**
- Duplicate prevention (24-hour window)
- Auto-link to parent story
- Structured logging

---

## 🛠️ API Reference

| Method | Endpoint | Description |
|---|---|---|
| `GET` | `/api/employees` | List all employees |
| `GET` | `/api/employees/:id` | Get single employee |
| `POST` | `/api/employees` | Create employee |
| `PUT` | `/api/employees/:id` | Update employee |
| `DELETE` | `/api/employees/:id` | Delete employee |
| `DELETE` | `/api/employees` | Clear all (testing) |
| `GET` | `/api/health` | Health check |

### Employee Schema

```json
{
  "id": "uuid",
  "name": "string",
  "email": "string",
  "role": "string",
  "department": "string",
  "status": "Active | Inactive",
  "createdAt": "ISO 8601",
  "updatedAt": "ISO 8601"
}
```

---

## 📋 Available Scripts

| Script | Description |
|---|---|
| `npm run dev` | Start frontend + backend |
| `npm run build` | Build for production |
| `npm test` | Run Playwright E2E tests |
| `npm run test:headed` | Run tests in browser |
| `npm run test:report` | Open HTML test report |
| `npm run test:with-jira` | Test + auto Jira bug reporting |
| `npm run workflow:run` | Run ticket-driven workflow |
| `npm run setup` | Initial project setup |
| `npm run lint` | Lint frontend code |

---

## 🧰 Tech Stack

| Layer | Technology |
|---|---|
| Frontend | React 19, Vite 8, TypeScript |
| Styling | Tailwind CSS v4 (CSS-first config) |
| Backend | Express 5, Node.js |
| Storage | JSON file (lightweight) |
| Testing | Playwright (TypeScript) |
| Integration | Jira REST API v3 |
| Automation | Claude Code + Scripts |

---

## 📜 License

MIT
