import { useEffect, useRef } from 'react'
import { addWorld } from './press'
import type { WorldName } from './worlds'
import './World.css'

interface WorldProps {
  world: WorldName
  seed?: number
  /** selector, inside the same parent, of the area it frames; none = it fills everything */
  hole?: string
  /** let the light fall on the picture too, and switch on when it arrives; off for live demos */
  gloss?: boolean
  /** only the sheet in focus draws; the others keep their last frame */
  live: boolean
}

/** A project's own lit world, filling its (positioned) parent. Decorative. */
export function World({ world, seed = 1, hole, gloss = false, live }: WorldProps) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = ref.current
    const box = canvas?.parentElement
    if (!live || !canvas || !box) return undefined
    return addWorld({
      canvas,
      world,
      seed,
      gloss,
      hole: () => (hole ? box.querySelector<HTMLElement>(hole) : null),
      img: gloss && hole ? box.querySelector<HTMLImageElement>(`${hole} img`) : null,
    })
  }, [world, seed, hole, gloss, live])
  return <canvas ref={ref} className="world" aria-hidden="true" />
}
