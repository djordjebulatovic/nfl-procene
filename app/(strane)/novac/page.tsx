import { NovacMec } from '@/komponente/NovacMec'
import { gdeJeNovac, nazivKola, ODSTUPANJE, poMecevima, type Trziste } from '@/lib/novac'
import { zadnjiNovac } from '@/lib/podaci'
import { ime } from '@/lib/timovi'
import { datumDan, kratkoVreme } from '@/lib/vreme'

export const metadata = { title: 'Novac' }

export default function Novac() {
  const k = zadnjiNovac()
  if (!k) return <div className="naslov"><h1>Novac</h1><p>Još nema nijednog preseka.</p></div>
  const mecevi = poMecevima(k)
  const zadnji = k.preseci[k.preseci.length - 1]
  const dani = [...new Set(mecevi.map((m) => datumDan(m.pocetak)))]
  const znakovi = mecevi.filter((m) => m.danMeca).flatMap((m) =>
    (['pobednik', 'hendikep', 'total'] as Trziste[]).flatMap((t) => {
      const u = m.zadnji.novac?.[t]
      const o = u && gdeJeNovac(t, u, m).odstupa
      return o ? [{ id: `${m.id}-${t}`, mec: `${ime(m.domacin)} – ${ime(m.gost)}`, pobednik: t === 'pobednik', ...o }] : []
    }))

  return (
    <>
      <div className="naslov">
        <h1>Novac, {nazivKola(k.kolo).toLowerCase()}</h1>
        <p>Presek od {kratkoVreme(zadnji.vreme)}. Pokazuje šta kaže Polymarket i gde ide novac u američkoj kladionici.</p>
      </div>

      {znakovi.length > 0 ? (
        <section className="znakovi">
          <h2>Novac odudara od tiketa</h2>
          <ul>{znakovi.map((z) => <li key={z.id}><b>{z.strana}</b>{z.pobednik && ' pobeđuje'}, {z.poena} poena više novca nego tiketa <span className="napomena">{z.mec}</span></li>)}</ul>
          <p className="napomena">Ovo je potvrda za našu procenu, a nije tip samo po sebi.</p>
        </section>
      ) : (
        <p className="prazno">Razliku od {ODSTUPANJE} i više poena između novca i tiketa označavamo tek na dan meča. Ranije je uplaćeno malo, pa jedan veliki tiket pomeri ceo procenat.</p>
      )}

      <p className="legenda"><span><i className="lopta" />udeo novca</span><span><i className="lopta prazna" />udeo tiketa</span></p>

      {dani.map((dan) => (
        <section key={dan} className="dan">
          <h2>{dan}</h2>
          <div className="novac-telo zaglavlje" aria-hidden><div className="trziste"><span /><span>Polymarket</span><span>Više novca je na</span></div></div>
          {mecevi.filter((m) => datumDan(m.pocetak) === dan).map((m) => <NovacMec key={m.id} m={m} />)}
        </section>
      ))}

      <p className="izvor">
        Promet je ukupan iznos na svim tržištima tog meča na Polymarketu, bez podele po stranama. Udeo novca i tiketa je iz jedne američke kladionice koju izvor (cleatz.com) ne imenuje.
        {zadnji.izvori.polymarket && ` Polymarket stanje: ${kratkoVreme(zadnji.izvori.polymarket)}.`}
        {zadnji.izvori.novac && ` Novac: ${kratkoVreme(zadnji.izvori.novac)}.`}
      </p>
    </>
  )
}
