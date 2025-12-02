import { Page, Locator } from '@playwright/test';

export class DashboardPage {
  readonly page: Page;
  
  constructor(page: Page) {
    this.page = page;
  }

  // Locators
  productsLocator = () => this.page.locator('.card-body');
  cartButton = () => this.page.locator('[routerlink*="cart"]');
  ordersButton = () => this.page.locator('[routerlink*="myorders"]');

  getProductByName(name: string): Locator {
    // Locate the specific product card based on its name (h5 text)
    // Then find the "Add to Cart" button within that card
    return this.productsLocator().filter({ hasText: name }).locator('button:has-text("Add To Cart")');
  }

  async addProductToCart(productName: string): Promise<void> {
    const productLocator = this.getProductByName(productName);
    await productLocator.click();

    // Wait for the success toast message to appear and disappear
    const toast = this.page.locator('#toast-container');
    await toast.waitFor({ state: 'visible' });
    await toast.waitFor({ state: 'hidden' });
  }
}