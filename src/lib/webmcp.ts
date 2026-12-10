import Fuse from 'fuse.js';
import type { Equation, Locale, Variable } from '@/types/equation';
import { getEquationById, listEquations } from './equations';
import { resolveLocalizedText } from './i18n';
import { evaluateFormula, plotVariable } from './math-eval';
import { stripHtml } from './sanitize';

interface WebMcpToolResult {
  content: Array<{ type: 'text'; text: string }>;
  isError?: boolean;
}

export interface WebMcpToolDescriptor {
  name: string;
  description: string;
  inputSchema: Record<string, unknown>;
  execute: (
    args: Record<string, unknown>,
    signal?: AbortSignal,
  ) => Promise<WebMcpToolResult> | WebMcpToolResult;
}

export interface ModelContextLike {
  registerTool: (
    tool: WebMcpToolDescriptor,
    options?: { signal?: AbortSignal },
  ) => Promise<void> | void;
  unregisterTool?: (name: string) => void;
  waitForToolsUntil?: (promise: Promise<unknown>) => void;
}

export interface WebMcpNavigateOptions {
  to: '/' | '/equations/$equationId';
  params?: { equationId: string };
  search?: Record<string, string | number>;
}

export function getModelContext(): ModelContextLike | null {
  if (typeof document !== 'undefined') {
    const docCtx = (document as unknown as { modelContext?: ModelContextLike }).modelContext;
    if (docCtx && typeof docCtx.registerTool === 'function') {
      return docCtx;
    }
  }
  if (typeof navigator !== 'undefined') {
    const navCtx = (navigator as unknown as { modelContext?: ModelContextLike }).modelContext;
    if (navCtx && typeof navCtx.registerTool === 'function') {
      return navCtx;
    }
  }
  return null;
}

function toolJson(data: unknown, isError = false): WebMcpToolResult {
  return {
    content: [{ type: 'text', text: JSON.stringify(data, null, 2) }],
    ...(isError ? { isError: true } : {}),
  };
}

function registerToolWithSignal(
  ctx: ModelContextLike,
  tool: WebMcpToolDescriptor,
  signal: AbortSignal,
): void {
  try {
    const maybePromise = ctx.registerTool(tool, { signal });
    if (maybePromise && typeof (maybePromise as Promise<void>).catch === 'function') {
      void (maybePromise as Promise<void>).catch(() => {});
    }
    if (typeof ctx.unregisterTool === 'function') {
      signal.addEventListener(
        'abort',
        () => {
          try {
            ctx.unregisterTool?.(tool.name);
          } catch {
            // Ignore cleanup errors on already-unregistered tools
          }
        },
        { once: true },
      );
    }
  } catch {
    // Ignore registration errors if browser rejects tool registration
  }
}

function summarizeEquation(eq: Equation, locale: Locale) {
  return {
    id: eq.id,
    name: resolveLocalizedText(eq.name, locale),
    formula: eq.mathValue.text,
    description: stripHtml(resolveLocalizedText(eq.description, locale)).slice(0, 240),
    tags: eq.tags ?? [],
    likes: eq.likedBy?.length ?? 0,
    url: `/equations/${eq.id}`,
    variables: eq.variables.map((v) => ({
      id: v.id,
      name: resolveLocalizedText(v.name, locale),
      unit: v.defaultUnit ?? '',
      quantity: v.quantity ?? '',
      defaultValue: v.defaultValue ?? null,
      calculable: Boolean(v.toCalc.trim()),
    })),
  };
}

function buildScope(
  variables: Variable[],
  rawInputs: Record<string, unknown> | undefined,
): Record<string, number> {
  const scope: Record<string, number> = {};
  for (const v of variables) {
    scope[v.id] = v.defaultValue ?? 1;
  }
  if (rawInputs) {
    for (const [key, val] of Object.entries(rawInputs)) {
      const num = Number(val);
      if (Number.isFinite(num)) {
        scope[key] = num;
      }
    }
  }
  return scope;
}

