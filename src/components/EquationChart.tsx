import { useMemo, useState } from 'react';
import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  Tooltip,
  Legend,
  Filler,
  type ChartOptions,
} from 'chart.js';
import { Line } from 'react-chartjs-2';
import { ArrowLeftRight } from 'lucide-react';
import type { Equation } from '@/types/equation';
import { looseLabels } from '@/lib/loose-label';
import { plotVariable } from '@/lib/math-eval';
import { useTheme } from '@/hooks/useTheme';
import { resolveLocalizedText, useLocale } from '@/lib/i18n';
import { translateUnit } from '@/lib/si-units';

ChartJS.register(CategoryScale, LinearScale, PointElement, LineElement, Tooltip, Legend, Filler);

interface EquationChartProps {
  equation: Equation;
}

export function EquationChart({ equation }: EquationChartProps) {
  const { theme } = useTheme();
  const { locale, t } = useLocale();
  const variables = equation.variables;

  const defaultX = variables.find((v) => v.defaultAxis === 'X') ?? variables[1] ?? variables[0];
  const defaultY =
    variables.find((v) => v.defaultAxis === 'Y' && v.id !== defaultX?.id) ?? variables[0];

  const [xId, setXId] = useState(defaultX?.id ?? '');
  const [yId, setYId] = useState(defaultY?.id ?? '');
  const [start, setStart] = useState<number>(defaultX?.startDefaultValue ?? 0);
  const [end, setEnd] = useState<number>(defaultX?.endDefaultValue ?? 10);
  const [ticks, setTicks] = useState<number>(
    Math.min(Math.max(defaultX?.ticksDefaultValue ?? 10, 2), 30),
  );
  const [constants, setConstants] = useState<Record<string, number>>(() => {
    const init: Record<string, number> = {};
    for (const v of variables) {
      init[v.id] = v.defaultValue ?? 1;
    }
    return init;
  });

  const xVar = variables.find((v) => v.id === xId);
  const yVar = variables.find((v) => v.id === yId);

  const handleXChange = (nextXId: string) => {
    setXId(nextXId);
    const nextX = variables.find((v) => v.id === nextXId);
    if (nextX) {
      setStart(nextX.startDefaultValue ?? 0);
      setEnd(nextX.endDefaultValue ?? 10);
      setTicks(Math.min(Math.max(nextX.ticksDefaultValue ?? 10, 2), 30));
    }
  };

  const handleSwapAxes = () => {
    const prevX = xId;
    const prevY = yId;
    setYId(prevX);
    handleXChange(prevY);
  };

  const labels = useMemo(() => looseLabels(start, end, ticks), [start, end, ticks]);

  const seriesData = useMemo(() => {
    if (!xVar || !yVar) return [];
    return plotVariable(yVar.toCalc, constants, xVar.id, labels);
  }, [xVar, yVar, constants, labels]);

  const chartOptions = useMemo<ChartOptions<'line'>>(() => {
    const isDark = theme === 'dark';
    const textColor = isDark ? '#cbd5e1' : '#334155';
    const gridColor = isDark ? 'rgba(148, 163, 184, 0.15)' : 'rgba(15, 23, 42, 0.08)';
    const formatAxis = (v?: Equation['variables'][number]) => {
      if (!v) return '';
      const name = resolveLocalizedText(v.name, locale);
      return v.defaultUnit ? `${name} (${translateUnit(v.defaultUnit, locale)})` : name;
    };
    return {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: {
          labels: { color: textColor },
        },
      },
      scales: {
        x: {
          title: {
            display: Boolean(xVar),
            text: formatAxis(xVar),
            color: textColor,
          },
          ticks: { color: textColor },
          grid: { color: gridColor },
        },
        y: {
          title: {
            display: Boolean(yVar),
            text: formatAxis(yVar),
            color: textColor,
          },
          ticks: { color: textColor },
          grid: { color: gridColor },
        },
      },
    };
  }, [theme, xVar, yVar, locale]);

  if (variables.length < 2) {
    return (
      <div className="rounded-2xl border border-dashed border-slate-300 p-8 text-center text-sm text-slate-500 dark:border-slate-700">
        {t.chartNeedsTwoVars}
      </div>
    );
  }

  const siblingVars = variables.filter((v) => v.id !== xId && v.id !== yId);
  const localizedName = resolveLocalizedText(equation.name, locale);
  const xLabel = xVar ? resolveLocalizedText(xVar.name, locale) : 'X';
  const yLabel = yVar ? resolveLocalizedText(yVar.name, locale) : 'Y';

  return (
    <div className="space-y-6" data-testid="equation-chart">
      <div className="h-80 sm:h-96 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
        <Line
          aria-label={`Line chart of ${yLabel} versus ${xLabel} for ${localizedName}`}
          options={chartOptions}
          data={{
            labels,
            datasets: [
              {
                label: yVar ? yLabel : '',
                data: seriesData,
                borderColor: '#4f46e5',
                backgroundColor: 'rgba(79, 70, 229, 0.15)',
                fill: true,
                tension: 0.25,
                pointRadius: 4,
              },
            ],
          }}
        />
      </div>

      <div className="space-y-4">
        <div className="flex flex-wrap items-end justify-between gap-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <label className="block min-w-52 flex-1">
            <span className="text-xs font-semibold uppercase tracking-wider text-indigo-600 dark:text-indigo-400">
              {t.chartYAxisComputed}
            </span>
            <select
              value={yId}
              onChange={(e) => setYId(e.target.value)}
              data-testid="chart-axis-y"
              className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
            >
              {variables.map((v) => (
                <option key={v.id} value={v.id}>
                  {resolveLocalizedText(v.name, locale)} ({v.id})
                </option>
              ))}
            </select>
          </label>
          <button
            type="button"
            onClick={handleSwapAxes}
            data-testid="chart-swap-axes"
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-300 bg-slate-50 px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
          >
            <ArrowLeftRight className="h-4 w-4" />
            {t.chartSwapAxes}
          </button>
        </div>

        <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <span className="text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
              {t.chartXAxisRange}
            </span>
            {xVar && (
              <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-medium text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
                {xLabel} ({xVar.id})
              </span>
            )}
          </div>

          <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
            <label className="block">
              <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                {t.chartXAxis}
              </span>
              <select
                value={xId}
                onChange={(e) => handleXChange(e.target.value)}
                data-testid="chart-axis-x"
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
              >
                {variables.map((v) => (
                  <option key={v.id} value={v.id}>
                    {resolveLocalizedText(v.name, locale)} ({v.id})
                  </option>
                ))}
              </select>
            </label>

            <label className="block">
              <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                {t.chartStart}
              </span>
              <input
                type="number"
                step="any"
                value={start}
                onChange={(e) => setStart(Number(e.target.value))}
                data-testid="chart-start"
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 font-mono text-sm dark:border-slate-700 dark:bg-slate-950"
              />
            </label>

            <label className="block">
              <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                {t.chartEnd}
              </span>
              <input
                type="number"
                step="any"
                value={end}
                onChange={(e) => setEnd(Number(e.target.value))}
                data-testid="chart-end"
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 font-mono text-sm dark:border-slate-700 dark:bg-slate-950"
              />
            </label>

            <label className="block">
              <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                {t.chartTicksRange}
              </span>
              <input
                type="number"
                min={2}
                max={30}
                value={ticks}
                onChange={(e) => setTicks(Math.min(Math.max(Number(e.target.value) || 2, 2), 30))}
                data-testid="chart-ticks"
                className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 font-mono text-sm dark:border-slate-700 dark:bg-slate-950"
              />
            </label>
          </div>
        </div>

        {siblingVars.length > 0 && (
          <div className="space-y-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900">
            <span className="block text-xs font-semibold uppercase tracking-wider text-slate-600 dark:text-slate-300">
              {t.chartFixedConstants}
            </span>
            <div className="grid gap-3 sm:grid-cols-3 lg:grid-cols-4">
              {siblingVars.map((v) => (
                <label key={v.id} className="block">
                  <span className="text-xs font-medium text-slate-600 dark:text-slate-400">
                    {t.chartConstantPrefix} {resolveLocalizedText(v.name, locale)} (
                    <code>{v.id}</code>)
                  </span>
                  <input
                    type="number"
                    step="any"
                    value={constants[v.id] ?? 0}
                    onChange={(e) =>
                      setConstants((prev) => ({ ...prev, [v.id]: Number(e.target.value) }))
                    }
                    className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-1.5 font-mono text-sm dark:border-slate-700 dark:bg-slate-950"
                  />
                </label>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
