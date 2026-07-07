# QA Automation Technical Interview Guide
## Secure Bank Demo Project - Playwright Framework

---

## **SECTION 1: FRAMEWORK ARCHITECTURE & DESIGN PATTERNS**

### Q1: Explain your automation framework architecture and why you chose this design pattern.

**Expected Answer:**
Our framework is built on the **Page Object Model (POM)** pattern using Playwright with TypeScript. Here's why:

- **Page Object Model Benefits:**
  - **Maintainability**: All locators for a page are centralized in one class (e.g., `loginPage.ts`)
  - **Reusability**: Methods can be reused across multiple tests without code duplication
  - **Scalability**: Easy to add new tests or pages without affecting existing code
  - **Reduced Fragility**: Locator changes only need updates in one place

- **Our Architecture:**
  ```
  /pages          → Page Object Classes (loginPage, accountDashboardPage, etc.)
  /test           → Test Spec Files (loginPage.spec.ts, accountsDashboard.spec.ts)
  /fixtures       → Reusable test fixtures and hooks (loginFixture.ts)
  /utils          → Helper utilities and common functions
  /config         → Environment configuration (.env.qa)
  playwright.config.ts → Main Playwright configuration
  ```

- **Why Playwright?**
  - Modern, actively maintained framework
  - Built-in support for multiple browsers (Chrome, Firefox, Safari)
  - Powerful debugging tools (Inspector, Trace Viewer)
  - Excellent parallel execution capabilities
  - Native TypeScript support without additional tooling

**Follow-up Consideration**: Be ready to discuss trade-offs, such as POM can add overhead for very simple tests.

---

### Q2: Walk me through your Page Object Model implementation. Show me how loginPage.ts is structured.

**Expected Answer:**

