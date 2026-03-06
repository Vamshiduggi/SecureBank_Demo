import { Page, Locator, expect } from "@playwright/test";

export class AddAccount {

    readonly page: Page;
    readonly pageTitle: Locator;
    readonly pageSubtitle: Locator
    readonly accountNameInput: Locator;
    readonly accountTypeDropdown: Locator;
    readonly initialBalanceInput: Locator;
    readonly activeRadioButton: Locator;
    readonly inactiveRadioButton: Locator;
    readonly enableOverdraftCheckbox: Locator;
    readonly cancelButton: Locator;
    readonly saveAccountButton: Locator;
    readonly addAccount:Locator;

    constructor(page: Page) {
        this.page = page;
        this.pageTitle = page.locator(`[data-testid="modal-title"]`);
        this.pageSubtitle = page.locator(`#modal-description`);
        this.accountNameInput = page.locator(`[name="accountName"]`);
        this.accountTypeDropdown = page.locator(`#account-type-field>select`);
        this.initialBalanceInput = page.locator(`#initial-balance`);
        this.activeRadioButton = page.locator(`#status-active`);
        this.inactiveRadioButton = page.locator(`#status-inactive`);
        this.enableOverdraftCheckbox = page.locator(`#enable-overdraft`);
        this.cancelButton = page.locator(`#cancel-btn`);
        this.saveAccountButton = page.locator(`#save-account-btn`);
        this.addAccount=page.locator(`#add-account-link`);
    }

    async verifyPageTitle(expectedTitle: string) {
        await expect(this.pageTitle).toHaveText(expectedTitle);
    }

    async verifyPageSubtitle(expectedSubtitle: string) {
        await expect(this.pageSubtitle).toHaveText(expectedSubtitle);
    }

    async enterAccountName(accountName: string) {
        await this.accountNameInput.fill(accountName);
        console.log(`Entered Account Name: ${accountName}`);
    }

    async selectAccountType(accountType: string) {
        await this.accountTypeDropdown.selectOption(accountType);
        console.log(`Selected Account Type: ${accountType}`);
    }
    async enterInitialBalance(balance: string) {
        await this.initialBalanceInput.fill(balance);
        console.log(`Entered Initial Balance: ${balance}`);
    }
    async setAccountStatus(isActive: boolean) {
        if (isActive) {
            await this.activeRadioButton.check();
            console.log(`Set Account Status: Active`);
        } else {
            await this.inactiveRadioButton.check();
            console.log(`Set Account Status: Inactive`);
        }
    }

    async setOverdraftEnabled(isEnabled: boolean) {
        if (isEnabled) {
            await this.enableOverdraftCheckbox.check();
            console.log(`Overdraft Enabled: ${isEnabled}`);
        } else {
            await this.enableOverdraftCheckbox.uncheck();
            console.log(`Overdraft Enabled: ${isEnabled}`);
        }
    }

    async clickCancel() {
        await this.cancelButton.click();
        console.log(`Clicked Cancel Button`);
    }
    async clickSaveAccount() {
        await this.saveAccountButton.click();
        console.log(`Clicked Save Account Button`);
    }

    async clickAddAccountButton(){
        await this.addAccount.click();
        console.log(`Clicked Add Account Button`);
    }

}