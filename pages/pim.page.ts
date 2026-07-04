import { expect, type Locator, type Page } from '@playwright/test';

export class PimPage {
  constructor(private readonly page: Page) {}

  async navigate(): Promise<void> {
    await this.page.getByRole('link', { name: 'PIM' }).click();

    await expect(this.page.getByRole('heading', { name: 'PIM' })).toBeVisible();
    await expect(this.page.getByRole('link', { name: 'Employee List' })).toBeVisible();
    await expect(this.page.getByRole('link', { name: 'Add Employee' })).toBeVisible();
  }

  async openAddEmployeePage(): Promise<void> {
    await this.page.getByRole('link', { name: 'Add Employee' }).click();

    await expect(this.page.getByRole('heading', { name: 'Add Employee' })).toBeVisible();
    await expect(this.page.getByPlaceholder('First Name')).toBeVisible();
    await expect(this.page.getByPlaceholder('Last Name')).toBeVisible();
  }

  async openEmployeeListPage(): Promise<void> {
    await this.page.getByRole('link', { name: 'Employee List' }).click();

    await expect(this.page.getByRole('heading', { name: 'Employee Information' })).toBeVisible();
    await expect(this.page.getByRole('button', { name: 'Search' })).toBeVisible();
  }

  async createEmployeesWithSameName(
    firstName: string,
    lastName: string,
    total: number,
  ): Promise<void> {
    for (let count = 1; count <= total; count += 1) {
      await this.createEmployee(firstName, lastName, this.generateEmployeeId(count));
    }
  }

  async createEmployee(firstName: string, lastName: string, employeeId: string): Promise<void> {
    await this.openAddEmployeePage();

    await this.page.getByPlaceholder('First Name').fill(firstName);
    await this.page.getByPlaceholder('Last Name').fill(lastName);
    await this.employeeIdInput().fill(employeeId);

    await this.page.getByRole('button', { name: 'Save' }).click();

    await expect(this.page).toHaveURL(/viewPersonalDetails/);
    await expect(this.page.getByRole('heading', { name: 'Personal Details' })).toBeVisible();

    await this.openEmployeeListPage();
  }

  async searchEmployeeByFirstName(firstName: string): Promise<void> {
    await this.openEmployeeListPage();

    const employeeNameInput = this.page
      .locator('.oxd-input-group')
      .filter({ hasText: 'Employee Name' })
      .getByPlaceholder('Type for hints...');

    await employeeNameInput.fill(firstName);
    await this.page.getByRole('button', { name: 'Search' }).click();

    await expect(this.page.getByText(/Records Found|Record Found|No Records Found/i)).toBeVisible();
  }

  async expectEmployeeCountAtLeast(
    firstName: string,
    lastName: string,
    minimumCount: number,
  ): Promise<void> {
    await expect
      .poll(async () => this.employeeRows(firstName, lastName).count(), {
        message: `Expected at least ${minimumCount} employees named ${firstName} ${lastName}`,
      })
      .toBeGreaterThanOrEqual(minimumCount);
  }

  async expectEmployeeCountExactly(
    firstName: string,
    lastName: string,
    expectedCount: number,
  ): Promise<void> {
    await expect
      .poll(async () => this.employeeRows(firstName, lastName).count(), {
        message: `Expected exactly ${expectedCount} employee(s) named ${firstName} ${lastName}`,
      })
      .toBe(expectedCount);
  }
  // async deleteDuplicateEmployeesUntilOneRemains(
  //   firstName: string,
  //   lastName: string,
  // ): Promise<void> {
  //   await this.searchEmployeeByFirstName(firstName);

  //   await expect
  //     .poll(async () => this.employeeRows(firstName, lastName).count(), {
  //       message: `Wait until duplicate employees named ${firstName} ${lastName} appear`,
  //     })
  //     .toBeGreaterThan(1);

  //   const rows = this.employeeRows(firstName, lastName);
  //   const totalRowsBeforeDelete = await rows.count();
  //   const rowsToDelete = totalRowsBeforeDelete - 1;

