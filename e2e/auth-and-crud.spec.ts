import { test, expect } from '@playwright/test';

test.describe('Auth, Favorites & Equation CRUD', () => {
  test('signs in, filters My Equations & Favorites, creates, edits, forks, and deletes', async ({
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

    // Like an equation and view Favorites tab
    await page.getByTestId('filter-all-equations').click();
    await page.getByTestId('like-btn-ohms-law').click();
    await expect(page.getByTestId('like-count-ohms-law')).toHaveText('1');
    await expect(page.getByTestId('filter-favorites')).toContainText('(1)');
    await page.getByTestId('filter-favorites').click();
    await expect(page.getByTestId('equation-card-ohms-law')).toBeVisible();
    await expect(page.getByTestId('equation-card-kinetic-energy')).toBeHidden();
    await page.getByTestId('like-btn-ohms-law').click();
    await expect(page.getByTestId('filter-favorites')).toContainText('(0)');
    await page.getByTestId('filter-all-equations').click();

    // Create a new equation with auto-generated friendly ID
    await page.getByTestId('nav-new-equation').click();
    await page.getByTestId('eq-name-input').fill('E2E Circle Area');
    await expect(page.getByTestId('eq-id-input')).toHaveValue('e2e-circle-area');
    await page.getByTestId('eq-math-input').fill('$$A = \\pi r^2$$');
    await page.getByTestId('add-variable-btn').click();
    await page.getByTestId('var-id-input').fill('A');
    await page.getByTestId('var-name-input').fill('Area');
    await page.getByTestId('var-tocalc-input').fill('Math.PI * r * r');
    await page.getByTestId('var-save-btn').click();
    await page.getByTestId('eq-submit-btn').click();

    await expect(page).toHaveURL(/\/equations\/e2e-circle-area$/);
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
});
