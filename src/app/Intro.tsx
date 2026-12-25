const CLOUDS = [
  { x: 100, y: 140, to: [-260, -60] },
  { x: 300, y: 145, to: [260, -80] },
  { x: 105, y: 305, to: [-240, 120] },
  { x: 290, y: 310, to: [250, 140] },
  { x: 200, y: 25, to: [0, -260] },
  { x: 200, y: 395, to: [0, 280] },
];

/** Clouds that part to show the globe. */
export function Intro({ onDone }: { onDone(): void }) {
  return (
    <div className="intro" aria-hidden="true" onAnimationEnd={(e) => e.target === e.currentTarget && onDone()}>
      <svg viewBox="0 0 400 400" preserveAspectRatio="xMidYMid slice">
        {CLOUDS.map(({ x, y, to }) => (
          <g key={`${x} ${y}`} className="cloud" style={{ '--to': `${to[0]}px, ${to[1]}px` } as React.CSSProperties}>
            <circle cx={x} cy={y - 20} r="75" />
            <circle cx={x - 60} cy={y + 20} r="65" />
            <circle cx={x + 60} cy={y + 15} r="65" />
            <circle cx={x + 10} cy={y + 45} r="65" />
          </g>
        ))}
      </svg>
      <h1>Habit City</h1>
    </div>
  );
}
