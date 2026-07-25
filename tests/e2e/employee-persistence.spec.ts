import { test, expect, type Page } from '@playwright/test';

// ─── Inline Helpers ─────────────────────────────────────────

interface TestEmployee {
  name: string;
  email: string;
  role: string;
  department: string;
  status?: 'Active' | 'Inactive';
}

let counter = 100;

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
  await page.waitForSelector('#modal-backdrop', { state: 'hidden', timeout: 10000 });
  await page.waitForTimeout(500);
}

async function clearAll(): Promise<void> {
  await fetch('http://localhost:3001/api/employees', { method: 'DELETE' });
}

function employeeName(page: Page, name: string) {
  return page.locator(`#employee-table [data-testid="employee-name"]:has-text("${name}")`).first();
}

// ─── Tests ──────────────────────────────────────────────────

test.describe('Employee Data Persistence', () => {
  test.beforeEach(async () => {
    await clearAll();
  });

  test.afterAll(async () => {
    await clearAll();
  });

  test('should persist employees after page refresh', async ({ page }) => {
    await page.goto('/');
    await page.waitForLoadState('networkidle');

    const emp1 = generateTestEmployee({ name: 'Persist Test 1', email: 'persist1@company.com' });
    const emp2 = generateTestEmployee({ name: 'Persist Test 2', email: 'persist2@company.com' });

    await addEmployee(page, emp1);
    await addEmployee(page, emp2);

    await expect(employeeName(page, 'Persist Test 1')).toBeVisible();
    await expect(employeeName(page, 'Persist Test 2')).toBeVisible();

    // Refresh the page
    await page.reload();
    await page.waitForLoadState('networkidle');

    // Verify employees still exist after refresh
    await expect(employeeName(page, 'Persist Test 1')).toBeVisible({ timeout: 5000 });
    await expect(employeeName(page, 'Persist Test 2')).toBeVisible({ timeout: 5000 });
  });
});
