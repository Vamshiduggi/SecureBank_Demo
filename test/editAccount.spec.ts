import { expect, test } from "@playwright/test";
import { EditAccount } from "../pages/editAccountPage";
import { AccountsDashboard } from "../pages/accountDashboardPage";
import { BankLoginPage } from '../pages/loginPage';


test.describe("Edit Account Tests", () => {
    let accountsDashboard: AccountsDashboard;
    test.beforeEach("setup account dashboard", async ({ page }) => {
        const loginPage = new BankLoginPage(page);
        accountsDashboard = new AccountsDashboard(page);
        await loginPage.goto();
        await loginPage.login("admin", "admin123");
        await accountsDashboard.goto();
        await accountsDashboard.search(`Primary Savings`);
        await accountsDashboard.clickEditButtonByAccountNumber(`Primary Savings`);
        


    });
    test.only("should edit account details successfully", async ({ page }) => {
        const editAccountPage = new EditAccount(page);
        // Edit account details
        await page.waitForLoadState("domcontentloaded");
        await editAccountPage.editAccountName("Vinay");
        await editAccountPage.editAccountType(`Checking Account`);
        await editAccountPage.editInitialBalance("5000");
        await editAccountPage.editStatus(true);
        await editAccountPage.setOverdraftEnabled(true);
        await editAccountPage.saveButton.click();
       await expect(page.locator(`//*[text()="Vinay"]`)).toBeVisible();
       
    });
    test("should edit account details successfully and can able to click cancel button", async ({ page }) => {
        const editAccountPage = new EditAccount(page);
        // Edit account details
        await page.waitForLoadState("domcontentloaded");
        await editAccountPage.editAccountName("Vinay");
        await editAccountPage.editAccountType(`Checking Account`);
        await editAccountPage.editInitialBalance("5000");
        await editAccountPage.editStatus(true);
        await editAccountPage.setOverdraftEnabled(true);
        await editAccountPage.cancelButton.click();
        await expect(page.locator(`//*[text()="Primary Savings"]`)).toBeVisible();

    });
})
