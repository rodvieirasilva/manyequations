import { test, expect } from '@playwright/test';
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

test.describe('Internationalization (EN, PT-BR, ES)', () => {
  test('switches locales reactively without reload across Home, Detail, Chart, Sign In, and New Equation', async ({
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
