import { createIssue } from '../jira/jira.service.js';

async function main() {
  const summary = process.argv[2];
  const description = process.argv[3] || 'Automatically created task.';
  const type = process.argv[4] || 'Task'; // Defaults to 'Task'. Can be 'Story' or 'Bug'.

  if (!summary) {
    console.log('\n  ❌ Error: Task summary (title) is required.');
    console.log('  Usage: npx tsx scripts/create-task.ts "<Summary>" "[Description]" "[IssueType]"\n');
    console.log('  Example: npx tsx scripts/create-task.ts "Build Analytics Page" "Create dashboard for department stats" "Story"\n');
    process.exit(1);
  }

  console.log(`\n🤖 Creating Jira ${type}: "${summary}"...`);

  try {
    const result = await createIssue(summary, description, type, ['auto-generated']);
    
    console.log(`\n✅ Jira Ticket Created Successfully!`);
    console.log(`   🔑 Key:          ${result.key}`);
    console.log(`   🆔 ID:           ${result.id}`);
    console.log(`   🔗 API Endpoint: ${result.self}\n`);
  } catch (err) {
    console.error('\n❌ Failed to create Jira ticket:', err);
    process.exit(1);
  }
}

main().catch((err) => {
  console.error('System error:', err);
  process.exit(1);
});
