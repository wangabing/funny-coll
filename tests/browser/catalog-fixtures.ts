import { expect, test as base } from '@playwright/test';

export const test = base.extend({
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
});

export { expect };
