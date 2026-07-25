# 📋 Employee Hub Demo Commands

This file contains the exact commands to run one by one to demonstrate the project's automation capabilities to your professor.

---

### Step 1: Initial Setup
Installs all npm dependencies and downloads the Playwright test browsers:
```bash
npm run setup
```

### Step 2: Start the Web App & API Server
Bootstraps both the React frontend and Express backend concurrently:
```bash
npm run dev
```
* Once started, open **http://localhost:5173** to show the UI.

### Step 3: Run Playwright E2E Tests (Visual Browser Mode)
Executes the automated browser tests in a visible Chromium browser:
```bash
npm run test:headed
```

### Step 4: Run the Autonomous Ticket Workflow (One-by-One)
Run the AI agent developer workflow on each open Jira ticket individually. The workflow reads the ticket, moves it to "In Progress", runs the test suite, and if it passes, moves the ticket to "Done" in Jira:

* **Run Workflow on TODO-1 (AI-Driven Employee Management System):**
  ```bash
  npx tsx scripts/workflow.ts TODO-1
  ```

* **Run Workflow on TODO-2 (Core Employee Management System):**
  ```bash
  npx tsx scripts/workflow.ts TODO-2
  ```

* **Run Workflow on TODO-3 (Automation-Centric Testing Framework):**
  ```bash
  npx tsx scripts/workflow.ts TODO-3
  ```

* **Run Workflow on TODO-4 (AI Bug Detection Workflow):**
  ```bash
  npx tsx scripts/workflow.ts TODO-4
  ```

* **Run Workflow on TODO-5 (Claude Code Autonomous Workflow):**
  ```bash
  npx tsx scripts/workflow.ts TODO-5
  ```

### Step 5: Run Tests with Automated Jira Bug Reporting
To demonstrate how failed tests automatically file bug tickets on Jira with screenshots, logs, and relationships to stories:
```bash
npm run test:with-jira TODO-1
```

### Step 6: Create a Ticket Automatically (No Web UI)
To programmatically create a task/story on your Jira board directly from the command line:
```bash
npx tsx scripts/create-task.ts "Build Analytics Page" "Create dashboard for department stats" "Story"
```
* **Arguments:** `"<Summary>" "<Description>" "[IssueType]"`
* You can change `"Story"` to `"Task"` or `"Bug"`.

