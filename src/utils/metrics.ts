import type {
  CharacterMistake,
  CharacterState,
  KeystrokeEvent,
  TypingMetrics,
} from '../types/typing'

export function calculateMetrics(
  expected: string,
  typed: string,
  elapsedMs: number,
  totalTyped = typed.length,
  errorCount?: number,
): TypingMetrics {
  const states = getCharacterStates(expected, typed)
  const correctChars = states.filter((state) => state === 'correct').length
  const mismatches = states.filter(
    (state) => state === 'incorrect' || state === 'extra',
  ).length
  const minutes = Math.max(elapsedMs, 1) / 60_000
  const measuredCharacters = Math.max(totalTyped, 0)

  return {
    wpm: Math.round(correctChars / 5 / minutes),
    rawWpm: Math.round(measuredCharacters / 5 / minutes),
    accuracy:
      measuredCharacters === 0
        ? 100
        : Math.round((correctChars / measuredCharacters) * 100),
    errors: errorCount ?? mismatches,
    correctChars,
    totalTyped: measuredCharacters,
    elapsedMs: Math.max(elapsedMs, 0),
  }
}

export function getCharacterStates(expected: string, typed: string): CharacterState[] {
  const typedStates: CharacterState[] = Array.from(typed, (character, index) => {
    if (index >= expected.length) return 'extra'
    return character === expected[index] ? 'correct' : 'incorrect'
  })
  const pendingCount = Math.max(expected.length - typed.length, 0)
  return [
    ...typedStates,
    ...Array.from({ length: pendingCount }, (): CharacterState => 'pending'),
  ]
}

export function formatTime(elapsedMs: number): string {
  const totalSeconds = Math.floor(Math.max(elapsedMs, 0) / 1000)
  const minutes = Math.floor(totalSeconds / 60)
  const seconds = totalSeconds % 60
  return `${String(minutes).padStart(2, '0')}:${String(seconds).padStart(2, '0')}`
}

export function summarizeMistakes(
  code: string,
  events: KeystrokeEvent[],
): CharacterMistake[] {
  const mistakes = new Map<string, CharacterMistake>()
  for (const event of events) {
    if (event.kind !== 'insert' || event.key === event.expected) continue
    const line = code.slice(0, event.index).split('\n').length
    const identity = `${event.expected}\u0000${event.key}\u0000${line}`
    const existing = mistakes.get(identity)
    if (existing) existing.count += 1
    else {
      mistakes.set(identity, {
        expected: event.expected,
        typed: event.key,
        count: 1,
        line,
      })
    }
  }
  return [...mistakes.values()]
    .sort((left, right) => right.count - left.count || left.line - right.line)
    .slice(0, 5)
}

export function displayCharacter(character: string): string {
  if (character === ' ') return '␣ space'
  if (character === '\n') return '↵ newline'
  if (character === '\t') return '⇥ tab'
  if (character.length === 0) return '∅ end'
  return character
}
