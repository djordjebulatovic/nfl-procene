import { gdeJeNovac, NAZIV, sansa, type poMecevima, type Trziste } from '@/lib/novac'
import { br, linija } from '@/lib/racun'
import { ime } from '@/lib/timovi'
import { kratkoVreme, sat } from '@/lib/vreme'
import { Lenjir } from './Lenjir'

type M = ReturnType<typeof poMecevima>[number]
const TRZISTA: Trziste[] = ['pobednik', 'hendikep', 'total']
const dolari = (x: number) => (x >= 1e6 ? `${br(x / 1e6)} mil. $` : x >= 1e3 ? `${br(x / 1e3)} hilj. $` : `${Math.round(x)} $`)

export function NovacMec({ m }: { m: M }) {
  const pm = m.zadnji.polymarket
  const pre = m.niz.length > 1 ? m.prvi.polymarket : null
  const domacinFavorit = pm ? pm.domacin >= pm.gost : true
  const izUgla = (s: number) => (domacinFavorit ? s : 100 - s)

  const cena = (t: Trziste) => {
    if (!pm) return null
    if (t === 'pobednik') {
      const sada = izUgla(sansa(pm)), bilo = pre && izUgla(sansa(pre))
      const pomak = bilo === null ? 0 : Math.round(sada) - Math.round(bilo)
      return <><b>{ime(domacinFavorit ? m.domacin : m.gost)} {br(sada, 0)}%</b>{pomak !== 0 && <small>{pomak > 0 ? `+${pomak}` : `−${-pomak}`} od prvog preseka</small>}</>
    }
    const sada = pm[t], bilo = pre?.[t]
    if (sada === null) return null
    const oblik = (x: number) => (t === 'total' ? x.toFixed(1) : `${ime(x <= 0 ? m.domacin : m.gost)} ${linija(-Math.abs(x))}`)
    return <><b>{oblik(sada)}</b>{bilo != null && bilo !== sada && <small>bilo {oblik(bilo)}</small>}</>
  }

  return (
    <article className="mec novac">
      <div className="novac-vrh">
        <span className="sat">{sat(m.pocetak)}</span>
        <h3>{ime(m.domacin)} – {ime(m.gost)}</h3>
        {pm?.promet != null && <span className="promet"><b>{dolari(pm.promet)}</b> na Polymarketu</span>}
      </div>
      <div className="novac-telo">
        {TRZISTA.map((t) => {
          const u = m.zadnji.novac?.[t]
          const g = u ? gdeJeNovac(t, u, m) : null
          const c = cena(t)
          const znak = m.danMeca && g?.odstupa
          return (
            <div key={t} className={`trziste${znak ? ' znak' : ''}`}>
              <h4>{NAZIV[t]}</h4>
              <span className="cena">{c ?? <span className="nema">nema na Polymarketu</span>}</span>
              {g ? (
                <>
                  <span className="strana-novca">{g.strana}</span>
                  <Lenjir od={0} do={100} oznake={[{ vrednost: g.tiketi, opis: 'Tiketi', prazna: true }, { vrednost: g.novac, opis: 'Novac' }]} />
                  <span className="udeli"><b>{g.novac}%</b> novca, {g.tiketi}% tiketa</span>
                  {znak && <p>Novac je {znak.poena} poena iznad tiketa na {znak.strana}.</p>}
                </>
              ) : <span className="nema bez-novca">još nema podatka o novcu</span>}
            </div>
          )
        })}
        {m.niz.length > 1 && <Istorija m={m} />}
      </div>
    </article>
  )
}

function Istorija({ m }: { m: M }) {
  const u = (x: { novac: number } | null | undefined) => (x ? `${x.novac}%` : '')
  return (
    <details className="kao-tabela">
      <summary>Kako se menjalo ({m.niz.length} preseka)</summary>
      <div className="siroko">
        <table>
          <thead>
            <tr><th>Presek</th><th>{ime(m.domacin)} pobeđuje</th><th>Hendikep</th><th>Poeni</th><th>Novac na {ime(m.domacin)}</th><th>Uz hendikep</th><th>Novac na Više</th><th>Promet</th></tr>
          </thead>
          <tbody>
            {[...m.niz].reverse().map((p) => (
              <tr key={p.vreme}>
                <th scope="row">{kratkoVreme(p.vreme)}</th>
                <td>{p.polymarket && `${br(sansa(p.polymarket), 0)}%`}</td>
                <td>{p.polymarket?.hendikep != null && linija(p.polymarket.hendikep)}</td>
                <td>{p.polymarket?.total?.toFixed(1)}</td>
                <td>{u(p.novac?.pobednik)}</td><td>{u(p.novac?.hendikep)}</td><td>{u(p.novac?.total)}</td>
                <td>{p.polymarket?.promet != null && dolari(p.polymarket.promet)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </details>
  )
}
