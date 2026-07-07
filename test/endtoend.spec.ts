import { test } from '@playwright/test';
import { BankLoginPage } from '../pages/loginPage';
import { AddAccount } from "../pages/addAccountPage";
import { AccountsDashboard } from "../pages/accountDashboardPage";
import { NewTransaction } from "../pages/newtransaction.page";

// Testing End-to-End flow of the application.
// Login-> Add Account->New Transaction->Logout.
test(`End-to-end flow testing`, async ({ page }) => {
    const bankLoginPage = new BankLoginPage(page);
    const addAccountPage = new AddAccount(page);
    const newTransaction = new NewTransaction(page);
    const accountDashboard = new AccountsDashboard(page);
    await bankLoginPage.goto();
    await bankLoginPage.login('admin', 'admin123');
    await addAccountPage.clickAddAccountButton();
    await addAccountPage.accountNameInput.fill(`Bahubali`);
    await addAccountPage.accountTypeDropdown.selectOption(`Savings Account`);
    await addAccountPage.initialBalanceInput.fill(`9000000`);
    await addAccountPage.activeRadioButton.check();
    await addAccountPage.enableOverdraftCheckbox.check();
    await addAccountPage.saveAccountButton.click();
    await newTransaction.performTransaction('Deposit', `Bahubali`, '500','This amount is my savings bro');
    await accountDashboard.logout();
});

