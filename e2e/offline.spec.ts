import { test, expect } from '@playwright/test';

test.describe('Per-Equation Offline Storage', () => {
  test('saves individual equations offline, persists across reload, and calculates while offline', async ({
    page,
    context,
  }) => {
    await page.goto('/');
    await expect(page.getByTestId('equations-grid')).toBeVisible();

    // Save Ohm's Law offline from its card
    await page.getByTestId('offline-btn-ohms-law').click();
    await expect(page.getByTestId('offline-btn-ohms-law')).toHaveAttribute('aria-pressed', 'true');
    await expect(page.getByTestId('filter-offline')).toContainText('(1)');

    // Filter Offline tab shows only saved equations
    await page.getByTestId('filter-offline').click();
    await expect(page.getByTestId('equation-card-ohms-law')).toBeVisible();
    await expect(page.getByTestId('equation-card-kinetic-energy')).toBeHidden();

    // Reload page and confirm offline storage persisted in localStorage
    await page.reload();
    await expect(page.getByTestId('filter-offline')).toContainText('(1)');
    await expect(page.getByTestId('offline-btn-ohms-law')).toHaveAttribute('aria-pressed', 'true');

    // Open Ohm's Law detail page, verify Saved Offline button, then go offline
    await page.getByTestId('equation-card-ohms-law').click();
    await expect(page.getByTestId('equation-title')).toHaveText("Ohm's Law");
    await expect(page.getByTestId('offline-btn-ohms-law')).toContainText('Saved Offline');

    await context.setOffline(true);

    // Calculation & chart work seamlessly while offline
    await page.getByTestId('calc-input-V-I').fill('5');
    await page.getByTestId('calc-input-V-R').fill('10');
    await expect(page.getByTestId('calc-result-V')).toContainText('50');

    await page.getByTestId('tab-chart').click();
    await expect(page.getByTestId('equation-chart')).toBeVisible();

    // Restore online and remove equation from offline storage
    await context.setOffline(false);
    await page.getByTestId('offline-btn-ohms-law').click();
    await expect(page.getByTestId('offline-btn-ohms-law')).toContainText('Save Offline');
    await expect(page.getByTestId('offline-btn-ohms-law')).toHaveAttribute('aria-pressed', 'false');
  });

  test('exposes PWA manifest, robots.txt, llms.txt, canonical link, and dynamic page titles', async ({
    page,
    request,
  }) => {
    const manifestRes = await request.get('/manifest.webmanifest');
    expect(manifestRes.ok()).toBe(true);
    const manifest = await manifestRes.json();
    expect(manifest.display).toBe('standalone');
    expect(manifest.icons.length).toBeGreaterThanOrEqual(2);

    const robotsRes = await request.get('/robots.txt');
    expect(robotsRes.ok()).toBe(true);
    expect(await robotsRes.text()).toContain('Sitemap: https://manyequations.web.app/sitemap.xml');

    const llmsRes = await request.get('/llms.txt');
    expect(llmsRes.ok()).toBe(true);
    expect(await llmsRes.text()).toContain('# Many Equations');

    await page.goto('/equations/ohms-law');
    await expect(page).toHaveTitle(/Ohm's Law — Many Equations/);
  });

  test('registers dynamic WebMCP tools on document.modelContext and cleans up on navigation', async ({
    page,
  }) => {
    await page.addInitScript(() => {
      const tools = new Map<
        string,
        { name: string; inputSchema: unknown; execute: (a: unknown) => unknown }
      >();
      Object.defineProperty(document, 'modelContext', {
        configurable: true,
        value: {
          registerTool(
            tool: { name: string; inputSchema: unknown; execute: (a: unknown) => unknown },
            opts?: { signal?: AbortSignal },
          ) {
            tools.set(tool.name, tool);
            opts?.signal?.addEventListener('abort', () => tools.delete(tool.name), { once: true });
          },
          getTools() {
            return Array.from(tools.values());
          },
          getTool(name: string) {
            return tools.get(name);
          },
        },
      });
    });

    await page.goto('/equations/ohms-law');
    await expect(page.getByTestId('equation-title')).toHaveText("Ohm's Law");

    const result = await page.evaluate(async () => {
      const ctx = (
        document as unknown as {
          modelContext: {
            getTools: () => Array<{
              name: string;
              inputSchema: { properties?: Record<string, unknown> };
            }>;
            getTool: (name: string) => {
              execute: (
                args: Record<string, unknown>,
              ) => Promise<{ content: Array<{ text: string }> }>;
            };
          };
        }
      ).modelContext;

      const names = ctx.getTools().map((t) => t.name);
      const solveSchema = ctx
        .getTools()
        .find((t) => t.name === 'solve_current_equation')?.inputSchema;
      const solveOut = await ctx
        .getTool('solve_current_equation')
        .execute({ target: 'V', I: 4, R: 15 });
      const searchOut = await ctx.getTool('search_equations').execute({ query: 'kinetic' });

      return {
        names,
        solveProps: Object.keys(solveSchema?.properties ?? {}),
        solveResult: JSON.parse(solveOut.content[0].text).result,
        searchTotal: JSON.parse(searchOut.content[0].text).total,
      };
    });

    expect(result.names).toEqual(
      expect.arrayContaining([
        'search_equations',
        'get_equation',
        'calculate_equation',
        'plot_equation',
        'navigate_to_equation',
        'solve_current_equation',
      ]),
    );
    expect(result.solveProps).toEqual(['target', 'V', 'I', 'R']);
    expect(result.solveResult).toBe(60);
    expect(result.searchTotal).toBeGreaterThanOrEqual(1);

    // Navigating back to home removes the contextual solve_current_equation tool
    await page.goto('/');
    await expect(page.getByTestId('equations-grid')).toBeVisible();
    const homeToolNames = await page.evaluate(() => {
      const ctx = (
        document as unknown as {
          modelContext: { getTools: () => Array<{ name: string }> };
        }
      ).modelContext;
      return ctx.getTools().map((t) => t.name);
    });
    expect(homeToolNames).not.toContain('solve_current_equation');
    expect(homeToolNames).toContain('search_equations');
  });
});