```typescript
// loginPage.ts Structure Overview
export class BankLoginPage {
  // 1. Page and Locator properties
  readonly page: Page;
  readonly usernameInput: Locator;
  readonly passwordInput: Locator;
  readonly loginButton: Locator;
  readonly globalError: Locator;

  // 2. Constructor - Initialize page and locators
  constructor(page: Page) {
    this.page = page;
    this.usernameInput = page.locator(`[placeholder="Enter your username"]`);
    this.passwordInput = page.locator(`[placeholder="Enter your password"]`);
    this.loginButton = page.locator(`#login-btn`);
    this.globalError = page.locator(`#alert-message`);
  }

  // 3. Navigation method
  async goto() {
    await this.page.goto(`${process.env.baseUrl}`);
  }

  // 4. Business logic methods
  async login(username: string, password: string) {
    await this.usernameInput.pressSequentially(username);
    await this.passwordInput.pressSequentially(password);
    await this.loginButton.click();
  }

  // 5. Assertion methods
  async assertGlobalErrorMessage(expectedMessage: string) {
    await expect(this.globalError).toContainText(expectedMessage);
  }
}
```

**Key Principles:**
- **Single Responsibility**: Each method does one thing
- **Descriptive Names**: Methods clearly indicate what they do
- **No Test Logic**: Page objects don't contain assertions (keep that in tests)
- **Reusability**: Methods can be combined for complex workflows

---

### Q3: Explain the difference between your test files and page objects. Why separate them?

**Expected Answer:**

| Aspect | Page Objects | Test Files |
|--------|-------------|-----------|
| **Purpose** | Encapsulate UI interactions | Define test scenarios |
| **Contains** | Locators, navigation, actions | Assertions, test flow, test data |
| **Example** | `loginPage.login()` | `test('valid login', async ...)` |
| **Reusability** | Used by multiple tests | Single test case |
| **Change Impact** | UI change = update page object only | Minimal impact |

**Why Separate?**
1. **Maintainability**: Locator changes don't affect test logic
2. **Readability**: Tests read like business requirements
3. **DRY Principle**: Avoid duplicating locator selectors
4. **Team Collaboration**: QAs can write tests, automation engineers maintain page objects

---

## **SECTION 2: TEST DESIGN & COVERAGE**

### Q4: Describe your test scenarios for the login page. How do you categorize them?

**Expected Answer:**

Our login test suite (`loginPage.spec.ts`) covers three categories:

**Category 1: Positive Scenarios**
- Valid login with correct credentials → User navigates to dashboard
- Valid login with "Remember Me" checked → Cookies persist (when cleared, user not redirected)

**Category 2: Negative Scenarios (Validation)**
- Both username and password empty → Show validation errors for both
- Username empty, password filled → Show validation error for username only
- Password empty, username filled → Show validation error for password only

**Category 3: Security & Business Rules**
- Invalid credentials (wrong username AND password) → Global error message
- Valid username, wrong password → Global error message
- Whitespace handling in credentials → Verify exact matching (no trim)
- Password field is always masked → No autofill, remains masked during entry

**Category 4: UI/Functionality**
- All UI elements visible (logo, input fields, buttons, checkboxes)
- Password field is masked/type="password"
- Input fields accept text correctly

**Test Organization:**
```typescript
test.describe('Bank Login Page - Full Suite', () => {
  test.beforeEach(async ({ page }) => {
    // Common setup for all tests
    const loginPage = new BankLoginPage(page);
    await loginPage.goto();
  });
  
  test('valid login scenario', async ({ page }) => {
    // Individual test
  });
});
```

---

### Q5: What test data strategy do you use? How do you manage credentials?

**Expected Answer:**

We use **Environment Variable Management** for sensitive data:

```typescript
// config/.env.qa
baseUrl=https://qaplayground.com/bank/
DB_HOST=qa-db.company.com
TEST_USERNAME=admin
TEST_PASSWORD=admin123
```

**In playwright.config.ts:**
```typescript
import dotenv from 'dotenv';
dotenv.config({ path: path.resolve(__dirname, './config/.env.qa') });
```

**In tests:**
```typescript
const loginPage = new BankLoginPage(page);
await loginPage.login(process.env.TEST_USERNAME, process.env.TEST_PASSWORD);
```

**Best Practices:**
- ✅ **Never hardcode** credentials in test files
- ✅ **Use .env files** for different environments (dev, qa, staging)
- ✅ **Add .env to .gitignore** for security
- ✅ **Use different credentials** for each environment
- ❌ **DON'T** commit .env files with real credentials to git

**Alternative Approach for Enterprise:**
- Use AWS Secrets Manager / HashiCorp Vault
- Retrieve credentials at runtime during test initialization

---

## **SECTION 3: LOCATOR STRATEGIES**

### Q6: Explain the different locator strategies used in your project. How do you choose between them?

**Expected Answer:**

From analyzing `loginPage.ts`, we use multiple strategies:

**1. Attribute-based Locators (Recommended)**
```typescript
this.usernameInput = page.locator(`[placeholder="Enter your username"]`);
this.passwordInput = page.locator(`[placeholder="Enter your password"]`);
```
- **Pros**: Stable, semantic, not dependent on element position
- **Cons**: Attribute might change if UI design changes
- **When to use**: When dedicated attributes exist

**2. ID-based Locators (Most Reliable)**
```typescript
this.pageTitle = page.locator(`#app-title`);
this.loginButton = page.locator(`#login-btn`);
this.globalError = page.locator(`#alert-message`);
```
- **Pros**: Fastest, most stable, developers usually maintain IDs
- **Cons**: Requires coordination with dev team
- **When to use**: Always prefer IDs when available

**3. Class-based Locators (Less Preferred)**
```typescript
this.bankLogo = page.locator(`[class="relative p-12 bg-card border border-border/50 shadow-2xl rounded-full"]`);
```
- **Cons**: Fragile, styling changes break tests
- **When to use**: Only when no other option exists

**Locator Selection Hierarchy:**
1. ✅ **ID** → `page.locator('#submit-btn')`
2. ✅ **Data-testid** → `page.locator('[data-testid="login-button"]')`
3. ✅ **Placeholder/Alt/Title** → `page.locator('[placeholder="Username"]')`
4. ⚠️ **Name attribute** → `page.locator('[name="username"]')`
5. ❌ **XPath** → Last resort, hard to maintain
6. ❌ **CSS with classes** → Breaks with styling changes

**Playwright Built-in Locators (Best Practice):**
```typescript
// Use Playwright's role-based locators
await page.getByRole('button', { name: 'Login' }).click();
await page.getByPlaceholder('Enter username').fill('admin');
await page.getByLabel('Remember me').check();
```

---

### Q7: I see you're using `pressSequentially` for login. Why not just `.fill()`?

**Expected Answer:**

Great question! This is an important testing consideration:

**`pressSequentially()` vs `.fill()`**

```typescript
// Method 1: pressSequentially (Simulates real user typing)
await this.usernameInput.pressSequentially(username);
// - Slower, realistic typing speed
// - Triggers all keyboard events (onKeyDown, onKeyPress, onKeyUp, onChange)
// - Better for catching client-side validation issues
// - More reliable for autocomplete/suggestion testing

// Method 2: fill() (Synthetic input)
await this.usernameInput.fill(username);
// - Fast, sets value directly
// - Might skip some event handlers
// - May miss validation that relies on keyboard events
```

**Use Case Decision:**
- **`pressSequentially`**: For user-facing features where realistic input matters
- **`fill()`**: For high-volume tests or when speed is critical

**In Our Project:**
We chose `pressSequentially` because:
1. Login is security-sensitive → simulate real user behavior
2. May have client-side keyboard validation
3. Want to catch potential issues with input masking (password field)

**Performance Consideration:**
If performance becomes an issue, we could use `fill()` for non-critical tests:
```typescript
// Fast path for setup/teardown
await usernameInput.fill('test-user-001');

// Realistic path for security testing
await usernameInput.pressSequentially(suspiciousInput);
```

---

## **SECTION 4: TEST EXECUTION & CONFIGURATION**

### Q8: Explain your Playwright configuration. Why are these settings important?

**Expected Answer:**

```typescript
export default defineConfig({
  testDir: './test',                           // Where test files are located
  timeout: 100 * 1000,                         // 100 seconds per test
  fullyParallel: true,                         // Run tests in parallel
  forbidOnly: !!process.env.CI,                // Fail if test.only() left in code
  retries: process.env.CI ? 2 : 0,             // Retry failed tests in CI
  workers: process.env.CI ? 1 : 1,             // Single worker (can change to 4)
  reporter: 'html',                            // Generate HTML reports
  use: {
    headless: false,                           // Show browser UI (for debugging)
    trace: 'on',                               // Record detailed traces
    screenshot: 'only-on-failure',             // Screenshot failures
    video: 'on',                               // Record videos
  },
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'], ... }
    }
  ]
});
```

**Key Settings Explained:**

| Setting | Why It Matters |
|---------|----------------|
| `timeout: 100 * 1000` | Prevents tests from hanging indefinitely |
| `fullyParallel: true` | Faster execution, but requires test isolation |
| `forbidOnly: !!process.env.CI` | Prevents accidental skipping of tests in CI/CD |
| `retries: process.env.CI ? 2 : 0` | Flaky tests get another chance in CI |
| `trace: 'on'` | Crucial for debugging failed tests |
| `screenshot: 'only-on-failure'` | Saves space while capturing failure context |
| `video: 'on'` | Shows exactly what happened when test fails |

**Parallelization Strategy:**
```typescript
// Current: workers: 1 (Sequential execution)
// Reason: Safer for shared resources, easier debugging
// Could scale to: workers: 4 (if tests are isolated)

