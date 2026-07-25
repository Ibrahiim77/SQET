# 🐛 How to Demonstrate Bug Automation to Your Professor

Follow these exact steps to show the automated bug creation and duplicate checking features.

---

## 🛠️ Step 1: Make a Test Fail on Purpose (Test ko jaan bujh kar fail karein)

1. Open the Playwright test file: [tests/e2e/employee-crud.spec.ts](file:///c:/Users/HP/Documents/SQET/tests/e2e/employee-crud.spec.ts#L108)
2. Locate line **108**:
   ```typescript
   // Normal Code (Green):
   await expect(employeeName(page, 'Alice Johnson')).toBeVisible();
   ```
3. Change it to this (Red/Failing code that fails in 1 second):
   ```typescript
   // Fails intentionally after 1000ms:
   await expect(employeeName(page, 'Wrong Name')).toBeVisible({ timeout: 1000 });
   ```

---

## 🚀 Step 2: Run the Jira Integrated Test (Jira command chalayein)

Run this command in your terminal (or select **Option 9** in `run-demo-menu.bat`):
```bash
npm run test:with-jira TODO-1
```
### What to observe in the terminal:
* Playwright runs the tests.
* The first test fails within 1 second.
* You will see the terminal output:
  `[TEST-RUNNER] Tests failed`
  `[TEST-RUNNER] Reporting failures to Jira...`
  `[JIRA] [INFO] Creating Bug: "[AUTO][PLAYWRIGHT][FAILED] should create a new employee"`
  `[JIRA] [INFO] Bug ticket created: TODO-XX`

---

## 📋 Step 3: Show the Bug Ticket in Jira (Jira Board par Bug dikhayein)

Go to your Jira board in the browser:
1. **Show the new Bug:** Explain that the ticket was created **automatically** by the script without manual filing.
2. **Show the logs/screenshot data:** The bug contains the full stack trace, Expected vs Actual results, and the failed screenshot path.
3. **Show the links:** Show the "relates to" link connecting the bug directly back to the user story `TODO-1`.

---

## 🔄 Step 4: Show Duplicate Prevention (Duplicate check dikhayein)

Run the exact same command again:
```bash
npm run test:with-jira TODO-1
```
### What to observe:
* The test fails again.
* But the terminal logs:
  `[JIRA] [INFO] Duplicate bug found: TODO-XX ... Skipping duplicate bug`
* **Explain to the professor:** *"This checks Jira via JQL query to ensure we don't spam the board with duplicate tickets if a test is run multiple times."*

---

## 🧹 Step 5: Revert Code Back to Normal (Code ko sahi karein)

1. Go back to [tests/e2e/employee-crud.spec.ts](file:///c:/Users/HP/Documents/SQET/tests/e2e/employee-crud.spec.ts#L108).
2. Restore line **108** to normal:
   ```typescript
   await expect(employeeName(page, 'Alice Johnson')).toBeVisible();
   ```
3. Verify tests are green again by running:
   ```bash
   npm test
   ```
