import { spawn } from 'child_process';
import dotenv from 'dotenv';
import { searchIssues, getConfig } from '../jira/jira.service.js';

dotenv.config();

async function main() {
  const config = getConfig();
  const projectKey = config.projectKey;

  console.log('\n  🤖 Claude Code All-Tickets Workflow Runner');
  console.log('  ───────────────────────────────────────────\n');

  // Search for all issues that are not in "Done" status
  const jql = `project = "${projectKey}" AND status != Done`;
  console.log(`🔍 Querying Jira for open tickets with JQL: "${jql}"...`);

  try {
    const result = await searchIssues(jql, 'summary,status');
    const issues = result.issues || [];

    if (issues.length === 0) {
      console.log('\n🎉 No open tickets found in Jira. All tasks are completed!');
      return;
    }

    console.log(`\n📋 Found ${issues.length} open ticket(s):`);
    for (const issue of issues) {
      const statusName = (issue.fields.status as Record<string, string>)?.name || 'Unknown';
      console.log(`  • ${issue.key}: [${statusName}] ${issue.fields.summary}`);
    }
    
    console.log('\n🚀 Starting sequential workflow runs...\n');

    for (const issue of issues) {
      console.log(`───────────────────────────────────────────────────────────`);
      console.log(`▶️ Starting workflow for ${issue.key} ("${issue.fields.summary}")...`);
      console.log(`───────────────────────────────────────────────────────────`);
      
      await runWorkflow(issue.key);
      
      console.log(`\n⏹️ Completed workflow run for ${issue.key}\n`);
    }

    console.log('───────────────────────────────────────────────────────────');
    console.log('✅ Finished running workflows for all open tickets.');
    console.log('───────────────────────────────────────────────────────────\n');
  } catch (err) {
    console.error('Failed to retrieve or run workflows:', err);
    process.exit(1);
  }
}

function runWorkflow(issueKey: string): Promise<void> {
  return new Promise((resolve) => {
    // Run npx tsx scripts/workflow.ts <issueKey> in a shell
    const child = spawn('npx', ['tsx', 'scripts/workflow.ts', issueKey], {
      cwd: process.cwd(),
      stdio: 'inherit',
      shell: true,
    });

    child.on('close', (code) => {
      if (code !== 0) {
        console.log(`\n❌ Workflow execution for ${issueKey} failed with exit code ${code}`);
      } else {
        console.log(`\n✅ Workflow execution for ${issueKey} succeeded`);
      }
      resolve();
    });

    child.on('error', (err) => {
      console.error(`Failed to start workflow child process for ${issueKey}:`, err);
      resolve();
    });
  });
}

main().catch((err) => {
  console.error('Error in main execution:', err);
  process.exit(1);
});
