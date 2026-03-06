import { Page, Locator } from "@playwright/test";

export class EditAccount {
    readonly page: Page;
    readonly accountName: Locator;
    readonly accountType: Locator;
    readonly initialBalance: Locator;
    readonly status: Locator;
    readonly enableOverdraft: Locator;
    readonly cancelButton: Locator;
    readonly saveButton: Locator;

    constructor(page: Page) {
        this.page = page;
        this.accountName = page.locator(`#account-name`);
        this.accountType = page.locator(`#account-type>svg`);
        this.initialBalance = page.locator(`#initial-balance`);
        this.status = page.locator(`#status-radio-group`);
        this.enableOverdraft = page.locator(`#enable-overdraft`);
        this.cancelButton = page.locator(`//div[@role="dialog"]/form/div[2]/button[@id="cancel-btn"]`);
        this.saveButton = page.locator(`//button[@id="save-account-btn"]`);
        // this.saveButton = page.locator(`//div[@role="dialog"]/form/div[2]/button[@id="save-account-btn"]`);
    }

    async editAccountName(name: string) {
        await this.accountName.fill(name);
    }

    async editAccountType(type: string) {
        await this.accountType.click();
        await this.page.locator(`//span[text()='${type}']`).click();
        console.log(`Account type selected: ${type}`);

    }

    async editInitialBalance(balance: string) {
        await this.initialBalance.fill(balance);
        console.log(`Initial balance set to: ${balance}`);

    }

    async editStatus(isActive: boolean) {
        if (isActive) {
            await this.page.locator(`#status-active`).check();
            console.log(`Account status set to active`);
        } else {
            await this.page.locator(`#status-inactive`).check();
            console.log(`Account status set to inactive`);
        }
    }

    async setOverdraftEnabled(isEnabled: boolean) {
        if (isEnabled) {
            await this.enableOverdraft.check();
            console.log(`Overdraft enabled`);
        } else {
            await this.enableOverdraft.uncheck();
            console.log(`Overdraft disabled`);
        }
    }
}