// IMPORTANT: For parallel execution, tests must:
// - Have no shared state
// - Use separate test accounts
// - Not interfere with each other
```

---

### Q9: How do you handle waiting for elements? Show me best practices.

**Expected Answer:**

Playwright has intelligent waiting built-in, but you need to use it correctly:

**Method 1: Automatic Waiting (Recommended)**
```typescript
// Playwright waits for the element to be actionable
await this.loginButton.click();
// Automatically waits for: visibility, attachToDOM, enabled, stable position
```

**Method 2: Explicit Wait (When Needed)**
```typescript
// Wait for element with specific condition
await this.page.waitForSelector('#loading-spinner', { state: 'hidden' });
await this.rememberMeCheckbox.waitFor({ timeout: 4000 });
```

**Method 3: Conditional Wait (For Complex Scenarios)**
```typescript
// Wait for element, then wait for condition
await expect(page).toHaveTitle('Dashboard');  // Title change indicates navigation done
```

**Anti-Pattern (Don't Do This):**
```typescript
// ❌ Hard sleep - unpredictable and slow
await page.waitForTimeout(3000);

// ❌ Brittle XPath-based wait
await page.waitForXPath("//button[contains(text(), 'Submit')]");
```

**Best Practice Summary:**
1. ✅ **Use role-based locators** → Playwright waits automatically
2. ✅ **Use `expect()` for assertions** → Built-in smart waiting
3. ✅ **Use `waitFor()` for navigation** → When page state fundamentally changes
4. ❌ **Avoid hard sleeps** → They make tests slow and flaky

---

## **SECTION 5: FIXTURES & REUSABLE CODE**

### Q10: What is your fixture strategy? How do you reuse code across tests?

**Expected Answer:**

Fixtures are pre-configured objects that are available to tests. We use them for:

**From Your Project - loginFixture.ts:**
```typescript
export const loginFixture = base.extend({
  authenticatedPage: async ({ page }, use) => {
    // Setup: Log in before test
    const loginPage = new BankLoginPage(page);
    await loginPage.goto();
    await loginPage.login('admin', 'admin123');
    
    // Use: Test code runs here with logged-in user
    await use(page);
    
    // Teardown: Clear cookies after test
    await page.context().clearCookies();
  }
});
```

**Using the Fixture in Tests:**
```typescript
import { loginFixture as test } from '../fixtures/loginFixture';

test('user can view account dashboard', async ({ authenticatedPage }) => {
  // Automatically logged in, no setup code needed
  const dashboard = new AccountDashboardPage(authenticatedPage);
  await expect(dashboard.accountBalance).toBeVisible();
});
```

**Benefits:**
- **DRY Principle**: No repeated login code in every test
- **Test Isolation**: Each test gets a fresh session
- **Maintenance**: Update login logic once, affects all tests

**Common Fixture Patterns:**

```typescript
// Fixture 1: Authenticated User
export const authenticatedTest = base.extend({
  authenticatedPage: async ({ page }, use) => {
    await loginAsAdmin(page);
    await use(page);
    await cleanupSession(page);
  }
});

// Fixture 2: User with Specific Roles
export const roleBasedTest = base.extend({
  adminPage: async ({ page }, use) => {
    await loginAsRole(page, 'admin');
    await use(page);
  },
  
  userPage: async ({ page }, use) => {
    await loginAsRole(page, 'user');
    await use(page);
  }
});

// Fixture 3: Pre-populated Database State
export const dataFixture = base.extend({
  testAccounts: async ({ }, use) => {
    const accounts = await createTestAccounts(['account1', 'account2']);
    await use(accounts);
    await deleteTestAccounts(accounts);
  }
});
```

---

## **SECTION 6: ASSERTIONS & VALIDATION**

### Q11: Show me how you structure assertions. What's the difference between Playwright assertions and manual checks?

**Expected Answer:**

**Playwright Built-in Assertions (Recommended):**
```typescript
// These have built-in retries and waiting
await expect(loginPage.globalError).toContainText('Invalid username or password');
await expect(page).toHaveURL('https://qaplayground.com/bank/dashboard');
await expect(loginPage.usernameInput).toBeVisible();

