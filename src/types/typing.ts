export type LanguageId =
  | 'typescript'
  | 'javascript'
  | 'python'
  | 'sql'
  | 'css'
  | 'tsx'
  | 'html'
  | 'php'
  | 'csharp'
  | 'dart'
  | 'bash'
  | 'json'

export type TypingStatus = 'idle' | 'running' | 'finished'
export type Difficulty = 'easy' | 'medium' | 'hard'
export type DifficultyFilter = Difficulty | 'all'
export type ThemeId =
  | 'terminal-emerald'
  | 'tokyo-dusk'
  | 'warm-studio'
  | 'daylight-editorial'
export type AccentId = 'emerald' | 'amber' | 'cyan' | 'rose' | 'purple'
export type CodeFontSize = 16 | 18 | 20
export type TimerMode = number | 'unlimited'
export type CharacterState = 'pending' | 'correct' | 'incorrect' | 'extra'

export interface Snippet {
  id: string
  title: string
  language: LanguageId
  difficulty: Difficulty
  code: string
}

export interface TypingMetrics {
  wpm: number
  rawWpm: number
  accuracy: number
  errors: number
  correctChars: number
  totalTyped: number
  elapsedMs: number
}

export interface KeystrokeEvent {
  key: string
  expected: string
  index: number
  atMs: number
  kind: 'insert' | 'backspace'
}

export interface CharacterMistake {
  expected: string
  typed: string
  count: number
  line: number
}

export interface PersonalBestRecord {
  scope: 'snippet' | 'language'
  snippetId?: string
  language: LanguageId
  bestWpm: number
  bestAccuracy: number
  updatedAt: string
}

export interface RunRecord {
  id: string
  snippetId: string
  snippetTitle: string
  language: LanguageId
  metrics: TypingMetrics
  completedAt: string
}

export interface UserPreferences {
  selectedSnippetId: string
  selectedLanguage: LanguageId
  selectedDifficulty: DifficultyFilter
  compactLayout: boolean
  theme: ThemeId
  accent: AccentId
  codeFontSize: CodeFontSize
  timerMode: TimerMode
  keyboardHintsEnabled: boolean
}
