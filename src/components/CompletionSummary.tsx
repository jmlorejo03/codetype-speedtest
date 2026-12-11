import type { KeystrokeEvent, TypingMetrics } from '../types/typing'
import { Icon } from './Icon'
import { displayCharacter, formatTime, summarizeMistakes } from '../utils/metrics'

interface CompletionSummaryProps {
  code: string
  typed: string
  events: KeystrokeEvent[]
  metrics: TypingMetrics
  personalBest: boolean
  snippetTitle: string
  onRetry: () => void
  onNext: () => void
  onViewHistory: () => void
}

export function CompletionSummary({
  code,
  typed,
  events,
  metrics,
  personalBest,
  snippetTitle,
  onRetry,
  onNext,
  onViewHistory,
}: CompletionSummaryProps) {
  const mistakes = summarizeMistakes(code, events)
  const typedLines = typed.length > 0 ? typed.split('\n').length : 0
  const metricsList = [
    { label: 'NET WPM', value: String(metrics.wpm), className: 'metric-primary' },
    { label: 'RAW WPM', value: String(metrics.rawWpm) },
    { label: 'ACCURACY', value: `${metrics.accuracy}%` },
    { label: 'TIME', value: formatTime(metrics.elapsedMs) },
    { label: 'ERRORS', value: String(metrics.errors) },
  ]

  return (
    <div className="modal-backdrop completion-backdrop" role="presentation">
      <section
        aria-labelledby="completion-title"
        aria-modal="true"
        className="completion-card"
        role="dialog"
      >
        <div className="completion-top">
          <div>
            <span className="completion-eyebrow">RUN COMPLETE · {snippetTitle}</span>
            <h2 id="completion-title">Nice work<span>.</span></h2>
          </div>
          {personalBest && <span className="new-record"><Icon name="check" size={15} /> NEW PERSONAL BEST</span>}
        </div>
        <div className="completion-metrics">
          {metricsList.map((item) => (
            <div className={item.className ?? ''} key={item.label}>
              <strong className="tabular-nums">{item.value}</strong>
              <span>{item.label}</span>
            </div>
          ))}
        </div>
        <section className="trouble-report" aria-label="Mistake breakdown">
          <div className="trouble-heading">
            <div>
              <span className="completion-eyebrow">PRACTICE NOTES</span>
              <h3>Trouble characters</h3>
            </div>
            <span className="trouble-count">{metrics.errors} total errors</span>
          </div>
          {mistakes.length === 0 ? (
            <p className="no-mistakes">Clean run — no mistyped characters to review.</p>
          ) : (
            <ul className="trouble-list">
              {mistakes.map((mistake) => (
                <li key={`${mistake.expected}-${mistake.typed}-${mistake.line}`}>
                  <span className="trouble-pair">
                    <span><small>EXPECTED</small><kbd>{displayCharacter(mistake.expected)}</kbd></span>
                    <span className="trouble-arrow" aria-hidden="true">→</span>
                    <span><small>TYPED</small><kbd className="typed-wrong">{displayCharacter(mistake.typed)}</kbd></span>
                  </span>
                  <span className="trouble-location">line {mistake.line} <b>×{mistake.count}</b></span>
                </li>
              ))}
            </ul>
          )}
        </section>
        <p className="completion-footnote">
          {metrics.totalTyped} characters typed <span>·</span> {typedLines} {typedLines === 1 ? 'line' : 'lines'} reached
        </p>
        <div className="completion-actions">
          <button className="button-secondary" onClick={onRetry} type="button">
            <Icon name="reset" size={16} /> Retry snippet
          </button>
          <button className="button-secondary history-summary-action" onClick={onViewHistory} type="button">
            <Icon name="history" size={16} /> View history
          </button>
          <button autoFocus className="button-primary" onClick={onNext} type="button">
            Next random snippet <Icon name="arrow-right" size={16} />
          </button>
        </div>
        <div className="completion-shortcuts"><kbd>Enter</kbd> next random snippet <span>·</span> <kbd>Esc</kbd> reset</div>
      </section>
    </div>
  )
}
