import type { DifficultyFilter, LanguageId, TypingStatus } from '../types/typing'
import { Icon } from './Icon'
import { LanguageIcon } from './LanguageIcon'

interface FooterProps {
  status: TypingStatus
  language: LanguageId
  languageLabel: string
  difficulty: DifficultyFilter
  wpm: number
  personalBest: number | undefined
  scoringOpen: boolean
  onShuffle: () => void
  onScoringOpenChange: (open: boolean) => void
}

export function Footer({
  status,
  language,
  languageLabel,
  difficulty,
  wpm,
  personalBest,
  scoringOpen,
  onShuffle,
  onScoringOpenChange,
}: FooterProps) {
  const difficultyLabel = difficulty === 'all'
    ? 'All levels'
    : `${difficulty[0]?.toUpperCase() ?? ''}${difficulty.slice(1)}`

  return (
    <>
      <footer className={`app-footer${status === 'running' ? ' is-running' : ''}`}>
        <div className="footer-shortcuts" aria-label="Keyboard shortcuts">
          <span><kbd>Esc</kbd> Reset</span>
          <span><kbd>Alt + →</kbd> Shuffle</span>
          <span><kbd>Click</kbd> Focus</span>
          <span><kbd>Tab</kbd> Indent</span>
        </div>
        <div className="footer-utilities">
          <button
            className="footer-control"
            disabled={status === 'running'}
            onClick={onShuffle}
            title={status === 'running' ? 'Finish or reset the current run to shuffle' : 'Choose a new random snippet'}
            type="button"
          >
            <Icon name="shuffle" size={15} />
            Shuffle snippet
          </button>
          <button
            aria-haspopup="dialog"
            className="footer-control"
            onClick={() => onScoringOpenChange(true)}
            type="button"
          >
            Scoring info
          </button>
        </div>
        <div className="footer-telemetry" aria-label="Current language and pace">
          <LanguageIcon language={language} size={16} />
          <span>{languageLabel} · {difficultyLabel}</span>
          <span className="footer-telemetry-divider" aria-hidden="true" />
          <span className="footer-stat"><b className="tabular-nums">{wpm}</b> WPM</span>
          <span className="footer-stat"><b className="tabular-nums">{personalBest ?? '—'}</b> BEST</span>
        </div>
      </footer>
      {scoringOpen && (
        <div
          className="modal-backdrop scoring-backdrop"
          onClick={() => onScoringOpenChange(false)}
          role="presentation"
        >
          <section
            aria-labelledby="scoring-title"
            aria-modal="true"
            className="scoring-card"
            onClick={(event) => event.stopPropagation()}
            role="dialog"
          >
            <header className="scoring-heading">
              <div>
                <span className="drawer-kicker">HOW THE SCORE WORKS</span>
                <h2 id="scoring-title">Scoring info</h2>
              </div>
              <button
                aria-label="Close scoring info"
                className="close-button"
                onClick={() => onScoringOpenChange(false)}
                type="button"
              >
                ×
              </button>
            </header>
            <dl className="scoring-definitions">
              <div>
                <dt>Net WPM</dt>
                <dd>Correct characters ÷ 5 ÷ elapsed minutes. This is your scored typing pace.</dd>
              </div>
              <div>
                <dt>Raw WPM</dt>
                <dd>All entered characters ÷ 5 ÷ elapsed minutes, including mistyped characters.</dd>
              </div>
              <div>
                <dt>Accuracy</dt>
                <dd>Correct characters ÷ total characters typed × 100. Corrections do not erase keystrokes.</dd>
              </div>
            </dl>
            <button
              className="button-primary scoring-close"
              onClick={() => onScoringOpenChange(false)}
              type="button"
            >
              Got it
            </button>
          </section>
        </div>
      )}
    </>
  )
}
