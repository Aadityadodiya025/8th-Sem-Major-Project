'use client';

import {
  Chart as ChartJS,
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  RadialLinearScale,
  Filler,
  Tooltip,
  Legend,
  type ChartOptions,
} from 'chart.js';

// Register all needed components
ChartJS.register(
  CategoryScale,
  LinearScale,
  PointElement,
  LineElement,
  BarElement,
  ArcElement,
  RadialLinearScale,
  Filler,
  Tooltip,
  Legend,
);

// Global defaults for dark theme
ChartJS.defaults.color = '#7b8caa';
ChartJS.defaults.borderColor = 'rgba(139,92,246,0.08)';
ChartJS.defaults.font.family = "'Outfit', 'Space Grotesk', system-ui, sans-serif";
ChartJS.defaults.font.size = 12;
ChartJS.defaults.plugins.legend.display = false;
ChartJS.defaults.plugins.tooltip.backgroundColor = 'rgba(6,9,22,0.95)';
ChartJS.defaults.plugins.tooltip.borderColor = 'rgba(139,92,246,0.3)';
ChartJS.defaults.plugins.tooltip.borderWidth = 1;
ChartJS.defaults.plugins.tooltip.cornerRadius = 12;
ChartJS.defaults.plugins.tooltip.padding = 12;
ChartJS.defaults.plugins.tooltip.titleFont = { family: "'Outfit', sans-serif", size: 13, weight: 'bold' as const };
ChartJS.defaults.plugins.tooltip.bodyFont = { family: "'Outfit', sans-serif", size: 12 };
ChartJS.defaults.plugins.tooltip.displayColors = true;
ChartJS.defaults.plugins.tooltip.boxPadding = 4;

// ——— Progressive Line Animation ———
export function createProgressiveAnimation(dataLength: number, totalDuration = 2000) {
  const delayBetweenPoints = totalDuration / dataLength;

  return {
    x: {
      type: 'number' as const,
      easing: 'linear' as const,
      duration: delayBetweenPoints,
      from: NaN,
      delay(ctx: { type: string; xStarted?: boolean; index: number }) {
        if (ctx.type !== 'data' || ctx.xStarted) return 0;
        ctx.xStarted = true;
        return ctx.index * delayBetweenPoints;
      },
    },
    y: {
      type: 'number' as const,
      easing: 'linear' as const,
      duration: delayBetweenPoints,
      from: (ctx: { index: number; chart: ChartJS; datasetIndex: number }) => {
        if (ctx.index === 0) {
          return ctx.chart.scales.y.getPixelForValue(100);
        }
        return ctx.chart
          .getDatasetMeta(ctx.datasetIndex)
          .data[ctx.index - 1]
          .getProps(['y'], true).y;
      },
      delay(ctx: { type: string; yStarted?: boolean; index: number }) {
        if (ctx.type !== 'data' || ctx.yStarted) return 0;
        ctx.yStarted = true;
        return ctx.index * delayBetweenPoints;
      },
    },
  };
}

export { ChartJS };
