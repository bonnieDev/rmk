import { useEffect, useId, useRef, useState } from 'react'
import { track } from '../../analytics'
import './EditionMaker.css'

const LINKEDIN = 'https://www.linkedin.com/in/rmksystems'
const MAX_COUNT = 100
const MAX_PRICE = 100_000_000

const PRESETS = [
  { label: 'Open door', count: 50, price: 500 },
  { label: 'Small run', count: 10, price: 1500 },
  { label: 'Dream big', count: 1, price: 1_000_000 },
]

type Phase = 'bidding' | 'once' | 'twice' | 'sold'

interface Auction {
  /** the whole sale is decided up front, so it can be skipped to the end */
  bids: { amount: number; paddle: number }[]
  at: number
  phase: Phase
}

const CALLS: Record<Phase, string> = {
  bidding: 'Bidding is open',
  once: 'Going once',
  twice: 'Going twice',
  sold: 'Sold!',
}

/** Two figures and zeros, the way an auctioneer calls it */
const round = (n: number) => {
  const step = 10 ** Math.max(0, Math.floor(Math.log10(n)) - 1)
  return Math.ceil(n / step) * step
}

/** A pretend sale: the asking price opens it, and nine bids carry it up */
function makeAuction(price: number): Auction {
  const bids: Auction['bids'] = []
  let amount = round(Math.max(price, 10))
  let paddle = 0
  for (let i = 0; i < 9; i++) {
    let next = paddle
    while (next === paddle) next = 2 + Math.floor(Math.random() * 96)
    paddle = next
    bids.push({ amount, paddle })
    amount = round(amount * (1.12 + Math.random() * 0.4))
  }
  return { bids, at: 0, phase: 'bidding' }
}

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
  const [auction, setAuction] = useState<Auction | null>(null)
  const reported = useRef(new Set<string>())

  /** once per visit for each kind of change */
  const report = (action: string) => {
    if (reported.current.has(action)) return
    reported.current.add(action)
    track('demo_interact', { demo: 'edition-maker', action })
  }

  // one step at a time: each bid, then once, twice, sold (about nine seconds)
  useEffect(() => {
    if (!auction || auction.phase === 'sold') return
    const more = auction.phase === 'bidding' && auction.at < auction.bids.length - 1
    const t = window.setTimeout(
      () => {
        setAuction((a) => {
          if (!a) return a
          if (more) return { ...a, at: a.at + 1 }
          return { ...a, phase: a.phase === 'bidding' ? 'once' : a.phase === 'once' ? 'twice' : 'sold' }
        })
      },
      more ? 650 : 1100,
    )
    return () => window.clearTimeout(t)
  }, [auction])

  const running = auction !== null && auction.phase !== 'sold'
  const bid = auction?.bids[auction.at]

  const sell = () => {
    if (running) {
      setAuction((a) => a && { ...a, at: a.bids.length - 1, phase: 'sold' })
      return
    }
    report('auction')
    const next = makeAuction(price)
    const still = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    setAuction(still ? { ...next, at: next.bids.length - 1, phase: 'sold' } : next)
  }

  const edition = count === 1 ? 'One of one' : `Edition of ${count}`

  return (
    <div className="maker">
      <div className="maker__controls">
        <h3>Now make up your own</h3>
        <p>Name anything you make. You don’t have to charge the way everybody else does. Decide how many will ever exist and what each one is worth, or let the room decide.</p>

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
              setAuction(null)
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
              setAuction(null)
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
                setAuction(null)
                report('preset')
              }}
            >
              {p.label}
            </button>
          ))}
        </div>

        <button type="button" className="maker__auction" onClick={sell}>
          {running ? 'Skip to the hammer' : auction ? 'Auction it again' : 'Take it to auction'}
        </button>
        <p className="maker__note">It’s a pretend auction, and the bids are made up.</p>
        {/* each call is announced, not each bid */}
        <p className="visually-hidden" role="status">
          {auction && bid
            ? auction.phase === 'sold'
              ? `Sold for ${usd(bid.amount)}. You asked for ${usd(price)}.`
              : CALLS[auction.phase]
            : ''}
        </p>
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
        {auction && bid ? (
          <div className="maker__sale" data-phase={auction.phase}>
            <p className="maker__call">{CALLS[auction.phase]}</p>
            <p className="maker__bid">{usd(bid.amount)}</p>
            <p>
              {auction.phase === 'sold'
                ? `You asked for ${usd(price)}. Paddle ${bid.paddle} had other ideas.`
                : `Paddle ${bid.paddle}, for No. 1 of ${count}`}
            </p>
            {auction.phase === 'sold' ? (
              <p className="maker__room">
                For the real thing, I’m opening a private deals room.{' '}
                <a
                  href={LINKEDIN}
                  rel="me noreferrer"
                  target="_blank"
                  onClick={() => track('contact_click', { from: 'deals room' })}
                >
                  Message me to get on the list
                  <span className="visually-hidden"> (LinkedIn, opens in a new tab)</span>
                </a>
              </p>
            ) : null}
          </div>
        ) : (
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
        )}
      </div>
    </div>
  )
}
