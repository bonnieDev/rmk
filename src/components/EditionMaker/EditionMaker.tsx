import { useId, useRef, useState } from 'react'
import { track } from '../../analytics'
import './EditionMaker.css'

const MAX_COUNT = 100
const MAX_PRICE = 100_000_000

const PRESETS = [
  { label: 'Open door', count: 50, price: 500 },
  { label: 'Small run', count: 10, price: 1500 },
  { label: 'Dream big', count: 1, price: 1_000_000 },
]

const usd = (n: number) => `$${n.toLocaleString('en-US')}`

/**
 * Make up your own edition: name a thing, say how many will ever exist and
 * what each costs, and its certificate fills in. A demonstration only: nothing
 * is saved or sent, and what someone types never reaches analytics.
 */
export function EditionMaker() {
  const id = useId()
  const [name, setName] = useState('')
  const [count, setCount] = useState(10)
  const [price, setPrice] = useState(1500)
  const reported = useRef(new Set<string>())

  /** once per visit for each kind of change */
  const report = (action: string) => {
    if (reported.current.has(action)) return
    reported.current.add(action)
    track('demo_interact', { demo: 'edition-maker', action })
  }

  const edition = count === 1 ? 'One of one' : `Edition of ${count}`

  return (
    <div className="maker">
      <div className="maker__controls">
        <h3>Now make up your own</h3>
        <p>Name anything you make. Decide how many will ever exist, and what each one is worth.</p>

        <div className="maker__field">
          <label htmlFor={`${id}-name`}>What is it?</label>
          <input
            id={`${id}-name`}
            type="text"
            maxLength={36}
            autoComplete="off"
            placeholder="Your best work"
            value={name}
            onChange={(e) => {
              setName(e.target.value)
              report('name')
            }}
          />
        </div>

        <div className="maker__field">
          <label htmlFor={`${id}-count`}>How many will ever exist?</label>
          <input
            id={`${id}-count`}
            type="range"
            min={1}
            max={MAX_COUNT}
            value={count}
            aria-valuetext={edition}
            onChange={(e) => {
              setCount(Number(e.target.value))
              report('count')
            }}
          />
        </div>

        <div className="maker__field">
          <label htmlFor={`${id}-price`}>Price for each, in dollars</label>
          <input
            id={`${id}-price`}
            type="text"
            inputMode="numeric"
            autoComplete="off"
            value={price ? price.toLocaleString('en-US') : ''}
            onChange={(e) => {
              setPrice(Math.min(MAX_PRICE, Number(e.target.value.replace(/\D/g, '')) || 0))
              report('price')
            }}
          />
        </div>

        <div className="maker__presets" role="group" aria-label="Try one">
          {PRESETS.map((p) => (
            <button
              key={p.label}
              type="button"
              className="pill"
              aria-pressed={p.count === count && p.price === price}
              onClick={() => {
                setCount(p.count)
                setPrice(p.price)
                report('preset')
              }}
            >
              {p.label}
            </button>
          ))}
        </div>
      </div>

      <div className="maker__cert">
        <div
          className="maker__blocks"
          aria-hidden="true"
          style={{ '--cols': count === 1 ? 1 : Math.ceil(Math.sqrt(count * 2)) } as React.CSSProperties}
        >
          {Array.from({ length: count }, (_, i) => (
            <span key={i} />
          ))}
        </div>
        <p className="maker__name">{name.trim() || 'Your best work'}</p>
        <p className="maker__edition" role="status">
          {edition}, {usd(price)}
          {count > 1 ? ' each' : ''}
        </p>
        <dl>
          <div>
            <dt>Yours</dt>
            <dd>
              No. 1 of {count}
            </dd>
          </div>
          <div>
            <dt>If it sells out</dt>
            <dd>{usd(price * count)}</dd>
          </div>
        </dl>
      </div>
    </div>
  )
}