  //   for (let selectedCount = 0; selectedCount < rowsToDelete; selectedCount += 1) {
  //     await this.selectCheckboxInsideRow(rows.nth(selectedCount));
  //   }

  //   const deleteSelectedButton = this.page.getByRole('button', {
  //     name: /Delete Selected/i,
  //   });

  //   await expect(deleteSelectedButton).toBeVisible();
  //   await expect(deleteSelectedButton).toBeEnabled();
  //   await deleteSelectedButton.scrollIntoViewIfNeeded();
  //   await deleteSelectedButton.click();

  //   const confirmDeleteButton = this.page.getByRole('button', {
  //     name: /Yes,\s*Delete/i,
  //   });

  //   await expect(confirmDeleteButton).toBeVisible({ timeout: 15_000 });
  //   await confirmDeleteButton.click();

  //   await expect(this.page.getByText(/Successfully Deleted/i)).toBeVisible();

  //   await this.searchEmployeeByFirstName(firstName);
  //   await this.expectEmployeeCountExactly(firstName, lastName, 1);
  // }

  // private employeeRows(firstName: string, lastName: string): Locator {
  //   const fullNamePattern = new RegExp(
  //     `\\b${this.escapeRegExp(firstName)}\\b\\s+\\b${this.escapeRegExp(lastName)}\\b`,
  //     'i',
  //   );

  //   return this.page.locator('.oxd-table-body div[role="row"]').filter({
  //     hasText: fullNamePattern,
  //   });
  // }

  async deleteDuplicateEmployeesUntilOneRemains(
  firstName: string,
  lastName: string,
): Promise<void> {
  await this.searchEmployeeByFirstName(firstName);

  await expect
    .poll(async () => this.employeeRows(firstName, lastName).count(), {
      message: `Wait until duplicate employees named ${firstName} ${lastName} appear`,
    })
    .toBeGreaterThan(1);

  const rows = this.employeeRows(firstName, lastName);
  const totalRowsBeforeDelete = await rows.count();
  const rowsToDelete = totalRowsBeforeDelete - 1;

  for (let selectedCount = 0; selectedCount < rowsToDelete; selectedCount += 1) {
    await this.selectCheckboxInsideRow(rows.nth(selectedCount));
  }

  const deleteSelectedButton = this.page
    .locator('button')
    .filter({ hasText: 'Delete Selected' });

  await expect(deleteSelectedButton).toBeVisible();
  await expect(deleteSelectedButton).toBeEnabled();

  await deleteSelectedButton.click({ force: true });

  const confirmDeleteButton = this.page
    .locator('button')
    .filter({ hasText: 'Yes, Delete' });

  await expect(confirmDeleteButton).toBeVisible({ timeout: 15_000 });
  await confirmDeleteButton.click();

  await expect(this.page.getByText(/Successfully Deleted/i)).toBeVisible();

  await this.searchEmployeeByFirstName(firstName);
  await this.expectEmployeeCountExactly(firstName, lastName, 1);
}

  private employeeRows(firstName: string, lastName: string): Locator {
  return this.page
    .getByRole('row')
    .filter({
      has: this.page.getByRole('cell', { name: firstName, exact: true }),
    })
    .filter({
      has: this.page.getByRole('cell', { name: lastName, exact: true }),
    });
}

  private async selectCheckboxInsideRow(row: Locator): Promise<void> {
    const checkbox = row.getByRole('checkbox');

    await expect(checkbox).toBeAttached();
    await checkbox.check({ force: true });
  }

  private employeeIdInput(): Locator {
    return this.page
      .locator('.oxd-input-group')
      .filter({ hasText: 'Employee Id' })
      .locator('input')
      .first();
  }

  private generateEmployeeId(sequence: number): string {
    const timestampPart = Date.now().toString().slice(-7);
    const randomPart = Math.floor(Math.random() * 90 + 10).toString();

    return `${timestampPart}${sequence}${randomPart}`;
  }

  private escapeRegExp(value: string): string {
    return value.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  }
}
