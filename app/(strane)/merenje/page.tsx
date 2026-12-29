import Link from 'next/link'
import { JedinicePoKolima } from '@/komponente/JedinicePoKolima'
import { Lenjir } from '@/komponente/Lenjir'
import { dnevnik, kolaSaFajlom, kolo, provere } from '@/lib/podaci'
import { bilans, br, raspon, znak } from '@/lib/racun'
import type { Procena, Situacija, Tip } from '@/lib/tipovi'

export const metadata = { title: 'Merenje' }

const GRUPE: [string, (t: Tip) => boolean][] = [
  ['Igrači, Manje', (t) => t.trziste === 'Igrač' && t.smer === 'Manje'],
  ['Igrači, Više', (t) => t.trziste === 'Igrač' && t.smer === 'Više'],
  ['Hendikep', (t) => t.trziste === 'Hendikep'],
  ['Pobednik', (t) => t.trziste === 'Pobednik'],
  ['Ukupno poena, Manje', (t) => t.trziste === 'Ukupno poena' && t.smer === 'Manje'],
  ['Ukupno poena, Više', (t) => t.trziste === 'Ukupno poena' && t.smer === 'Više'],
  ['Oznaka jak', (t) => t.snaga === 'jak'],
  ['Oznaka srednji', (t) => t.snaga === 'srednji'],
  ['Sharp tipovi', (t) => !!t.izvor?.includes('S')],
]

const STATUS = { papir: 'Pratimo na papiru', podatak: 'Samo dodatni podatak', ne: 'Nije razlog za tip' } as const

export default function Merenje() {
  const { tipovi } = dnevnik()
  const p = provere()
  const b = bilans(tipovi)
  const procene = kolaSaFajlom().flatMap((k) => kolo(String(k)).mecevi.flatMap((m) => m.procene))
  const kola = [...new Set(tipovi.map((t) => t.kolo))]
  const poKolima = kola.map((k) => ({ kolo: k, ...bilans(tipovi.filter((t) => t.kolo === k)) }))

  return (
    <>
      <div className="naslov">
        <h1>Merenje</h1>
        <p>Od 3. kola: {b.w} dobijenih i {b.l} izgubljenih, <b>{br(b.procenat)}%</b> uz prosečnu kvotu {b.kvota.toFixed(2)}. Za nulu treba {br(b.prag)}%, a bilans je <b>{znak(b.jedinice)}</b> jedinica.</p>
      </div>

      <Tacnost procene={procene} />

      <section className="blok">
        <h2>Gde dobijamo, a gde gubimo</h2>
        <p>Lopta je naš procenat, žuta linija je prag za nulu. Tanka crta pokazuje gde bi pravi procenat mogao da bude. Dok prelazi žutu liniju, razlika može biti slučajna.</p>
        <div className="grupe">
          {GRUPE.map(([naziv, uslov], i) => {
            const g = bilans(tipovi.filter(uslov))
            if (!g.n) return null
            return (
              <div key={naziv} className={`grupa${i === 6 ? ' odvoji' : ''}`}>
                <span className="grupa-naziv">{naziv}</span>
                <Lenjir od={0} do={100} granica={g.prag} granicaOpis="Prag za nulu" oznake={[{ vrednost: g.procenat, opis: naziv, raspon: raspon(g.w, g.n) }]} />
                <span className="grupa-broj"><b>{br(g.procenat, 0)}%</b> {g.w}-{g.l}</span>
                <span className="grupa-jed">{znak(g.jedinice)}</span>
              </div>
            )
          })}
          <div className="grupa osa" aria-hidden><span /><div className="brojevi">{[0, 20, 40, 60, 80, 100].map((v) => <span key={v} style={{ left: `${v}%` }}>{v}%</span>)}</div><span /><span className="grupa-jed">jedinice</span></div>
        </div>
      </section>

      <section className="blok">
        <h2>Jedinice kroz kola</h2>
        <JedinicePoKolima kola={poKolima.map(({ kolo, w, l, jedinice }) => ({ kolo, w, l, jedinice }))} />
      </section>

      <section className="blok">
        <h2>Situacije koje smo proverili</h2>
        <p>{p.napomena} Situacija vredi tek kad obe lopte pređu žutu liniju, koja je na {br(p.prag)}% za kvotu {p.pragKvota.toFixed(2)}.</p>
        <p className="legenda"><span><i className="lopta prazna" /> sezona 2025</span><span><i className="lopta" /> sezona 2026</span></p>
        {(['papir', 'podatak', 'ne'] as const).map((s) => (
          <div key={s} className="situacije">
            <h3>{STATUS[s]}</h3>
            {p.situacije.filter((x) => x.status === s).map((x) => <SituacijaRed key={x.naziv} s={x} prag={p.prag} />)}
          </div>
        ))}
      </section>

      <section className="blok">
        <h2>Ko zavisi od toka meča</h2>
        <p>{p.tok.napomena}</p>
        <table className="tok">
          <thead><tr><th>Igrač</th><th>Malo poena</th><th>Oko linije</th><th>Mnogo poena</th></tr></thead>
          <tbody>{p.tok.redovi.map(([n, mnogo, sred, malo]) => <tr key={n}><th scope="row">{n}</th><td>{malo}%</td><td>{sred}%</td><td>{mnogo}%</td></tr>)}</tbody>
        </table>
        <h3>Ko daje prvi TD</h3>
        <p>{p.prviTd.napomena}</p>
        <table className="tok">
          <thead><tr><th>Favorit za</th><th>Daje prvi TD</th><th>I pobedi za 4 ili više</th></tr></thead>
          <tbody>{p.prviTd.redovi.map(([od, do_, a, c]) => <tr key={od}><th scope="row">{od === 0 ? 'do 3' : od === 7 ? '7 i više' : `${br(od)} do ${br(do_)}`}</th><td>{a}%</td><td>{c}%</td></tr>)}</tbody>
        </table>
      </section>
    </>
  )
}

