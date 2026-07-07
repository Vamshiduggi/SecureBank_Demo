import { Page, Locator, expect } from "@playwright/test";
// Declare process to avoid TS errors when types for Node are not present
declare const process: { env: { accsUrl?: string } } | any;
export class AccountsDashboard {
    readonly page: Page;
    readonly searchInput: Locator;
    readonly accountTypeButton: Locator;
    readonly sortByButton: Locator;
    readonly resetFilterButton: Locator;
    readonly tableBody: Locator;
    readonly accountRows: Locator;
    readonly noAccountsRow: Locator;
    readonly logoutButton: Locator;

    constructor(page: Page) {
        this.page = page;
        this.searchInput = page.locator(`#search-input`);
        this.accountTypeButton = page.locator(`#filter-type`);
        this.sortByButton = page.locator(`#sort-by>svg`);
        this.resetFilterButton = page.locator(`#reset-filters-btn`);
        this.tableBody = page.locator('tbody[data-testid="accounts-tbody"]');
        this.accountRows = this.tableBody.locator(`//tr[starts-with(@data-testid, 'account-row')]`);
        this.noAccountsRow = this.tableBody.getByText('No accounts found', { exact: true });
        this.logoutButton = page.locator(`#logout-btn`);
    }
    async goto() {
        const url = process && process.env && process.env.accsUrl ? process.env.accsUrl : '';
        await this.page.goto(url);
        await this.tableBody.waitFor();
    }
    // Searching an Account by Account Name or Account Number
    async search(accountName: string | number) {
        await this.searchInput.pressSequentially(accountName.toString());  //passed
        await this.searchInput.press('Enter');
        await this.page.waitForTimeout(10000);
        await expect(this.page.locator(`//*[text()="${accountName}"]`)).toBeVisible();
    }
    // Filtering Accounts based on Account Type, Balance Range, Date Created.
    async selectByAccountType(accountType: string) {
        await this.accountTypeButton.click();
        const accountTypes = await this.accountRows.locator(`//div[@role="option"]/span[text()="${accountType}"]`).allTextContents();
        await this.accountTypeButton.press('Enter');
        // await this.page.locator(`#filter-type`).click();
        // await this.page.getByRole(`option`).getByText(accountType).click();
        expect(accountTypes.every(type => type === accountType)).toBeTruthy();
    }
    // Getting the Account details in ascending or descending order based on Account Name, Balance, Date Created.
    async selectAccountSortBy(searchKeyword: string) {
        await this.sortByButton.click();
        // await this.page.locator(`//span[text()="${searchKeyword}"]`).click();
        const accountNames = await this.accountRows.locator(`//div[@role="option"]/span[text()="${searchKeyword}"]`).allTextContents();
        if (searchKeyword === "Account Name") {
            const sortedAccountNames = [...accountNames].sort();
            expect(accountNames).toEqual(sortedAccountNames);
        }
        else if (searchKeyword === "Balance") {
            const sortedBalances = [...accountNames].sort((a, b) => parseFloat(a) - parseFloat(b));
            expect(accountNames).toEqual(sortedBalances);
        }
        else if (searchKeyword === "Date Created") {
            const sortedDates = [...accountNames].sort((a, b) => new Date(a).getTime() - new Date(b).getTime());
            expect(accountNames).toEqual(sortedDates);
        }
    }
    // Resetting all filters and sorting options to default.
    async clickResetFiltersButton() {
        await this.resetFilterButton.click();
        await expect(this.noAccountsRow).not.toBeVisible();
    }

    // Edit Account details based on Account Name or Account Number. (Bonus)
    async clickEditButtonByAccountNumber(accountNumber: string | number) {
        const accountRow = this.accountRows.locator(`//td[text()="${accountNumber}"]`);
        await accountRow.locator(`../td//button[@data-action="edit"]`).click();
    }

    async logout(): Promise<void> {
        this.page.once('dialog', async dialog => {
            console.log(dialog.message());
            await this.page.waitForTimeout(3000);
            await dialog.accept();
        })
        await this.logoutButton.click();
    }
}





























//tr[td[text()="${accountName}"]]/td/div/button[@data-action="edit"]