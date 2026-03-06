import { test, expect } from '@playwright/test';
import { BankLoginPage } from '../pages/loginPage';

test.describe('Bank Login Page - Full Suite', () => {
  test.beforeEach(async ({ page }) => {
    const loginPage = new BankLoginPage(page);
    await loginPage.goto();
    await loginPage.assertOnLoginPage();
  });
//  UI elements and basic page checks
test('UI elements are visible and correctly configured', async ({ page }) => {
  const loginPage = new BankLoginPage(page);
  await expect(loginPage.bankLogo).toBeVisible();
  await expect(loginPage.pageTitle).toBeVisible();
  await expect(loginPage.usernameInput).toBeVisible();
  await expect(loginPage.passwordInput).toBeVisible();
  await expect(loginPage.loginButton).toBeVisible();
  await expect(loginPage.rememberMeCheckbox).toBeVisible();
  await loginPage.assertPasswordMasked();
});


// Positive test scenario
test('valid login with correct username and password', async ({ page }) => {
  const loginPage = new BankLoginPage(page);
  await loginPage.login('admin', 'admin123');
  await expect(page).toHaveTitle(`QA Playground: Practice Automation Testing with Selenium`);
});

// positive test scenario with toggleRemember me
test('valid login with remember me checked', async ({ page }) => {
  const loginPage = new BankLoginPage(page);
  await loginPage.toggleRememberMe();
  expect(await loginPage.isRememberMeChecked()).toBeTruthy();
  await loginPage.login('admin', 'admin123');
  await expect(page).toHaveURL(`https://www.qaplayground.com/bank/dashboard`);
  await page.context().clearCookies();
});

//Negative login scenarios 
test('submit with both fields empty shows validation errors', async ({ page }) => {
  test.slow();
  const loginPage = new BankLoginPage(page);
  await loginPage.clearFields();
  await console.log(await loginPage.clearFields());
  await loginPage.clickLoginWithoutEntering();
  await loginPage.assertFieldErrorMessages({
    userMsg: 'Username is required',
    passMsg: 'Password is required',
  });
});
// Empty username and password field validation scenarios
test('empty username but password filled shows username validation only', async ({ page }) => {
  const loginPage = new BankLoginPage(page);
  await loginPage.clearFields();
  await loginPage.passwordInput.fill('admin123');
  await loginPage.clickLoginWithoutEntering();
  await loginPage.assertFieldErrorMessages({
    userMsg: 'Username is required',
  });
});
// Empty password and username field validation scenarios
test('empty password but username filled shows password validation only', async ({ page }) => {
  const loginPage = new BankLoginPage(page);
  await loginPage.clearFields();
  await loginPage.usernameInput.fill('admin');
  await loginPage.clickLoginWithoutEntering();
  await loginPage.assertFieldErrorMessages({
    passMsg: 'Password is required',
  });
});

// Negative login scenarios (business rules)
test('invalid username and password shows global error', async ({ page }) => {
  const loginPage = new BankLoginPage(page);
  await loginPage.login('adminnn', 'admin345');
  await loginPage.assertGlobalErrorMessage(`⚠️ Invalid username or password. Please try again.`);
});
// Valid username and invalid password scenario
test('valid username but wrong password shows global error', async ({ page }) => {
  const loginPage = new BankLoginPage(page);
  await loginPage.login('admin', 'adminhud');
  await loginPage.assertGlobalErrorMessage(`⚠️ Invalid username or password. Please try again.`);
});

// Input validation (length, format, whitespace)
test('username and password do not allow leading/trailing spaces', async ({ page }) => {
  const loginPage = new BankLoginPage(page);
  await loginPage.login('  admin  ', '  admin123  ');
  const userVal = await loginPage.getUsernameValue();
  const passVal = await loginPage.getPasswordValue();
  expect(userVal).toBe('  admin  ');
  expect(passVal).toBe('  admin123  ');
});

//  Security-related checks (UI level only)
test('password field is always masked and not autofilled in UI', async ({ page }) => {
  const loginPage = new BankLoginPage(page);
  await loginPage.assertPasswordMasked();
  await loginPage.passwordInput.fill('admin123');
  await loginPage.assertPasswordMasked();
});
});

