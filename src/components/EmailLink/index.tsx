import { useEffect, useState } from 'react'
import { track } from '../../analytics'

/**
 * Bonnie's email (2026-12-30), kept away from spam harvesters: the address
 * is put together in the browser, so it never appears whole in the page
 * source, the plain version or llms.txt. Without JavaScript nothing shows,
 * and LinkedIn is the way in. The click is counted; the address never is.
 */
const parts = ['bonnie', ['rmk', 'systems'].join('.')]

export function EmailLink({ from, className }: { from: string; className?: string }) {
  const [address, setAddress] = useState<string | null>(null)
  useEffect(() => setAddress(parts.join('@')), [])
  if (!address) return null
  return (
    <a className={className} href={`mailto:${address}`} onClick={() => track('email_click', { from })}>
      {address}
    </a>
  )
}
