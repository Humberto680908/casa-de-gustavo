import React from 'react'

type Node = React.ReactNode

const P = (d: string) => <path d={d} />
const Circle = (cx: number, cy: number, r: number) => <circle cx={cx} cy={cy} r={r} />
const L = (x1: number, y1: number, x2: number, y2: number) => <line x1={x1} y1={y1} x2={x2} y2={y2} />
const R = (x: number, y: number, w: number, h: number, rx: number) => <rect x={x} y={y} width={w} height={h} rx={rx} />

const ICONS: Record<string, Node[]> = {
  wifi: [P('M2 8.82a15 15 0 0 1 20 0'), P('M5 12.55a11 11 0 0 1 14 0'), P('M8.5 16.1a6 6 0 0 1 7 0'), L(12, 20, 12, 20)],
  fire: [P('M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.07-2.14-.22-4.05 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.15.43-2.29 1-3a2.5 2.5 0 0 0 2.5 2.5z')],
  kitchen: [P('M3 2v7c0 1.1.9 2 2 2a2 2 0 0 0 2-2V2'), L(7, 11, 7, 22), P('M21 15V2a5 3 0 0 0-5 3v6c0 1.1.9 2 2 2h3z'), L(21, 15, 21, 22)],
  spa: [P('M7 9a3 3 0 0 1 6 0'), P('M2 15c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 1.3 0 1.9-.5 2.5-1'), P('M2 20c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 1.3 0 1.9-.5 2.5-1')],
  music: [P('M9 18V5l12-2v13'), Circle(6, 18, 3), Circle(18, 16, 3)],
  tv: [R(2, 7, 20, 13, 2), P('M17 2l-5 5-5-5')],
  car: [P('M5 13l1.5-4.5A2 2 0 0 1 8.4 7h7.2a2 2 0 0 1 1.9 1.5L19 13v5a1 1 0 0 1-1 1h-1a1 1 0 0 1-1-1v-1H8v1a1 1 0 0 1-1 1H6a1 1 0 0 1-1-1z'), Circle(7.5, 16.5, 1), Circle(16.5, 16.5, 1)],
  coffee: [P('M17 8h1a4 4 0 0 1 0 8h-1'), P('M3 8h14v9a4 4 0 0 1-4 4H7a4 4 0 0 1-4-4z'), L(6, 2, 6, 4), L(10, 2, 10, 4), L(14, 2, 14, 4)],
  home: [P('M3 9.5 12 3l9 6.5'), P('M5 10v10a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V10')],
  image: [R(3, 3, 18, 18, 2), Circle(8.5, 8.5, 1.5), P('M21 15l-5-5L5 21')],
  compass: [Circle(12, 12, 10), P('M16.2 7.8 14.1 14.1 7.8 16.2 9.9 9.9z')],
  pin: [P('M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z'), Circle(12, 10, 3)],
  calendar: [R(3, 4, 18, 18, 2), L(16, 2, 16, 6), L(8, 2, 8, 6), L(3, 10, 21, 10)],
}

export function Icon({ name, size = 22 }: { name: string; size?: number }) {
  const kids = (ICONS[name] || []).map((k, i) =>
    React.isValidElement(k) ? React.cloneElement(k, { key: i }) : k,
  )
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round">
      {kids}
    </svg>
  )
}
