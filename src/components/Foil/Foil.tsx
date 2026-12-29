import { useEffect, useRef } from 'react'
import { addFoil } from './press'
import type { FoilName } from './shader'
import './Foil.css'

interface FoilProps {
  foil: FoilName
  seed?: number
  /** selector, inside the same parent, of the area the foil frames */
  hole?: string
  /** print the picture in, and keep a gloss on it; off for live demos */
  gloss?: boolean
  /** only the sheet in focus draws; the others keep their last print */
  live: boolean
}

/** Holographic foil filling its (positioned) parent. Decorative. */
export function Foil({ foil, seed = 1, hole, gloss = false, live }: FoilProps) {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const canvas = ref.current
    const box = canvas?.parentElement
    if (!live || !canvas || !box) return undefined
    return addFoil({
      canvas,
      foil,
      seed,
      gloss,
      hole: () => (hole ? box.querySelector<HTMLElement>(hole) : null),
      img: gloss && hole ? box.querySelector<HTMLImageElement>(`${hole} img`) : null,
    })
  }, [foil, seed, hole, gloss, live])
  return <canvas ref={ref} className="foil" aria-hidden="true" />
}
