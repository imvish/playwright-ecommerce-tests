import { Given, When, Then } from '@cucumber/cucumber';
import { expect } from '@playwright/test';
import { CustomWorld } from '../support/World';
import { LoginPage } from '../pages/LoginPage';
import { DashboardPage } from '../pages/DashboardPage';

// Initialize Page Objects in World after context is created
When('I am on the login page', async function (this: CustomWorld) {
    this.loginPage = new LoginPage(this.page);
    this.dashboardPage = new DashboardPage(this.page);
    await this.loginPage.navigateToLogin();
});

When('I log in with valid credentials {string} and {string}', async function (this: CustomWorld, email: string, password: string) {
    await this.loginPage.login(email, password);
});

When('I add {string} to the cart', async function (this: CustomWorld, productName: string) {
    await this.dashboardPage.addProductToCart(productName);
});

When('I navigate to the cart page', async function (this: CustomWorld) {
    // Assuming the cart is accessible via a click on the cart icon/button
    await this.dashboardPage.cartButton().click();
    
    // Logic to verify cart page load, then proceed to checkout...
    // *NOTE: The actual checkout steps would require a dedicated CheckoutPage POM.
    
    await this.page.locator('.totalRow button:has-text("Checkout")').click();
    await this.page.locator('input[placeholder="Select Country"]').type("ind");
    await this.page.locator('.ta-item:nth-child(3)').click(); // Select India
});

Then('I should successfully place the order', async function (this: CustomWorld) {
    await this.page.locator('.action__submit').click();
    
    // Assertion for order success message
    await expect(this.page.locator('.hero-primary')).toHaveText(' Thankyou for the order. ');
});