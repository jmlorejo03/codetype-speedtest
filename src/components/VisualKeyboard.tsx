import { useEffect, useRef, useState } from 'react'
import { Icon } from './Icon'

interface VisualKeyboardProps {
  expectedCharacter: string
  hintsEnabled: boolean
  isActive: boolean
  onHintsEnabledChange: (enabled: boolean) => void
}

interface KeyDefinition {
  code: string
  label: string
  compactLabel?: string
  secondary?: string
  width?: 'wide' | 'extra-wide' | 'space'
}

interface KeyTarget {
  code: string
  shift: boolean
}

const keyboardRows: KeyDefinition[][] = [
  [
    { code: 'Backquote', label: '`', secondary: '~' },
    { code: 'Digit1', label: '1', secondary: '!' },
    { code: 'Digit2', label: '2', secondary: '@' },
    { code: 'Digit3', label: '3', secondary: '#' },
    { code: 'Digit4', label: '4', secondary: '$' },
    { code: 'Digit5', label: '5', secondary: '%' },
    { code: 'Digit6', label: '6', secondary: '^' },
    { code: 'Digit7', label: '7', secondary: '&' },
    { code: 'Digit8', label: '8', secondary: '*' },
    { code: 'Digit9', label: '9', secondary: '(' },
    { code: 'Digit0', label: '0', secondary: ')' },
    { code: 'Minus', label: '-', secondary: '_' },
    { code: 'Equal', label: '=', secondary: '+' },
    { code: 'Backspace', label: 'Backspace', compactLabel: '⌫', width: 'extra-wide' },
  ],
  [
    { code: 'Tab', label: 'Tab', compactLabel: 'Tab', width: 'wide' },
    ...'QWERTYUIOP'.split('').map((label) => ({
      code: `Key${label}`,
      label,
    })),
    { code: 'BracketLeft', label: '[', secondary: '{' },
    { code: 'BracketRight', label: ']', secondary: '}' },
    { code: 'Backslash', label: '\\', secondary: '|' },
  ],
  [
    { code: 'CapsLock', label: 'Caps', compactLabel: 'Cap', width: 'wide' },
    ...'ASDFGHJKL'.split('').map((label) => ({
      code: `Key${label}`,
      label,
    })),
    { code: 'Semicolon', label: ';', secondary: ':' },
    { code: 'Quote', label: "'", secondary: '"' },
    { code: 'Enter', label: 'Enter', compactLabel: '↵', width: 'extra-wide' },
  ],
  [
    { code: 'ShiftLeft', label: 'Shift', compactLabel: 'Shft', width: 'extra-wide' },
    ...'ZXCVBNM'.split('').map((label) => ({
      code: `Key${label}`,
      label,
    })),
    { code: 'Comma', label: ',', secondary: '<' },
    { code: 'Period', label: '.', secondary: '>' },
    { code: 'Slash', label: '/', secondary: '?' },
    { code: 'ShiftRight', label: 'Shift', compactLabel: 'Shft', width: 'extra-wide' },
  ],
  [
    { code: 'ControlLeft', label: 'Ctrl', compactLabel: 'Ctl', width: 'wide' },
    { code: 'MetaLeft', label: '⌘', compactLabel: '⌘', width: 'wide' },
    { code: 'AltLeft', label: 'Alt', compactLabel: 'Alt', width: 'wide' },
    { code: 'Space', label: 'Space', compactLabel: 'Space', width: 'space' },
    { code: 'AltRight', label: 'Alt', compactLabel: 'Alt', width: 'wide' },
    { code: 'MetaRight', label: '⌘', compactLabel: '⌘', width: 'wide' },
    { code: 'ControlRight', label: 'Ctrl', compactLabel: 'Ctl', width: 'wide' },
  ],
]

const keyboardKeys = keyboardRows.flat()

const shiftedPunctuation: Record<string, string> = {
  '~': 'Backquote',
  '!': 'Digit1',
  '@': 'Digit2',
  '#': 'Digit3',
  '$': 'Digit4',
  '%': 'Digit5',
  '^': 'Digit6',
  '&': 'Digit7',
  '*': 'Digit8',
  '(': 'Digit9',
  ')': 'Digit0',
  _: 'Minus',
  '+': 'Equal',
  '{': 'BracketLeft',
  '}': 'BracketRight',
  '|': 'Backslash',
  ':': 'Semicolon',
  '"': 'Quote',
  '<': 'Comma',
  '>': 'Period',
  '?': 'Slash',
}