// Wait up to 5 seconds for condition
await expect(loginPage.loginButton).toBeEnabled({ timeout: 5000 });
```

**Manual Assertions (Less Preferred):**
```typescript
// No automatic waiting
const errorText = await loginPage.globalError.textContent();
expect(errorText).toBe('Invalid username or password');
```

**Why Playwright Assertions are Better:**

| Feature | Playwright Assertions | Manual Assertions |
|---------|----------------------|------------------|
| **Auto Retry** | ✅ Retries for 5s | ❌ Fails immediately |
| **Visibility Check** | ✅ Ensures element visible | ❌ May find hidden elements |
| **Readability** | ✅ Clear intent | ❌ More verbose |
| **Flakiness** | ✅ Less flaky | ❌ More flaky |

**Common Playwright Matchers:**
```typescript
// Visibility
await expect(element).toBeVisible();
await expect(element).toBeHidden();
await expect(element).toBeDisabled();

// Content
await expect(element).toContainText('text');
await expect(element).toHaveText('exact text');

// Value
await expect(input).toHaveValue('expected value');

// State
await expect(page).toHaveURL('https://...');
await expect(page).toHaveTitle('Page Title');
```

**Assertion Method in Your Page Object:**
```typescript
async assertFieldErrorMessages(expectedErrors: { 
  userMsg?: string; 
  passMsg?: string; 
}) {
  // Use Playwright assertions for reliability
  if (expectedErrors.userMsg) {
    await expect(this.usernameError).toContainText(expectedErrors.userMsg);
  }
  if (expectedErrors.passMsg) {
    await expect(this.passwordError).toContainText(expectedErrors.passMsg);
  }
}
```

---

## **SECTION 7: ERROR HANDLING & DEBUGGING**

### Q12: How do you debug a failing test? Walk me through your process.

**Expected Answer:**

**Step 1: Run Test with Debugging Enabled**
```bash
# Run single test with headed mode
npx playwright test loginPage.spec.ts --headed

# Run with debug mode (interactive inspector)
npx playwright test loginPage.spec.ts --debug

# Run with trace (creates detailed recording)
npx playwright test loginPage.spec.ts --trace on
```

**Step 2: Use Generated Artifacts**
```
test-results/
├── loginPage-should-login-chromium/
│   ├── test-failed-1.png          # Failure screenshot
│   ├── video.webm                 # Full video recording
│   └── trace.zip                  # Detailed trace
```

**Step 3: View Trace in Playwright Inspector**
```bash
# Open trace viewer
npx playwright show-trace test-results/loginPage-should-login-chromium/trace.zip
```

**Step 4: Common Issues and Fixes**

| Issue | Cause | Fix |
|-------|-------|-----|
| Element not found | Wrong locator | Update locator, use `getByRole()` |
| Timeout | Element not visible | Add `waitFor()`, check UI state |
| Stale element | Page changed | Use fresh locator, re-query element |
| Network failure | Unreliable connection | Add retry logic, check network conditions |

**Example: Debugging a Failed Test**
```typescript
// Original failing test
test('login should work', async ({ page }) => {
  const loginPage = new BankLoginPage(page);
  await loginPage.goto();
  await loginPage.login('admin', 'admin123');
  // Test fails here, no clear error
});

// Debug version with logging
test('login should work - DEBUG', async ({ page }) => {
  const loginPage = new BankLoginPage(page);
  console.log('Navigating to login page...');
  await loginPage.goto();
  
  console.log('Checking if login button is visible...');
  const isVisible = await loginPage.loginButton.isVisible();
  console.log(`Login button visible: ${isVisible}`);
  
  console.log('Attempting login...');
  await loginPage.login('admin', 'admin123');
  
  console.log('Checking for errors...');
  const errorVisible = await loginPage.globalError.isVisible().catch(() => false);
  console.log(`Error message visible: ${errorVisible}`);
});
```

**Advanced: Use Page Inspector**
```typescript
// Pause execution and inspect in browser
test('login with inspector', async ({ page }) => {
  const loginPage = new BankLoginPage(page);
  await loginPage.goto();
  
  await page.pause();  // Opens inspector, you can interact manually
  
  await loginPage.login('admin', 'admin123');
});
```

---

## **SECTION 8: CI/CD INTEGRATION**

### Q13: How would you integrate this framework into a CI/CD pipeline? What changes would you make?

**Expected Answer:**

**Current Configuration Issues for CI/CD:**

```typescript
// Current playwright.config.ts
use: {
  headless: false,        // ❌ Can't run headless in CI
  video: 'on',           // ⚠️ Creates large artifacts
  screenshot: 'only-on-failure',  // ✅ Good for CI
  trace: 'on',           // ⚠️ Can be expensive
}
```

**Optimized Config for CI/CD:**
```typescript
export default defineConfig({
  testDir: './test',
  fullyParallel: true,
  forbidOnly: true,        // ✅ Enforce no test.only() in CI
  retries: 2,              // ✅ Retry flaky tests
  workers: 4,              // ✅ Parallel execution in CI
  
  reporter: [
    ['html'],
    ['json', { outputFile: 'test-results.json' }],
    ['junit', { outputFile: 'junit.xml' }],  // ✅ For Jenkins
  ],
  
  use: {
    baseURL: process.env.BASE_URL || 'https://qaplayground.com/bank/',
    headless: true,                          // ✅ For CI
    video: process.env.CI ? 'retain-on-failure' : 'off',  // Save space
    trace: process.env.CI ? 'retain-on-failure' : 'on',   // Save space
    screenshot: 'only-on-failure',
  }
});
```

**GitHub Actions CI/CD Example:**
```yaml
name: Playwright Tests

