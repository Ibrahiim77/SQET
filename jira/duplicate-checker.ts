import { searchIssues, log } from './jira.service.js';

const DUPLICATE_WINDOW_HOURS = 24;

export async function isDuplicateBug(
  scenarioName: string,
  projectKey: string
): Promise<{ isDuplicate: boolean; existingKey?: string }> {
  const sanitizedName = scenarioName.replace(/"/g, '\\"');

  const jql = [
    `project = ${projectKey}`,
    `issuetype = Bug`,
    `labels = auto-generated`,
    `summary ~ "[AUTO][PLAYWRIGHT][FAILED] ${sanitizedName}"`,
    `created >= -${DUPLICATE_WINDOW_HOURS}h`,
  ].join(' AND ');

  try {
    const result = await searchIssues(jql, 'summary,status,created');

    if (result.issues && result.issues.length > 0) {
      const existingKey = result.issues[0].key;
      log('info', `Duplicate bug found: ${existingKey} for scenario "${scenarioName}"`);
      return { isDuplicate: true, existingKey };
    }

    return { isDuplicate: false };
  } catch (error) {
    log('warn', `Duplicate check failed for "${scenarioName}", proceeding with creation`, error);
    return { isDuplicate: false };
  }
}
