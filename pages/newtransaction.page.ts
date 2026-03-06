import { Page, Locator } from "@playwright/test";
export class NewTransaction {
    readonly page: Page;
    readonly dashboard: Locator;
    readonly newTransactionButton: Locator;
    readonly transactionType: Locator;
    readonly fromAccountButton: Locator;
    readonly transactionAmount: Locator;
    readonly toAccountButton: Locator
    readonly submitButton: Locator
    readonly transactionsTab: Locator;
    constructor(page: Page) {
        this.page = page;
        this.dashboard = page.locator(`#nav-dashboard`);
        this.newTransactionButton = page.locator(`#new-transaction-link`)
        this.transactionType = page.locator(`#transaction-type-field>select`);
        this.fromAccountButton = page.locator(`#from-account-field>button`);
        this.transactionAmount = page.locator(`#transaction-amount`);
        this.toAccountButton = page.locator(`#to-account`);
        this.submitButton = page.locator(`#submit-transaction-btn`);
        this.transactionsTab = page.locator(`#nav-transactions`);
    }
    async performTransaction(transactionType: string, fromAccount: string, amount: string, toAccount?: string) {
        await this.dashboard.click();
        console.log(`Clicked Dashboard Button`);
        await this.newTransactionButton.click();
        console.log(`Clicked New Transaction Button`);
        await this.transactionType.selectOption(transactionType);
        console.log(`Selected Transaction Type`);
        await this.fromAccountButton.click();
        console.log(`Clicked From Account Button`);
        await this.page.getByRole(`option`).getByText(fromAccount).click();
        if (toAccount != null) {
            await this.toAccountButton.click();
            await this.page.getByRole(`option`).getByText(toAccount).click();
            console.log(`Clicked To Account Button`);
        }
        await this.transactionAmount.fill(amount);
        console.log(`Ammount filled ${amount}`);
        await this.submitButton.click();
        console.log(`Clicked Submit Button`);
        await this.transactionsTab.click();
        console.log(`Clicked Transactin Tab Button`);
    }

}