import { useEffect, useRef } from 'react'
import type { KeyboardEvent as ReactKeyboardEvent } from 'react'
import { Icon } from './Icon'
import { LanguageIcon } from './LanguageIcon'
import { languages } from '../data/snippets'
import type {
  CharacterState,
  KeystrokeEvent,
  Snippet,
} from '../types/typing'
import { displayCharacter } from '../utils/metrics'

interface SnippetStageProps {
  snippet: Snippet
  typed: string
  characterStates: CharacterState[]
  events: KeystrokeEvent[]
  fontSize: number
  onKeyDown: (event: ReactKeyboardEvent<HTMLElement>) => void
  onFocus: () => void
  onBlur: () => void
  focused: boolean
}

function getSyntaxRanges(code: string): Map<number, string> {
  const ranges = new Map<number, string>()
  const tokenPattern =
    /\/\/[^\n]*|#[^\n]*|\/\*[\s\S]*?\*\/|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|`(?:\\.|[^`\\])*`|\b(?:async|await|const|let|var|function|return|if|else|throw|new|type|interface|export|from|import|def|class|try|except|finally|while|for|in|with|as|SELECT|FROM|WHERE|GROUP|BY|ORDER|HAVING|WITH|AS|AND|OR|COUNT|DISTINCT|DATE_TRUNC|PARTITION|OVER|ROW_NUMBER|CREATE|layer|components|apply|display|grid|gap|@media)\b|\b\d+(?:\.\d+)?\b/gi
  for (const match of code.matchAll(tokenPattern)) {
    const token = match[0]
    const start = match.index ?? 0
    const colorClass = /^(\/\/|#|\/\*)/.test(token)
      ? 'syntax-comment'
      : /^["'`]/.test(token)
        ? 'syntax-string'
        : /^\d/.test(token)
          ? 'syntax-number'
          : 'syntax-keyword'
    for (let index = start; index < start + token.length; index += 1) {
      ranges.set(index, colorClass)
    }
  }
  return ranges
}

export function SnippetStage({
  snippet,
  typed,
  characterStates,
  events,
  fontSize,
  onKeyDown,
  onFocus,
  onBlur,
  focused,
}: SnippetStageProps) {
  const stageRef = useRef<HTMLDivElement>(null)
  const syntaxRanges = getSyntaxRanges(snippet.code)
  const lines = snippet.code.split('\n')
  const languageLabel = languages.find(
    (language) => language.id === snippet.language,
  )?.label ?? snippet.language
  const activeLine = snippet.code.slice(0, typed.length).split('\n').length - 1
  const lastMistake = events
    .slice()
    .reverse()
    .find((event) => event.kind === 'insert' && event.key !== event.expected)
  const progress = Math.min((typed.length / Math.max(snippet.code.length, 1)) * 100, 100)

  useEffect(() => {
    stageRef.current?.focus({ preventScroll: true })
  }, [snippet.id])

  useEffect(() => {
    const stage = stageRef.current
    const activeLineElement = stage?.querySelector<HTMLElement>(
      '[data-active-line="true"]',
    )
    if (!stage || !activeLineElement) return
    const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const stageBounds = stage.getBoundingClientRect()
    const lineBounds = activeLineElement.getBoundingClientRect()
    const topLimit = stageBounds.top + 20
    const bottomLimit = stageBounds.bottom - 20
    const behavior = reduceMotion ? 'auto' : 'smooth'
    if (lineBounds.top < topLimit) {
      stage.scrollTo({
        top: stage.scrollTop - (topLimit - lineBounds.top),
        behavior,
      })
    } else if (lineBounds.bottom > bottomLimit) {
      stage.scrollTo({
        top: stage.scrollTop + (lineBounds.bottom - bottomLimit),
        behavior,
      })
    }
  }, [activeLine, snippet.id])

  function focusStage() {
    stageRef.current?.focus({ preventScroll: true })
    onFocus()
  }

  return (
    <section className="snippet-section">
      <div className="snippet-heading">
        <div>
          <div className="snippet-kicker">CURRENT CHALLENGE</div>
          <h1>{snippet.title}</h1>
        </div>
        <div className="snippet-tags">
          <span className={`difficulty difficulty-${snippet.difficulty}`}>
            <i />
            {snippet.difficulty}
          </span>
          <span className="language-label"><LanguageIcon language={snippet.language} size={17} />{languageLabel}</span>
        </div>
      </div>

      <div
        aria-label="Typing challenge. Click or start typing to focus."
        className={`code-stage${focused ? ' is-focused' : ''}`}
        onClick={focusStage}
        onKeyDown={onKeyDown}
        onFocus={onFocus}
        onBlur={onBlur}
        ref={stageRef}
        role="textbox"
        aria-readonly="true"
        tabIndex={0}
      >
        <span className="stage-progress-track" aria-hidden="true">
          <span className="stage-progress-value" style={{ width: `${progress}%` }} />
        </span>
        {lastMistake && (
          <div className="mistake-callout" role="status">
            <span className="mistake-callout-label">KEY MISMATCH</span>
            <span>Expected <kbd>{displayCharacter(lastMistake.expected)}</kbd></span>
            <span className="mistake-callout-divider" />
            <span>Typed <kbd className="typed-wrong">{displayCharacter(lastMistake.key)}</kbd></span>
          </div>
        )}
        <div className="code-lines" aria-hidden="true">
          {lines.map((line, lineNumber) => {
            const lineStart = lines
              .slice(0, lineNumber)
              .reduce((offset, previousLine) => offset + previousLine.length + 1, 0)
            const chars = Array.from(line)
            return (
              <div
                className="code-line"
                data-active-line={lineNumber === activeLine ? 'true' : undefined}
                key={`${lineNumber}-${line.slice(0, 12)}`}
                style={{ fontSize, lineHeight: 1.8 }}
              >
                <span className="line-number">{String(lineNumber + 1).padStart(2, '0')}</span>
                <code className="code-text">
                  {chars.map((character, characterOffset) => {
                    const index = lineStart + characterOffset
                    const state = characterStates[index] ?? 'pending'
                    const syntaxClass = syntaxRanges.get(index) ?? ''
                    const shownCharacter =
                      state === 'incorrect' ? typed[index] ?? character : character
                    return (
                      <span className={`character character-${state} ${state === 'pending' ? syntaxClass : ''}`} key={index}>
                        {index === typed.length && <span className="typing-caret" />}
                        {shownCharacter === ' ' ? '\u00a0' : shownCharacter}
                      </span>
                    )
                  })}
                  {lineNumber === lines.length - 1 && typed.length === snippet.code.length && (
                    <span className="typing-caret" />
                  )}
                  {lineNumber < lines.length - 1 && (
                    <>
                      <span className={`character character-${characterStates[lineStart + line.length] ?? 'pending'}`}>
                        {lineStart + line.length === typed.length && <span className="typing-caret" />}
                        {characterStates[lineStart + line.length] === 'incorrect'
                          ? typed[lineStart + line.length]
                          : <span className="newline-mark">↵</span>}
                      </span>
                    </>
                  )}
                </code>
              </div>
            )
          })}
        </div>
        {!focused && (
          <button className="focus-prompt" onClick={focusStage} type="button">
            <Icon className="focus-prompt-icon" name="keyboard" size={18} />
            {typed.length === 0 ? 'Click or start typing to focus' : 'Click to continue typing'}
            <span className="focus-prompt-key">{typed.length === 0 ? 'start typing' : `${typed.length} typed`}</span>
          </button>
        )}
      </div>

    </section>
  )
}
