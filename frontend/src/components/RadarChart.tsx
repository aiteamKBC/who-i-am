import { useEffect, useRef } from 'react';
import * as echarts from 'echarts';
import type { ScoreItem } from '../types/assessment';

interface Props {
  id:     string;
  keys:   string[];
  labels: string[];
  scores: Record<string, ScoreItem>;
  overall?: ScoreItem | null;
  themeMode?: 'light' | 'dark';
}

function formatMean(m: number) { return m.toFixed(1); }

function levelClass(level: string) {
  return `level-${level.toLowerCase().replace(/\s+/g, '-')}`;
}

function meanToLevel(m: number): string {
  if (m >= 4.2) return 'Very High';
  if (m >= 3.5) return 'High';
  if (m >= 2.5) return 'Moderate';
  if (m >= 1.5) return 'Low';
  return 'Very Low';
}

function computeOverall(scores: Record<string, ScoreItem>, keys: string[]) {
  const vals = keys.map(k => Number(scores[k]?.mean)).filter(v => Number.isFinite(v));
  if (!vals.length) return null;
  const mean = vals.reduce((a, b) => a + b, 0) / vals.length;
  return { mean, level: meanToLevel(mean) };
}

export function RadarChart({ id, keys, labels, scores, overall: storedOverall, themeMode = 'light' }: Props) {
  const ref = useRef<HTMLDivElement>(null);
  const overall = storedOverall ?? computeOverall(scores, keys);

  useEffect(() => {
    if (!ref.current) return;

    const el = ref.current;
    if (el.clientHeight === 0) el.style.height = '245px';

    const chart = echarts.init(el);
    const values = keys.map(k => Number(scores[k]?.mean ?? 0));
    const isDark = themeMode === 'dark';
    const chartText = isDark ? '#e8eefc' : '#6b7280';
    const gridLine = isDark ? 'rgba(148,163,184,0.22)' : 'rgba(90,44,160,0.13)';
    const splitFill = isDark
      ? ['rgba(31,41,63,0.88)', 'rgba(17,24,39,0.84)']
      : ['rgba(255,255,255,0.92)', 'rgba(247,249,252,0.88)'];
    const lineColor = isDark ? '#8fb4ff' : '#172a55';
    const pointColor = isDark ? '#f4c24f' : '#5a2ca0';

    chart.setOption({
      animation: true,
      animationDuration: 950,
      animationDurationUpdate: 650,
      animationEasing: 'cubicOut',
      animationEasingUpdate: 'cubicOut',
      tooltip: {
        trigger: 'item',
        backgroundColor: 'rgba(23,42,85,0.95)',
        borderWidth: 0,
        borderRadius: 8,
        padding: [10, 12],
        textStyle: { color: '#fff', fontSize: 12, fontWeight: 600 },
        formatter: () =>
          keys.map((k, i) => {
            const s = scores[k];
            return `${labels[i]}: <b>${formatMean(s?.mean ?? 0)}</b>${s?.level ? ` (${s.level})` : ''}`;
          }).join('<br/>'),
      },
      radar: {
        center: ['50%', '50%'],
        indicator: labels.map(name => ({ name, max: 5 })),
        radius: '62%',
        splitNumber: 5,
        axisName: {
          color: chartText,
          fontSize: 11,
          fontWeight: 800,
          padding: [4, 6],
        },
        axisLine: {
          lineStyle: { color: gridLine },
        },
        splitLine: {
          lineStyle: { color: gridLine, width: 1 },
        },
        splitArea: {
          areaStyle: {
            color: splitFill,
          },
        },
      },
      series: [{
        type: 'radar',
        symbol: 'circle',
        symbolSize: 7,
        selectedMode: false,
        data: [{
          name: 'Current',
          value: values,
          lineStyle: {
            color: lineColor,
            width: 3,
            shadowBlur: 10,
            shadowColor: isDark ? 'rgba(143,180,255,0.24)' : 'rgba(23,42,85,0.22)',
          },
          itemStyle: {
            color: pointColor,
            borderColor: isDark ? '#111827' : '#ffffff',
            borderWidth: 2,
            shadowBlur: 8,
            shadowColor: 'rgba(90,44,160,0.28)',
          },
          areaStyle: {
            color: new echarts.graphic.LinearGradient(0, 0, 1, 1, [
              { offset: 0, color: isDark ? 'rgba(143,180,255,0.24)' : 'rgba(23,42,85,0.24)' },
              { offset: 1, color: isDark ? 'rgba(244,194,79,0.16)' : 'rgba(90,44,160,0.14)' },
            ]),
          },
        }],
        emphasis: {
          lineStyle: { width: 4 },
          areaStyle: { opacity: 0.55 },
        },
      }],
    });

    const ro = new ResizeObserver(() => chart.resize());
    ro.observe(el);

    return () => { chart.dispose(); ro.disconnect(); };
  }, [id, keys, labels, scores, overall, themeMode]);

  return (
    <div className="radar-chart-shell">
      <div ref={ref} id={id} className="radar-chart-canvas" />
      {overall && (
        <div className="radar-summary">
          <span>Overall</span>
          <strong className={levelClass(overall.level)}>{overall.level.toUpperCase()}</strong>
          <em>{formatMean(overall.mean)}</em>
        </div>
      )}
    </div>
  );
}
