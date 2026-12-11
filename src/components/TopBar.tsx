import { useEffect, useRef, useState } from 'react'
import type { KeyboardEvent } from 'react'
import { Icon } from './Icon'
import { LanguageIcon } from './LanguageIcon'
import { languages } from '../data/snippets'
import type {
  AccentId,
  CodeFontSize,
  DifficultyFilter,
  LanguageId,
  Snippet,
  TimerMode,
  ThemeId,
} from '../types/typing'
import {
  formatTimerDuration,
  formatTimerInput,
  parseTimerInput,
} from '../utils/timer'

interface TopBarProps {
  activeLanguage: LanguageId
  activeSnippet: Snippet
  availableSnippets: Snippet[]
  difficulty: DifficultyFilter
  theme: ThemeId
  accent: AccentId
  codeFontSize: CodeFontSize
  timerMode: TimerMode
  onLanguageChange: (language: LanguageId) => void
  onDifficultyChange: (difficulty: DifficultyFilter) => void
  onSnippetChange: (snippetId: string) => void
  onCustomSnippet: () => void
  onThemeChange: (theme: ThemeId) => void
  onAccentChange: (accent: AccentId) => void
  onCodeFontSizeChange: (size: CodeFontSize) => void
  onTimerModeChange: (mode: TimerMode) => void
  onReset: () => void
  onHistory: () => void
  onShuffle: () => void
}

const themeOptions: { id: ThemeId; label: string; colors: [string, string, string] }[] = [
  { id: 'terminal-emerald', label: 'Terminal Emerald & Purple', colors: ['#0b0f17', '#10b981', '#a78bfa'] },
  { id: 'tokyo-dusk', label: 'Dusk & Coral', colors: ['#0d101b', '#818cf8', '#fb7185'] },
  { id: 'warm-studio', label: 'Warm Copper & Teal', colors: ['#141210', '#f59e0b', '#2dd4bf'] },
  { id: 'daylight-editorial', label: 'Daylight Crisp', colors: ['#f8fafc', '#2563eb', '#ea580c'] },
]

const accentOptions: { id: AccentId; label: string; color: string }[] = [
  { id: 'emerald', label: 'Emerald', color: '#10b981' },
  { id: 'amber', label: 'Amber', color: '#f59e0b' },
  { id: 'cyan', label: 'Cyan', color: '#22d3ee' },
  { id: 'rose', label: 'Rose', color: '#fb7185' },
  { id: 'purple', label: 'Purple', color: '#a78bfa' },
]

const timerPresets = [
  { mode: 30, label: '30s' },
  { mode: 60, label: '1m' },
  { mode: 90, label: '1.5m' },
  { mode: 120, label: '2m' },
  { mode: 180, label: '3m' },
  { mode: 300, label: '5m' },
] as const

