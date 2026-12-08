import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';
import fs from 'node:fs';
import path from 'node:path';

interface DemoEq {
  id: string;
  name: string;
  description: string;
}

function extractLangText(raw: string, locale: string): string {
  const re = new RegExp(`<!--\\s*lang:${locale}\\s*-->([\\s\\S]*?)<!--\\s*\\/lang\\s*-->`);
  const match = raw.match(re);
  return (match ? match[1] : raw)
    .replace(/<[^>]*>/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

test.describe('ManyEquations v2 E2E', () => {
  test('searches equations, clears search, views details, calculates, exports, and plots chart', async ({
    page,
  }) => {
    await page.goto('/');
    await expect(page.getByTestId('equations-grid')).toBeVisible();
    await expect(page.getByTestId('app-version')).toContainText(/v\d+\.\d+\.\d+/);

    // Save a single equation offline and filter by Offline tab
    await page.getByTestId('offline-btn-ohms-law').click();
    await expect(page.getByTestId('filter-offline')).toContainText('(1)');
    await page.getByTestId('filter-offline').click();
    await expect(page.getByTestId('equation-card-ohms-law')).toBeVisible();
    await expect(page.getByTestId('equation-card-kinetic-energy')).toBeHidden();
    await page.getByTestId('offline-btn-ohms-law').click();
    await page.getByTestId('filter-all-equations').click();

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

    // Equation detail (Variables & Chart tabs in dark mode, then light mode)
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

  test('switches between EN, PT-BR, and ES locales for UI and equation descriptions', async ({
    page,
  }) => {
    await page.goto('/');
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Study');
    await expect(page.getByTestId('search-chips')).toContainText('Quadratic');
    await expect(page.getByTestId('search-chips')).toContainText('Pythagorean');
    await expect(page.getByTestId('equation-card-quadratic-formula')).toContainText(
      'Quadratic Formula',
    );

    await page.getByTestId('locale-pt-BR').click();
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Estude');
    await expect(page.getByTestId('nav-new-equation')).toContainText('Nova Equação');
    await expect(page.getByTestId('search-chips')).toContainText('Bhaskara');
    await expect(page.getByTestId('search-chips')).toContainText('Pitágoras');
    await expect(page.getByTestId('equation-card-quadratic-formula')).toContainText(
      'Fórmula de Bhaskara',
    );

    await page.getByTestId('locale-es').click();
    await expect(page.getByRole('heading', { level: 1 })).toContainText('Estudia');
    await expect(page.getByTestId('nav-new-equation')).toContainText('Nueva Ecuación');
    await expect(page.getByTestId('search-chips')).toContainText('Cuadrática');
    await expect(page.getByTestId('search-chips')).toContainText('Pitágoras');
    await expect(page.getByTestId('equation-card-quadratic-formula')).toContainText(
      'Fórmula Cuadrática',
    );

    await page.goto('/equations/quadratic-formula');
    await expect(page.getByTestId('equation-title')).toContainText('Fórmula Cuadrática');
    await expect(page.locator('body')).toContainText('Raíz (rama positiva)');
    await expect(page.locator('body')).toContainText('Coeficiente Cuadrático');
    await page.getByTestId('tab-description').click();
    await expect(page.locator('body')).toContainText('Resuelve cualquier');

    await page.getByTestId('locale-pt-BR').click();
    await expect(page.getByTestId('equation-title')).toContainText('Fórmula de Bhaskara');
    await expect(page.locator('body')).toContainText('Resolve qualquer');
    await page.getByTestId('tab-variables').click();
    await expect(page.locator('body')).toContainText('Raiz (ramo positivo)');
    await expect(page.locator('body')).toContainText('Coeficiente Quadrático');

    await page.getByTestId('locale-en').click();
    await expect(page.getByTestId('equation-title')).toContainText('Quadratic Formula');
    await expect(page.locator('body')).toContainText('Root (positive branch)');
    await expect(page.locator('body')).toContainText('positive discriminant branch');
    await page.getByTestId('tab-description').click();
    await expect(page.locator('body')).toContainText('Solves any quadratic');

    // Live locale switching without reload on Chart tab
    await page.getByTestId('tab-chart').click();
    await expect(page.locator('body')).toContainText('X Axis');
    await page.getByTestId('locale-pt-BR').click();
    await expect(page.locator('body')).toContainText('Eixo X');
    await page.getByTestId('locale-es').click();
    await expect(page.locator('body')).toContainText('Eje X');

    // Live locale switching without reload on Sign In page
    await page.goto('/auth/sign-in');
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Iniciar Sesión');
    await page.getByTestId('locale-pt-BR').click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Entrar');
    await page.getByTestId('locale-en').click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Sign In');

    // Sign in and verify live locale switching without reload on New Equation page
    await page.getByTestId('signin-email').fill('demo@manyequations.app');
    await page.getByTestId('signin-password').fill('password123');
    await page.getByTestId('signin-submit').click();
    await page.getByTestId('nav-new-equation').click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('New Equation');
    await expect(page.getByTestId('eq-submit-btn')).toContainText('Save Equation');

    await page.getByTestId('locale-pt-BR').click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Nova Equação');
    await expect(page.getByTestId('eq-submit-btn')).toContainText('Salvar Equação');

    await page.getByTestId('locale-es').click();
    await expect(page.getByRole('heading', { level: 1 })).toHaveText('Nueva Ecuación');
    await expect(page.getByTestId('eq-submit-btn')).toContainText('Guardar Ecuación');
  });

  test('verifies all catalog equations reload localized titles and descriptions across EN, PT-BR, and ES', async ({
    page,
  }) => {
    const demoDir = path.resolve(process.cwd(), 'src/data/demo-equations');
    const demoEquations: DemoEq[] = fs
      .readdirSync(demoDir)
      .filter((f) => f.endsWith('.json'))
      .sort()
      .map((f) => JSON.parse(fs.readFileSync(path.join(demoDir, f), 'utf8')));
    expect(demoEquations.length).toBeGreaterThanOrEqual(47);

    await page.goto('/');
    await expect(page.getByTestId('equations-grid')).toBeVisible();

    for (const locale of ['en', 'pt-BR', 'es'] as const) {
      await page.getByTestId(`locale-${locale}`).click();
      for (const eq of demoEquations) {
        const expectedTitle = extractLangText(eq.name, locale);
        const expectedDesc = extractLangText(eq.description, locale);
        const card = page.getByTestId(`equation-card-${eq.id}`);
        await expect(card).toContainText(expectedTitle);
        await expect(card).toContainText(expectedDesc.slice(0, 40));
      }
    }
  });
});
