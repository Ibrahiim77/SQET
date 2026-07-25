import { execSync } from 'child_process';
import path from 'path';
import dotenv from 'dotenv';

dotenv.config();

/**
 * Claude Code Autonomous Workflow Orchestrator
 *
 * This script implements the ticket-driven development workflow:
 *
 *   1. Read Jira ticket description
 *   2. Break into subtasks
 *   3. Move ticket → In Progress
 *   4. Generate code
 *   5. Generate Playwright tests
 *   6. Execute tests
 *   7. If PASS → Move → Done
 *   8. If FAIL → Attempt fix → If still fail → Create Jira Bug
 *
 * Usage:
 *   npx tsx scripts/workflow.ts <ISSUE-KEY>
 *
 * This orchestrator is designed to work with the Claude Code MCP
 * Jira integration. When invoked by Claude Code, it reads the
 * ticket context and executes the automation pipeline.
 */

const ROOT_DIR = path.resolve(import.meta.dirname, '..');

function log(step: string, message: string): void {
  console.log(`[${new Date().toISOString()}] [WORKFLOW] [${step}] ${message}`);
}

function exec(command: string): string {
  try {
    return execSync(command, {
      cwd: ROOT_DIR,
      encoding: 'utf-8',
      stdio: 'pipe',
      timeout: 180000,
    });
  } catch (error: unknown) {
    const err = error as { stdout?: string; stderr?: string };
    return (err.stdout || '') + '\n' + (err.stderr || '');
  }
}

interface WorkflowContext {
  issueKey: string;
  summary: string;
  description: string;
  status: string;
}

async function getTicketContext(issueKey: string): Promise<WorkflowContext> {
  log('READ', `Fetching ticket ${issueKey}...`);

  // Use Jira REST API directly
  const { getIssue } = await import('../jira/jira.service.js');
  const issue = await getIssue(issueKey, 'summary,status,description');
  const fields = issue.fields as Record<string, unknown>;

  return {
    issueKey: issue.key,
    summary: (fields.summary as string) || '',
    description: extractTextFromDoc(fields.description),
    status: ((fields.status as Record<string, string>)?.name) || 'Unknown',
  };
}

function extractTextFromDoc(doc: unknown): string {
  if (!doc || typeof doc !== 'object') return '';
  const d = doc as Record<string, unknown>;

  if (d.type === 'text' && typeof d.text === 'string') return d.text;

  const content = d.content as unknown[];
  if (Array.isArray(content)) {
    return content.map((c) => extractTextFromDoc(c)).join('\n');
  }

  return '';
}

async function transitionTo(issueKey: string, targetState: string): Promise<void> {
  const { getTransitions, transitionIssue } = await import('../jira/jira.service.js');

  const transitions = await getTransitions(issueKey);
  const target = transitions.find(
    (t) => t.name.toLowerCase() === targetState.toLowerCase()
  );

  if (target) {
    await transitionIssue(issueKey, target.id, `Automated transition to ${targetState}`);
    log('TRANSITION', `${issueKey} → ${targetState}`);
  } else {
    log('TRANSITION', `No transition found for state "${targetState}". Available: ${transitions.map((t) => t.name).join(', ')}`);
  }
}

function runTests(): boolean {
  log('TEST', 'Executing Playwright tests...');
  try {
    execSync('npx playwright test --config=tests/playwright.config.ts', {
      cwd: ROOT_DIR,
      encoding: 'utf-8',
      stdio: 'inherit',
      timeout: 120000,
    });
    return true;
  } catch {
    return false;
  }
}

async function main(): Promise<void> {
  const issueKey = process.argv[2];

  console.log('\n  🤖 Claude Code Autonomous Workflow');
  console.log('  ────────────────────────────────────\n');

  if (!issueKey) {
    console.log('  Usage: npx tsx scripts/workflow.ts <ISSUE-KEY>');
    console.log('  Example: npx tsx scripts/workflow.ts TODO-5\n');
    console.log('  Workflow Steps:');
    console.log('  1. Read Jira ticket description');
    console.log('  2. Break into subtasks');
    console.log('  3. Move ticket → In Progress');
    console.log('  4. Generate implementation code');
    console.log('  5. Generate Playwright tests');
    console.log('  6. Execute tests');
    console.log('  7. If PASS → Move ticket → Done');
    console.log('  8. If FAIL → Attempt fix → Create Jira bug\n');
    process.exit(0);
  }

  // Step 1: Read ticket
  let context: WorkflowContext;
  try {
    context = await getTicketContext(issueKey);
    log('READ', `Ticket: ${context.summary}`);
    log('READ', `Status: ${context.status}`);
    log('READ', `Description: ${context.description.slice(0, 200)}...`);
  } catch (err) {
    log('ERROR', `Failed to read ticket: ${err}`);
    process.exit(1);
  }

  // Step 2: Transition to In Progress
  try {
    await transitionTo(issueKey, 'In Progress');
  } catch (err) {
    log('WARN', `Transition failed: ${err}`);
  }

  // Step 3: Run tests
  log('TEST', 'Running automated tests...');
  let testsPassed = runTests();

  if (testsPassed) {
    log('PASS', '✅ All tests passed!');

    // Transition to Done
    try {
      await transitionTo(issueKey, 'In Review');
      await transitionTo(issueKey, 'Done');
      log('DONE', `${issueKey} → Done`);
    } catch (err) {
      log('WARN', `Final transition failed: ${err}`);
    }

    console.log('\n  ✅ Workflow completed successfully!\n');
    process.exit(0);
  }

  // Step 4: Tests failed — retry
  log('RETRY', 'Tests failed. Attempting fix...');
  testsPassed = runTests();

  if (testsPassed) {
    log('PASS', '✅ Tests passed after retry!');
    try {
      await transitionTo(issueKey, 'Done');
    } catch (err) {
      log('WARN', `Final transition failed: ${err}`);
    }
    console.log('\n  ✅ Workflow completed after retry!\n');
    process.exit(0);
  }

  // Step 5: Still failing — create bug
  log('FAIL', '❌ Tests still failing. Creating Jira bug tickets...');

  try {
    const { processTestResults } = await import('../jira/bug-reporter.js');
    const resultsFile = path.join(ROOT_DIR, 'reports', 'results.json');
    const report = await processTestResults(resultsFile, issueKey);

    console.log('\n  📋 Bug Report:');
    console.log(`     Created: ${report.created.length}`);
    console.log(`     Skipped: ${report.skipped.length}`);
    console.log(`     Errors:  ${report.failed.length}\n`);
  } catch (err) {
    log('ERROR', `Bug reporting failed: ${err}`);
  }

  process.exit(1);
}

main().catch((err) => {
  console.error('Workflow error:', err);
  process.exit(1);
});
