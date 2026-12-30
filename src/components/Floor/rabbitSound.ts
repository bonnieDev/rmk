import { useSyncExternalStore } from 'react'
import { onOtherSound, soundStarted } from '../../sound'

/**
 * Jagged Rabbit's sounds (Bonnie: "just clicks"): dry little clicks, made here, no
 * files. Off until someone presses a Sound button, and only for this visit;
 * nothing on this site starts sound by itself.
 */

let ctx: AudioContext | null = null
/** everything goes through here, so one cut silences what's already been lined up */
let out: GainNode | null = null
let noise: AudioBuffer | null = null
let on = false
const watchers = new Set<() => void>()

const LEVEL = 0.8
const rnd = (a: number, b: number) => a + Math.random() * (b - a)

function open() {
  if (ctx) return
  ctx = new AudioContext()
  noise = ctx.createBuffer(1, ctx.sampleRate * 0.25, ctx.sampleRate)
  const d = noise.getChannelData(0)
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1
}

/** Silence, at once, including anything still to come */
export function hush() {
  if (!ctx || !out) return
  const old = out
  out = null
  old.gain.cancelScheduledValues(ctx.currentTime)
  old.gain.setTargetAtTime(0, ctx.currentTime, 0.008)
  window.setTimeout(() => old.disconnect(), 100)
}

/** Where to play, or null when sound is off */
function desk() {
  if (!on || !ctx || document.hidden) return null
  // a phone call or a locked screen can put it to sleep
  if (ctx.state !== 'running') void ctx.resume().catch(() => {})
  if (!out) {
    out = ctx.createGain()
    out.gain.value = LEVEL
    const limit = ctx.createDynamicsCompressor()
    out.connect(limit).connect(ctx.destination)
  }
  return { ctx, out, now: ctx.currentTime + 0.005 }
}

/** One click: a grain of noise at a pitch. `at` is seconds from now */
function click(at: number, pitch: number, level: number, length = 0.012, sharp = 5) {
  const d = desk()
  if (!d) return
  const src = d.ctx.createBufferSource()
  src.buffer = noise
  const band = d.ctx.createBiquadFilter()
  band.type = 'bandpass'
  band.frequency.value = pitch
  band.Q.value = sharp
  const gain = d.ctx.createGain()
  const t = d.now + at
  // narrow bands are quieter, so they're turned up to match
  gain.gain.setValueAtTime(level * Math.sqrt(sharp) * 1.4, t)
  gain.gain.exponentialRampToValueAtTime(0.0008, t + length * 3)
  src.connect(band).connect(gain).connect(d.out)
  src.start(t, Math.random() * 0.1, length * 3 + 0.02)
}

/** A knock with some weight under the click */
function knock(at: number, pitch: number, level: number, length = 0.07) {
  const d = desk()
  if (!d) return
  const osc = d.ctx.createOscillator()
  const gain = d.ctx.createGain()
  const t = d.now + at
  osc.frequency.setValueAtTime(pitch * 2.2, t)
  osc.frequency.exponentialRampToValueAtTime(pitch, t + 0.02)
  gain.gain.setValueAtTime(level, t)
  gain.gain.exponentialRampToValueAtTime(0.0008, t + length)
  osc.connect(gain).connect(d.out)
  osc.start(t)
  osc.stop(t + length + 0.02)
  click(at, 2400, level * 0.5)
}

export const rabbitSound = {
  /** the countdown, `left` seconds to go: each one a little higher */
  tick(left: number) {
    click(0, 1500 + (6 - left) * 380, 2.4, 0.012, 9)
    if (left <= 1) click(0.09, 4200, 2, 0.01, 9)
  },
  /** out of nowhere */
  burst() {
    for (let i = 0; i < 16; i++) click(i * i * 0.0016 + rnd(0, 0.008), rnd(900, 6500), rnd(0.35, 0.7), 0.009, 3)
    knock(0, 90, 0.7, 0.16)
  },
  /** every time the picture breaks: a stutter */
  glitch() {
    const p = rnd(1600, 5200)
    const n = 2 + Math.floor(Math.random() * 3)
    for (let i = 0; i < n; i++) click(i * 0.028, p * (i % 2 ? 0.7 : 1), 1.3, 0.009, 7)
  },
  /** a carrot, in two bites */
  bite() {
    for (const at of [0, 0.19]) {
      knock(at, 210, 0.4, 0.04)
      for (let i = 0; i < 7; i++) click(at + i * 0.011 + rnd(0, 0.006), rnd(1100, 3400), rnd(0.35, 0.65), 0.014, 1.6)
    }
  },
  /** the floor goes: a thud, then clicks falling away */
  drop() {
    knock(0, 58, 0.9, 0.3)
    for (let i = 0; i < 13; i++) click(0.08 + i * 0.05 + i * i * 0.0022, 3600 * 0.84 ** i, 1.3 * 0.92 ** i, 0.012, 7)
  },
  /** each hop lands a little lower */
  hop(n: number) {
    knock(0, [240, 200, 165][n] ?? 165, 0.75, 0.11)
    click(0.07, 2600, 0.7)
  },
  /** headfirst, in */
  plunge() {
    knock(0, 52, 1, 0.34)
    for (let i = 0; i < 9; i++) click(i * 0.013, rnd(700, 3000), 0.4, 0.012, 2)
  },
  /** down the black hole: like a coin going round a funnel, faster and lower until it's gone */
  down(ms: number) {
    const s = (ms / 1000) * 0.96
    for (let t = 0, gap = 0.17; t < s; t += gap, gap = Math.max(0.016, gap * 0.94)) {
      const k = t / s
      click(t, 3400 * 0.09 ** k, 0.9, 0.012, 8)
    }
    knock(s, 46, 0.9, 0.3)
  },
  /** up into the project */
  arrive() {
    click(0, 2800, 1.2, 0.01, 8)
    click(0.07, 4200, 1.2, 0.01, 8)
  },
}

function off() {
  if (!on) return
  hush()
  on = false
  watchers.forEach((w) => w())
}

/** Only ever from a press: browsers won't start sound otherwise, and neither will we */
export function toggleRabbitSound() {
  if (on) return off()
  open()
  void ctx?.resume().catch(() => {})
  on = true
  soundStarted(off)
  // so they hear what they turned on
  rabbitSound.glitch()
  watchers.forEach((w) => w())
}

// a video or a demo starting its sound turns this off
onOtherSound(off)
document.addEventListener('visibilitychange', () => {
  if (document.hidden) hush()
})

export function useRabbitSound() {
  return useSyncExternalStore(
    (w) => {
      watchers.add(w)
      return () => watchers.delete(w)
    },
    () => on,
  )
}
