export type IconName =
  | 'activity'
  | 'arrow-right'
  | 'check'
  | 'history'
  | 'keyboard'
  | 'palette'
  | 'plus'
  | 'reset'
  | 'shuffle'
  | 'timer'

interface IconProps {
  name: IconName
  size?: number
  className?: string
}

const iconPaths: Record<IconName, string> = {
  activity: 'M3 12h4l3-8 4 16 3-8h4',
  'arrow-right': 'M5 12h14m-7-7 7 7-7 7',
  check: 'm5 12 4 4L19 6',
  history: 'M3 12a9 9 0 1 0 2.64-6.36L3 8m0-5v5h5m4-1v5l3 2',
  keyboard: 'M3 6h18v12H3zM7 10h.01M11 10h.01M15 10h.01M19 10h.01M7 14h.01M11 14h.01M15 14h.01M9 17h6',
  palette: 'M12 3a9 9 0 1 0 0 18h1.2a2 2 0 0 0 1.5-3.3 1.5 1.5 0 0 1 1.1-2.5H18a3 3 0 0 0 3-3c0-5.08-4.03-9.2-9-9.2ZM7.5 12h.01M9 7.5h.01M14.5 7.5h.01M17 11h.01',
  plus: 'M12 5v14m-7-7h14',
  reset: 'M4 7V3m0 4h4m-4 0a9 9 0 1 1-1 8',
  shuffle: 'm4 4 6 6m4 4 6 6M4 20l6-6m4-4 6-6m-2 0h4v4m-4 12h4v-4',
  timer: 'M10 2h4m-2 4v6l4 2m4-2a8 8 0 1 1-16 0 8 8 0 0 1 16 0Z',
}

export function Icon({ name, size = 16, className }: IconProps) {
  return (
    <svg
      aria-hidden="true"
      className={className}
      fill="none"
      height={size}
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.7"
      viewBox="0 0 24 24"
      width={size}
    >
      <path d={iconPaths[name]} />
    </svg>
  )
}
