import { test, expect, type Page } from '@playwright/test';

// ─── Inline Helpers ─────────────────────────────────────────

interface TestEmployee {
  name: string;
  email: string;
  role: string;
  department: string;
  status?: 'Active' | 'Inactive';
}

let counter = 0;

function generateTestEmployee(overrides?: Partial<TestEmployee>): TestEmployee {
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

async function addEmployee(page: Page, data: TestEmployee): Promise<void> {
  // If the empty state is visible, click its button; otherwise use the header button
  const emptyBtn = page.locator('#empty-state-add-button');
  const headerBtn = page.locator('#add-employee-button');

  if (await emptyBtn.isVisible({ timeout: 1000 }).catch(() => false)) {
    await emptyBtn.click();
  } else {
    await headerBtn.click();
  }

  await page.waitForSelector('#employee-form', { state: 'visible' });
  await page.fill('#employee-name', data.name);
  await page.fill('#employee-email', data.email);
  await page.fill('#employee-role', data.role);
  await page.selectOption('#employee-department', data.department);
  if (data.status === 'Inactive') {
    await page.click('#status-inactive');
  }
  await page.click('#form-submit-button');

  // Wait for the modal to close — use the backdrop disappearing
  await page.waitForSelector('#modal-backdrop', { state: 'hidden', timeout: 10000 });

  // Small delay to let the toast appear and list update
  await page.waitForTimeout(500);
}

async function modifyEmployee(page: Page, currentName: string, newData: Partial<TestEmployee>): Promise<void> {
  // Target the desktop table row specifically
  const editBtn = page.locator(`#employee-table tr:has-text("${currentName}") button[aria-label^="Edit"]`).first();
  await editBtn.click();

  await page.waitForSelector('#employee-form', { state: 'visible' });
  if (newData.name !== undefined) await page.fill('#employee-name', newData.name);
  if (newData.email !== undefined) await page.fill('#employee-email', newData.email);
  if (newData.role !== undefined) await page.fill('#employee-role', newData.role);
  if (newData.department !== undefined) await page.selectOption('#employee-department', newData.department);
  if (newData.status !== undefined) await page.click(`#status-${newData.status.toLowerCase()}`);
  await page.click('#form-submit-button');

  await page.waitForSelector('#modal-backdrop', { state: 'hidden', timeout: 10000 });
  await page.waitForTimeout(500);
}

async function removeEmployee(page: Page, name: string): Promise<void> {
  const deleteBtn = page.locator(`#employee-table tr:has-text("${name}") button[aria-label^="Delete"]`).first();
  await deleteBtn.click();

  await page.waitForSelector('#confirm-delete-button', { state: 'visible' });
  await page.click('#confirm-delete-button');
  await page.waitForSelector('#confirm-delete-button', { state: 'hidden', timeout: 10000 });
  await page.waitForTimeout(500);
}

async function clearAll(): Promise<void> {
  await fetch('http://localhost:3001/api/employees', { method: 'DELETE' });
}

/** Find an employee name in the desktop table specifically */
function employeeName(page: Page, name: string) {
  return page.locator(`#employee-table [data-testid="employee-name"]:has-text("${name}")`).first();
}

// ─── Tests ──────────────────────────────────────────────────

test.describe('Employee CRUD Operations', () => {
  test.beforeEach(async ({ page }) => {
    await clearAll();
    await page.goto('/');
    await page.waitForLoadState('networkidle');
  });

  test.afterAll(async () => {
    await clearAll();
  });

  test('should create a new employee', async ({ page }) => {
    const emp = generateTestEmployee({ name: 'Alice Johnson', email: 'alice@company.com' });
    await addEmployee(page, emp);

    await expect(employeeName(page, 'Alice Johnson')).toBeVisible();
    await expect(page.locator('#employee-table tr:has-text("alice@company.com")')).toBeVisible();
    await expect(page.locator('#employee-table tr:has-text("Software Engineer")')).toBeVisible();
  });

  test('should edit an existing employee', async ({ page }) => {
    const emp = generateTestEmployee({ name: 'Bob Smith', email: 'bob@company.com' });
    await addEmployee(page, emp);
    await expect(employeeName(page, 'Bob Smith')).toBeVisible();

    await modifyEmployee(page, 'Bob Smith', {
      name: 'Robert Smith',
      role: 'Senior Engineer',
      status: 'Inactive',
    });

    await expect(employeeName(page, 'Robert Smith')).toBeVisible();
    await expect(page.locator('#employee-table tr:has-text("Senior Engineer")')).toBeVisible();
    await expect(employeeName(page, 'Bob Smith')).toHaveCount(0);
  });

  test('should delete an employee', async ({ page }) => {
    const emp = generateTestEmployee({ name: 'Charlie Brown', email: 'charlie@company.com' });
    await addEmployee(page, emp);
    await expect(employeeName(page, 'Charlie Brown')).toBeVisible();

    await removeEmployee(page, 'Charlie Brown');

    await expect(employeeName(page, 'Charlie Brown')).toHaveCount(0);
  });

  test('should display employee list with correct columns', async ({ page }) => {
    const emp1 = generateTestEmployee({ name: 'Diana Prince', email: 'diana@company.com', department: 'Engineering' });
    const emp2 = generateTestEmployee({ name: 'Clark Kent', email: 'clark@company.com', department: 'Marketing', role: 'Content Writer' });

    await addEmployee(page, emp1);
    await addEmployee(page, emp2);

    await expect(employeeName(page, 'Diana Prince')).toBeVisible();
    await expect(employeeName(page, 'Clark Kent')).toBeVisible();

    const table = page.locator('#employee-table');
    await expect(table.locator('th:has-text("Employee")')).toBeVisible();
    await expect(table.locator('th:has-text("Role")')).toBeVisible();
    await expect(table.locator('th:has-text("Department")')).toBeVisible();
    await expect(table.locator('th:has-text("Status")')).toBeVisible();
  });
});
