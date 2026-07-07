import { Page, Locator, expect } from '@playwright/test';
// Provide a minimal declaration for `process` so TypeScript doesn't require @types/node
declare const process: { env: { baseUrl?: string } };
export class BankLoginPage {
  readonly page: Page;
  readonly bankLogo: Locator;
  readonly pageTitle: Locator;
  readonly usernameInput: Locator;
  readonly usernameError: Locator;
  readonly passwordInput: Locator;
  readonly passwordError: Locator;
  readonly rememberMeCheckbox: Locator;
  readonly loginButton: Locator;
  readonly clearButton: Locator;
  readonly globalError: Locator;

  constructor(page: Page) {
    this.page = page;
    this.bankLogo = page.locator(`[class="relative p-12 bg-card border border-border/50 shadow-2xl rounded-full"]`);
    this.pageTitle = page.locator(`#app-title`);
    this.usernameInput = page.locator(`[placeholder="Enter your username"]`);
    this.usernameError = page.locator(`#username-error`);
    this.passwordInput = page.locator(`[placeholder="Enter your password"]`);
    this.passwordError = page.locator(`#password-error`);
    this.rememberMeCheckbox = page.locator(`#remember-me`);
    this.loginButton = page.locator(`#login-btn`);
    this.clearButton = page.locator(`#clear-btn`);
    this.globalError = page.locator(`#alert-message`);
  }

  async goto() {
    await this.page.goto(`${process.env.baseUrl}`);

  }
  // This method performs the login action by filling in the username and password fields and clicking the login button.
  async login(username: string, password: string) {
    await this.usernameInput.pressSequentially(username);
    await this.passwordInput.pressSequentially(password);
    await this.loginButton.click();
    console.log(`Attempted login with username: ${username} and password: ${password}`);
  }
  // This method clicks the login button without entering any credentials, which can be used to test validation messages for empty fields.
  async clickLoginWithoutEntering() {
    await this.loginButton.click();
    console.log(`Clicked login button without entering credentials`);
  }

  // This method clears the username and password fields by clicking the clear button.
  async clearFields() {
    await this.clearButton.click();
    console.log(`Clicked clear button to reset input fielsds`);
  }
  // Method used to click the "Remember Me" check box.
  async toggleRememberMe() {
    await this.rememberMeCheckbox.click();
    await this.rememberMeCheckbox.waitFor({ timeout: 4000 });
    console.log(`Toggle Remember Me checked`);
  }
  // Verifyiing the "Remember Me" checkbox is checked or not.
  async isRememberMeChecked(): Promise<boolean> {
    return await this.rememberMeCheckbox.isChecked();
  }
  // UI Visibilty checking for elements.
  async assertOnLoginPage() {
    await expect(this.pageTitle).toBeVisible();
    await expect(this.usernameInput).toBeVisible();
    await expect(this.passwordInput).toBeVisible();
    await expect(this.loginButton).toBeVisible();
    await expect(this.clearButton).toBeVisible();
  }
  // This method asserts that a global error message is visible on the page and optionally checks if the text of the error message matches an expected value.
  async assertGlobalErrorMessage(expected: string) {
    await expect(this.globalError).toBeVisible();
    if (expected) {
      await expect(this.globalError).toHaveText(expected);
    }
  }
  // This method asserts that error messages for the username and password fields are visible on the page and optionally checks if the text of the error messages matches expected values.
  async assertFieldErrorMessages(opts: { userMsg?: string; passMsg?: string } = {}) {
    const { userMsg, passMsg } = opts;
    if (userMsg) {
      await expect(this.usernameError).toBeVisible();
      await expect(this.usernameError).toHaveText(userMsg);
    }
    if (passMsg) {
      await expect(this.passwordError).toBeVisible();
      await expect(this.passwordError).toHaveText(passMsg);
    }
  }

  // This method retrieves the current value of the username input field and returns it as a string. If the input value is null or undefined, it returns an empty string.
  async getUsernameValue(): Promise<string> {
    return (await this.usernameInput.inputValue()) ?? '';
  }
  // This method retrieves the current value of the password input field and returns it as a string. If the input value is null or undefined, it returns an empty string.
  async getPasswordValue(): Promise<string> {
    return (await this.passwordInput.inputValue()) ?? '';
  }
  // This method asserts that the password input field has the attribute 'type' set to 'password', which indicates that the password is masked and not visible in plain text.
  async assertPasswordMasked() {
    await expect(this.passwordInput).toHaveAttribute('type', 'password');
  }
}


