import { br } from '@/lib/racun'

type Oznaka = { vrednost: number; opis: string; prazna?: boolean; raspon?: [number, number] }

/**
 * Lenjir kao teren: žuta linija je granica, lopta je procenat.
 * Ako lopta pređe žutu liniju, tip vredi.
 */
export function Lenjir({ od, do: do_, granica, granicaOpis, oznake, brojevi = false }: {
  od: number; do: number; granica?: number; granicaOpis?: string; oznake: Oznaka[]; brojevi?: boolean
}) {
  const x = (v: number) => (100 * (Math.min(do_, Math.max(od, v)) - od)) / (do_ - od)
  const crte: number[] = []
  for (let v = od; v <= do_; v += 5) crte.push(v)
  const opis = `${oznake.map((o) => `${o.opis} ${br(o.vrednost)}%`).join(', ')}.${granica === undefined ? '' : ` ${granicaOpis} ${br(granica)}%.`}`
  return (
    <div className={`lenjir${brojevi ? ' sa-brojevima' : ''}`} role="img" aria-label={opis} title={opis}>
      <div className="teren">
        {crte.filter((v) => v > od && v < do_).map((v) => <i key={v} className={v % 10 === 0 ? 'crta puna' : 'crta'} style={{ left: `${x(v)}%` }} />)}
        {granica !== undefined && <i className="granica" style={{ left: `${x(granica)}%` }} />}
        {oznake.map((o) => o.raspon && (
          <i key={`r${o.opis}`} className="raspon" style={{ left: `${x(o.raspon[0])}%`, width: `${x(o.raspon[1]) - x(o.raspon[0])}%` }} />
        ))}
        {oznake.map((o) => (
          <i key={o.opis} className={`lopta${o.prazna ? ' prazna' : ''}`} style={{ left: `${x(o.vrednost)}%` }} />
        ))}
      </div>
      {brojevi && <div className="brojevi" aria-hidden>{crte.filter((v) => v % 10 === 0).map((v) => <span key={v} style={{ left: `${x(v)}%` }}>{v}</span>)}</div>}
    </div>
  )
}
