import { afterEach, describe, expect, it, vi } from 'vitest';
import type { Equation } from '@/types/equation';
import {
  buildEquationWebMcpTool,
  buildGlobalWebMcpTools,
  getModelContext,
  registerEquationWebMcpTool,
  registerGlobalWebMcpTools,
  type ModelContextLike,
  type WebMcpToolDescriptor,
} from './webmcp';

const sampleEq: Equation = {
  id: 'ohms-law',
  name: "[lang=en]Ohm's Law[/lang][lang=pt-BR]Lei de Ohm[/lang]",
  mathValue: { type: 'stex', text: '$$V = I \\cdot R$$' },
  description: '[lang=en]<p>Voltage equals current times resistance.</p>[/lang]',
  tags: ['physics', 'electricity'],
  author_uid: 'demo',
  variables: [
    {
      id: 'V',
      name: '[lang=en]Voltage[/lang][lang=pt-BR]Tensão[/lang]',
      mathValue: { type: 'stex', text: '$$V$$' },
      toCalc: 'I * R',
      defaultValue: 12,
      defaultUnit: 'V',
      quantity: 'Voltage',
      defaultAxis: 'Y',
    },
    {
      id: 'I',
      name: '[lang=en]Current[/lang][lang=pt-BR]Corrente[/lang]',
      mathValue: { type: 'stex', text: '$$I$$' },
      toCalc: 'V / R',
      defaultValue: 2,
      defaultUnit: 'A',
      quantity: 'Electric current',
      defaultAxis: 'X',
      startDefaultValue: 0,
      endDefaultValue: 10,
      ticksDefaultValue: 6,
    },
    {
      id: 'R',
      name: '[lang=en]Resistance[/lang][lang=pt-BR]Resistência[/lang]',
      mathValue: { type: 'stex', text: '$$R$$' },
      toCalc: 'V / I',
      defaultValue: 6,
      defaultUnit: 'Ω',
      quantity: 'Electrical resistance',
      defaultAxis: '',
    },
  ],
};

function clearModelContext() {
  delete (document as unknown as Record<string, unknown>).modelContext;
  delete (navigator as unknown as Record<string, unknown>).modelContext;
}

