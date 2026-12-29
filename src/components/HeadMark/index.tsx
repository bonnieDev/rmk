import { HEAD_PATH } from '../Rabbit/art'
import './HeadMark.css'

/**
 * The mark: Jagged Rabbit's head, from Bonnie's drawing, with the lightning in
 * the ears lit. Never red, yellow or amber with it; color is "go", the cool side.
 * It holds still. `taps` counts presses of the control it sits in: each is a blink.
 */
export function HeadMark({ taps = 0 }: { taps?: number }) {
  return (
    <svg className="head-mark" viewBox="4 4 556 518" aria-hidden="true" focusable="false">
      <g fill="#fff">
        <ellipse cx="123" cy="381" rx="29" ry="49" transform="rotate(14 123 381)" />
        <ellipse cx="53" cy="372" rx="18" ry="38" transform="rotate(14 53 372)" />
      </g>
      <path
        className="head-mark__bolts"
        d="M312 74L222 161L181 261L225 188L222 214L268 157L245 161ZM460 105L408 135L316 193L177 330L187 360L295 235L280 280L378 217L325 215Z"
      />
      <path d={HEAD_PATH} fillRule="evenodd" />
      {taps > 0 ? (
        <g className="head-mark__lids" key={taps}>
          <ellipse cx="123" cy="381" rx="29" ry="48" transform="rotate(14 123 381)" />
          <ellipse cx="53" cy="374" rx="19" ry="40" transform="rotate(14 53 374)" />
          <path d="M94 385Q122 408 152 382M35 376Q50 392 71 374" />
        </g>
      ) : null}
    </svg>
  )
}
