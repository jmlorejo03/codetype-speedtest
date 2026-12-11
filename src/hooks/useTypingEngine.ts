import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { KeyboardEvent as ReactKeyboardEvent } from 'react'
import type {
  KeystrokeEvent,
  Snippet,
  TypingStatus,
} from '../types/typing'
import { calculateMetrics, getCharacterStates } from '../utils/metrics'

export function useTypingEngine(
  availableSnippets: Snippet[],
  initialSnippetId?: string,
  timerDurationSeconds: number | null = 60,
) {
  const [selectedSnippetId, setSelectedSnippetId] = useState(() =>
    availableSnippets.some((snippet) => snippet.id === initialSnippetId)
      ? initialSnippetId ?? ''
      : availableSnippets[0]?.id ?? '',
  )
  const [typed, setTyped] = useState('')
  const [status, setStatus] = useState<TypingStatus>('idle')
  const [startedAt, setStartedAt] = useState<number | null>(null)
  const [finishedAt, setFinishedAt] = useState<number | null>(null)
  const [clock, setClock] = useState(() => performance.now())
  const [totalTyped, setTotalTyped] = useState(0)
  const [errors, setErrors] = useState(0)
  const [events, setEvents] = useState<KeystrokeEvent[]>([])
  const [paceHistory, setPaceHistory] = useState<number[]>([])
  const [accuracyHistory, setAccuracyHistory] = useState<number[]>([])
  const [selectedSnippetOverride, setSelectedSnippetOverride] =
    useState<Snippet | null>(null)

  const selectedSnippet = availableSnippets.find(
    (snippet) => snippet.id === selectedSnippetId,
  ) ?? (
    selectedSnippetOverride?.id === selectedSnippetId
      ? selectedSnippetOverride
      : availableSnippets[0]
  )

  const latestTyping = useRef({
    typed,
    totalTyped,
    errors,
    code: selectedSnippet?.code ?? '',
  })

  useEffect(() => {
    latestTyping.current = {
      typed,
      totalTyped,
      errors,
      code: selectedSnippet?.code ?? '',
    }
  }, [errors, selectedSnippet, totalTyped, typed])

  useEffect(() => {
    if (status !== 'running') return
    const timer = window.setInterval(() => {
      const now = performance.now()
      if (startedAt !== null && timerDurationSeconds !== null) {
        const deadline = startedAt + timerDurationSeconds * 1000
        if (now >= deadline) {
          setClock(deadline)
          setFinishedAt(deadline)
          setStatus('finished')
          return
        }
      }
      setClock(now)
      const elapsedMs = startedAt === null ? 0 : now - startedAt
      const current = latestTyping.current
      const sample = calculateMetrics(
        current.code,
        current.typed,
        elapsedMs,
        current.totalTyped,
        current.errors,
      )
      setPaceHistory((history) => [...history.slice(-23), sample.wpm])
      setAccuracyHistory((history) => [...history.slice(-23), sample.accuracy])
    }, 1000)
    return () => window.clearInterval(timer)
  }, [startedAt, status, timerDurationSeconds])

  const resetTest = useCallback(() => {
    setTyped('')
    setStatus('idle')
    setStartedAt(null)
    setFinishedAt(null)
    setTotalTyped(0)
    setErrors(0)
    setEvents([])
    setPaceHistory([])
    setAccuracyHistory([])
    setClock(performance.now())
  }, [])

  const selectSnippet = useCallback(
    (snippetOrId: string | Snippet) => {
      const selected = typeof snippetOrId === 'string'
        ? availableSnippets.find((snippet) => snippet.id === snippetOrId)
        : snippetOrId
      if (!selected) {
        throw new RangeError(`Unknown snippet: ${snippetOrId}`)
      }
      setSelectedSnippetId(selected.id)
      setSelectedSnippetOverride(selected)
      resetTest()
    },
    [availableSnippets, resetTest],
  )

  const insertText = useCallback(
    (value: string) => {
      if (!selectedSnippet || status === 'finished') return
      const insertedValue = value.slice(
        0,
        Math.max(selectedSnippet.code.length - typed.length, 0),
      )
      if (insertedValue.length === 0) return
      const timestamp = performance.now()
      const start = startedAt ?? timestamp
      const initialIndex = typed.length
      const newEvents: KeystrokeEvent[] = []
      let errorTotal = 0

      Array.from(insertedValue).forEach((character, offset) => {
        const index = initialIndex + offset
        const expected = selectedSnippet.code[index] ?? ''
        if (character !== expected) errorTotal += 1
        newEvents.push({
          key: character,
          expected,
          index,
          atMs: timestamp,
          kind: 'insert',
        })
      })

      const nextTyped = typed + insertedValue
      const nextTotalTyped = totalTyped + insertedValue.length
      const nextErrors = errors + errorTotal
      setTyped(nextTyped)
      setStartedAt(start)
      setTotalTyped(nextTotalTyped)
      setErrors(nextErrors)
      setEvents((previous) => [...previous, ...newEvents])
      setStatus(nextTyped.length >= selectedSnippet.code.length ? 'finished' : 'running')
      if (nextTyped.length >= selectedSnippet.code.length) {
        setFinishedAt(timestamp)
        setClock(timestamp)
      }
    },
    [errors, selectedSnippet, startedAt, status, totalTyped, typed],
  )

  const handleKeyDown = useCallback(
    (event: ReactKeyboardEvent<HTMLElement>) => {
      if (!selectedSnippet || status === 'finished') return
      const { key } = event

      if (key === 'Backspace') {
        event.preventDefault()
        if (typed.length === 0) return
        const removeTo = (event.ctrlKey || event.metaKey)
          ? Math.max(typed.lastIndexOf(' ', typed.length - 2) + 1, typed.lastIndexOf('\n', typed.length - 2) + 1)
          : typed.length - 1
        const removed = typed.slice(removeTo)
        setTyped(typed.slice(0, removeTo))
        setEvents((previous) => [
          ...previous,
          {
            key: removed,
            expected: selectedSnippet.code.slice(removeTo, typed.length),
            index: removeTo,
            atMs: performance.now(),
            kind: 'backspace',
          },
        ])
        return
      }

      if (key === 'Enter') {
        event.preventDefault()
        const nextLineStart = selectedSnippet.code.indexOf('\n', typed.length)
        const nextContentStart =
          nextLineStart < 0
            ? -1
            : selectedSnippet.code.indexOf('\n', nextLineStart + 1) < 0
              ? selectedSnippet.code.length
              : selectedSnippet.code.indexOf('\n', nextLineStart + 1)
        const nextLine = nextContentStart < 0
          ? ''
          : selectedSnippet.code.slice(nextLineStart + 1, nextContentStart)
        const indentation = nextLine.match(/^[\t ]*/)?.[0] ?? ''
        insertText(`\n${indentation}`)
        return
      }

      if (key === 'Tab') {
        event.preventDefault()
        const upcoming = selectedSnippet.code.slice(typed.length)
        const indentation = upcoming.match(/^[\t ]+/)?.[0] ?? '  '
        insertText(indentation)
        return
      }

      if (
        key.length === 1 &&
        !event.ctrlKey &&
        !event.metaKey &&
        !event.altKey
      ) {
        event.preventDefault()
        insertText(key)
      }
    },
    [insertText, selectedSnippet, status, typed],
  )

  const elapsedMs =
    startedAt === null
      ? 0
      : Math.max((finishedAt ?? clock) - startedAt, 0)
  const metrics = useMemo(
    () =>
      calculateMetrics(
        selectedSnippet?.code ?? '',
        typed,
        elapsedMs,
        totalTyped,
        errors,
      ),
    [elapsedMs, errors, selectedSnippet, totalTyped, typed],
  )
  const characterStates = useMemo(
    () => getCharacterStates(selectedSnippet?.code ?? '', typed),
    [selectedSnippet, typed],
  )

  return {
    selectedSnippet,
    selectedSnippetId,
    typed,
    status,
    metrics,
    characterStates,
    events,
    paceHistory,
    accuracyHistory,
    handleKeyDown,
    resetTest,
    selectSnippet,
    restartCurrentSnippet: resetTest,
  }
}
