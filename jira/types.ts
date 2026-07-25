export interface JiraIssue {
  id: string;
  key: string;
  summary: string;
  description?: string;
  status: {
    name: string;
    category: string;
  };
  issue_type: {
    name: string;
  };
  labels?: string[];
  assignee?: {
    display_name: string;
  };
}

export interface JiraCreateIssuePayload {
  fields: {
    project: { key: string };
    summary: string;
    description: {
      type: 'doc';
      version: 1;
      content: Array<{
        type: string;
        content?: Array<{ type: string; text?: string }>;
      }>;
    };
    issuetype: { name: string };
    labels?: string[];
    parent?: { key: string };
  };
}

export interface BugReportData {
  scenarioName: string;
  expectedResult: string;
  actualResult: string;
  errorLogs: string;
  screenshotPath: string;
  executionTime: string;
  environment: string;
  parentStoryKey?: string;
}

export interface PlaywrightTestResult {
  title: string;
  fullTitle: string;
  status: 'passed' | 'failed' | 'timedOut' | 'skipped';
  duration: number;
  error?: {
    message: string;
    stack: string;
  };
  attachments?: Array<{
    name: string;
    path: string;
    contentType: string;
  }>;
}

export interface PlaywrightReport {
  suites: Array<{
    title: string;
    specs: Array<{
      title: string;
      tests: Array<{
        results: Array<PlaywrightTestResult>;
      }>;
    }>;
  }>;
  stats: {
    expected: number;
    unexpected: number;
    flaky: number;
    skipped: number;
    duration: number;
  };
}
