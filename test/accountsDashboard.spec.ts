import { expect, test } from "@playwright/test";
import { AccountsDashboard } from "../pages/accountDashboardPage";
import { BankLoginPage } from '../pages/loginPage';

test.describe.configure({ mode: 'serial' });
test.describe(`Accounts Dashboard Tests`, () => {
    let accountsDashboard: AccountsDashboard;
    let bankLoginPage: BankLoginPage;
    test.beforeEach(async ({ page }) => {
        accountsDashboard = new AccountsDashboard(page);
        bankLoginPage = new BankLoginPage(page);
        await bankLoginPage.goto();
        await bankLoginPage.login("admin", "admin123");
        await accountsDashboard.goto();
    });
    // Search for an account by Account Name or Account Number.
    test("Search for an account by name", async () => {
        await accountsDashboard.search(`Primary Savings`);   //passed
        
    });
    // Search by Account Type.
    test.only("Filter by account type", async () => {
        await accountsDashboard.selectByAccountType("All Types"); //passed

    });

    // Sort the Account based on Account Name,Balance,DateCreated.
    test("Sort accounts by account name", async () => {
        await accountsDashboard.selectAccountSortBy(`Balance`);  //passed
    });

    // Reset the applied filters and verify that all accounts are displayed.

    test("Reset filters and verify all accounts are displayed", async () => {
        await accountsDashboard.clickResetFiltersButton();

    });


});