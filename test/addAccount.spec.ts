import { expect, test } from "@playwright/test";
import { AddAccount } from "../pages/addAccountPage";
import { BankLoginPage } from '../pages/loginPage';

test.describe("Add Account Modal Tests", () => {
    let addAccount: AddAccount;
     let bankLoginPage: BankLoginPage;

    test.beforeEach(async ({ page }) => {
        addAccount = new AddAccount(page);
        bankLoginPage = new BankLoginPage(page);
        await bankLoginPage.goto();
        await bankLoginPage.login("admin", "admin123");
        await page.click(`#add-account-link`);
    });

    // Test to verify the presence and functionality of all elements in the Add Account modal
    test(`Verify Add Account Modal Elements`, async () => {
        await addAccount.verifyPageTitle(`Add New Account`);
        await addAccount.verifyPageSubtitle(`Fill in the details to create a new account.`);
        await addAccount.enterAccountName(`Account Name *`);
        await addAccount.selectAccountType(`Savings Account`);
        await addAccount.enterInitialBalance(`1000`);
        await addAccount.setAccountStatus(true);
        await addAccount.setOverdraftEnabled(true);
        await addAccount.saveAccountButton.click();
    });
    // Test to verify that the Cancel button in the Add Account modal works correctly
    test(`Verify Cancel Button Functionality`, async () => {
        await addAccount.verifyPageTitle(`Add New Account`);
        await addAccount.verifyPageSubtitle(`Fill in the details to create a new account.`);
        await addAccount.enterAccountName(`Account Name *`);
        await addAccount.selectAccountType(`Savings Account`);
        await addAccount.enterInitialBalance(`1000`);
        await addAccount.setAccountStatus(true);
        await addAccount.setOverdraftEnabled(true);
        await addAccount.cancelButton.click();
    });

    // Test to verify that a new account can be added successfully using the Add Account modal
    test(`Add New Account Successfully`, async () => {
        await addAccount.accountNameInput.fill(`Aanjaneyulu`);
        await addAccount.accountTypeDropdown.selectOption(`Savings Account`);
        await addAccount.initialBalanceInput.fill(`6000`);
        await addAccount.activeRadioButton.check();
        await addAccount.enableOverdraftCheckbox.check();
        await addAccount.saveAccountButton.click();
        await addAccount.page.waitForTimeout(5000);
        await expect(addAccount.page.locator(`//td[text()="Aanjaneyulu"]`)).toBeVisible();

    });

});