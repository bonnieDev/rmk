import { NAME_PATH, RABBIT_PATH } from './art'

interface Props {
  className?: string
  /** set the name under the rabbit, as it was drawn */
  named?: boolean
  /** blink now and then (never under reduced motion; see JaggedRabbit.css) */
  blinks?: boolean
}

/**
 * Jagged Rabbit, Bonnie's drawing. Black ink on a light ground only: reversed
 * out, the eyes turn inside out. Decorative: whatever holds it says what it means.
 */
export function Rabbit({ className, named = false, blinks = false }: Props) {
  return (
    <svg className={className} viewBox={named ? '0 0 860 966' : '0 0 860 872'} aria-hidden="true">
      <g fill="#fff">
        <ellipse cx="123" cy="381" rx="27" ry="48" transform="rotate(14 123 381)" />
        <ellipse cx="53" cy="372" rx="17" ry="36" transform="rotate(14 53 373)" />
      </g>
      <path d={RABBIT_PATH} fillRule="evenodd" />
      {blinks ? (
        <g className="rabbit__lids">
          <ellipse cx="123" cy="381" rx="29" ry="48" transform="rotate(14 123 381)" />
          <ellipse cx="53" cy="374" rx="19" ry="40" transform="rotate(14 53 373)" />
          <path d="M94 385Q122 408 152 382M35 376Q50 392 71 374" />
        </g>
      ) : null}
      {named ? <path d={NAME_PATH} fillRule="evenodd" transform="translate(50 880)" /> : null}
    </svg>
  )
}
