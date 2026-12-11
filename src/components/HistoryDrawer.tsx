import { useState } from 'react'
import type { PersonalBestRecord, RunRecord } from '../types/typing'
import { clearRunHistory, loadPersonalBests, loadRecentRuns } from '../utils/storage'
import { formatTime } from '../utils/metrics'

interface HistoryDrawerProps {
  onClose: () => void
}

export function HistoryDrawer({ onClose }: HistoryDrawerProps) {
  const [bests] = useState<PersonalBestRecord[]>(loadPersonalBests)
  const [runs, setRuns] = useState<RunRecord[]>(loadRecentRuns)

  function clearHistory() {
    const confirmed = window.confirm('Clear recent runs? Personal bests will be kept.')
    if (!confirmed) return
    clearRunHistory()
    setRuns([])
  }

  return (
    <div className="drawer-backdrop" onClick={onClose} role="presentation">
      <aside
        aria-label="Typing history"
        aria-modal="true"
        className="history-drawer"
        onClick={(event) => event.stopPropagation()}
        role="dialog"
      >
        <div className="drawer-header">
          <div><span className="drawer-kicker">YOUR PRACTICE</span><h2>History</h2></div>
          <button aria-label="Close history" className="close-button" onClick={onClose} type="button">×</button>
        </div>
        <div className="drawer-content">
          <section>
            <div className="drawer-section-title">PERSONAL BESTS <span>{bests.length}</span></div>
            {bests.length === 0 ? (
              <p className="empty-note">Finish a run to start tracking your bests.</p>
            ) : (
              <ul className="best-list">
                {bests
                  .slice()
                  .sort((left, right) => right.bestWpm - left.bestWpm)
                  .map((best) => (
                    <li key={`${best.scope}-${best.language}-${best.snippetId ?? ''}`}>
                      <div><strong>{best.scope === 'language' ? `${best.language} overall` : best.snippetId}</strong><span>{best.bestAccuracy}% accuracy</span></div>
                      <b>{best.bestWpm}<small> WPM</small></b>
                    </li>
                  ))}
              </ul>
            )}
          </section>
          <section className="recent-section">
            <div className="drawer-section-title">RECENT RUNS <span>{runs.length}</span></div>
            {runs.length === 0 ? (
              <p className="empty-note">Completed sessions will appear here.</p>
            ) : (
              <ul className="run-list">
                {runs.map((run) => (
                  <li key={run.id}>
                    <div className="run-main"><span className="run-language">{run.language}</span><strong>{run.snippetTitle}</strong></div>
                    <div className="run-stats"><b>{run.metrics.wpm} <small>WPM</small></b><span>{run.metrics.accuracy}% · {formatTime(run.metrics.elapsedMs)}</span></div>
                  </li>
                ))}
              </ul>
            )}
            {runs.length > 0 && <button className="clear-history" onClick={clearHistory} type="button">Clear recent runs</button>}
          </section>
        </div>
      </aside>
    </div>
  )
}
