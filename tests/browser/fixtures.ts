import { expect, test as base } from '@playwright/test';

export const test = base.extend<{ pageHealth: void }>({
  pageHealth: [async ({ page }, use) => {
    const errors: string[] = [];
    page.on('pageerror', (error) => errors.push(error.message));
    page.on('console', (message) => {
      if (message.type() === 'error') errors.push(message.text());
    });
    page.on('response', (response) => {
      if (response.status() >= 500) errors.push(`${response.status()} ${response.url()}`);
    });
    await use();
    expect(errors, 'browser errors and server failures').toEqual([]);
  }, { auto: true }],
});
export { expect };
