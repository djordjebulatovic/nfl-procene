'use client'

import { useEffect, useRef, useState } from 'react'
import { br, znak } from '@/lib/racun'

type K = { kolo: number; w: number; l: number; jedinice: number }

export function JedinicePoKolima({ kola }: { kola: K[] }) {
  const okvir = useRef<HTMLDivElement>(null)
  const [sir, setSir] = useState(720)
  const [aktivno, setAktivno] = useState<number | null>(null)
  useEffect(() => {
    const o = new ResizeObserver(([e]) => setSir(e.contentRect.width))
    if (okvir.current) o.observe(okvir.current)
    return () => o.disconnect()
  }, [])

  let z = 0
  const tacke = kola.map((k) => ({ ...k, zbir: (z += k.jedinice) }))
  const vis = 240, L = 40, D = 56, G = 14, B = 28
  const maks = Math.ceil(Math.max(0, ...tacke.map((t) => t.zbir)) / 5) * 5
  const min = Math.floor(Math.min(0, ...tacke.map((t) => t.zbir)) / 5) * 5
  const x = (i: number) => L + (i * (sir - L - D)) / Math.max(1, tacke.length - 1)
  const y = (v: number) => G + ((maks - v) * (vis - G - B)) / (maks - min)
  const podela: number[] = []
  for (let v = min; v <= maks; v += maks - min > 25 ? 10 : 5) podela.push(v)
  const a = aktivno === null ? null : tacke[aktivno]
  const zadnja = tacke[tacke.length - 1]

  return (
    <>
      <p className="citanje" aria-live="polite">
        {a ? <><b>Kolo {a.kolo}:</b> {a.w}-{a.l}, {znak(a.jedinice)} jedinica, ukupno {znak(a.zbir)}</> : 'Zbir od 3. kola. Pređi preko grafikona ili ga dodirni da vidiš svako kolo.'}
      </p>
      <div ref={okvir} className="grafikon">
        <svg width={sir} height={vis} role="img" aria-label={`Zbir jedinica po kolima, na kraju ${znak(zadnja.zbir)}`}
          onPointerMove={(e) => {
            const r = e.currentTarget.getBoundingClientRect()
            const i = Math.round(((e.clientX - r.left - L) * (tacke.length - 1)) / (sir - L - D))
            setAktivno(Math.min(tacke.length - 1, Math.max(0, i)))
          }}
          onPointerLeave={() => setAktivno(null)}>
          {podela.map((v) => (
            <g key={v}>
              <line x1={L} x2={sir - D} y1={y(v)} y2={y(v)} className={v === 0 ? 'nula' : 'mreza'} />
              <text x={L - 8} y={y(v) + 4} textAnchor="end">{v < 0 ? `−${-v}` : v}</text>
            </g>
          ))}
          {tacke.map((t, i) => (sir > 520 || i % 2 === 0) && <text key={t.kolo} x={x(i)} y={vis - 8} textAnchor="middle">{t.kolo}</text>)}
          {a && <line x1={x(aktivno!)} x2={x(aktivno!)} y1={G} y2={vis - B} className="nisan" />}
          <polyline points={tacke.map((t, i) => `${x(i)},${y(t.zbir)}`).join(' ')} className="putanja" />
          <circle cx={x(aktivno ?? tacke.length - 1)} cy={y((a ?? zadnja).zbir)} r={5} className="tacka" />
          {!a && <text x={x(tacke.length - 1) + 10} y={y(zadnja.zbir) + 4} className="kraj">{znak(zadnja.zbir)}</text>}
        </svg>
      </div>
      <details className="kao-tabela">
        <summary>Prikaži kao tabelu</summary>
        <table className="tok">
          <thead><tr><th>Kolo</th><th>Bilans</th><th>Jedinice</th><th>Ukupno</th></tr></thead>
          <tbody>{tacke.map((t) => <tr key={t.kolo}><th scope="row">{t.kolo}</th><td>{t.w}-{t.l} ({br((100 * t.w) / (t.w + t.l), 0)}%)</td><td>{znak(t.jedinice)}</td><td>{znak(t.zbir)}</td></tr>)}</tbody>
        </table>
      </details>
    </>
  )
}