function getKeyTarget(character: string): KeyTarget | null {
  if (character === '\n') return { code: 'Enter', shift: false }
  if (character === '\t') return { code: 'Tab', shift: false }
  if (character === ' ') return { code: 'Space', shift: false }
  if (/^[a-z]$/i.test(character)) {
    return {
      code: `Key${character.toUpperCase()}`,
      shift: character !== character.toLowerCase(),
    }
  }
  if (/^\d$/.test(character)) return { code: `Digit${character}`, shift: false }
  const shiftedCode = shiftedPunctuation[character]
  if (shiftedCode) return { code: shiftedCode, shift: true }
  const unshifted = keyboardKeys.find(
    (key) => key.label === character && !key.width,
  )
  return unshifted ? { code: unshifted.code, shift: false } : null
}

export function VisualKeyboard({
  expectedCharacter,
  hintsEnabled,
  isActive,
  onHintsEnabledChange,
}: VisualKeyboardProps) {
  const [pressedKeys, setPressedKeys] = useState<Set<string>>(() => new Set())
  const activeRef = useRef(isActive)
  const expectedKey = hintsEnabled ? getKeyTarget(expectedCharacter) : null

  useEffect(() => {
    activeRef.current = isActive
    if (!isActive) setPressedKeys(new Set<string>());
  }, [isActive])

  useEffect(() => {
    function handleKeyDown(event: KeyboardEvent) {
      if (!activeRef.current || !event.code) return
      setPressedKeys((pressed) => new Set(pressed).add(event.code))
    }

    function handleKeyUp(event: KeyboardEvent) {
      setPressedKeys((pressed) => {
        const next = new Set(pressed)
        next.delete(event.code)
        return next
      })
    }

    function clearPressedKeys() {
      setPressedKeys(new Set())
    }

    window.addEventListener('keydown', handleKeyDown)
    window.addEventListener('keyup', handleKeyUp)
    window.addEventListener('blur', clearPressedKeys)
    return () => {
      window.removeEventListener('keydown', handleKeyDown)
      window.removeEventListener('keyup', handleKeyUp)
      window.removeEventListener('blur', clearPressedKeys)
    }
  }, [])

  const highlightedCodes = expectedKey
    ? new Set([
        expectedKey.code,
        ...(expectedKey.shift ? ['ShiftLeft', 'ShiftRight'] : []),
      ])
    : new Set<string>()

  return (
    <section aria-label="Visual keyboard" className="visual-keyboard" id="visual-keyboard">
      <header className="visual-keyboard-heading">
        <div className="visual-keyboard-title">
          <Icon name="keyboard" size={16} />
          <strong>Keyboard</strong>
          <span>Live key feedback</span>
        </div>
        <button
          aria-pressed={hintsEnabled}
          className="keyboard-hint-toggle"
          onClick={() => onHintsEnabledChange(!hintsEnabled)}
          type="button"
        >
          Next key {hintsEnabled ? 'on' : 'off'}
        </button>
      </header>
      <div aria-label="On-screen keyboard layout" className="keyboard-rows" role="group">
        {keyboardRows.map((row, rowIndex) => (
          <div className="keyboard-row" key={`row-${rowIndex}`}>
            {row.map((key) => {
              const isPressed = pressedKeys.has(key.code)
              const isExpected = highlightedCodes.has(key.code)
              return (
                <kbd
                  aria-label={key.label}
                  className={[
                    'keyboard-key',
                    key.width ? `keyboard-key-${key.width}` : '',
                    isPressed ? 'is-pressed' : '',
                    isExpected ? 'is-expected' : '',
                  ].filter(Boolean).join(' ')}
                  key={key.code}
                  title={key.secondary ? `${key.label} / ${key.secondary}` : key.label}
                >
                  {key.secondary && <span className="keyboard-key-secondary">{key.secondary}</span>}
                  <span className={`keyboard-key-label${key.compactLabel ? ' has-compact-label' : ''}`}>
                    {key.label}
                  </span>
                  {key.compactLabel && (
                    <span className="keyboard-key-compact-label">{key.compactLabel}</span>
                  )}
                </kbd>
              )
            })}
          </div>
        ))}
      </div>
    </section>
  )
}
