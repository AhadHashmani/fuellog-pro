// Small stroke icons, 24px grid
const PATHS = {
  camera: 'M3 7h4l2-3h6l2 3h4v13H3zM16 13a4 4 0 1 1-8 0 4 4 0 0 1 8 0z',
  barcode: 'M3 8V4h4M17 4h4v4M3 16v4h4M17 20h4v-4M7 8v8M10 8v8M14 8v8M17 8v8',
  save: 'M6 3h12v18l-6-4-6 4z',
  saved: 'M6 3h12v18l-6-4-6 4z',
  edit: 'M4 16 17 3l4 4L8 20l-5 1zM14 6l4 4',
  previous: 'M15 5l-7 7 7 7',
  next: 'M9 5l7 7-7 7',
  bolt: 'M14 2 4 14h7l-1 8 10-12h-7z',
  image: 'M3 4h18v16H3zM3 17l6-6 5 5 2-2 5 5M17 9a1 1 0 1 1-2 0 1 1 0 0 1 2 0',
  box: 'M4 3h16l-1 5 1 13H4L5 8zM5 8h14M4 18h16M10 12h4',
  bowl: 'M2 11h20c-1 6-5 9-10 9S3 17 2 11zM7 8c-2-2 2-3 0-5M12 8c-2-2 2-3 0-5M17 8c-2-2 2-3 0-5',
  clock: 'M21 12a9 9 0 1 1-18 0 9 9 0 0 1 18 0M12 7v5l3 2',
  today: 'M4 6h16v14H4zM4 10h16M8 3v4M16 3v4',
  plan: 'M4 4h6v7H4zM14 4h6v4h-6zM14 12h6v8h-6zM4 15h6v5H4z',
  fuel: 'M7 3v8a2 2 0 0 0 4 0V3M9 11v10M17 3c-2 2-2 6 0 8v10',
  progress: 'M4 20V10M10 20V4M16 20v-7M22 20H2',
  plus: 'M12 5v14M5 12h14',
  check: 'M5 12.5l4.5 4.5L19 7.5',
  x: 'M6 6l12 12M18 6L6 18',
  trash: 'M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13',
  sun: 'M12 4V2M12 22v-2M4 12H2M22 12h-2M5.6 5.6 4.2 4.2M19.8 19.8l-1.4-1.4M5.6 18.4l-1.4 1.4M19.8 4.2l-1.4 1.4M12 16a4 4 0 1 0 0-8 4 4 0 0 0 0 8z',
  moon: 'M20 14.5A8 8 0 0 1 9.5 4 8 8 0 1 0 20 14.5z',
  search: 'M11 18a7 7 0 1 0 0-14 7 7 0 0 0 0 14zM20 20l-4-4',
  minus: 'M5 12h14',
  move: 'M5 12h14M15 8l4 4-4 4',
  undo: 'M9 7L4 12l5 5M4 12h11a5 5 0 0 1 0 10h-2',
  reset: 'M4 12a8 8 0 1 0 3-6.2M4 4v4h4',
}

function Icon({ name, size = 20, strokeWidth = 2 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={name === 'saved' ? 'currentColor' : 'none'}
      stroke="currentColor"
      strokeWidth={strokeWidth}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      <path d={PATHS[name]} />
    </svg>
  )
}

export default Icon
