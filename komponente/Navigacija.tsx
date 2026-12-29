'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'

const STRANE = [
  { put: '/kolo', naziv: 'Kolo' },
  { put: '/novac', naziv: 'Novac' },
  { put: '/dnevnik', naziv: 'Dnevnik' },
  { put: '/merenje', naziv: 'Merenje' },
]

export function Navigacija({ zadnjeKolo }: { zadnjeKolo: number }) {
  const put = usePathname()
  return (
    <nav aria-label="Glavni ekrani">
      {STRANE.map((s) => (
        <Link key={s.put} href={s.put === '/kolo' ? `/kolo/${zadnjeKolo}` : s.put}
          aria-current={put.startsWith(s.put) ? 'page' : undefined}>{s.naziv}</Link>
      ))}
    </nav>
  )
}
