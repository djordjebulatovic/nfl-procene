import type { Ishod as I } from '@/lib/tipovi'

export function Ishod({ ishod }: { ishod: I }) {
  if (!ishod) return <span className="ishod ceka">čeka</span>
  return <span className={`ishod ${ishod === 'W' ? 'w' : 'l'}`} title={ishod === 'W' ? 'Dobijen' : 'Izgubljen'}>{ishod}</span>
}
