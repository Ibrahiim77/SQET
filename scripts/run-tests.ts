import { execSync } from 'child_process';
import path from 'path';
import dotenv from 'dotenv';
import { processTestResults } from '../jira/bug-reporter.js';

dotenv.config();

const ROOT_DIR = path.resolve(import.meta.dirname, '..');
const RESULTS_FILE = path.join(ROOT_DIR, 'reports', 'results.json');

interface TestRunResult {
  passed: boolean;
  exitCode: number;
  output: string;
}

function log(message: string): void {
  console.log(`[${new Date().toISOString()}] [TEST-RUNNER] ${message}`);
}

function runPlaywrightTests(): TestRunResult {
  log('Starting Playwright tests...');

  try {
    const output = execSync('npx playwright test --config=tests/playwright.config.ts', {
      cwd: ROOT_DIR,
      encoding: 'utf-8',
      stdio: 'pipe',
      timeout: 120000,
    });

    log('All tests passed ✅');
    return { passed: true, exitCode: 0, output };
  } catch (error: unknown) {
    const err = error as { status?: number; stdout?: string; stderr?: string };
    const output = (err.stdout || '') + '\n' + (err.stderr || '');
    log(`Tests failed ❌ (exit code: ${err.status})`);
    return { passed: false, exitCode: err.status || 1, output };
  }
}

async function main(): Promise<void> {
  const parentStoryKey = process.argv[2];

  console.log('\n  🧪 Employee Management System — Test Runner');
  console.log('  ─────────────────────────────────────────────\n');

  // Run 1
  let result = runPlaywrightTests();

  if (!result.passed) {
    log('Attempting fix — retrying tests...');
    result = runPlaywrightTests();
  }

  if (result.passed) {
    console.log('\n  ✅ All tests passed successfully!\n');
    process.exit(0);
  }

  // Tests still failing — report bugs to Jira
  console.log('\n  ❌ Tests still failing after retry.\n');

  if (process.env.JIRA_API_TOKEN) {
    log('Reporting failures to Jira...');
    try {
      const report = await processTestResults(RESULTS_FILE, parentStoryKey);
      console.log('\n  📋 Jira Bug Report:');
      console.log(`     Created: ${report.created.length}`);
      console.log(`     Skipped: ${report.skipped.length}`);
      console.log(`     Errors:  ${report.failed.length}\n`);
    } catch (err) {
      log(`Jira reporting failed: ${err}`);
    }
  } else {
    log('JIRA_API_TOKEN not set — skipping Jira bug reporting');
  }

  process.exit(1);
}

main().catch((err) => {
  console.error('Test runner error:', err);
  process.exit(1);
});
