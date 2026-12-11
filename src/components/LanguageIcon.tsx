import type { LanguageId } from '../types/typing'

interface LanguageIconProps {
  language: LanguageId
  size?: number
  className?: string
}

const languageMarks: Record<LanguageId, { mark: string; color: string }> = {
  typescript: { mark: 'TS', color: '#3178c6' },
  javascript: { mark: 'JS', color: '#d6a800' },
  python: { mark: 'Py', color: '#3776ab' },
  sql: { mark: 'SQL', color: '#38bdf8' },
  css: { mark: 'CSS', color: '#8b5cf6' },
  tsx: { mark: 'TSX', color: '#61dafb' },
  html: { mark: '5', color: '#e76f36' },
  php: { mark: 'php', color: '#8892bf' },
  csharp: { mark: 'C#', color: '#9b4f96' },
  dart: { mark: 'D', color: '#40c4ff' },
  bash: { mark: '$', color: '#a3b18a' },
  json: { mark: '{}', color: '#eab308' },
}

export function LanguageIcon({
  language,
  size = 20,
  className,
}: LanguageIconProps) {
  const { mark, color } = languageMarks[language]
  const fontSize = mark.length > 2 ? 7 : mark.length === 2 ? 9 : 12

  return (
    <svg
      aria-hidden="true"
      className={className}
      height={size}
      viewBox="0 0 24 24"
      width={size}
    >
      <path
        d="M5 2.75h9l5 5v13.5H5z"
        fill="color-mix(in srgb, currentColor 8%, transparent)"
        stroke={color}
        strokeLinejoin="round"
        strokeWidth="1.5"
      />
      <path d="M14 3v5h5" fill="none" stroke={color} strokeLinejoin="round" strokeWidth="1.3" />
      <text
        dominantBaseline="middle"
        fill={color}
        fontFamily="ui-monospace, SFMono-Regular, Menlo, monospace"
        fontSize={fontSize}
        fontWeight="700"
        textAnchor="middle"
        x="12"
        y="15"
      >
        {mark}
      </text>
    </svg>
  )
}
