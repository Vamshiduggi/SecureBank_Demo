import { test as base } from '@playwright/test';
import { BankLoginPage } from '../pages/loginPage';

export const test = base.extend<{
  login: (username: string, password: string) => Promise<void>;
}>({
  login: async ({ page }, use) => {
    const loginPage = new BankLoginPage(page);
    await loginPage.goto();
    await use(async (username: string, password: string) => {
      await loginPage.login(username, password);
    });
  },
});

export { expect } from '@playwright/test';