function SituacijaRed({ s, prag }: { s: Situacija; prag: number }) {
  const pr = ([w, l]: [number, number]) => (100 * w) / (w + l)
  return (
    <div className="situacija">
      <span className="grupa-naziv">{s.naziv}</span>
      <Lenjir od={20} do={80} granica={prag} granicaOpis="Prag za nulu" oznake={[{ vrednost: pr(s.s2025), opis: 'Sezona 2025', prazna: true }, { vrednost: pr(s.s2026), opis: 'Sezona 2026' }]} />
      <span className="grupa-broj">{s.s2025.join('-')} i {s.s2026.join('-')}</span>
    </div>
  )
}

function Tacnost({ procene }: { procene: Procena[] }) {
  const gotove = procene.filter((p) => p.ishod)
  const razredi = [[0, 50, 'ispod 50%'], [50, 55, 'od 50 do 54%'], [55, 60, 'od 55 do 59%'], [60, 101, 'od 60% naviše']] as const
  const tip = (l: Procena[]) => { const w = l.filter((p) => p.ishod === 'W').length; return `${w}-${l.length - w}` }
  const izabrane = gotove.filter((p) => p.izabrana), papir = gotove.filter((p) => !p.izabrana)
  return (
    <section className="blok">
      <h2>Da li su nam procenti tačni</h2>
      {!gotove.length ? (
        <p className="prazno">Još nema završenih procena sa procentom. Pojaviće se čim upišemo prvi ishod. Ovde ćemo videti da li procene od 60% stvarno prolaze oko 60% i da li izabrane prolaze bolje od preskočenih. <Link href="/kolo/primer">Pogledaj primer popunjenog meča</Link></p>
      ) : (
        <>
          <p>Lopta je koliko je prošlo, žuta linija koliko smo očekivali. Što su bliže, to su nam procenti tačniji.{gotove.length < 50 && ` Završeno ih je ${gotove.length}, a pouzdano postaje tek posle oko 50.`}</p>
          <div className="grupe">
            {razredi.map(([od, do_, naziv]) => {
              const l = gotove.filter((p) => p.procenat >= od && p.procenat < do_)
              if (!l.length) return null
              const w = l.filter((p) => p.ishod === 'W').length
              return (
                <div key={naziv} className="grupa">
                  <span className="grupa-naziv">Procena {naziv}</span>
                  <Lenjir od={0} do={100} granica={l.reduce((z, p) => z + p.procenat, 0) / l.length} granicaOpis="Očekivali smo" oznake={[{ vrednost: (100 * w) / l.length, opis: 'Prošlo', raspon: raspon(w, l.length) }]} />
                  <span className="grupa-broj"><b>{br((100 * w) / l.length, 0)}%</b> {w}-{l.length - w}</span><span />
                </div>
              )
            })}
          </div>
          <p>Izabrane procene su {tip(izabrane)}, a preskočene {tip(papir)}.</p>
        </>
      )}
    </section>
  )
}