on:
  push:
    branches: [ main, develop ]
  pull_request:
    branches: [ main ]

jobs:
  test:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3
      
      - name: Setup Node
        uses: actions/setup-node@v3
        with:
          node-version: '18'
      
      - name: Install dependencies
        run: npm ci && npx playwright install
      
      - name: Run tests
        run: npm test
        env:
          BASE_URL: ${{ secrets.QA_BASE_URL }}
          TEST_USERNAME: ${{ secrets.QA_TEST_USER }}
          TEST_PASSWORD: ${{ secrets.QA_TEST_PASSWORD }}
      
      - name: Upload test results
        if: always()
        uses: actions/upload-artifact@v3
        with:
          name: playwright-report
          path: playwright-report/
          retention-days: 30
      
      - name: Publish test report
        if: always()
        uses: daun/playwright-report-action@v3
        with:
          report-path: playwright-report/
```

**Jenkins Pipeline Example:**
```groovy
pipeline {
  agent any
  
  environment {
    BASE_URL = credentials('qa-base-url')
    TEST_USERNAME = credentials('qa-test-username')
    TEST_PASSWORD = credentials('qa-test-password')
  }
  
  stages {
    stage('Install') {
      steps {
        sh 'npm ci && npx playwright install'
      }
    }
    
    stage('Run Tests') {
      steps {
        sh 'npm test'
      }
    }
    
    stage('Publish Results') {
      always {
        junit 'junit.xml'
        publishHTML([
          reportDir: 'playwright-report',
          reportFiles: 'index.html',
          reportName: 'Playwright Report'
        ])
      }
    }
  }
}
```

**Best Practices:**
1. ✅ **Use Environment Variables** for sensitive data
2. ✅ **Run in Headless Mode** in CI
3. ✅ **Generate Multiple Reports** (HTML, JUnit, JSON)
4. ✅ **Retry Flaky Tests** (2-3 times)
5. ✅ **Parallelize Execution** (adjust worker count)
6. ✅ **Capture Artifacts** (screenshots, videos, traces)
7. ✅ **Set Reasonable Timeouts** for CI environments

---

## **SECTION 9: ADVANCED TOPICS**

### Q14: How would you handle a test that needs to test API interactions? How does it differ from UI testing?

**Expected Answer:**

**Scenario: Testing Payment Processing**

**API Testing Approach:**
```typescript
test('payment processing via API', async ({ context }) => {
  // Use Playwright's API testing capabilities
  const request = context.request;
  
  // 1. Create account via API
  const createResponse = await request.post(`${process.env.API_URL}/accounts`, {
    data: {
      name: 'Test Account',
      accountType: 'savings',
      initialBalance: 1000
    },
    headers: {
      Authorization: `Bearer ${process.env.API_TOKEN}`
    }
  });
  
  const account = await createResponse.json();
  expect(createResponse.ok()).toBeTruthy();
  expect(account.id).toBeDefined();
  
  // 2. Make payment via API
  const paymentResponse = await request.post(`${process.env.API_URL}/payments`, {
    data: {
      accountId: account.id,
      amount: 100,
      recipientId: 'recipient-123'
    }
  });
  
  expect(paymentResponse.ok()).toBeTruthy();
  
  // 3. Verify via UI
  const loginPage = new BankLoginPage(page);
  await loginPage.goto();
  await loginPage.login('admin', 'admin123');
  
  const dashboard = new AccountDashboardPage(page);
  const balance = await dashboard.getAccountBalance(account.id);
  expect(balance).toBe(900);  // 1000 - 100
});
```

**UI vs API Testing:**

| Aspect | UI Testing | API Testing |
|--------|-----------|-----------|
| **Speed** | Slower (renders pages) | Fast (direct calls) |
| **Flakiness** | Higher (UI dependencies) | Lower (direct communication) |
| **Test Data** | Via UI or fixtures | Via API directly |
| **Browser** | Required | Not required |
| **When to Use** | User workflows, UI validation | Data setup, backend verification |

**Hybrid Approach (Recommended):**
```typescript
test('end-to-end payment flow - recommended', async ({ page, context }) => {
  // 1. Setup: Create test data via API (fast)
  const accountId = await createAccountViaAPI(context);
  
  // 2. Test: User flow via UI (real user experience)
  const loginPage = new BankLoginPage(page);
  await loginPage.goto();
  await loginPage.login('admin', 'admin123');
  
  const paymentPage = new PaymentPage(page);
  await paymentPage.sendPayment(accountId, 100);
  
  // 3. Verify: Confirm via API (fast, reliable)
  const balance = await getAccountBalanceViaAPI(context, accountId);
  expect(balance).toBe(900);
});
```

**Benefits of Hybrid Approach:**
- ✅ Fast test execution (minimize UI interactions)
- ✅ Realistic user workflows (actual UI testing)
- ✅ Reliable verification (direct API calls)
- ✅ Better test isolation (API for setup/teardown)

---

### Q15: How would you handle cross-browser testing in your framework?

**Expected Answer:**

**Multi-Browser Configuration:**
```typescript
// playwright.config.ts - Activate multiple browsers
export default defineConfig({
  // ... other config ...
  
  projects: [
    {
      name: 'chromium',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'firefox',
      use: { ...devices['Desktop Firefox'] },
    },
    {
      name: 'webkit',
      use: { ...devices['Desktop Safari'] },
    },
    {
      name: 'Mobile Chrome',
      use: { ...devices['Pixel 5'] },
    },
    {
      name: 'Mobile Safari',
      use: { ...devices['iPhone 12'] },
    },
  ],
});
```

**Running Tests:**
```bash
# Run all browsers
npx playwright test

