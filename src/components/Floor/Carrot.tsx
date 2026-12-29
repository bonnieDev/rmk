import type { Ref } from 'react'

type P = [number, number]

/** The cursor's outline and the carrot's, point for point. Both have their tip at 2, 2 */
const ARROW: P[] = [
  [2, 2], [2, 12], [2, 22], [2, 31], [9, 25], [11.5, 31], [14, 37], [20, 34], [17.5, 28.5], [15, 23], [25, 23], [13.5, 12.5],
]
/** along the carrot, and out to the side */
const at = (along: number, out: number): P => [2 + along * 0.64 - out * 0.77, 2 + along * 0.77 + out * 0.64]
const CARROT: P[] = [
  [0, 0], [13, 4], [22, 6.4], [31, 9.6], [38, 9.8], [43, 5.5], [41.5, 0], [43, -5.5], [38, -9.8], [31, -9], [22, -7], [13, -3.6],
].map(([a, o]) => at(a, o))
const pts = (list: P[]) => list.map((p) => p.map((n) => n.toFixed(2)).join(',')).join(' ')
const LEAVES = [
  [at(42, 3), at(52, 12), at(66, 13), at(53, 6), at(43, 0)],
  [at(42, 2.4), at(54, 4), at(74, 0), at(54, -4), at(42, -2.4)],
  [at(43, 0), at(53, -6), at(66, -13), at(52, -12), at(42, -3)],
].map(pts)
const RIDGES = [
  [at(16, 4.6), at(17.5, 1), at(16.4, -0.5)],
  [at(24, -7), at(25, -2), at(23.8, 0)],
  [at(33, 9), at(34, 3), at(32.8, 1)],
].map(pts)

/** How far along it is: 0 is the ordinary arrow, 1 is full carrot */
export function growCarrot(svg: SVGSVGElement, k: number) {
  svg.querySelector('.carrot__body')!.setAttribute(
    'points',
    pts(ARROW.map(([x, y], i) => [x + (CARROT[i][0] - x) * k, y + (CARROT[i][1] - y) * k])),
  )
  svg.style.setProperty('--grown', k.toFixed(3))
  const leaf = Math.max(0, (k - 0.3) / 0.7)
  const [x, y] = at(42, 0)
  svg.querySelector('.carrot__leaves')!.setAttribute(
    'transform',
    `translate(${x} ${y}) scale(${leaf}) translate(${-x} ${-y})`,
  )
}

/** The visitor's cursor on its way to being bait. Pale steel and cyan: never orange with the rabbit */
export function Carrot({ ref, className }: { ref: Ref<SVGSVGElement>; className: string }) {
  return (
    <svg className={`carrot ${className}`} ref={ref} viewBox="0 0 28 40" width="28" height="40" aria-hidden="true">
      <g className="carrot__grow">
        <g className="carrot__leaves">
          {LEAVES.map((p) => (
            <polygon key={p} points={p} />
          ))}
        </g>
        <polygon className="carrot__body" points={pts(ARROW)} />
        <g className="carrot__ridges">
          {RIDGES.map((p) => (
            <polyline key={p} points={p} />
          ))}
        </g>
      </g>
    </svg>
  )
}
