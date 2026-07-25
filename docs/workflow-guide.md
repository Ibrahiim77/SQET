# Automation-Centric Workflow Guide

This document describes the AI-driven development workflow that integrates Jira, Claude Code, and Playwright for automated software development.

---

## Overview

The workflow follows a **ticket-driven, automation-first** approach:

1. **Jira is the source of truth** — Every feature, bug, and task begins as a Jira ticket
2. **Claude Code is the developer** — AI reads tickets and generates code
3. **Playwright is the validator** — Automated tests verify correctness
4. **Bugs are auto-reported** — Failed tests create Jira tickets automatically

---

## Workflow Stages

### Stage 1: Ticket Creation

Create a Jira ticket (Story/Task/Bug) in the **TODO** project with:
- Clear acceptance criteria
- Technical requirements
- Definition of done

### Stage 2: Claude Code Reads Ticket

```bash
npx tsx scripts/workflow.ts TODO-<number>
```

The orchestrator:
1. Fetches the ticket via Jira REST API
2. Parses the description and acceptance criteria
3. Transitions the ticket to **In Progress**

### Stage 3: Implementation

Claude Code generates:
- Application code (frontend/backend)
- Playwright test specs
- Documentation updates

### Stage 4: Automated Testing

Playwright tests run automatically:
- **Headless** execution in Chromium
- **HTML report** generated in `reports/`
- **Screenshots** captured on failure in `screenshots/`
- **1 retry** for flaky tests

### Stage 5: Result Processing

**If all tests pass:**
- Ticket transitions to **Done**
- Success is logged

**If tests fail after retry:**
- Bug tickets are created in Jira with:
  - `[AUTO][PLAYWRIGHT][FAILED]` prefix
  - Error logs and screenshots
  - Link to parent story
  - Labels: `auto-generated`, `playwright`, `bug`
- Duplicate prevention: No ticket created if one exists within 24 hours

---

## Jira Workflow States

### Story / Task Flow

```
To Do → In Progress → In Review → Done
```

| State | Transition ID | Description |
|---|---|---|
| To Do | 11 | Backlog / Ready |
| In Progress | 21 | Active development |
| In Review | 31 | Testing / Code review |
| Done | 41 | Completed |

### Bug Flow

```
To Do → In Progress → In Review → Done
```

Bugs follow the same transitions but are tagged with `auto-generated` labels.

---

## Bug Ticket Format

**Summary:**
```
[AUTO][PLAYWRIGHT][FAILED] <Test Scenario Name>
```

**Description includes:**
- Scenario Name
- Expected Result
- Actual Result
- Error Logs (truncated to 2000 chars)
- Screenshot Path
- Execution Time
- Environment (Node version, OS, timestamp)

**Labels:**
- `auto-generated`
- `playwright`
- `bug`

---

## Configuration

### Required Environment Variables

| Variable | Purpose |
|---|---|
| `JIRA_BASE_URL` | Jira Cloud instance URL |
| `JIRA_EMAIL` | Authentication email |
| `JIRA_API_TOKEN` | API token from [id.atlassian.com](https://id.atlassian.com/manage-profile/security/api-tokens) |
| `JIRA_PROJECT_KEY` | Target project (default: `TODO`) |

### Creating a Jira API Token

1. Go to https://id.atlassian.com/manage-profile/security/api-tokens
2. Click "Create API token"
3. Name it "Employee Management System"
4. Copy the token to `.env`

---

## Manual Commands

```bash
# Run the full workflow for a ticket
npx tsx scripts/workflow.ts TODO-5

# Run tests only (no Jira reporting)
npm test

# Run tests with Jira bug reporting
npm run test:with-jira

# Report bugs from existing test results
npx tsx jira/bug-reporter.ts reports/results.json TODO-5
```

---

## Troubleshooting

### Tests fail to start
- Ensure both servers are running (`npm run dev`)
- Check ports 3001 and 5173 are available
- Run `npx playwright install chromium` if browser is missing

### Jira integration fails
- Verify `.env` credentials
- Ensure API token is valid
- Check `JIRA_PROJECT_KEY` matches your project

### Duplicate bugs being created
- The duplicate checker uses a 24-hour window
- Check JQL query matches your project configuration
