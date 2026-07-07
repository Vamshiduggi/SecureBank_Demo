import { Page, Locator } from "@playwright/test";
export class NewTransaction {
    readonly page: Page;
    readonly dashboard: Locator;
    readonly newTransactionButton: Locator;
    readonly transactionType: Locator;
    readonly fromAccountButton: Locator;
    readonly transactionAmount: Locator;
    readonly description:Locator;
    readonly submitButton: Locator
    readonly transactionsTab: Locator;

        constructor(page: Page) {
        this.page = page;
        this.dashboard = page.locator(`#nav-dashboard`);
        this.newTransactionButton = page.locator(`#new-transaction-link`)
        this.transactionType = page.locator(`[id="transaction-type"]>svg`);
        this.fromAccountButton = page.locator(`[id="from-account"]`);
        this.transactionAmount=page.locator(`[data-testid="transaction-amount-input"]`);
        this.description=page.locator(`[data-testid="transaction-description-input"]`);
        this.submitButton = page.locator(`#submit-transaction-btn`);
        this.transactionsTab = page.locator(`#nav-transactions`);
    }
    async performTransaction(transactionType: string, fromAccount: string, amount: string,descrip:string) {
        await this.dashboard.click();
        console.log(`Clicked Dashboard Button`);
        await this.newTransactionButton.click();
        console.log(`Clicked New Transaction Button`);
        await this.transactionType.click();
        await this.page.locator(`//div[@role="option"]/span[text()="${transactionType}"]`).click();
        // await this.page.getByRole("option",{ name: 'Deposit' }).click();
        console.log(`Selected Transaction Type`);
        await this.fromAccountButton.click();
        console.log(`Clicked From Account Button`);
        await this.page.getByRole(`option`).getByText(fromAccount).click();
        await this.transactionAmount.fill(amount);
        console.log(`Ammount filled ${amount}`);
        await this.description.fill(descrip);
        await this.submitButton.click();
        console.log(`Clicked Submit Button`);
        await this.transactionsTab.click();
        console.log(`Clicked Transactin Tab Button`);
    }

}