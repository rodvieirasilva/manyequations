import { test, expect } from '@playwright/test';

test.describe('ManyEquations v2 E2E', () => {
  test('searches equations, clears search, views details, calculates, exports, and plots chart', async ({
    page,
  }) => {
    await page.goto('/');
    await expect(page.getByTestId('equations-grid')).toBeVisible();
    await expect(page.getByTestId('app-version')).toContainText('v2.0.0');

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

  test('signs in, filters My Equations, creates, edits, forks, and deletes an equation', async ({
    page,
  }) => {
    await page.goto('/');

    // Sign in via demo mode
    await page.getByTestId('nav-sign-in').click();
    await page.getByTestId('signin-google').click();
    await expect(page.getByTestId('user-menu-trigger')).toBeVisible();

    // Filter My Equations
    await page.getByTestId('filter-my-equations').click();
    await expect(page.getByTestId('equation-card-ohms-law')).toBeHidden();

    // Create a new equation with a variable
    await page.getByTestId('nav-new-equation').click();
    await page.getByTestId('eq-name-input').fill('E2E Circle Area');
    await page.getByTestId('eq-math-input').fill('$$A = \\pi r^2$$');
    await page.getByTestId('add-variable-btn').click();
    await page.getByTestId('var-id-input').fill('A');
    await page.getByTestId('var-name-input').fill('Area');
    await page.getByTestId('var-tocalc-input').fill('Math.PI * r * r');
    await page.getByTestId('var-save-btn').click();
    await page.getByTestId('eq-submit-btn').click();

    await expect(page.getByTestId('equation-title')).toHaveText('E2E Circle Area');

    // Edit equation
    await page.getByTestId('edit-equation-btn').click();
    await page.getByTestId('eq-name-input').fill('E2E Circle Area Updated');
    await page.getByTestId('eq-submit-btn').click();
    await expect(page.getByTestId('equation-title')).toHaveText('E2E Circle Area Updated');

    // Fork equation
    await page.getByTestId('fork-equation-btn').click();
    await expect(page.getByTestId('eq-name-input')).toHaveValue('E2E Circle Area Updated (Fork)');
    await page.getByTestId('eq-submit-btn').click();
    await expect(page.getByTestId('equation-title')).toHaveText('E2E Circle Area Updated (Fork)');

    // Delete forked equation
    await page.getByTestId('delete-equation-btn').click();
    await page.getByTestId('confirm-delete-btn').click();
    await expect(page).toHaveURL('/');

    // Sign out
    await page.getByTestId('user-menu-trigger').click();
    await page.getByTestId('sign-out-btn').click();
    await expect(page.getByTestId('nav-sign-in')).toBeVisible();
  });

  test('supports legacy v1 redirects and AI deep-linking params', async ({ page }) => {
    await page.goto('/home');
    await expect(page).toHaveURL('/');

    await page.goto('/equation/quadratic-formula?a=1&b=-5&c=6');
    await expect(page).toHaveURL(/\/equations\/quadratic-formula/);
    await expect(page.getByTestId('calc-result-x')).toContainText('3');
  });

  test('opens mobile navigation drawer on small viewports', async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    await page.getByTestId('mobile-menu-open').click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.getByTestId('mobile-menu-close').click();
    await expect(page.getByRole('dialog')).toBeHidden();
  });
});