# Run specific browser
npx playwright test --project=chromium

# Run multiple specific browsers
npx playwright test --project=chromium --project=firefox
```

**Browser-Specific Handling:**
```typescript
test('login works across browsers', async ({ page, browserName }) => {
  // All browsers
  const loginPage = new BankLoginPage(page);
  await loginPage.goto();
  await loginPage.login('admin', 'admin123');
  
  // Browser-specific assertions
  if (browserName === 'webkit') {
    // Safari-specific behavior
    await expect(page).toHaveTitle(/QA Playground/);
  } else {
    // Chrome and Firefox
    await expect(page).toHaveURL(/bank\/dashboard/);
  }
});
```

**Handling Compatibility Issues:**
```typescript
test('mobile navigation', async ({ page, isMobile, browserName }) => {
  const loginPage = new BankLoginPage(page);
  await loginPage.goto();
  
  if (isMobile) {
    // Mobile devices - tap instead of click
    await page.tap('button:has-text("Menu")');
  } else {
    // Desktop - click normally
    await page.click('button:has-text("Menu")');
  }
});
```

**CI/CD with Multiple Browsers:**
```yaml
# .github/workflows/test.yml
test:
  strategy:
    matrix:
      browser: [chromium, firefox, webkit]
  steps:
    - run: npx playwright test --project=${{ matrix.browser }}
```

---

## **SECTION 10: PERFORMANCE & SCALABILITY**

### Q16: How would you scale this framework for 1000+ tests? What challenges would you face?

**Expected Answer:**

**Challenge 1: Test Execution Time**

```typescript
// Current: ~5 tests × 20 seconds = 100 seconds
// Scale to: 1000 tests = 5-6 hours (unacceptable)

// Solution: Optimize with parallelization
export default defineConfig({
  workers: process.env.CI 
    ? Math.ceil(require('os').cpus().length / 2)  // Use half available cores
    : 4,
  fullyParallel: true,
});
```

**Challenge 2: Test Data Management**

```typescript
// ❌ Problem: All tests share same test data
test('user can create account', async ({ page }) => {
  await createAccount('test-account-1');  // What if other tests use this?
});

// ✅ Solution: Dynamic test data
import { v4 as uuid } from 'uuid';

test('user can create account', async ({ page }) => {
  const uniqueName = `test-account-${uuid()}`;
  await createAccount(uniqueName);
});
```

**Challenge 3: Flaky Tests at Scale**

```typescript
// Better retry strategy for CI
export default defineConfig({
  retries: process.env.CI ? {
    maxRetries: 2,
    timeout: 30000,
  } : 0,
  
  // Only retry specific tests
  projects: [{
    name: 'critical-path',
    testMatch: '**/critical/**',
    retries: 3,  // More retries for critical tests
  }],
});
```

**Challenge 4: Resource Management**

```typescript
// Monitor and manage resources
test.beforeEach(async ({ page, context }) => {
  // Clear cache to prevent memory leaks
  await context.clearCookies();
  await page.evaluate(() => {
    localStorage.clear();
    sessionStorage.clear();
  });
});

test.afterEach(async ({ page }) => {
  // Graceful cleanup
  await page.close();
});
```

**Challenge 5: Test Organization**

```
tests/
├── critical/              # High-priority tests, more retries
│   ├── login.spec.ts
│   ├── payment.spec.ts
│   └── security.spec.ts
├── functional/            # Main feature tests
│   ├── accounts/
│   ├── transactions/
│   └── transfers/
├── smoke/                 # Quick validation tests
│   └── smoke.spec.ts
└── regression/            # Full coverage tests
    └── regression.spec.ts
```

**Running by Test Category:**
```bash
# Run only critical tests (fast feedback)
npx playwright test --grep @critical

# Run smoke tests (quick validation)
npx playwright test tests/smoke

# Run full regression (nightly)
npx playwright test tests/regression --workers 8
```

**Test Tagging for Better Organization:**
```typescript
test('critical: valid login', { tag: '@critical' }, async ({ page }) => {
  // This test
});

test('smoke: page loads', { tag: '@smoke' }, async ({ page }) => {
  // This test
});

// Run only critical and smoke tests
npx playwright test --grep "@critical|@smoke"
```

**Solution Summary for Scaling to 1000+ Tests:**
1. ✅ **Parallelize** with appropriate worker count
2. ✅ **Categorize tests** (critical, functional, smoke)
3. ✅ **Use dynamic test data** to prevent conflicts
4. ✅ **Implement smart retries** for flaky tests
5. ✅ **Monitor resource usage** and clean up properly
6. ✅ **Run tests in stages** (fast smoke, then full suite)
7. ✅ **Use tags/markers** for selective execution

---

## **SECTION 11: BEST PRACTICES & ANTI-PATTERNS**

### Q17: What are common anti-patterns you've learned to avoid?

**Expected Answer:**

**Anti-Pattern 1: Hard Sleeps (Very Bad)**
```typescript
// ❌ DON'T
await page.waitForTimeout(5000);  // Arbitrary wait, makes tests slow

