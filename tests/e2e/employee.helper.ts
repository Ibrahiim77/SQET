import type { Page } from '@playwright/test';

export interface TestEmployee {
  name: string;
  email: string;
  role: string;
  department: string;
  status?: 'Active' | 'Inactive';
}

let counter = 0;

export function generateTestEmployee(overrides?: Partial<TestEmployee>): TestEmployee {
  counter++;
  return {
    name: `Test Employee ${counter}`,
    email: `test.employee${counter}@company.com`,
    role: 'Software Engineer',
    department: 'Engineering',
    status: 'Active',
    ...overrides,
  };
}

export async function createEmployee(page: Page, data: TestEmployee): Promise<void> {
  await page.click('#add-employee-button');
  await page.waitForSelector('#employee-form', { state: 'visible' });

  await page.fill('#employee-name', data.name);
  await page.fill('#employee-email', data.email);
  await page.fill('#employee-role', data.role);
  await page.selectOption('#employee-department', data.department);

  if (data.status === 'Inactive') {
    await page.click('#status-inactive');
  }

  await page.click('#form-submit-button');
  await page.waitForSelector('#employee-form', { state: 'hidden', timeout: 5000 });
}

export async function editEmployee(page: Page, currentName: string, newData: Partial<TestEmployee>): Promise<void> {
  const row = page.locator(`tr:has-text("${currentName}")`).first();

  if (await row.isVisible()) {
    await row.locator('button[aria-label^="Edit"]').click();
  } else {
    const card = page.locator(`div:has-text("${currentName}")`).first();
    await card.locator('button[aria-label^="Edit"]').click();
  }

  await page.waitForSelector('#employee-form', { state: 'visible' });

  if (newData.name !== undefined) {
    await page.fill('#employee-name', newData.name);
  }
  if (newData.email !== undefined) {
    await page.fill('#employee-email', newData.email);
  }
  if (newData.role !== undefined) {
    await page.fill('#employee-role', newData.role);
  }
  if (newData.department !== undefined) {
    await page.selectOption('#employee-department', newData.department);
  }
  if (newData.status !== undefined) {
    await page.click(`#status-${newData.status.toLowerCase()}`);
  }

  await page.click('#form-submit-button');
  await page.waitForSelector('#employee-form', { state: 'hidden', timeout: 5000 });
}

export async function deleteEmployee(page: Page, name: string): Promise<void> {
  const row = page.locator(`tr:has-text("${name}")`).first();

  if (await row.isVisible()) {
    await row.locator('button[aria-label^="Delete"]').click();
  } else {
    const card = page.locator(`div:has-text("${name}")`).first();
    await card.locator('button[aria-label^="Delete"]').click();
  }

  await page.waitForSelector('#confirm-delete-button', { state: 'visible' });
  await page.click('#confirm-delete-button');
  await page.waitForSelector('#confirm-delete-button', { state: 'hidden', timeout: 5000 });
}

export async function clearAllEmployees(baseApiUrl: string = 'http://localhost:3001'): Promise<void> {
  await fetch(`${baseApiUrl}/api/employees`, { method: 'DELETE' });
}

export async function employeeExistsInList(page: Page, name: string): Promise<boolean> {
  await page.waitForTimeout(500);
  const count = await page.locator(`text=${name}`).count();
  return count > 0;
}
