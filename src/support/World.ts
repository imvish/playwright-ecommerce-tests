import { setWorldConstructor, World as CucumberWorld } from '@cucumber/cucumber';
import { Page, BrowserContext, Browser } from '@playwright/test';
import { LoginPage } from '../pages/LoginPage';
import { DashboardPage } from '../pages/DashboardPage';

export interface CustomWorld extends CucumberWorld {
  page: Page;
  context: BrowserContext;
  browser: Browser;
  loginPage: LoginPage;
  dashboardPage: DashboardPage;
  // Add other page objects here
}

export class CustomWorld extends CucumberWorld {
  constructor(options: any) {
    super(options);
  }
}

setWorldConstructor(CustomWorld);