// ✅ DO
await expect(page.locator('text=Welcome')).toBeVisible();  // Wait for condition
```

**Anti-Pattern 2: Shared State Between Tests**
```typescript
// ❌ DON'T
let userId;
test('create user', async ({ page }) => {
  userId = await createUser();  // Store in variable
});

test('update user', async ({ page }) => {
  await updateUser(userId);  // Depends on previous test
});

// ✅ DO
test('create and update user', async ({ page }) => {
  const userId = await createUser();
  await updateUser(userId);
});
```

**Anti-Pattern 3: UI Testing for API Validation**
```typescript
// ❌ DON'T (Slow and fragile)
test('payment processes', async ({ page }) => {
  await loginViaUI();
  await navigateToPayments();
  await submitPaymentForm();
  await waitForSuccess();  // Takes 30 seconds
});

// ✅ DO (Fast and reliable)
test('payment processes', async ({ context }) => {
  // Setup via API (1 second)
  const paymentId = await submitPaymentViaAPI();
  
  // Verify via UI (5 seconds)
  const loginPage = new BankLoginPage(page);
  await loginPage.goto();
  await expect(loginPage.successMessage).toContainText(paymentId);
});
```

**Anti-Pattern 4: Overly Complex Page Objects**
```typescript
// ❌ DON'T (Too much logic)
export class LoginPage {
  async loginAndWaitForDashboard(username, password) {
    await this.login(username, password);
    await this.page.waitForNavigation();
    await this.page.waitForLoadState('networkidle');
    await expect(this.dashboardHeader).toBeVisible();
    // Test logic creeping into page object
  }
}

// ✅ DO (Simple, focused methods)
export class LoginPage {
  async login(username, password) {
    await this.usernameInput.fill(username);
    await this.passwordInput.fill(password);
    await this.loginButton.click();
  }
}

// Test handles navigation and assertions
test('login and navigate', async ({ page }) => {
  const loginPage = new BankLoginPage(page);
  await loginPage.goto();
  await loginPage.login('admin', 'admin123');
  
  const dashboard = new DashboardPage(page);
  await expect(dashboard.header).toBeVisible();
});
```

**Anti-Pattern 5: Long Test Descriptions (Misleading)**
```typescript
// ❌ DON'T
test('user can login and navigate to dashboard and check balance and transfer money and see transaction history and download statement', async ({ page }) => {
  // Multiple scenarios in one test
});

// ✅ DO
test('valid login with correct credentials', async ({ page }) => {
  // Single responsibility
  const loginPage = new BankLoginPage(page);
  await loginPage.goto();
  await loginPage.login('admin', 'admin123');
  await expect(page).toHaveURL(/dashboard/);
});
```

**Anti-Pattern 6: Brittle Locators**
```typescript
// ❌ DON'T (XPath-based, fragile)
const button = page.locator('//div[@class="container"]/div[2]/button[1]');

// ✅ DO (ID or attribute-based, stable)
const button = page.locator('#submit-button');

// ✅ BETTER (Role-based, semantic)
const button = page.getByRole('button', { name: 'Submit' });
```

**Anti-Pattern 7: Ignoring Flakiness**
```typescript
// ❌ DON'T (Flaky test ignored)
test('sometimes works', async ({ page }) => {
  // Non-deterministic behavior
  await page.click('button');
  await page.waitForTimeout(Math.random() * 5000);  // Random wait!
});

// ✅ DO (Investigate root cause)
test('consistent behavior', async ({ page }) => {
  // Understand timing, use proper waits
  const button = page.locator('button');
  await expect(button).toBeVisible();
  await button.click();
  await expect(page).toHaveURL(/expected-url/);  // Wait for state change
});
```

---

### Q18: How do you maintain tests over time? What's your test maintenance strategy?

**Expected Answer:**

**Strategy 1: Regular Refactoring**
```typescript
// Quarterly: Review and refactor page objects
// Before:
readonly complexSelector = page.locator(
  'div[class*="container"] > div:has-text("Settings") + div button'
);

// After:
readonly settingsButton = page.getByRole('button', { name: 'Settings' });
```

**Strategy 2: Deprecated Test Cleanup**
```typescript
// Remove tests that no longer represent user journeys
// Question: "Do real users do this?"
// If NO → Delete the test

// Consolidate overlapping tests
test('login with valid credentials', async ({ page }) => {
  // Primary test
});

// Remove duplicate
// test('admin can login with admin credentials', async ({ page }) => {
//   // Duplicate of above
// });
```

**Strategy 3: Documentation**
```typescript
/**
 * Tests that verify login functionality
 * 
 * Prerequisites:
 * - Bank URL accessible: ${process.env.BASE_URL}
 * - Test user account exists: admin/admin123
 * 
 * Coverage:
 * - ✅ Positive: Valid login with correct credentials
 * - ✅ Negative: Invalid credentials show error
 * - ✅ Validation: Empty fields show validation errors
 * 
 * Maintenance Notes:
 * - Password field uses type="password" for masking (security)
 * - Remember me uses sessionStorage (verify with dev team)
 * - Global error message ID: #alert-message (stable)
 */

test.describe('Bank Login Page', () => {
  // Tests...
});
```

**Strategy 4: Monitor and Alert**
```typescript
// Identify flaky tests (fail inconsistently)
const flakyTests = [];

