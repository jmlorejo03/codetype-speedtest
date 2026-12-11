import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import { CompletionSummary } from './components/CompletionSummary'
import { CustomSnippetModal } from './components/CustomSnippetModal'
import { Footer } from './components/Footer'
import { HistoryDrawer } from './components/HistoryDrawer'
import { MetricsStrip } from './components/MetricsStrip'
import { SnippetStage } from './components/SnippetStage'
import { TopBar } from './components/TopBar'
import { VisualKeyboard } from './components/VisualKeyboard'
import { languages, snippets } from './data/snippets'
import { useTypingEngine } from './hooks/useTypingEngine'
import type {
  AccentId,
  CodeFontSize,
  DifficultyFilter,
  LanguageId,
  RunRecord,
  Snippet,
  TimerMode,
  ThemeId,
} from './types/typing'
import {
  getPersonalBest,
  loadCustomSnippets,
  loadPreferences,
  savePreferences,
  saveRun,
  saveCustomSnippets,
  updatePersonalBest,
} from './utils/storage'
import './App.css'

const initialPreferences = loadPreferences()

function App() {
  const [customSnippets, setCustomSnippets] = useState<Snippet[]>(loadCustomSnippets)
  const [selectedLanguage, setSelectedLanguage] = useState<LanguageId>(
    initialPreferences?.selectedLanguage ?? 'typescript',
  )
  const [selectedDifficulty, setSelectedDifficulty] = useState<DifficultyFilter>(
    initialPreferences?.selectedDifficulty ?? 'all',
  )
  const [theme, setTheme] = useState<ThemeId>(
    initialPreferences?.theme ?? 'terminal-emerald',
  )
  const [accent, setAccent] = useState<AccentId>(
    initialPreferences?.accent ?? 'emerald',
  )
  const [codeFontSize, setCodeFontSize] = useState<CodeFontSize>(
    initialPreferences?.codeFontSize ?? 18,
  )
  const [timerMode, setTimerMode] = useState<TimerMode>(
    initialPreferences?.timerMode ?? 60,
  )
  const [keyboardHintsEnabled, setKeyboardHintsEnabled] = useState(
    initialPreferences?.keyboardHintsEnabled ?? false,
  )
  const [customModalOpen, setCustomModalOpen] = useState(false)
  const allSnippets = useMemo(
    () => [...snippets, ...customSnippets],
    [customSnippets],
  )
  const filteredSnippets = useMemo(
    () =>
      allSnippets.filter(
        (item) =>
          item.language === selectedLanguage &&
          (selectedDifficulty === 'all' || item.difficulty === selectedDifficulty),
      ),
    [allSnippets, selectedDifficulty, selectedLanguage],
  )
  const initialSnippetId = useMemo(
    () =>
      allSnippets.find(
        (item) =>
          item.id === initialPreferences?.selectedSnippetId &&
          item.language === selectedLanguage &&
          (selectedDifficulty === 'all' || item.difficulty === selectedDifficulty),
      )?.id ??
      allSnippets.find(
        (item) =>
          item.language === selectedLanguage &&
          (selectedDifficulty === 'all' || item.difficulty === selectedDifficulty),
      )?.id,
    [allSnippets, selectedDifficulty, selectedLanguage],
  )
  const engine = useTypingEngine(
    allSnippets,
    initialSnippetId,
    timerMode === 'unlimited' ? null : timerMode,
  )
  const { resetTest, selectSnippet, selectedSnippetId } = engine
  const [historyOpen, setHistoryOpen] = useState(false)
  const [scoringInfoOpen, setScoringInfoOpen] = useState(false)
  const [historyRefreshKey, setHistoryRefreshKey] = useState(0)
  const [newPersonalBest, setNewPersonalBest] = useState(false)
  const [stageFocused, setStageFocused] = useState(true)
  const completionSaved = useRef(false)
  const visitedSnippetIds = useRef(new Set<string>())
  const snippet = engine.selectedSnippet
  const activeLanguage = selectedLanguage

  useEffect(() => {
    if (engine.status === 'idle') {
      completionSaved.current = false
      return
    }
    if (engine.status !== 'finished' || completionSaved.current || !snippet) return

    completionSaved.current = true
    const beaten = updatePersonalBest(
      'snippet',
      snippet.language,
      snippet.id,
      engine.metrics.wpm,
      engine.metrics.accuracy,
    )
    updatePersonalBest(
      'language',
      snippet.language,
      undefined,
      engine.metrics.wpm,
      engine.metrics.accuracy,
    )
    const run: RunRecord = {
      id: `${Date.now()}-${snippet.id}`,
      snippetId: snippet.id,
      snippetTitle: snippet.title,
      language: snippet.language,
      metrics: engine.metrics,
      completedAt: new Date().toISOString(),
    }
    saveRun(run)
    setNewPersonalBest(beaten)
    setHistoryRefreshKey((key) => key + 1)
  }, [engine.metrics, engine.status, snippet])

  useEffect(() => {
    if (!snippet) return
    savePreferences({
      selectedSnippetId: snippet.id,
      selectedLanguage: activeLanguage,
      selectedDifficulty,
      compactLayout: initialPreferences?.compactLayout ?? false,
      theme,
      accent,
      codeFontSize,
      timerMode,
      keyboardHintsEnabled,
    })
  }, [
    accent,
    activeLanguage,
    codeFontSize,
    keyboardHintsEnabled,
    selectedDifficulty,
    snippet,
    theme,
    timerMode,
  ])

  const reset = useCallback(() => {
    resetTest()
    setNewPersonalBest(false)
  }, [resetTest])

  const selectSnippetTracked = useCallback(
    (snippetOrId: string | Snippet) => {
      const selected = typeof snippetOrId === 'string'
        ? allSnippets.find((item) => item.id === snippetOrId)
        : snippetOrId
      if (selected) visitedSnippetIds.current.add(selected.id)
      selectSnippet(selected ?? snippetOrId)
      setNewPersonalBest(false)
    },
    [allSnippets, selectSnippet],
  )

  const selectLanguage = useCallback(
    (language: LanguageId) => {
      const next = allSnippets.find(
        (item) =>
          item.language === language &&
          (selectedDifficulty === 'all' || item.difficulty === selectedDifficulty),
      ) ?? allSnippets.find((item) => item.language === language)
      setSelectedLanguage(language)
      visitedSnippetIds.current.clear()
      if (next) selectSnippetTracked(next)
      setNewPersonalBest(false)
    },
    [allSnippets, selectSnippetTracked, selectedDifficulty],
  )

  const selectDifficulty = useCallback(
    (difficulty: DifficultyFilter) => {
      const next = allSnippets.find(
        (item) =>
          item.language === selectedLanguage &&
          (difficulty === 'all' || item.difficulty === difficulty),
      )
      if (!next) return
      setSelectedDifficulty(difficulty)
      visitedSnippetIds.current.clear()
      selectSnippetTracked(next)
      setNewPersonalBest(false)
    },
    [allSnippets, selectSnippetTracked, selectedLanguage],
  )

  const selectNextSnippet = useCallback(() => {
    let candidates = filteredSnippets.filter(
      (item) =>
        item.id !== selectedSnippetId &&
        !visitedSnippetIds.current.has(item.id),
    )
    if (candidates.length === 0) {
      visitedSnippetIds.current.clear()
      candidates = filteredSnippets.filter((item) => item.id !== selectedSnippetId)
    }
    if (candidates.length === 0) candidates = filteredSnippets
    const next = candidates[Math.floor(Math.random() * candidates.length)]
    if (next) selectSnippetTracked(next)
  }, [filteredSnippets, selectSnippetTracked, selectedSnippetId])

  useEffect(() => {
    function handleGlobalShortcuts(event: KeyboardEvent) {
      const target = event.target
      if (event.key === 'Escape') {
        event.preventDefault()
        if (customModalOpen) setCustomModalOpen(false)
        else if (scoringInfoOpen) setScoringInfoOpen(false)
        else if (historyOpen) setHistoryOpen(false)
        else reset()
        return
      }
      const editableTarget = target instanceof HTMLElement &&
        target.closest('input, select, textarea, [contenteditable="true"]')
      if (
        event.altKey &&
        event.key === 'ArrowRight' &&
        engine.status !== 'running' &&
        !editableTarget
      ) {
        event.preventDefault()
        selectNextSnippet()
        return
      }
      if (target instanceof HTMLElement && target.closest('button, select, input, textarea')) return
      if (engine.status === 'finished' && event.key === 'Enter') {
        event.preventDefault()
        selectNextSnippet()
      }
    }
    window.addEventListener('keydown', handleGlobalShortcuts)
    return () => window.removeEventListener('keydown', handleGlobalShortcuts)
  }, [customModalOpen, engine.status, historyOpen, reset, scoringInfoOpen, selectNextSnippet])

  if (!snippet) return null

  const personalBest = getPersonalBest('snippet', snippet.language, snippet.id)
  const languagePersonalBest = getPersonalBest('language', activeLanguage)
  const languageLabel = languages.find((item) => item.id === activeLanguage)?.label ?? activeLanguage

  return (
    <div className={`app-shell theme-${theme}${theme === 'daylight-editorial' ? ' theme-daylight' : ''}${theme === 'warm-studio' ? ' theme-warm-graphite' : ''} accent-${accent}`}>
      <TopBar
        activeLanguage={activeLanguage}
        activeSnippet={snippet}
        availableSnippets={filteredSnippets}
        difficulty={selectedDifficulty}
        theme={theme}
        accent={accent}
        codeFontSize={codeFontSize}
        timerMode={timerMode}
        onHistory={() => setHistoryOpen(true)}
        onLanguageChange={selectLanguage}
        onDifficultyChange={selectDifficulty}
        onReset={reset}
        onSnippetChange={selectSnippetTracked}
        onShuffle={selectNextSnippet}
        onCustomSnippet={() => setCustomModalOpen(true)}
        onThemeChange={setTheme}
        onAccentChange={setAccent}
        onCodeFontSizeChange={setCodeFontSize}
        onTimerModeChange={(mode: TimerMode) => {
          setTimerMode(mode)
          resetTest()
        }}
      />
      <main className={`workbench${engine.status === 'running' ? ' is-running' : ''}`}>
        <div className="page-intro">
          <div className="intro-copy">
            <span className="eyebrow"><span className="eyebrow-dot" /> CODETYPE SPEED TEST</span>
            <h2>Type real code. <em>Find your pace.</em></h2>
            <p>Developer snippets, focused practice, useful feedback.</p>
          </div>
          <div className="session-meta">
            <span className="session-status"><i /> {engine.status === 'running' ? 'SESSION IN PROGRESS' : 'READY WHEN YOU ARE'}</span>
            <span className="session-divider" />
            <span>{languages.find((item) => item.id === activeLanguage)?.label}</span>
          </div>
        </div>
        <MetricsStrip
          accuracyHistory={engine.accuracyHistory}
          isRunning={engine.status === 'running'}
          metrics={engine.metrics}
          paceHistory={engine.paceHistory}
          personalBest={personalBest?.bestWpm}
          timerMode={timerMode}
        />
        <SnippetStage
          characterStates={engine.characterStates}
          focused={stageFocused}
          fontSize={codeFontSize}
          onFocus={() => setStageFocused(true)}
          onBlur={() => setStageFocused(false)}
          onKeyDown={engine.handleKeyDown}
          events={engine.events}
          snippet={snippet}
          typed={engine.typed}
        />
        <VisualKeyboard
          expectedCharacter={engine.status === 'finished' ? '' : snippet.code[engine.typed.length] ?? ''}
          hintsEnabled={keyboardHintsEnabled}
          isActive={stageFocused && engine.status !== 'finished'}
          onHintsEnabledChange={setKeyboardHintsEnabled}
        />
        <Footer
          difficulty={selectedDifficulty}
          language={activeLanguage}
          languageLabel={languageLabel}
          onScoringOpenChange={setScoringInfoOpen}
          onShuffle={selectNextSnippet}
          personalBest={languagePersonalBest?.bestWpm}
          scoringOpen={scoringInfoOpen}
          status={engine.status}
          wpm={engine.metrics.wpm}
        />
        {engine.status === 'finished' && (
          <CompletionSummary
            code={snippet.code}
            typed={engine.typed}
            events={engine.events}
            metrics={engine.metrics}
            onNext={selectNextSnippet}
            onRetry={reset}
            onViewHistory={() => setHistoryOpen(true)}
            personalBest={newPersonalBest}
            snippetTitle={snippet.title}
          />
        )}
      </main>
      {historyOpen && (
        <HistoryDrawer
          key={historyRefreshKey}
          onClose={() => setHistoryOpen(false)}
        />
      )}
      {customModalOpen && (
        <CustomSnippetModal
          onClose={() => setCustomModalOpen(false)}
          onSave={(customSnippet) => {
            const nextCustomSnippets = [...customSnippets, customSnippet]
            saveCustomSnippets(nextCustomSnippets)
            setCustomSnippets(nextCustomSnippets)
            setSelectedLanguage(customSnippet.language)
            setSelectedDifficulty(customSnippet.difficulty)
            selectSnippetTracked(customSnippet)
            setCustomModalOpen(false)
          }}
        />
      )}
    </div>
  )
}

export default App
