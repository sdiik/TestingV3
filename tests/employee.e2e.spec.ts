import { expect, test } from '@playwright/test';
import { EMPLOYEE, TOTAL_EMPLOYEE } from '../data/employee.data';
import { LoginPage } from '../pages/login.page';
import { PimPage } from '../pages/pim.page';

function getRequiredEnv(name: string): string {
  const value = process.env[name];

  if (!value) {
    throw new Error(`Missing required environment variable: ${name}`);
  }

  return value;
}

test.describe('Employee Management - Duplicate Handling', () => {
  test('should create duplicate employees and reduce to one', async ({ page }) => {
    const loginPage = new LoginPage(page);
    const pimPage = new PimPage(page);

    const username = getRequiredEnv('ORANGE_USERNAME');
    const password = getRequiredEnv('ORANGE_PASSWORD');

    await loginPage.visit();
    await loginPage.login(username, password);

    await pimPage.navigate();

    await pimPage.createEmployeesWithSameName(
      EMPLOYEE.FIRST_NAME,
      EMPLOYEE.LAST_NAME,
      TOTAL_EMPLOYEE,
    );

    await pimPage.searchEmployeeByFirstName(EMPLOYEE.FIRST_NAME);
    await pimPage.expectEmployeeCountAtLeast(
      EMPLOYEE.FIRST_NAME,
      EMPLOYEE.LAST_NAME,
      TOTAL_EMPLOYEE,
    );

    await pimPage.deleteDuplicateEmployeesUntilOneRemains(
      EMPLOYEE.FIRST_NAME,
      EMPLOYEE.LAST_NAME,
    );

    await pimPage.searchEmployeeByFirstName(EMPLOYEE.FIRST_NAME);
    await pimPage.expectEmployeeCountExactly(EMPLOYEE.FIRST_NAME, EMPLOYEE.LAST_NAME, 1);

    const remainingRows = page
      .locator('.oxd-table-body div[role="row"]')
      .filter({ hasText: `${EMPLOYEE.FIRST_NAME} ${EMPLOYEE.LAST_NAME}` });

    await expect(remainingRows).toHaveCount(1);
  });
});