function solveEquationVariable(
  eq: Equation,
  targetVariableId: string,
  rawInputs: Record<string, unknown> | undefined,
  locale: Locale,
): WebMcpToolResult {
  const target = eq.variables.find((v) => v.id === targetVariableId);
  if (!target) {
    return toolJson(
      {
        error: `Variable "${targetVariableId}" not found in equation "${eq.id}".`,
        availableVariables: eq.variables.map((v) => v.id),
      },
      true,
    );
  }
  if (!target.toCalc.trim()) {
    return toolJson(
      {
        error: `Variable "${target.id}" does not have a calculation formula (toCalc).`,
      },
      true,
    );
  }
  const scope = buildScope(eq.variables, rawInputs);
  const res = evaluateFormula(target.toCalc, scope);
  if (res.value === null) {
    return toolJson({ error: res.error ?? 'Calculation failed', scope }, true);
  }
  return toolJson({
    equationId: eq.id,
    equationName: resolveLocalizedText(eq.name, locale),
    targetVariable: {
      id: target.id,
      name: resolveLocalizedText(target.name, locale),
      unit: target.defaultUnit ?? '',
      formula: target.toCalc,
    },
    inputs: scope,
    result: res.value,
  });
}

export function buildGlobalWebMcpTools(options: {
  getLocale: () => Locale;
  navigate?: (opts: WebMcpNavigateOptions) => void;
}): WebMcpToolDescriptor[] {
  const { getLocale, navigate } = options;

  const searchTool: WebMcpToolDescriptor = {
    name: 'search_equations',
    description:
      'Search the live Many Equations catalog by keyword, topic, tag, or variable symbol. ' +
      'Returns matching equations with IDs, formulas, variables, and URLs.',
    inputSchema: {
      type: 'object',
      properties: {
        query: {
          type: 'string',
          description:
            'Optional search term (e.g. "ohm", "velocity", "geometry"). Omit to list all.',
        },
        tag: {
          type: 'string',
          description: 'Optional tag filter (e.g. "physics", "electricity", "geometry").',
        },
        limit: {
          type: 'number',
          description: 'Maximum number of results to return (default 20, max 100).',
        },
      },
    },
    async execute(args) {
      const locale = getLocale();
      const equations = await listEquations();
      const tag = typeof args.tag === 'string' ? args.tag.trim().toLowerCase() : '';
      const query = typeof args.query === 'string' ? args.query.trim() : '';
      const limit = Math.min(Math.max(Number(args.limit) || 20, 1), 100);

      let filtered = tag
        ? equations.filter((eq) => (eq.tags ?? []).some((t) => t.toLowerCase() === tag))
        : equations;

      if (query) {
        const fuse = new Fuse(filtered, {
          keys: [
            { name: 'name', weight: 0.45 },
            { name: 'tags', weight: 0.25 },
            { name: 'description', weight: 0.2 },
            { name: 'variables.name', weight: 0.1 },
          ],
          threshold: 0.35,
          ignoreLocation: true,
        });
        filtered = fuse.search(query).map((r) => r.item);
      }

      return toolJson({
        total: filtered.length,
        equations: filtered.slice(0, limit).map((eq) => summarizeEquation(eq, locale)),
      });
    },
  };

  const getEquationTool: WebMcpToolDescriptor = {
    name: 'get_equation',
    description:
      'Retrieve full details for a specific equation by its ID, including formula, ' +
      'description, variables, units, defaults, and calculation expressions.',
    inputSchema: {
      type: 'object',
      properties: {
        equationId: {
          type: 'string',
          description: 'The equation ID (e.g. "ohms-law", "kinetic-energy", "quadratic-formula").',
        },
      },
      required: ['equationId'],
    },
    async execute(args) {
      const locale = getLocale();
      const equationId = typeof args.equationId === 'string' ? args.equationId.trim() : '';
      if (!equationId) {
        return toolJson({ error: 'equationId is required.' }, true);
      }
      const eq = await getEquationById(equationId);
      if (!eq) {
        return toolJson({ error: `Equation "${equationId}" not found.` }, true);
      }
      return toolJson({
        ...summarizeEquation(eq, locale),
        description: stripHtml(resolveLocalizedText(eq.description, locale)),
        variables: eq.variables.map((v) => ({
          id: v.id,
          name: resolveLocalizedText(v.name, locale),
          toCalc: v.toCalc,
          unit: v.defaultUnit ?? '',
          quantity: v.quantity ?? '',
          defaultValue: v.defaultValue ?? null,
          defaultAxis: v.defaultAxis ?? '',
          startDefaultValue: v.startDefaultValue ?? null,
          endDefaultValue: v.endDefaultValue ?? null,
          ticksDefaultValue: v.ticksDefaultValue ?? null,
        })),
      });
    },
  };

  const calculateTool: WebMcpToolDescriptor = {
    name: 'calculate_equation',
    description:
      'Calculate a target variable for any equation in the live catalog using numeric inputs. ' +
      'Omitted variables automatically use their equation defaults.',
    inputSchema: {
      type: 'object',
      properties: {
        equationId: {
          type: 'string',
          description: 'The equation ID (e.g. "ohms-law").',
        },
        targetVariableId: {
          type: 'string',
          description: 'The symbol ID of the variable to solve for (e.g. "V", "I", "R").',
        },
        inputs: {
          type: 'object',
          description: 'Key-value map of variable IDs to numeric values (e.g. {"I": 2, "R": 10}).',
          additionalProperties: { type: 'number' },
        },
      },
      required: ['equationId', 'targetVariableId'],
    },
    async execute(args) {
      const locale = getLocale();
      const equationId = typeof args.equationId === 'string' ? args.equationId.trim() : '';
      const targetVariableId =
        typeof args.targetVariableId === 'string' ? args.targetVariableId.trim() : '';
      const eq = await getEquationById(equationId);
      if (!eq) {
        return toolJson({ error: `Equation "${equationId}" not found.` }, true);
      }
      const inputs =
        args.inputs && typeof args.inputs === 'object'
          ? (args.inputs as Record<string, unknown>)
          : undefined;
      return solveEquationVariable(eq, targetVariableId, inputs, locale);
    },
  };

  const plotTool: WebMcpToolDescriptor = {
    name: 'plot_equation',
    description:
      'Generate a series of (x, y) data points by sweeping one variable across a range ' +
      'and evaluating a dependent variable.',
    inputSchema: {
      type: 'object',
      properties: {
        equationId: { type: 'string', description: 'The equation ID.' },
        xVariableId: { type: 'string', description: 'Independent X-axis variable ID.' },
        yVariableId: { type: 'string', description: 'Dependent Y-axis variable ID to evaluate.' },
        start: {
          type: 'number',
          description: 'Start value for X (defaults to variable startDefaultValue or 0).',
        },
        end: {
          type: 'number',
          description: 'End value for X (defaults to variable endDefaultValue or 10).',
        },
        ticks: { type: 'number', description: 'Number of sample points (2-100, default 11).' },
        constants: {
          type: 'object',
          description: 'Optional fixed values for other variables.',
          additionalProperties: { type: 'number' },
        },
      },
      required: ['equationId', 'xVariableId', 'yVariableId'],
    },
    async execute(args) {
      const locale = getLocale();
      const equationId = typeof args.equationId === 'string' ? args.equationId.trim() : '';
      const xVarId = typeof args.xVariableId === 'string' ? args.xVariableId.trim() : '';
      const yVarId = typeof args.yVariableId === 'string' ? args.yVariableId.trim() : '';
      const eq = await getEquationById(equationId);
      if (!eq) {
        return toolJson({ error: `Equation "${equationId}" not found.` }, true);
      }
      const xVar = eq.variables.find((v) => v.id === xVarId);
      const yVar = eq.variables.find((v) => v.id === yVarId);
      if (!xVar || !yVar) {
        return toolJson(
          {
            error: 'Invalid xVariableId or yVariableId.',
            availableVariables: eq.variables.map((v) => v.id),
          },
          true,
        );
      }
      if (!yVar.toCalc.trim()) {
        return toolJson({ error: `Variable "${yVar.id}" has no calculation formula.` }, true);
      }
      const start = Number.isFinite(Number(args.start))
        ? Number(args.start)
        : (xVar.startDefaultValue ?? 0);
      const end = Number.isFinite(Number(args.end))
        ? Number(args.end)
        : (xVar.endDefaultValue ?? 10);
      const ticks = Math.min(
        Math.max(Math.round(Number(args.ticks) || xVar.ticksDefaultValue || 11), 2),
        100,
      );
      const step = (end - start) / (ticks - 1);
      const xValues = Array.from({ length: ticks }, (_, i) => start + step * i);
      const constants =
        args.constants && typeof args.constants === 'object'
          ? (args.constants as Record<string, unknown>)
          : undefined;
      const scope = buildScope(eq.variables, constants);
      const yValues = plotVariable(yVar.toCalc, scope, xVar.id, xValues);

      return toolJson({
        equationId: eq.id,
        equationName: resolveLocalizedText(eq.name, locale),
        xAxis: {
          id: xVar.id,
          name: resolveLocalizedText(xVar.name, locale),
          unit: xVar.defaultUnit ?? '',
        },
        yAxis: {
          id: yVar.id,
          name: resolveLocalizedText(yVar.name, locale),
          unit: yVar.defaultUnit ?? '',
        },
        points: xValues.map((x, idx) => ({ x, y: yValues[idx] })),
      });
    },
  };

  const navigateTool: WebMcpToolDescriptor = {
    name: 'navigate_to_equation',
    description:
      'Open an equation page (optionally pre-filling variable values) or open the catalog ' +
      'search page in the user browser.',
    inputSchema: {
      type: 'object',
      properties: {
        equationId: {
          type: 'string',
          description: 'Equation ID to open. Leave omitted to navigate to the home catalog.',
        },
        query: {
          type: 'string',
          description: 'Optional search query when navigating to the home catalog.',
        },
        inputs: {
          type: 'object',
          description: 'Optional numeric variable values to pre-fill on the equation page.',
          additionalProperties: { type: 'number' },
        },
      },
    },
    execute(args) {
      const equationId = typeof args.equationId === 'string' ? args.equationId.trim() : '';
      if (equationId) {
        const search: Record<string, number> = {};
        if (args.inputs && typeof args.inputs === 'object') {
          for (const [k, v] of Object.entries(args.inputs as Record<string, unknown>)) {
            const num = Number(v);
            if (Number.isFinite(num)) search[k] = num;
          }
        }
        navigate?.({ to: '/equations/$equationId', params: { equationId }, search });
        return toolJson({ navigated: `/equations/${equationId}`, prefilled: search });
      }
      const query = typeof args.query === 'string' ? args.query.trim() : '';
      navigate?.({ to: '/', search: query ? { q: query } : {} });
      return toolJson({ navigated: query ? `/?q=${encodeURIComponent(query)}` : '/' });
    },
  };

  return [searchTool, getEquationTool, calculateTool, plotTool, navigateTool];
}

