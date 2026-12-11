import type {
  AccentId,
  CodeFontSize,
  Difficulty,
  DifficultyFilter,
  LanguageId,
  PersonalBestRecord,
  RunRecord,
  Snippet,
  TimerMode,
  ThemeId,
  TypingMetrics,
  UserPreferences,
} from '../types/typing'

const STORAGE_PREFIX = 'codetype-speedtest:'
const LEGACY_STORAGE_PREFIX = 'code-typer:'
const BESTS_KEY = `${STORAGE_PREFIX}bests`
const RUNS_KEY = `${STORAGE_PREFIX}runs`
const PREFERENCES_KEY = `${STORAGE_PREFIX}preferences`
const CUSTOM_SNIPPETS_KEY = `${STORAGE_PREFIX}custom-snippets`
const validLanguages: LanguageId[] = [
  'typescript',
  'javascript',
  'python',
  'sql',
  'css',
  'tsx',
  'html',
  'php',
  'csharp',
  'dart',
  'bash',
  'json',
]
const validDifficulties: Difficulty[] = ['easy', 'medium', 'hard']
const validThemes: ThemeId[] = [
  'terminal-emerald',
  'tokyo-dusk',
  'warm-studio',
  'daylight-editorial',
]
const validAccents: AccentId[] = ['emerald', 'amber', 'cyan', 'rose', 'purple']
const validFontSizes: CodeFontSize[] = [16, 18, 20]

function readJson(key: string): unknown {
  try {
    const stored = window.localStorage.getItem(key)
    if (stored) return JSON.parse(stored) as unknown

    if (!key.startsWith(STORAGE_PREFIX)) return null
    const legacyKey = `${LEGACY_STORAGE_PREFIX}${key.slice(STORAGE_PREFIX.length)}`
    const legacyStored = window.localStorage.getItem(legacyKey)
    if (!legacyStored) return null
    window.localStorage.setItem(key, legacyStored)
    return JSON.parse(legacyStored) as unknown
  } catch {
    return null
  }
}

function writeJson(key: string, value: unknown): void {
  try {
    window.localStorage.setItem(key, JSON.stringify(value))
  } catch {
    // Storage may be unavailable in private browsing or after quota is reached.
  }
}

function isLanguageId(value: unknown): value is LanguageId {
  return typeof value === 'string' && validLanguages.includes(value as LanguageId)
}

function isDifficultyFilter(value: unknown): value is DifficultyFilter {
  return value === 'all' || (
    typeof value === 'string' &&
    validDifficulties.includes(value as Difficulty)
  )
}

function isThemeId(value: unknown): value is ThemeId {
  return typeof value === 'string' && validThemes.includes(value as ThemeId)
}

function isAccentId(value: unknown): value is AccentId {
  return typeof value === 'string' && validAccents.includes(value as AccentId)
}

function isCodeFontSize(value: unknown): value is CodeFontSize {
  return typeof value === 'number' && validFontSizes.includes(value as CodeFontSize)
}

function isTimerMode(value: unknown): value is TimerMode {
  return value === 'unlimited' || (
    typeof value === 'number' &&
    Number.isInteger(value) &&
    value >= 15 &&
    value <= 3600
  )
}

function isSnippet(value: unknown): value is Snippet {
  if (!value || typeof value !== 'object') return false
  const snippet = value as Record<string, unknown>
  return (
    typeof snippet.id === 'string' &&
    typeof snippet.title === 'string' &&
    snippet.title.trim().length > 0 &&
    isLanguageId(snippet.language) &&
    typeof snippet.difficulty === 'string' &&
    validDifficulties.includes(snippet.difficulty as Difficulty) &&
    typeof snippet.code === 'string' &&
    snippet.code.trim().length > 0
  )
}

function isPersonalBest(value: unknown): value is PersonalBestRecord {
  if (!value || typeof value !== 'object') return false
  const record = value as Record<string, unknown>
  return (
    (record.scope === 'snippet' || record.scope === 'language') &&
    isLanguageId(record.language) &&
    typeof record.bestWpm === 'number' &&
    typeof record.bestAccuracy === 'number' &&
    typeof record.updatedAt === 'string' &&
    (record.scope === 'language' || typeof record.snippetId === 'string')
  )
}

function isMetrics(value: unknown): value is TypingMetrics {
  if (!value || typeof value !== 'object') return false
  const metrics = value as Record<string, unknown>
  return (
    typeof metrics.wpm === 'number' &&
    typeof metrics.rawWpm === 'number' &&
    typeof metrics.accuracy === 'number' &&
    typeof metrics.errors === 'number' &&
    typeof metrics.correctChars === 'number' &&
    typeof metrics.totalTyped === 'number' &&
    typeof metrics.elapsedMs === 'number'
  )
}

