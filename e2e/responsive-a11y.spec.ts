import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test.describe('Responsive Layout & Accessibility', () => {
  test('is responsive on mobile (390px) and tablet (768px) without horizontal overflow', async ({
    page,
  }) => {
    // Mobile viewport (390x844)
    await page.setViewportSize({ width: 390, height: 844 });
    await page.goto('/');
    await expect(page.getByTestId('equations-grid')).toBeVisible();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
      ),
    ).toBe(true);

    await page.getByTestId('mobile-menu-open').click();
    await expect(page.getByRole('dialog')).toBeVisible();
    await page.getByTestId('mobile-menu-close').click();
    await expect(page.getByRole('dialog')).toBeHidden();

    await page.goto('/equations/quadratic-formula');
    await expect(page.getByTestId('equation-title')).toBeVisible();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
      ),
    ).toBe(true);

    // Share dropdown fits inside mobile viewport (390px)
    await page.getByTestId('share-menu-trigger').click();
    const mobileShareBox = await page.getByTestId('share-menu-dropdown').boundingBox();
    expect(mobileShareBox).not.toBeNull();
    expect(mobileShareBox!.x).toBeGreaterThanOrEqual(0);
    expect(mobileShareBox!.x + mobileShareBox!.width).toBeLessThanOrEqual(390);
    await page.getByTestId('share-menu-trigger').click();

    await page.getByTestId('tab-chart').click();
    await expect(page.getByTestId('equation-chart')).toBeVisible();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
      ),
    ).toBe(true);

    // Tablet viewport (768x1024)
    await page.setViewportSize({ width: 768, height: 1024 });
    await page.goto('/');
    await expect(page.getByTestId('nav-new-equation')).toBeVisible();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
      ),
    ).toBe(true);

    await page.goto('/equations/quadratic-formula');
    await expect(page.getByTestId('calc-result-x')).toContainText('2');
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= document.documentElement.clientWidth,
      ),
    ).toBe(true);

    // Share dropdown fits inside tablet viewport (768px)
    await page.getByTestId('share-menu-trigger').click();
    const tabletShareBox = await page.getByTestId('share-menu-dropdown').boundingBox();
    expect(tabletShareBox).not.toBeNull();
    expect(tabletShareBox!.x).toBeGreaterThanOrEqual(0);
    expect(tabletShareBox!.x + tabletShareBox!.width).toBeLessThanOrEqual(768);
    await page.getByTestId('copy-link-btn').click();
  });

  test('passes WCAG 2.1 AA accessibility checks in light and dark modes', async ({ page }) => {
    const assertAccessible = async () => {
      const results = await new AxeBuilder({ page })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa'])
        .analyze();
      expect(results.violations).toEqual([]);
    };

    // Home (light & dark)
    await page.goto('/');
    await expect(page.getByTestId('equations-grid')).toBeVisible();
    await assertAccessible();

    await page.getByTestId('theme-toggle').click();
    await expect(page.locator('html')).toHaveClass(/dark/);
    await assertAccessible();

    // Equation detail (Variables & Chart tabs in dark mode)
    await page.goto('/equations/quadratic-formula');
    await expect(page.getByTestId('equation-title')).toBeVisible();
    await assertAccessible();

    await page.getByTestId('tab-chart').click();
    await expect(page.getByTestId('equation-chart')).toBeVisible();
    await assertAccessible();

    // Sign-in page
    await page.goto('/auth/sign-in');
    await assertAccessible();
  });
});