/**
 * Builds a dynamic, equation-specific WebMCP tool whose JSON Schema reflects
 * the exact variables, defaults, and units of the currently viewed equation.
 */
export function buildEquationWebMcpTool(
  equation: Equation,
  locale: Locale,
): WebMcpToolDescriptor | null {
  const calculableVars = equation.variables.filter((v) => Boolean(v.toCalc.trim()));
  if (calculableVars.length === 0) return null;

  const eqName = resolveLocalizedText(equation.name, locale);
  const calculableList = calculableVars
    .map((v) => `${v.id}: ${resolveLocalizedText(v.name, locale)}`)
    .join(', ');
  const properties: Record<string, unknown> = {
    target: {
      type: 'string',
      enum: calculableVars.map((v) => v.id),
      description: `Variable ID to calculate (${calculableList}).`,
    },
  };

  for (const v of equation.variables) {
    const varName = resolveLocalizedText(v.name, locale);
    const unitPart = v.defaultUnit ? ` [${v.defaultUnit}]` : '';
    const defaultPart = v.defaultValue !== undefined ? ` (default: ${v.defaultValue})` : '';
    properties[v.id] = {
      type: 'number',
      description: `${varName}${unitPart}${defaultPart}`,
    };
  }

  const varIds = calculableVars.map((v) => v.id).join(', ');
  return {
    name: 'solve_current_equation',
    description:
      `Solve "${eqName}" (${equation.mathValue.text}) for one of its variables: ${varIds}. ` +
      'Provide values for the other variables (omitted ones use defaults).',
    inputSchema: {
      type: 'object',
      properties,
      required: ['target'],
    },
    execute(args) {
      const target = typeof args.target === 'string' ? args.target : '';
      const { target: _ignored, ...rest } = args;
      void _ignored;
      return solveEquationVariable(equation, target, rest, locale);
    },
  };
}

export function registerGlobalWebMcpTools(options: {
  getLocale: () => Locale;
  navigate?: (opts: WebMcpNavigateOptions) => void;
}): () => void {
  const ctx = getModelContext();
  if (!ctx) return () => {};
  const controller = new AbortController();
  for (const tool of buildGlobalWebMcpTools(options)) {
    registerToolWithSignal(ctx, tool, controller.signal);
  }
  return () => controller.abort();
}

export function registerEquationWebMcpTool(equation: Equation, locale: Locale): () => void {
  const ctx = getModelContext();
  if (!ctx) return () => {};
  const tool = buildEquationWebMcpTool(equation, locale);
  if (!tool) return () => {};
  const controller = new AbortController();
  registerToolWithSignal(ctx, tool, controller.signal);
  return () => controller.abort();
}