function isRunRecord(value: unknown): value is RunRecord {
  if (!value || typeof value !== 'object') return false
  const run = value as Record<string, unknown>
  return (
    typeof run.id === 'string' &&
    typeof run.snippetId === 'string' &&
    typeof run.snippetTitle === 'string' &&
    isLanguageId(run.language) &&
    isMetrics(run.metrics) &&
    typeof run.completedAt === 'string'
  )
}

export function loadPersonalBests(): PersonalBestRecord[] {
  const value = readJson(BESTS_KEY)
  return Array.isArray(value) ? value.filter(isPersonalBest) : []
}

export function getPersonalBest(
  scope: PersonalBestRecord['scope'],
  language: LanguageId,
  snippetId?: string,
): PersonalBestRecord | undefined {
  return loadPersonalBests().find(
    (record) =>
      record.scope === scope &&
      record.language === language &&
      (scope === 'language' || record.snippetId === snippetId),
  )
}

export function updatePersonalBest(
  scope: PersonalBestRecord['scope'],
  language: LanguageId,
  snippetId: string | undefined,
  wpm: number,
  accuracy: number,
): boolean {
  const records = loadPersonalBests()
  const existingIndex = records.findIndex(
    (record) =>
      record.scope === scope &&
      record.language === language &&
      (scope === 'language' || record.snippetId === snippetId),
  )
  const previous = existingIndex < 0 ? undefined : records[existingIndex]
  if (previous && previous.bestWpm >= wpm) return false

  const nextRecord: PersonalBestRecord = {
    scope,
    ...(scope === 'snippet' && snippetId ? { snippetId } : {}),
    language,
    bestWpm: wpm,
    bestAccuracy: accuracy,
    updatedAt: new Date().toISOString(),
  }
  if (existingIndex < 0) records.push(nextRecord)
  else records[existingIndex] = nextRecord
  writeJson(BESTS_KEY, records)
  return true
}

export function loadRecentRuns(): RunRecord[] {
  const value = readJson(RUNS_KEY)
  return Array.isArray(value) ? value.filter(isRunRecord).slice(0, 25) : []
}

export function loadCustomSnippets(): Snippet[] {
  const value = readJson(CUSTOM_SNIPPETS_KEY)
  return Array.isArray(value) ? value.filter(isSnippet) : []
}

export function saveCustomSnippets(snippets: Snippet[]): void {
  writeJson(CUSTOM_SNIPPETS_KEY, snippets.filter(isSnippet))
}

export function saveRun(run: RunRecord): void {
  writeJson(RUNS_KEY, [run, ...loadRecentRuns()].slice(0, 25))
}

export function clearRunHistory(): void {
  try {
    window.localStorage.removeItem(RUNS_KEY)
    window.localStorage.removeItem(`${LEGACY_STORAGE_PREFIX}runs`)
  } catch {
    // Clearing is best-effort when browser storage is disabled.
  }
}

export function loadPreferences(): UserPreferences | null {
  const value = readJson(PREFERENCES_KEY)
  if (!value || typeof value !== 'object') return null
  const preferences = value as Record<string, unknown>
  if (
    typeof preferences.selectedSnippetId !== 'string' ||
    !isLanguageId(preferences.selectedLanguage) ||
    typeof preferences.compactLayout !== 'boolean'
  ) {
    return null
  }
  return {
    selectedSnippetId: preferences.selectedSnippetId,
    selectedLanguage: preferences.selectedLanguage,
    selectedDifficulty: isDifficultyFilter(preferences.selectedDifficulty)
      ? preferences.selectedDifficulty
      : 'all',
    compactLayout: preferences.compactLayout,
    theme: isThemeId(preferences.theme) ? preferences.theme : 'terminal-emerald',
    accent: isAccentId(preferences.accent) ? preferences.accent : 'emerald',
    codeFontSize: isCodeFontSize(preferences.codeFontSize)
      ? preferences.codeFontSize
      : 18,
    timerMode: isTimerMode(preferences.timerMode)
      ? preferences.timerMode
      : 60,
    keyboardHintsEnabled:
      typeof preferences.keyboardHintsEnabled === 'boolean'
        ? preferences.keyboardHintsEnabled
        : false,
  }
}

export function savePreferences(preferences: UserPreferences): void {
  writeJson(PREFERENCES_KEY, preferences)
}
