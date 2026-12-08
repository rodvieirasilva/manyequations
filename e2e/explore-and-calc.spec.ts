import { test, expect } from '@playwright/test';

test.describe('Explore, Calculate & Deep Links', () => {
  test('searches equations, clears search, views details, calculates, exports, and plots chart', async ({
    page,
  }) => {
    await page.goto('/');
    await expect(page.getByTestId('equations-grid')).toBeVisible();
    await expect(page.getByTestId('app-version')).toContainText(/v\d+\.\d+\.\d+/);

    // Search for Kinetic Energy & clear search button
    const search = page.getByTestId('home-search-input');
    await search.fill('Kinetic');
    await expect(page.getByTestId('equation-card-kinetic-energy')).toBeVisible();
    await expect(page.getByTestId('equation-card-ohms-law')).toBeHidden();

    await page.getByTestId('home-search-clear').click();
    await expect(page.getByTestId('equation-card-ohms-law')).toBeVisible();

    // Open Kinetic Energy
    await page.getByTestId('equation-card-kinetic-energy').click();
    await expect(page.getByTestId('equation-title')).toHaveText('Kinetic Energy');

    // Calculate with m=4, v=10 => Ek = 200
    const inputV = page.getByTestId('calc-input-Ek-v');
    await inputV.fill('10');
    await expect(page.getByTestId('calc-result-Ek')).toContainText('200');

    // Share / Export menu buttons
    await page.getByTestId('share-menu-trigger').click();
    await expect(page.getByTestId('copy-ai-markdown-btn')).toBeVisible();
    await expect(page.getByTestId('download-json-btn')).toBeVisible();

    // Switch to Description and Chart tabs
    await page.getByTestId('tab-description').click();
    await expect(page.getByTestId('tab-panel-description')).toBeVisible();

    await page.getByTestId('tab-chart').click();
    await expect(page.getByTestId('equation-chart')).toBeVisible();

    // Theme toggle
    await page.getByTestId('theme-toggle').click();
    await expect(page.locator('html')).toHaveClass(/dark/);
  });

  test('computes and asserts expected values across all variables when inputs vary', async ({
    page,
  }) => {
    await page.goto('/equations/quadratic-formula');
    await expect(page.getByTestId('equation-title')).toHaveText('Quadratic Formula');

    // Default values (a=1, b=-3, c=2, x=2): assert x
    await expect(page.getByTestId('calc-result-x')).toContainText('2');

    // Vary a, b, c -> assert expected x
    await page.getByTestId('calc-input-x-a').fill('1');
    await page.getByTestId('calc-input-x-b').fill('-5');
    await page.getByTestId('calc-input-x-c').fill('6');
    await expect(page.getByTestId('calc-result-x')).toContainText('3');

    await page.getByTestId('calc-input-x-a').fill('2');
    await page.getByTestId('calc-input-x-b').fill('-7');
    await page.getByTestId('calc-input-x-c').fill('3');
    await expect(page.getByTestId('calc-result-x')).toContainText('3');

    await page.getByTestId('calc-input-x-a').fill('1');
    await page.getByTestId('calc-input-x-b').fill('0');
    await page.getByTestId('calc-input-x-c').fill('-16');
    await expect(page.getByTestId('calc-result-x')).toContainText('4');

    // Negative discriminant => complex error
    await page.getByTestId('calc-input-x-a').fill('1');
    await page.getByTestId('calc-input-x-b').fill('2');
    await page.getByTestId('calc-input-x-c').fill('5');
    await expect(page.getByTestId('calc-error-x')).toContainText(/complex/i);

    // Expand and verify solving for a, b, and c with known values (a=1, b=-5, c=6, x=3)
    await page.getByTestId('variable-toggle-a').click();
    await page.getByTestId('calc-input-a-b').fill('-5');
    await page.getByTestId('calc-input-a-c').fill('6');
    await page.getByTestId('calc-input-a-x').fill('3');
    await expect(page.getByTestId('calc-result-a')).toContainText('1');

    await page.getByTestId('variable-toggle-b').click();
    await page.getByTestId('calc-input-b-a').fill('1');
    await page.getByTestId('calc-input-b-c').fill('6');
    await page.getByTestId('calc-input-b-x').fill('3');
    await expect(page.getByTestId('calc-result-b')).toContainText('-5');

    await page.getByTestId('variable-toggle-c').click();
    await page.getByTestId('calc-input-c-a').fill('1');
    await page.getByTestId('calc-input-c-b').fill('-5');
    await page.getByTestId('calc-input-c-x').fill('3');
    await expect(page.getByTestId('calc-result-c')).toContainText('6');

    // Also verify Pythagorean Theorem (3-4-5 and 5-12-13 triangles)
    await page.goto('/equations/pythagorean-theorem');
    await expect(page.getByTestId('calc-result-c')).toContainText('5');
    await page.getByTestId('calc-input-c-a').fill('5');
    await page.getByTestId('calc-input-c-b').fill('12');
    await expect(page.getByTestId('calc-result-c')).toContainText('13');
  });

  test('supports legacy v1 redirects and AI deep-linking params', async ({ page }) => {
    await page.goto('/home');
    await expect(page).toHaveURL('/');

    await page.goto('/equation/quadratic-formula?a=1&b=-5&c=6');
    await expect(page).toHaveURL(/\/equations\/quadratic-formula/);
    await expect(page.getByTestId('calc-result-x')).toContainText('3');
  });
});
