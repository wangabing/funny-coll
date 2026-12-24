import { expect, test as base } from '@playwright/test';

export const test = base.extend<{ pageHealth: void }>({
  page: async ({ page }, use) => {
    const originalGoto = page.goto.bind(page);
    Object.defineProperty(page, 'goto', {
      configurable: true,
      value: async (...args: Parameters<typeof page.goto>) => {
        const response = await originalGoto(...args);
        await page.locator('main.catalog details').evaluateAll(details => details.forEach(detail => detail.setAttribute('open', '')));
        return response;
      },
    });
    await use(page);
  },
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
