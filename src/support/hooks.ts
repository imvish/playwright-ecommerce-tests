import { Before, After, BeforeAll, AfterAll, setDefaultTimeout } from '@cucumber/cucumber';
import { chromium, Browser, BrowserContext } from 'playwright';
import { CustomWorld } from './World';

setDefaultTimeout(60 * 1000); // allow 60s for hooks

let browser: Browser;
let context: BrowserContext;

BeforeAll(async function () {
  try {
    browser = await chromium.launch({ headless: true, timeout: 60_000 });
    // ... any additional setup (context/page) ...
  } catch (err) {
    console.error('BeforeAll hook failed:', err);
    throw err; // ensures cucumber surface the real error instead of timing out silently
  }
});

Before(async function (this: CustomWorld) {
  // Create a new context and page for each scenario
  context = await browser.newContext();
  this.page = await context.newPage();
});

After(async function (this: CustomWorld) {
  // Close the page and context after each scenario
  await this.page.close();
  await context.close();
});

AfterAll(async function () {
  if (browser) await browser.close();
});

async function login(this: CustomWorld, email: string, password: string) {
  await this.page.fill('#email', email);
  await this.page.fill('#password', password);

  // safe waits: navigation OR successful auth response OR dashboard selector
  const navWait = this.page.waitForURL('**/dashboard/dash', { timeout: 60_000 }).catch(() => null);
  const responseWait = this.page.waitForResponse(
    resp => resp.request().url().includes('/api/auth') && [200, 302].includes(resp.status()),
    { timeout: 10_000 }
  ).catch(() => null);
  const selectorWait = this.page.waitForSelector('text=Dashboard, #dashboardRoot, text=Welcome', { timeout: 60_000 }).catch(() => null);

  // trigger submit and wait for the first positive signal
  await this.page.click('button[type="submit"]');
  const ok = await Promise.race([navWait, responseWait, selectorWait]);

  if (!ok) {
    await this.page.screenshot({ path: 'tmp/login-failure.png', fullPage: true });
    const errors = await this.page.locator('.error, .alert, .toast').allTextContents().catch(() => []);
    throw new Error(`Login did not succeed (no nav / response / dashboard selector). Errors: ${errors.join('; ') || 'none'}. Screenshot: tmp/login-failure.png`);
  }
}