describe('webmcp', () => {
  afterEach(() => {
    clearModelContext();
    vi.restoreAllMocks();
  });

  it('detects document.modelContext and falls back to navigator.modelContext', () => {
    clearModelContext();
    expect(getModelContext()).toBeNull();

    const navCtx: ModelContextLike = { registerTool: vi.fn() };
    Object.defineProperty(navigator, 'modelContext', {
      value: navCtx,
      configurable: true,
      writable: true,
    });
    expect(getModelContext()).toBe(navCtx);

    const docCtx: ModelContextLike = { registerTool: vi.fn() };
    Object.defineProperty(document, 'modelContext', {
      value: docCtx,
      configurable: true,
      writable: true,
    });
    expect(getModelContext()).toBe(docCtx);
  });

  it('executes search, get, calculate, plot, and navigate WebMCP tools', async () => {
    const navigate = vi.fn();
    const tools = buildGlobalWebMcpTools({ getLocale: () => 'en', navigate });
    const byName = Object.fromEntries(tools.map((t) => [t.name, t]));

    // search_equations with query and tag
    const searchRes = await byName.search_equations.execute({ query: 'ohm', tag: 'physics' });
    const searchData = JSON.parse(searchRes.content[0].text);
    expect(searchData.total).toBeGreaterThanOrEqual(1);
    expect(searchData.equations.some((e: { id: string }) => e.id === 'ohms-law')).toBe(true);

    // get_equation valid & missing
    const getRes = await byName.get_equation.execute({ equationId: 'ohms-law' });
    const getData = JSON.parse(getRes.content[0].text);
    expect(getData.id).toBe('ohms-law');
    expect(getData.variables.length).toBe(3);

    const missingRes = await byName.get_equation.execute({ equationId: 'non-existent-eq' });
    expect(missingRes.isError).toBe(true);

    const emptyIdRes = await byName.get_equation.execute({});
    expect(emptyIdRes.isError).toBe(true);

    // calculate_equation valid & errors
    const calcRes = await byName.calculate_equation.execute({
      equationId: 'ohms-law',
      targetVariableId: 'V',
      inputs: { I: 3, R: 10 },
    });
    const calcData = JSON.parse(calcRes.content[0].text);
    expect(calcData.result).toBe(30);

    const badVarRes = await byName.calculate_equation.execute({
      equationId: 'ohms-law',
      targetVariableId: 'Z',
    });
    expect(badVarRes.isError).toBe(true);

    const badEqRes = await byName.calculate_equation.execute({
      equationId: 'missing',
      targetVariableId: 'V',
    });
    expect(badEqRes.isError).toBe(true);

    // plot_equation valid & error
    const plotRes = await byName.plot_equation.execute({
      equationId: 'ohms-law',
      xVariableId: 'I',
      yVariableId: 'V',
      start: 0,
      end: 4,
      ticks: 5,
      constants: { R: 5 },
    });
    const plotData = JSON.parse(plotRes.content[0].text);
    expect(plotData.points).toHaveLength(5);
    expect(plotData.points[0]).toEqual({ x: 0, y: 0 });
    expect(plotData.points[4]).toEqual({ x: 4, y: 20 });

    const badPlotRes = await byName.plot_equation.execute({
      equationId: 'ohms-law',
      xVariableId: 'NOPE',
      yVariableId: 'V',
    });
    expect(badPlotRes.isError).toBe(true);

    // navigate_to_equation (detail + catalog search + plain home)
    await byName.navigate_to_equation.execute({ equationId: 'ohms-law', inputs: { I: 2, R: 5 } });
    expect(navigate).toHaveBeenCalledWith({
      to: '/equations/$equationId',
      params: { equationId: 'ohms-law' },
      search: { I: 2, R: 5 },
    });

    await byName.navigate_to_equation.execute({ query: 'energy' });
    expect(navigate).toHaveBeenCalledWith({
      to: '/',
      search: { q: 'energy' },
    });

    await byName.navigate_to_equation.execute({});
    expect(navigate).toHaveBeenCalledWith({ to: '/', search: {} });

    // search_equations with no filters returns full catalog
    const allRes = await byName.search_equations.execute({});
    expect(JSON.parse(allRes.content[0].text).total).toBeGreaterThan(10);

    // plot_equation with default start/end/ticks and missing equation
    const defaultPlotRes = await byName.plot_equation.execute({
      equationId: 'ohms-law',
      xVariableId: 'I',
      yVariableId: 'V',
    });
    expect(JSON.parse(defaultPlotRes.content[0].text).points.length).toBeGreaterThanOrEqual(2);

    const missingPlotRes = await byName.plot_equation.execute({
      equationId: 'missing-eq',
      xVariableId: 'I',
      yVariableId: 'V',
    });
    expect(missingPlotRes.isError).toBe(true);
  });

  it('handles edge cases in solve_current_equation and no-modelContext registration', async () => {
    clearModelContext();
    expect(() => registerGlobalWebMcpTools({ getLocale: () => 'en' })()).not.toThrow();
    expect(() => registerEquationWebMcpTool(sampleEq, 'en')()).not.toThrow();

    // Variable without toCalc and failed formula evaluation
    const mixedEq: Equation = {
      ...sampleEq,
      variables: [
        {
          ...sampleEq.variables[0],
          id: 'X',
          toCalc: '0 / 0',
          defaultUnit: undefined,
          defaultValue: undefined,
        },
        { ...sampleEq.variables[1], id: 'Y', toCalc: '' },
      ],
    };
    const tool = buildEquationWebMcpTool(mixedEq, 'en');
    expect(tool).not.toBeNull();
    const nanRes = await tool!.execute({ target: 'X' });
    expect(nanRes.isError).toBe(true);
    const noCalcRes = await tool!.execute({ target: 'Y' });
    expect(noCalcRes.isError).toBe(true);

    // Async rejected registerTool and throwing unregisterTool do not crash
    const flakyCtx: ModelContextLike = {
      registerTool: vi.fn(() => Promise.reject(new Error('rejected'))),
      unregisterTool: vi.fn(() => {
        throw new Error('cleanup error');
      }),
    };
    Object.defineProperty(document, 'modelContext', {
      value: flakyCtx,
      configurable: true,
      writable: true,
    });
    const cleanup = registerEquationWebMcpTool(sampleEq, 'en');
    expect(() => cleanup()).not.toThrow();

    // Sync throwing registerTool does not crash
    Object.defineProperty(document, 'modelContext', {
      value: {
        registerTool: vi.fn(() => {
          throw new Error('sync error');
        }),
      },
      configurable: true,
      writable: true,
    });
    expect(() => registerEquationWebMcpTool(sampleEq, 'en')()).not.toThrow();
  });

  it('builds dynamic per-equation solve_current_equation tool with variable schema and executes it', async () => {
    const tool = buildEquationWebMcpTool(sampleEq, 'pt-BR');
    expect(tool).not.toBeNull();
    expect(tool?.name).toBe('solve_current_equation');
    expect(tool?.description).toContain('Lei de Ohm');

    const props = (tool?.inputSchema.properties ?? {}) as Record<string, { description?: string }>;
    expect(Object.keys(props)).toEqual(['target', 'V', 'I', 'R']);
    expect(props.V.description).toContain('Tensão');
    expect(props.V.description).toContain('[V]');

    const res = await tool!.execute({ target: 'I', V: 24, R: 6 });
    const parsed = JSON.parse(res.content[0].text);
    expect(parsed.result).toBe(4);
    expect(parsed.targetVariable.unit).toBe('A');

    // Equation with no calculable variables returns null
    const noCalcEq: Equation = {
      ...sampleEq,
      variables: [{ ...sampleEq.variables[0], toCalc: '' }],
    };
    expect(buildEquationWebMcpTool(noCalcEq, 'en')).toBeNull();
  });

  it('registers and cleans up tools via AbortSignal and unregisterTool', () => {
    const registered: Array<{ tool: WebMcpToolDescriptor; signal?: AbortSignal }> = [];
    const unregistered: string[] = [];
    const mockCtx: ModelContextLike = {
      registerTool: vi.fn((tool, opts) => {
        registered.push({ tool, signal: opts?.signal });
      }),
      unregisterTool: vi.fn((name) => {
        unregistered.push(name);
      }),
    };
    Object.defineProperty(document, 'modelContext', {
      value: mockCtx,
      configurable: true,
      writable: true,
    });

    const cleanupGlobal = registerGlobalWebMcpTools({ getLocale: () => 'en' });
    expect(registered).toHaveLength(5);
    expect(registered.every((r) => r.signal?.aborted === false)).toBe(true);

    const cleanupEq = registerEquationWebMcpTool(sampleEq, 'en');
    expect(registered).toHaveLength(6);
    expect(registered[5].tool.name).toBe('solve_current_equation');

    cleanupEq();
    expect(registered[5].signal?.aborted).toBe(true);
    expect(unregistered).toContain('solve_current_equation');

    cleanupGlobal();
    expect(registered.every((r) => r.signal?.aborted === true)).toBe(true);
    expect(unregistered).toContain('search_equations');
  });
});
