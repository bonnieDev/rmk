/** The rabbit, cut into facets. Each one steps through three states. */
const FACETS = [
  '146,58 114,40 100,6',
  '146,58 100,6 130,24',
  '158,52 140,20 142,0',
  '158,52 142,0 164,22',
  '142,62 158,52 150,88',
  '158,52 178,62 150,88',
  '178,62 187,76 173,90',
  '178,62 173,90 150,88',
  '142,62 150,88 108,76',
  '150,88 150,116 108,76',
  '108,76 150,116 88,104',
  '108,76 62,70 88,104',
  '62,70 30,98 88,104',
  '30,98 46,134 88,104',
  '46,134 102,132 88,104',
  '102,132 150,116 88,104',
  '30,98 14,84 4,96 14,110',
  '150,116 190,128 180,138 134,121',
  '46,134 14,158 28,162 78,133',
]

/** The jagged rabbit. Decorative: whatever holds it says what it means. */
export function Rabbit({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 -4 194 170" aria-hidden="true">
      {FACETS.map((points, i) => (
        <polygon key={points} points={points} data-state={i % 3} />
      ))}
    </svg>
  )
}
