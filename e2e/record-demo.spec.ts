import { test } from '@playwright/test';

test('record demo walkthrough for README GIF', async ({ browser }) => {
  const context = await browser.newContext({
    viewport: { width: 1280, height: 720 },
    recordVideo: { dir: 'e2e/videos', size: { width: 1280, height: 720 } },
  });
  const page = await context.newPage();

  await page.goto('http://127.0.0.1:4179/');
  await page.waitForTimeout(900);

  // Search
  await page.getByTestId('home-search-input').type('Kinetic', { delay: 90 });
  await page.waitForTimeout(700);

  // Open equation & save offline
  await page.getByTestId('equation-card-kinetic-energy').click();
  await page.waitForTimeout(900);
  await page.getByTestId('offline-btn-kinetic-energy').click();
  await page.waitForTimeout(700);

  // Compute
  await page.getByTestId('calc-input-Ek-v').fill('10');
  await page.waitForTimeout(900);

  // Chart tab (chart-first UX)
  await page.getByTestId('tab-chart').click();
  await page.waitForTimeout(1200);

  // Dark mode
  await page.getByTestId('theme-toggle').click();
  await page.waitForTimeout(1000);

  // Instant language switch (PT-BR)
  await page.getByTestId('locale-pt-BR').click();
  await page.waitForTimeout(1100);

  await context.close();
});
