import fs from 'fs';
import path from 'path';
import { execSync } from 'child_process';
import dotenv from 'dotenv';

dotenv.config();

const ROOT_DIR = path.resolve(import.meta.dirname, '..');

function log(message: string): void {
  console.log(`[SETUP] ${message}`);
}

function ensureDir(dir: string): void {
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
    log(`Created directory: ${path.relative(ROOT_DIR, dir)}`);
  }
}

async function main(): Promise<void> {
  console.log('\n  🔧 Employee Management System — Setup');
  console.log('  ─────────────────────────────────────────\n');

  // 1. Create required directories
  log('Creating directories...');
  ensureDir(path.join(ROOT_DIR, 'reports'));
  ensureDir(path.join(ROOT_DIR, 'screenshots'));
  ensureDir(path.join(ROOT_DIR, 'app', 'server', 'src', 'data'));

  // 2. Check .env
  const envFile = path.join(ROOT_DIR, '.env');
  const envExample = path.join(ROOT_DIR, '.env.example');

  if (!fs.existsSync(envFile)) {
    if (fs.existsSync(envExample)) {
      fs.copyFileSync(envExample, envFile);
      log('Created .env from .env.example — please update with your credentials');
    } else {
      log('⚠️  No .env or .env.example found');
    }
  } else {
    log('.env file exists');
  }

  // 3. Initialize employee data file
  const dataFile = path.join(ROOT_DIR, 'app', 'server', 'src', 'data', 'employees.json');
  if (!fs.existsSync(dataFile)) {
    fs.writeFileSync(dataFile, '[]', 'utf-8');
    log('Created empty employees.json');
  }

  // 4. Install dependencies
  log('Installing dependencies...');
  try {
    execSync('npm install', { cwd: ROOT_DIR, stdio: 'inherit' });
  } catch {
    log('⚠️  npm install had issues — check above');
  }

  // 5. Install Playwright browsers
  log('Installing Playwright browsers...');
  try {
    execSync('npx playwright install chromium', { cwd: ROOT_DIR, stdio: 'inherit' });
  } catch {
    log('⚠️  Playwright browser install had issues');
  }

  // 6. Verify configuration
  console.log('\n  📋 Configuration Check:');
  console.log(`     JIRA_BASE_URL:    ${process.env.JIRA_BASE_URL || '❌ Not set'}`);
  console.log(`     JIRA_EMAIL:       ${process.env.JIRA_EMAIL || '❌ Not set'}`);
  console.log(`     JIRA_API_TOKEN:   ${process.env.JIRA_API_TOKEN ? '✅ Set' : '❌ Not set'}`);
  console.log(`     JIRA_PROJECT_KEY: ${process.env.JIRA_PROJECT_KEY || 'TODO (default)'}`);
  console.log(`     PORT:             ${process.env.PORT || '3001 (default)'}`);
  console.log(`     BASE_URL:         ${process.env.BASE_URL || 'http://localhost:5173 (default)'}`);

  console.log('\n  ✅ Setup complete! Run `npm run dev` to start the application.\n');
}

main().catch((err) => {
  console.error('Setup error:', err);
  process.exit(1);
});