export function TopBar({
  activeLanguage,
  activeSnippet,
  availableSnippets,
  difficulty,
  theme,
  accent,
  codeFontSize,
  timerMode,
  onLanguageChange,
  onDifficultyChange,
  onSnippetChange,
  onCustomSnippet,
  onThemeChange,
  onAccentChange,
  onCodeFontSizeChange,
  onTimerModeChange,
  onReset,
  onHistory,
  onShuffle,
}: TopBarProps) {
  const [appearanceOpen, setAppearanceOpen] = useState(false)
  const [snippetListOpen, setSnippetListOpen] = useState(false)
  const [timerPickerOpen, setTimerPickerOpen] = useState(false)
  const [timerInput, setTimerInput] = useState('0:45')
  const [timerError, setTimerError] = useState('')
  const [activeSnippetIndex, setActiveSnippetIndex] = useState(0)
  const appearanceRef = useRef<HTMLDivElement>(null)
  const snippetPickerRef = useRef<HTMLDivElement>(null)
  const timerPickerRef = useRef<HTMLDivElement>(null)
  const snippetTriggerRef = useRef<HTMLButtonElement>(null)
  const optionRefs = useRef<Array<HTMLLIElement | null>>([])
  const activeIndex = Math.max(
    availableSnippets.findIndex((snippet) => snippet.id === activeSnippet.id),
    0,
  )

  useEffect(() => {
    if (!appearanceOpen && !snippetListOpen && !timerPickerOpen) return
    function closeOnOutsideClick(event: PointerEvent) {
      if (
        event.target instanceof Node &&
        !appearanceRef.current?.contains(event.target) &&
        !snippetPickerRef.current?.contains(event.target) &&
        !timerPickerRef.current?.contains(event.target)
      ) {
        setAppearanceOpen(false)
        setSnippetListOpen(false)
        setTimerPickerOpen(false)
      }
    }
    document.addEventListener('pointerdown', closeOnOutsideClick)
    return () => document.removeEventListener('pointerdown', closeOnOutsideClick)
  }, [appearanceOpen, snippetListOpen, timerPickerOpen])

  useEffect(() => {
    if (snippetListOpen) optionRefs.current[activeSnippetIndex]?.focus()
  }, [activeSnippetIndex, snippetListOpen])

  function chooseSnippet(index: number) {
    const selected = availableSnippets[index]
    if (!selected) return
    onSnippetChange(selected.id)
    setActiveSnippetIndex(index)
    setSnippetListOpen(false)
    snippetTriggerRef.current?.focus()
  }

  function handleSnippetPickerKeyDown(
    event: KeyboardEvent<HTMLDivElement>,
  ) {
    if (availableSnippets.length === 0) return
    if (event.key === 'Escape') {
      event.preventDefault()
      event.stopPropagation()
      setSnippetListOpen(false)
      snippetTriggerRef.current?.focus()
      return
    }
    if (event.key === 'ArrowDown' || event.key === 'ArrowUp') {
      event.preventDefault()
      if (!snippetListOpen) {
        setActiveSnippetIndex(activeIndex)
        setSnippetListOpen(true)
        return
      }
      const direction = event.key === 'ArrowDown' ? 1 : -1
      setActiveSnippetIndex(
        (index) => (index + direction + availableSnippets.length) % availableSnippets.length,
      )
      return
    }
    if (event.key === 'Home' || event.key === 'End') {
      event.preventDefault()
      setActiveSnippetIndex(event.key === 'Home' ? 0 : availableSnippets.length - 1)
      return
    }
    if (event.key === 'Enter' || event.key === ' ') {
      event.preventDefault()
      if (!snippetListOpen) {
        setActiveSnippetIndex(activeIndex)
        setSnippetListOpen(true)
      } else {
        chooseSnippet(activeSnippetIndex)
      }
    }
  }

  return (
    <header
      className="topbar"
      onKeyDown={(event) => {
        if (event.key === 'Escape' && (appearanceOpen || timerPickerOpen)) {
          event.preventDefault()
          event.stopPropagation()
          setAppearanceOpen(false)
          setTimerPickerOpen(false)
        }
      }}
    >
      <div className="topbar-main">
        <a className="brand" href="#" aria-label="codetype-speedtest home">
          <BrandLogo />
          <span className="brand-wordmark">codetype<span className="brand-dash">-</span>speedtest</span>
          <span className="brand-tag">CODE PRACTICE</span>
        </a>
        <div className="topbar-actions">
          <div
            className="snippet-picker"
            onKeyDown={handleSnippetPickerKeyDown}
            ref={snippetPickerRef}
          >
            <button
              aria-controls="snippet-listbox"
              aria-activedescendant={snippetListOpen ? `snippet-option-${activeSnippetIndex}` : undefined}
              aria-expanded={snippetListOpen}
              aria-haspopup="listbox"
              aria-label={`Choose a snippet. Current: ${activeSnippet.title}`}
              className="snippet-picker-trigger"
              ref={snippetTriggerRef}
              onClick={() => {
                setActiveSnippetIndex(activeIndex)
                setSnippetListOpen((open) => !open)
              }}
              role="combobox"
              type="button"
            >
              <span className="snippet-picker-current">{activeSnippet.title}</span>
              <span className="snippet-picker-meta">{availableSnippets.length}</span>
              <svg aria-hidden="true" className="chevron-icon" viewBox="0 0 16 16">
                <path d="m4 6 4 4 4-4" />
              </svg>
            </button>
            {snippetListOpen && (
              <ul
                className="snippet-listbox"
                id="snippet-listbox"
                role="listbox"
                aria-label="Available snippets"
              >
                {availableSnippets.map((snippet, index) => (
                  <li
                    aria-selected={snippet.id === activeSnippet.id}
                    className={`snippet-option${snippet.id === activeSnippet.id ? ' is-selected' : ''}${activeSnippetIndex === index ? ' is-active' : ''}`}
                    id={`snippet-option-${index}`}
                    key={snippet.id}
                    onClick={() => chooseSnippet(index)}
                    onMouseEnter={() => setActiveSnippetIndex(index)}
                    ref={(element) => { optionRefs.current[index] = element }}
                    role="option"
                    tabIndex={-1}
                  >
                    <span className="snippet-option-title">{snippet.title}</span>
                    <span className={`snippet-option-difficulty difficulty-${snippet.difficulty}`}>
                      {snippet.id.startsWith('custom-') ? 'CUSTOM' : snippet.difficulty}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
          <button aria-label="Create a custom snippet" className="icon-action custom-action" onClick={onCustomSnippet} type="button">
            <Icon name="plus" size={15} /><span>Custom</span>
          </button>
          <button aria-label="Shuffle to a new snippet (Alt+ArrowRight)" className="icon-action shuffle-action" onClick={onShuffle} type="button" title="Shuffle snippet · Alt + →">
            <Icon name="shuffle" size={15} /><span>Shuffle</span>
          </button>
          <div className="appearance-wrap" ref={appearanceRef}>
            <button
              aria-expanded={appearanceOpen}
              aria-label="Appearance settings"
              className="icon-action appearance-action"
              onClick={() => setAppearanceOpen((open) => !open)}
              type="button"
            >
              <Icon name="palette" size={15} /><span>Appearance</span>
            </button>
            {appearanceOpen && (
              <div className="appearance-popover">
                <fieldset className="appearance-choice-group">
                  <legend>Theme</legend>
                  <div className="appearance-theme-grid">
                    {themeOptions.map((option) => (
                      <button
                        aria-pressed={theme === option.id}
                        className={`appearance-choice${theme === option.id ? ' is-selected' : ''}`}
                        key={option.id}
                        onClick={() => onThemeChange(option.id)}
                        type="button"
                      >
                        <span
                          aria-hidden="true"
                          className="theme-choice-swatch"
                          style={{ background: `linear-gradient(115deg, ${option.colors[0]} 0 42%, ${option.colors[1]} 43% 72%, ${option.colors[2]} 73%)` }}
                        />
                        <span>{option.label}</span>
                      </button>
                    ))}
                  </div>
                </fieldset>
                <fieldset className="appearance-choice-group">
                  <legend>Accent</legend>
                  <div className="appearance-accent-grid">
                    {accentOptions.map((option) => (
                      <button
                        aria-label={`${option.label} accent`}
                        aria-pressed={accent === option.id}
                        className={`accent-choice${accent === option.id ? ' is-selected' : ''}`}
                        key={option.id}
                        onClick={() => onAccentChange(option.id)}
                        title={option.label}
                        type="button"
                      >
                        <span aria-hidden="true" style={{ backgroundColor: option.color }} />
                        {option.label}
                      </button>
                    ))}
                  </div>
                </fieldset>
                <label>
                  <span>Code font</span>
                  <select onChange={(event) => onCodeFontSizeChange(Number(event.target.value) as CodeFontSize)} value={codeFontSize}>
                    <option value={16}>Normal · 16px</option>
                    <option value={18}>Large · 18px</option>
                    <option value={20}>XL · 20px</option>
                  </select>
                </label>
              </div>
            )}
          </div>
          <button aria-label="View history" className="icon-action history-action" onClick={onHistory} type="button">
            <Icon name="history" size={15} /><span>History</span>
          </button>
          <button aria-label="Reset test (Escape)" className="icon-action reset-action" onClick={onReset} type="button">
            <Icon name="reset" size={15} /><span>Reset</span><kbd>esc</kbd>
          </button>
        </div>
      </div>
      <div className="topbar-filters">
        <nav className="language-tabs" aria-label="Choose a language">
          <span aria-hidden="true" className="toolbar-mobile-label">LANGUAGE</span>
          {languages.map((language) => (
            <button
              aria-label={language.label}
              aria-pressed={activeLanguage === language.id}
              className={`language-tab${activeLanguage === language.id ? ' is-active' : ''}`}
              key={language.id}
              onClick={() => {
                setSnippetListOpen(false)
                onLanguageChange(language.id)
              }}
              title={language.label}
              type="button"
            >
              <LanguageIcon className="language-tab-icon" language={language.id} size={17} />
              <span>{language.shortLabel}</span>
            </button>
          ))}
        </nav>
        <div className="toolbar-filter-actions">
          <span className="filter-divider" />
          <nav className="difficulty-tabs" aria-label="Filter by difficulty">
            {(['all', 'easy', 'medium', 'hard'] as const).map((level) => (
              <button
                aria-pressed={difficulty === level}
                className={`difficulty-tab${difficulty === level ? ' is-active' : ''}`}
                key={level}
                onClick={() => {
                  setSnippetListOpen(false)
                  onDifficultyChange(level)
                }}
                type="button"
              >
                {level === 'all' ? 'All' : level}
              </button>
            ))}
          </nav>
          <nav className="timer-tabs" aria-label="Timer duration">
            <div className="timer-picker" ref={timerPickerRef}>
              <button
                aria-controls="timer-options"
                aria-expanded={timerPickerOpen}
                aria-haspopup="dialog"
                className="timer-picker-trigger"
                onClick={() => {
                  setTimerInput(
                    typeof timerMode === 'number' && !timerPresets.some((option) => option.mode === timerMode)
                      ? formatTimerInput(timerMode)
                      : '0:45',
                  )
                  setTimerError('')
                  setTimerPickerOpen((open) => !open)
                }}
                type="button"
              >
                <Icon name="timer" size={15} />
                <span>
                  {timerMode === 'unlimited'
                    ? 'No limit'
                    : timerPresets.find((option) => option.mode === timerMode)?.label ??
                      formatTimerDuration(timerMode)}
                </span>
                <span className="timer-picker-label">Timer</span>
                <svg aria-hidden="true" className="chevron-icon" viewBox="0 0 16 16">
                  <path d="m4 6 4 4 4-4" />
                </svg>
              </button>
              {timerPickerOpen && (
                <div
                  aria-label="Timer options"
                  className="timer-menu"
                  id="timer-options"
                  role="dialog"
                >
                  <div className="timer-menu-heading">Choose duration</div>
                  <div className="timer-menu-presets">
                    {timerPresets.map((option) => (
                      <button
                        aria-pressed={timerMode === option.mode}
                        className={`timer-menu-option${timerMode === option.mode ? ' is-active' : ''}`}
                        key={option.label}
                        onClick={() => {
                          onTimerModeChange(option.mode)
                          setTimerPickerOpen(false)
                        }}
                        type="button"
                      >
                        {option.label}
                      </button>
                    ))}
                    <button
                      aria-pressed={timerMode === 'unlimited'}
                      aria-label="No limit timer"
                      className={`timer-menu-option${timerMode === 'unlimited' ? ' is-active' : ''}`}
                      title="No limit"
                      onClick={() => {
                        onTimerModeChange('unlimited')
                        setTimerPickerOpen(false)
                      }}
                      type="button"
                    >
                      ∞
                    </button>
                  </div>
                  <form
                    className="timer-menu-custom"
                    onSubmit={(event) => {
                      event.preventDefault()
                      const seconds = parseTimerInput(timerInput)
                      if (seconds === null) {
                        setTimerError('Enter time like 0:45, 4m, or 45s.')
                        return
                      }
                      onTimerModeChange(seconds)
                      setTimerPickerOpen(false)
                      setTimerError('')
                    }}
                  >
                    <label htmlFor="custom-timer-input">Custom duration</label>
                    <div className="custom-timer-input-row">
                      <input
                        id="custom-timer-input"
                        onChange={(event) => setTimerInput(event.target.value)}
                        placeholder="0:45 or 4m"
                        value={timerInput}
                      />
                      <button className="timer-apply-button" type="submit">Apply</button>
                    </div>
                    <span className="custom-timer-help">15 seconds to 60 minutes</span>
                    {timerError && <span className="custom-timer-error" role="alert">{timerError}</span>}
                  </form>
                </div>
              )}
            </div>
          </nav>
        </div>
      </div>
    </header>
  )
}

function BrandLogo() {
  return (
    <svg
      aria-hidden="true"
      className="brand-mark-svg"
      fill="none"
      viewBox="0 0 34 24"
    >
      <path d="m10 4-8 8 8 8" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" />
      <path d="m24 4 8 8-8 8" stroke="currentColor" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2.2" />
      <path d="m13 22 8-20" stroke="var(--mint)" strokeLinecap="round" strokeWidth="3" />
    </svg>
  )
}
