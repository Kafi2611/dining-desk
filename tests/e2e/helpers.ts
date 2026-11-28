import "dotenv/config";
import { Builder, By, until, type WebDriver } from "selenium-webdriver";
import chrome from "selenium-webdriver/chrome";
import pg from "pg";

export const BASE_URL = process.env.E2E_BASE_URL ?? "http://localhost:3000";
export const WAIT_MS = 15_000;

// DEMO ONLY: the seed password of the demo accounts.
export const DEMO_PASSWORD = "demo1234";
export const MANAGER_ROLL = "9000001";

export async function startBrowser(): Promise<WebDriver> {
  const options = new chrome.Options();
  options.addArguments(
    "--headless=new",
    "--no-sandbox",
    "--disable-dev-shm-usage",
    "--window-size=1280,900",
  );
  return new Builder().forBrowser("chrome").setChromeOptions(options).build();
}

// Puts the demo students back to a clean state so the flows can run again.
// Removes their tokens, recharge requests and notifications, and sets the balance to Tk 1000.
export async function resetStudents(rolls: string[]): Promise<void> {
  const client = new pg.Client({ connectionString: process.env.DATABASE_URL });
  await client.connect();
  try {
    const ids = `(SELECT id FROM "User" WHERE roll = ANY($1))`;
    await client.query(`DELETE FROM "MealToken" WHERE "userId" IN ${ids}`, [rolls]);
    await client.query(`DELETE FROM "RechargeRequest" WHERE "userId" IN ${ids}`, [rolls]);
    await client.query(`DELETE FROM "Notification" WHERE "userId" IN ${ids}`, [rolls]);
    await client.query(`UPDATE "Wallet" SET balance = 100000 WHERE "userId" IN ${ids}`, [rolls]);
  } finally {
    await client.end();
  }
}

export async function login(driver: WebDriver, roll: string): Promise<void> {
  await driver.get(`${BASE_URL}/login`);
  await driver.findElement(By.css("[data-testid='login-roll']")).sendKeys(roll);
  await driver.findElement(By.css("[data-testid='login-password']")).sendKeys(DEMO_PASSWORD);
  await driver.findElement(By.css("[data-testid='login-submit']")).click();
  await driver.wait(async () => !(await driver.getCurrentUrl()).includes("/login"), WAIT_MS);
}

export async function logout(driver: WebDriver): Promise<void> {
  await driver.findElement(By.css("[data-testid='logout']")).click();
  await driver.wait(until.urlContains("/login"), WAIT_MS);
}

export async function textOf(driver: WebDriver, testId: string): Promise<string> {
  const element = await driver.wait(
    until.elementLocated(By.css(`[data-testid='${testId}']`)),
    WAIT_MS,
  );
  return element.getText();
}

// "Tk 1000.00" -> 100000 (poisha)
export function toPoisha(text: string): number {
  return Math.round(Number(text.replace("Tk", "").trim()) * 100);
}