test.afterEach(async ({ test }) => {
  if (test.status !== 'passed') {
    flakyTests.push(test.title);
    // Alert team if failure rate > 10%
  }
});
```

**Strategy 5: Version Control**
```bash
# Commit test changes separately from code changes
git commit -m "test: add edge case for empty username validation"
git commit -m "test: update login page selector for new input ID"
git commit -m "test: remove duplicate remember-me test"
```

---

## **SECTION 12: INTERVIEW CLOSING TOPICS**

### Q19: What would be your first improvement to this framework if you had 1 week?

**Expected Answer:**
I would prioritize based on current pain points:

**Priority 1: Add Comprehensive Test Report (2 days)**
```typescript
// Current: Only HTML report
// Add: Test metrics, trend analysis, failure patterns

reporter: [
  ['html'],
  ['json', { outputFile: 'test-metrics.json' }],  // For analytics
  ['junit', { outputFile: 'junit.xml' }],          // For CI/CD
  ['custom', { path: './custom-reporter.ts' }],    // Custom metrics
]
```

**Priority 2: Implement Robust Error Handling (2 days)**
```typescript
// Add structured logging
export class Logger {
  static info(message: string, data?: any) {
    console.log(`[INFO] ${message}`, data);
  }
  
  static error(message: string, error: Error) {
    console.error(`[ERROR] ${message}`, error);
  }
}

// Use in tests
Logger.info('Test started: Login flow');
```

**Priority 3: Add Visual Testing (2 days)**
```typescript
// Compare screenshots for visual regressions
import { expect } from '@playwright/test';

test('login page layout', async ({ page }) => {
  await page.goto(baseURL);
  await expect(page).toHaveScreenshot('login-page.png');
});
```

**Priority 4: Environment-Based Testing (1 day)**
```typescript
// Support multiple environments
const envConfig = {
  qa: 'https://qa-bank.example.com',
  staging: 'https://staging-bank.example.com',
  prod: 'https://bank.example.com',
};

export default defineConfig({
  use: {
    baseURL: envConfig[process.env.ENVIRONMENT || 'qa'],
  },
});
```

---

### Q20: Describe a challenging automation problem you've solved. How would you approach it?

**Expected Answer:**
*(This is your opportunity to showcase real problem-solving. Structure your answer with STAR method)*

**Example: "Handling Dynamic Wait Times"**

**Situation**: In a real project, payment processing took variable time (5-30 seconds) depending on load.

**Task**: Write reliable tests that don't fail due to timing issues.

**Action**:
```typescript
// Instead of hard-coded wait
// ❌ await page.waitForTimeout(10000);

// Implement intelligent wait with condition
export async function waitForPaymentCompletion(page: Page, maxWait = 60000) {
  const startTime = Date.now();
  
  while (Date.now() - startTime < maxWait) {
    const status = await page.locator('#payment-status').textContent();
    
    if (status === 'COMPLETED') {
      return true;
    } else if (status === 'FAILED') {
      throw new Error('Payment failed');
    }
    
    await page.waitForTimeout(1000);  // Check every second
  }
  
  throw new Error(`Payment not completed within ${maxWait}ms`);
}

// Use in test
test('payment completes successfully', async ({ page }) => {
  const loginPage = new BankLoginPage(page);
  await loginPage.goto();
  await loginPage.login('admin', 'admin123');
  
  const paymentPage = new PaymentPage(page);
  await paymentPage.initiatePayment(100);
  
  await waitForPaymentCompletion(page);
  await expect(page.locator('#success-message')).toBeVisible();
});
```

**Result**: Tests became reliable, no more random failures due to timing.

**Lesson Learned**: Always understand *why* something times out before trying to fix it.

---

## **BONUS: QUESTIONS YOU SHOULD ASK YOUR INTERVIEWER**

1. **"What's the current pain point with the automation framework?"**
   - Shows you're focused on solving real problems

2. **"How often do tests run in your CI/CD pipeline?"**
   - Helps you understand performance requirements

3. **"What's the biggest challenge your team faces with automation?"**
   - Shows interest in team problems, not just technical ones

4. **"How do you handle flaky tests in your pipeline?"**
   - Reveals maturity of their testing practices

5. **"What's your strategy for test data management at scale?"**
   - Important for complex systems

---

## **FINAL TIPS FOR YOUR INTERVIEW**

✅ **DO:**
- Explain your thought process, don't just code
- Ask clarifying questions
- Discuss trade-offs and best practices
- Show you've worked with real problems
- Mention how you'd improve the current framework
- Ask about their challenges and pain points

❌ **DON'T:**
- Memorize code examples (understand concepts instead)
- Over-engineer solutions (keep it simple)
- Claim expertise in technologies you haven't used
- Ignore edge cases and error scenarios
- Forget to mention testing pyramid (unit → integration → E2E)

---

## **TESTING PYRAMID REMINDER**

```
        /\
       /E2E\         ← Few (10-20 tests)
      /  UI  \       
     /--------\
    /Integration\    ← Some (50-100 tests)
   /  API+DB    \
  /-----------\
 /Unit Tests   \    ← Many (1000+ tests)
/Fastest/Most  \
```

Your framework is building E2E tests (top of pyramid). Understand where they fit in the overall strategy.

---

## **GOOD LUCK! 🚀**

Remember: Interviewers want to see how you think and problem-solve, not just what you know. Be confident in your experience, ask good questions, and show genuine interest in solving testing challenges.
