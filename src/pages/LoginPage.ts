import { Page, expect } from '@playwright/test';

export class LoginPage {
  readonly page: Page;
  readonly url: string = 'https://rahulshettyacademy.com/client';

  constructor(page: Page) {
    this.page = page;
  }

  // Locators
  emailInput = () => this.page.locator('#userEmail');
  passwordInput = () => this.page.locator('#userPassword');
  loginButton = () => this.page.locator('#login');
  errorMessage = () => this.page.locator('[aria-label="Incorrect email or password."]');

  async navigateToLogin(): Promise<void> {
    await this.page.goto(this.url);
  }

  async login(email: string, password: string) {
    await this.page.fill('#email', email);
    await this.page.fill('#password', password);

    // Start watchers before clicking
    const navWait = this.page.waitForURL('**/dashboard/**', { timeout: 60_000 }).catch(() => null);
    const dashboardSelectorWait = this.page.waitForSelector('text=Dashboard, #dashboardRoot, text=Welcome', { timeout: 60_000 }).catch(() => null);

    // Watch for any login-related network call so we can surface failures
    const loginResponseWait = this.page.waitForResponse(
      resp => resp.request().url().includes('/api/auth') || resp.request().url().includes('/login'),
      { timeout: 15_000 }
    ).catch(() => null);

    // Trigger login
    await this.page.click('button[type="submit"]');

    // Wait for the first positive signal
    const result = await Promise.race([navWait, dashboardSelectorWait, loginResponseWait]);

    // If the first signal was a response, ensure it's a success
    if (result && typeof (result as any).status === 'function') {
      const resp = result as any;
      const status = resp.status();
      if (status >= 400) {
        const body = await resp.text().catch(() => '<no body>');
        await this.page.screenshot({ path: 'tmp/login-failure.png', fullPage: true });
        const errors = await this.page.locator('.error, .alert, .toast').allTextContents().catch(() => []);
        throw new Error(`Login request failed: ${status}. Body: ${body}. UI errors: ${errors.join('; ') || 'none'}. Screenshot: tmp/login-failure.png`);
      }
    }

    // If nothing resolved within time — capture helpful diagnostics
    if (!result) {
      await this.page.screenshot({ path: 'tmp/login-failure.png', fullPage: true });
      const errors = await this.page.locator('.error, .alert, .toast').allTextContents().catch(() => []);
      const html = await this.page.content().catch(() => '<no content>');
      throw new Error(`Login did not result in navigation/response/dashboard element. UI errors: ${errors.join('; ') || 'none'}. Page content saved (truncated): ${html.slice(0, 200)}... Screenshot: tmp/login-failure.png`);
    }
  }
}