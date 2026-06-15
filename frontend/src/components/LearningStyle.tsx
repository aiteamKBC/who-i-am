import { useEffect, useRef } from 'react';
import * as echarts from 'echarts';
import type { AssessmentBlock } from '../types/assessment';

interface Props {
  block: AssessmentBlock;
  titleTone?: 'navy' | 'gold' | 'blue';
  themeMode?: 'light' | 'dark';
  onStartQuiz: (type: string) => void;
}

interface LearningStyles {
  auditory?: { percentage: number };
  visual?: { percentage: number };
  reading_writing?: { percentage: number };
  kinesthetic?: { percentage: number };
}

const STYLE_ROWS = [
  { key: 'auditory', label: 'Auditory', color: '#172a55' },
  { key: 'visual', label: 'Visual', color: '#5a2ca0' },
  { key: 'reading_writing', label: 'Reading/Writing', color: '#f4a000' },
  { key: 'kinesthetic', label: 'Kinesthetic', color: '#ef4b67' },
] as const;

export function LearningStyle({ block, titleTone = 'blue', themeMode = 'light', onStartQuiz }: Props) {
  const ref = useRef<HTMLDivElement>(null);

  const ls = (block.learning_styles ?? {}) as LearningStyles;
  const dominant = (block.dominant_style as string) ?? '';
  const summary = (block.summary as string) ?? '';

  const data = STYLE_ROWS.map(row => Number(ls[row.key]?.percentage ?? 0));
  const hasData = data.some(v => v > 0);

  useEffect(() => {
    if (!ref.current || !hasData) return;

    const chart = echarts.init(ref.current);
    const isDark = themeMode === 'dark';
    const chartText = isDark ? '#e8eefc' : '#33415f';
    const gridLine = isDark ? 'rgba(148,163,184,0.18)' : 'rgba(90,44,160,0.12)';
    chart.setOption({
      animation: true,
      animationDuration: 850,
      animationEasing: 'cubicOut',
      tooltip: {
        trigger: 'axis',
        axisPointer: { type: 'shadow' },
        backgroundColor: 'rgba(23,42,85,0.95)',
        borderWidth: 0,
        borderRadius: 8,
        textStyle: { color: '#fff', fontWeight: 700 },
      },
      grid: { top: 12, right: 36, bottom: 26, left: 112 },
      xAxis: {
        type: 'value',
        max: 100,
        splitLine: { lineStyle: { color: gridLine } },
        axisLabel: { formatter: '{value}%', color: chartText, fontWeight: 800 },
      },
      yAxis: {
        type: 'category',
        data: STYLE_ROWS.map(row => row.label),
        axisLabel: { color: chartText, fontWeight: 900 },
        axisLine: { show: false },
        axisTick: { show: false },
      },
      series: [{
        type: 'bar',
        data,
        itemStyle: {
          color: (params: { dataIndex: number }) => STYLE_ROWS[params.dataIndex].color,
          borderRadius: [0, 8, 8, 0],
        },
        label: {
          show: true,
          position: 'right',
          formatter: '{c}%',
          color: isDark ? '#f8fafc' : '#172a55',
          fontWeight: 900,
        },
      }],
    });

    const ro = new ResizeObserver(() => chart.resize());
    ro.observe(ref.current);

    return () => {
      chart.dispose();
      ro.disconnect();
    };
  }, [hasData, data, themeMode]);

  return (
    <div id="learningStyleSection" className="dashboard-card learning-style-card">
      <div className="card-header">
        <h3 className={`exam-title-badge ${titleTone}`}>Learning Style Preferences</h3>
      </div>
      <div className="card-body">
        <div className="card-layout">
          <div className="interpretation">
            <h4>Interpretation</h4>
            <p>
              {hasData && dominant
                ? summary || `${dominant} is your strongest learning preference in this assessment.`
                : 'Complete this assessment to discover whether you learn best through sound, visuals, reading and writing, or hands-on practice.'}
            </p>
          </div>

          <div className="radar-wrap">
            {hasData ? (
              <div ref={ref} className="learning-chart" />
            ) : (
              <div className="learning-placeholder-chart" aria-label="Learning style preview">
                <div className="learning-preview-center">LS</div>
                {STYLE_ROWS.map((row, index) => (
                  <span key={row.key} className={`learning-preview-label label-${index}`}>
                    {row.label}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="scores-wrap">
            <h4>{hasData ? 'Styles' : 'Preview'}</h4>
            <div className="learning-score-list">
              {STYLE_ROWS.map((row, index) => {
                const value = data[index];
                return (
                  <div key={row.key} className="learning-score-row">
                    <div>
                      <span>{row.label}</span>
                      {hasData && <strong>{value}%</strong>}
                    </div>
                    <div className="learning-score-track">
                      <div
                        style={{
                          width: `${hasData ? value : 18 + index * 12}%`,
                          backgroundColor: row.color,
                        }}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>
      </div>
      <div className="card-footer">
        <button className="btn-primary btn-full" onClick={() => onStartQuiz('learning_style')}>
          Start Assessment
        </button>
      </div>
    </div>
  );
}
