import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { By, until, type WebDriver } from "selenium-webdriver";
import {
  BASE_URL,
  MANAGER_ROLL,
  WAIT_MS,
  login,
  logout,
  resetStudents,
  startBrowser,
  textOf,
  toPoisha,
} from "./helpers";

const STUDENT_ROLL = "2203002";
let driver: WebDriver;

beforeAll(async () => {
  await resetStudents([STUDENT_ROLL]);
  driver = await startBrowser();
});

afterAll(async () => {
  await driver?.quit();
});

// Flow 2 (FR4, FR12): the manager approves an offline recharge.
// The student's balance goes up and the bell shows a notification.
describe("Flow 2: manager approves an offline recharge", () => {
  it("raises the balance and shows a notification", async () => {
    // The student sends the request.
    await login(driver, STUDENT_ROLL);
    const before = toPoisha(await textOf(driver, "balance"));
    const bellBefore = Number(await textOf(driver, "bell-count"));

    await driver.findElement(By.css("[data-testid='offline-amount']")).sendKeys("500");
    await driver.findElement(By.css("[data-testid='offline-reference']")).sendKeys("E2E-SLIP-1");
    await driver.findElement(By.css("[data-testid='offline-submit']")).click();
    await driver.wait(
      until.elementLocated(By.css("[data-testid='offline-form'] [data-testid='form-ok']")),
      WAIT_MS,
    );
    await logout(driver);

    // The manager approves it.
    await login(driver, MANAGER_ROLL);
    await driver.get(`${BASE_URL}/manager/requests`);
    const row = await driver.wait(
      until.elementLocated(By.css(`[data-roll='${STUDENT_ROLL}']`)),
      WAIT_MS,
    );
    const requestId = ((await row.getAttribute("data-testid")) ?? "").replace("request-", "");
    await driver.findElement(By.css(`[data-testid='approve-${requestId}']`)).click();
    await driver.wait(until.stalenessOf(row), WAIT_MS);
    await logout(driver);

    // The student sees the new balance and the bell.
    await login(driver, STUDENT_ROLL);
    const after = toPoisha(await textOf(driver, "balance"));
    const bellAfter = Number(await textOf(driver, "bell-count"));
    expect(after - before).toBe(50000);
    expect(bellAfter).toBe(bellBefore + 1);
  });
});
