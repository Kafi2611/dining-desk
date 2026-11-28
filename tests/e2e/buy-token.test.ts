import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { By, until, type WebDriver } from "selenium-webdriver";
import { BASE_URL, WAIT_MS, login, resetStudents, startBrowser, textOf, toPoisha } from "./helpers";

const STUDENT_ROLL = "2203001";
let driver: WebDriver;

beforeAll(async () => {
  await resetStudents([STUDENT_ROLL]);
  driver = await startBrowser();
});

afterAll(async () => {
  await driver?.quit();
});

// Flow 1 (FR6): the student buys tomorrow's lunch and the balance drops by Tk 40.
// The server time is fixed by E2E_FIXED_NOW, so the 11:00 PM cutoff never breaks this test.
describe("Flow 1: student buys tomorrow's lunch", () => {
  it("drops the balance by Tk 40", async () => {
    await login(driver, STUDENT_ROLL);
    await driver.get(`${BASE_URL}/student/buy-token`);
    const before = toPoisha(await textOf(driver, "balance"));

    await driver.findElement(By.css("[data-testid='buy-token-form-submit']")).click();
    await driver.wait(
      until.elementLocated(By.css("[data-testid='buy-token-form'] [data-testid='form-ok']")),
      WAIT_MS,
    );

    await driver.get(`${BASE_URL}/student/buy-token`);
    const after = toPoisha(await textOf(driver, "balance"));
    expect(before - after).toBe(4000);
  });
});
