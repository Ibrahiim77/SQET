import dotenv from 'dotenv';
dotenv.config();

interface JiraConfig {
  baseUrl: string;
  email: string;
  apiToken: string;
  projectKey: string;
}

function getConfig(): JiraConfig {
  const baseUrl = process.env.JIRA_BASE_URL;
  const email = process.env.JIRA_EMAIL;
  const apiToken = process.env.JIRA_API_TOKEN;
  const projectKey = process.env.JIRA_PROJECT_KEY || 'TODO';

  if (!baseUrl || !email || !apiToken) {
    throw new Error(
      'Missing Jira configuration. Ensure JIRA_BASE_URL, JIRA_EMAIL, and JIRA_API_TOKEN are set in .env'
    );
  }

  return { baseUrl: baseUrl.replace(/\/$/, ''), email, apiToken, projectKey };
}

function log(level: string, message: string, data?: unknown): void {
  const timestamp = new Date().toISOString();
  const prefix = `[${timestamp}] [JIRA] [${level.toUpperCase()}]`;
  if (data) {
    console.log(`${prefix} ${message}`, JSON.stringify(data, null, 2));
  } else {
    console.log(`${prefix} ${message}`);
  }
}

async function jiraFetch<T>(
  path: string,
  options: RequestInit = {}
): Promise<T> {
  const config = getConfig();
  const url = `${config.baseUrl}/rest/api/3${path}`;
  const auth = Buffer.from(`${config.email}:${config.apiToken}`).toString('base64');

  const response = await fetch(url, {
    ...options,
    headers: {
      Authorization: `Basic ${auth}`,
      'Content-Type': 'application/json',
      Accept: 'application/json',
      ...options.headers,
    },
  });

  if (!response.ok) {
    const errorBody = await response.text();
    log('error', `Jira API error: ${response.status} ${response.statusText}`, errorBody);
    throw new Error(`Jira API error: ${response.status} — ${errorBody}`);
  }

  if (response.status === 204) return {} as T;
  return response.json() as Promise<T>;
}

// ─── Public API ────────────────────────────────────────────

export async function createIssue(
  summary: string,
  description: string,
  issueType: string = 'Bug',
  labels: string[] = [],
  parentKey?: string
): Promise<{ id: string; key: string; self: string }> {
  const config = getConfig();
  log('info', `Creating ${issueType}: "${summary}"`);

  const descriptionDoc = {
    type: 'doc' as const,
    version: 1,
    content: description.split('\n\n').map((paragraph) => ({
      type: 'paragraph',
      content: [{ type: 'text', text: paragraph }],
    })),
  };

  const fields: Record<string, unknown> = {
    project: { key: config.projectKey },
    summary,
    description: descriptionDoc,
    issuetype: { name: issueType },
    labels,
  };

  if (parentKey) {
    fields.parent = { key: parentKey };
  }

  const result = await jiraFetch<{ id: string; key: string; self: string }>('/issue', {
    method: 'POST',
    body: JSON.stringify({ fields }),
  });

  log('info', `Created issue: ${result.key}`);
  return result;
}

export async function searchIssues(
  jql: string,
  fields: string = 'summary,status,labels,issuetype',
  maxResults: number = 50
): Promise<{ issues: Array<{ key: string; fields: Record<string, unknown> }> }> {
  log('info', `Searching: ${jql}`);
  return jiraFetch('/search/jql', {
    method: 'POST',
    body: JSON.stringify({ jql, fields: fields.split(','), maxResults }),
  });
}

export async function getIssue(
  issueKey: string,
  fields: string = 'summary,status,description,labels,issuetype'
): Promise<{ key: string; fields: Record<string, unknown> }> {
  log('info', `Fetching issue: ${issueKey}`);
  return jiraFetch(`/issue/${issueKey}?fields=${fields}`);
}

export async function transitionIssue(
  issueKey: string,
  transitionId: string,
  comment?: string
): Promise<void> {
  log('info', `Transitioning ${issueKey} with transition ${transitionId}`);

  const body: Record<string, unknown> = {
    transition: { id: transitionId },
  };

  if (comment) {
    body.update = {
      comment: [
        {
          add: {
            body: {
              type: 'doc',
              version: 1,
              content: [
                {
                  type: 'paragraph',
                  content: [{ type: 'text', text: comment }],
                },
              ],
            },
          },
        },
      ],
    };
  }

  await jiraFetch(`/issue/${issueKey}/transitions`, {
    method: 'POST',
    body: JSON.stringify(body),
  });

  log('info', `Transitioned ${issueKey} successfully`);
}

export async function createIssueLink(
  linkType: string,
  inwardKey: string,
  outwardKey: string
): Promise<void> {
  log('info', `Linking ${inwardKey} → ${outwardKey} (${linkType})`);

  await jiraFetch('/issueLink', {
    method: 'POST',
    body: JSON.stringify({
      type: { name: linkType },
      inwardIssue: { key: inwardKey },
      outwardIssue: { key: outwardKey },
    }),
  });

  log('info', `Linked ${inwardKey} → ${outwardKey}`);
}

export async function getTransitions(
  issueKey: string
): Promise<Array<{ id: string; name: string }>> {
  const result = await jiraFetch<{ transitions: Array<{ id: string; name: string }> }>(
    `/issue/${issueKey}/transitions`
  );
  return result.transitions;
}

export { getConfig, log };
