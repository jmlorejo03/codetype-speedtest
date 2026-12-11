import type { TimerMode, TypingMetrics } from '../types/typing'
import { Icon } from './Icon'
import { formatTime } from '../utils/metrics'

interface MetricsStripProps {
  metrics: TypingMetrics
  personalBest: number | undefined
  isRunning: boolean
  paceHistory: number[]
  accuracyHistory: number[]
  timerMode: TimerMode
}

export function MetricsStrip({
  metrics,
  personalBest,
  isRunning,
  paceHistory,
  accuracyHistory,
  timerMode,
}: MetricsStripProps) {
  const timeMs =
    timerMode === 'unlimited'
      ? metrics.elapsedMs
      : Math.max(timerMode * 1000 - metrics.elapsedMs, 0)
  const items = [
    { label: 'WPM', value: String(metrics.wpm), className: 'metric-primary' },
    { label: 'ACCURACY', value: `${metrics.accuracy}%` },
    { label: timerMode === 'unlimited' ? 'ELAPSED' : 'REMAINING', value: formatTime(timeMs) },
    { label: 'ERRORS', value: String(metrics.errors), className: metrics.errors > 0 ? 'metric-warning' : '' },
    { label: 'PERSONAL BEST', value: personalBest === undefined ? '—' : `${personalBest} WPM`, className: 'metric-best' },
  ]

  return (
    <section className="metrics-strip grid-cols-2 sm:grid-cols-3 lg:grid-cols-5" aria-label="Live typing metrics">
      {items.map((item) => (
        <div className={`metric ${item.className ?? ''}`} key={item.label}>
          <span className="metric-label">{item.label}</span>
          <span className="metric-value tabular-nums">{item.value}</span>
        </div>
      ))}
      <PaceChart
        accuracyHistory={accuracyHistory}
        isRunning={isRunning}
        paceHistory={paceHistory}
      />
    </section>
  )
}

function PaceChart({
  paceHistory,
  accuracyHistory,
  isRunning,
}: Pick<MetricsStripProps, 'paceHistory' | 'accuracyHistory' | 'isRunning'>) {
  const width = 360
  const height = 76
  const plot = { left: 8, right: 352, top: 7, bottom: 68 }
  const hasSamples = paceHistory.length > 0 && accuracyHistory.length > 0
  const maximumWpm = Math.max(
    20,
    Math.ceil(Math.max(...paceHistory, 1) / 10) * 10,
  )

  function getPoints(values: number[], maximum: number): string {
    return values.map((value, index) => {
      const progress = index / Math.max(values.length - 1, 1)
      const x = plot.left + progress * (plot.right - plot.left)
      const y = plot.bottom - (Math.min(value, maximum) / maximum) * (plot.bottom - plot.top)
      return `${x},${y}`
    }).join(' ')
  }
  const pacePoints = getPoints(paceHistory, maximumWpm)
  const accuracyPoints = getPoints(accuracyHistory, 100)
  const lastPacePoint = pacePoints.split(' ').pop() ?? `${plot.left},${plot.bottom}`
  const paceArea = `${plot.left},${plot.bottom} ${pacePoints} ${lastPacePoint.split(',')[0]},${plot.bottom}`

  return (
    <figure
      aria-label="Live pace and accuracy history"
      className={`pace-chart${isRunning ? ' is-live' : ''}${hasSamples ? ' has-samples' : ''}`}
    >
      <div className="pace-chart-heading">
        <strong>Pace</strong>
        <ul className="pace-chart-legend" aria-label="Chart series">
          <li><i className="chart-dot pace-dot" />WPM</li>
          <li><i className="chart-dot accuracy-dot" />Accuracy</li>
        </ul>
        <span className={`pace-status${isRunning ? ' is-running' : ''}`}>
          <Icon name={isRunning ? 'activity' : 'check'} size={13} />
          {isRunning ? 'LIVE' : 'READY'}
        </span>
      </div>
      <div className="pace-chart-plot">
        <svg
          aria-label={hasSamples
            ? 'WPM and typing accuracy plotted over the current run.'
            : 'Chart appears as you type.'}
          className="pace-chart-svg"
          preserveAspectRatio="none"
          role="img"
          viewBox={`0 0 ${width} ${height}`}
        >
          <defs>
            <linearGradient id="pace-area-gradient" x1="0" x2="0" y1="0" y2="1">
              <stop offset="0%" stopColor="var(--mint)" stopOpacity="0.5" />
              <stop offset="100%" stopColor="var(--mint)" stopOpacity="0" />
            </linearGradient>
          </defs>
          <line className="chart-grid-line" x1={plot.left} x2={plot.right} y1={plot.top} y2={plot.top} />
          <line className="chart-grid-line" x1={plot.left} x2={plot.right} y1={(plot.top + plot.bottom) / 2} y2={(plot.top + plot.bottom) / 2} />
          <line className="chart-grid-line" x1={plot.left} x2={plot.right} y1={plot.bottom} y2={plot.bottom} />
          {hasSamples ? (
            <>
              <polygon className="pace-area" points={paceArea} />
              <polyline className="pace-line" points={pacePoints} />
              <polyline className="accuracy-line" points={accuracyPoints} />
              {paceHistory.length === 1 && (
                <circle
                  className="pace-point"
                  cx={plot.left}
                  cy={Number(pacePoints.split(',')[1])}
                  r="3"
                />
              )}
              {accuracyHistory.length === 1 && (
                <circle
                  className="accuracy-point"
                  cx={plot.left}
                  cy={Number(accuracyPoints.split(',')[1])}
                  r="3"
                />
              )}
            </>
          ) : (
            <line
              className="chart-placeholder-baseline"
              x1={plot.left}
              x2={plot.right}
              y1={(plot.top + plot.bottom) / 2}
              y2={(plot.top + plot.bottom) / 2}
            />
          )}
        </svg>
        {!hasSamples && (
          <span className="chart-placeholder-label">Start typing to chart your pace</span>
        )}
      </div>
      <div className="chart-axis-cues" aria-hidden="true">
        <span>0–{maximumWpm} WPM</span>
        <span>0–100% accuracy</span>
      </div>
    </figure>
  )
}
