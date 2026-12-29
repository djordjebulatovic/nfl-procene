import { REZERVA, br, linija, prag, prviTd } from '@/lib/racun'
import { ime } from '@/lib/timovi'
import type { Mec, Procena } from '@/lib/tipovi'
import { sat } from '@/lib/vreme'
import { Ishod } from './Ishod'
import { Lenjir } from './Lenjir'

const TOK = { mnogo: 'Važi samo uz mnogo poena.', malo: 'Važi samo uz malo poena.', oba: 'Procenat računa oba toka.' } as const

export function MecRed({ mec, tdRedovi, otvoren }: { mec: Mec; tdRedovi: [number, number, number, number][]; otvoren: boolean }) {
  const l = mec.linijaBb ?? mec.linijaSad
  const izabrana = mec.procene.find((p) => p.izabrana)
  const ostale = mec.procene.filter((p) => !p.izabrana)
  const td = l && prviTd(l.hendikep, tdRedovi)
  const favorit = td && ime(td.favoritJeDomacin ? mec.domacin : mec.gost)
  const provere = [['Sharp novac', mec.provere.sharp], ['Polymarket', mec.provere.polymarket], ['Sudija', mec.provere.sudija]].filter((x) => x[1])

  return (
    <details className="mec" open={otvoren}>
      <summary className="mec-vrh">
        <span className="sat">{sat(mec.pocetak)}</span>
        <h3>{ime(mec.domacin)} – {ime(mec.gost)}</h3>
        {mec.rezultat ? <span className="rezultat">{mec.rezultat}</span> : l && (
          <span className="linije">
            <span><b>{linija(l.hendikep)}</b> hendikep</span>
            <span><b>{l.total.toFixed(1)}</b> poena</span>
          </span>
        )}
        <span className="stanje">
          {izabrana ? <><b>{izabrana.tip}</b> {izabrana.ishod && <Ishod ishod={izabrana.ishod} />}</> : mec.procene.length ? 'Preskačemo' : mec.status === 'priprema' ? 'U pripremi' : 'Bez procena'}
        </span>
      </summary>

      <div className="mec-telo">
        {mec.priprema && <p className="priprema">{mec.priprema}</p>}
        {mec.kandidati.length > 0 && !mec.procene.length && (
          <p><b>Kandidat:</b> {mec.kandidati.join('. ')}.</p>
        )}

        {mec.procene.length > 0 && (
          <div className="procene">
            {izabrana && <ProcenaRed p={izabrana} />}
            {ostale.map((p) => <ProcenaRed key={p.id} p={p} />)}
          </div>
        )}

        <div className="uz-mec">
          {mec.tokovi && (
            <section>
              <h4>Tok meča</h4>
              <Tokovi tokovi={mec.tokovi} />
            </section>
          )}
          {td && (
            <section>
              <h4>Prvi TD</h4>
              <p>{favorit} ga daje u {td.sansa}% ovakvih mečeva, a daje ga i pobedi za 4 ili više u {td.pobeda4}%.</p>
            </section>
          )}
          {provere.length > 0 && (
            <section>
              <h4>Provere</h4>
              <dl>{provere.map(([n, t]) => <div key={n}><dt>{n}</dt><dd>{t}</dd></div>)}</dl>
            </section>
          )}
        </div>
      </div>
    </details>
  )
}

function ProcenaRed({ p }: { p: Procena }) {
  const nula = p.kvota ? prag(p.kvota) : null
  const granica = nula ? nula + REZERVA : null
  const fali = granica ? p.procenat - granica : null
  return (
    <article className={`procena${p.izabrana ? ' izabrana' : ''}`}>
      <div className="procena-vrh">
        <h4>{p.tip}</h4>
        <span className="oznaka">{p.izabrana ? 'Igramo' : 'Na papiru'}</span>
        {p.ishod && <Ishod ishod={p.ishod} />}
      </div>
      <div className="procena-broj">
        <span className="procenat">{br(p.procenat, 0)}%</span>
        <span>
          {p.kvota ? <>kvota <b>{p.kvota.toFixed(2)}</b>{!p.kvotaPrava && ' (pretpostavka)'}</> : 'kvota još nije poznata'}
          {granica && <>, za igru treba <b>{br(granica)}%</b></>}
        </span>
      </div>
      {granica && <Lenjir od={40} do={70} brojevi granica={granica} granicaOpis="Za igru treba" oznake={[{ vrednost: p.procenat, opis: 'Procena' }]} />}
      <p>
        {p.zasto} {TOK[p.tok]}
        {fali !== null && fali < 0 && ` Fali ${br(-fali)} poena do granice.`}
        {p.uslov && <> <b>Uslov:</b> {p.uslov}.</>}
        {p.ostvareno && <> <b>Ostvareno:</b> {p.ostvareno}.</>}
      </p>
    </article>
  )
}

function Tokovi({ tokovi }: { tokovi: NonNullable<Mec['tokovi']> }) {
  const sredina = 100 - tokovi.mnogo.sansa - tokovi.malo.sansa
  return (
    <>
      <div className="traka" role="img" aria-label={`Malo poena ${tokovi.malo.sansa}%, oko linije ${sredina}%, mnogo poena ${tokovi.mnogo.sansa}%`}>
        <i style={{ flexGrow: tokovi.malo.sansa }} className="malo" />
        <i style={{ flexGrow: sredina }} className="sredina" />
        <i style={{ flexGrow: tokovi.mnogo.sansa }} className="mnogo" />
      </div>
      <dl className="tokovi">
        <div><dt><i className="kljuc malo" />Malo poena, {tokovi.malo.sansa}%</dt><dd>{tokovi.malo.razlog}</dd></div>
        <div><dt><i className="kljuc sredina" />Oko linije, {sredina}%</dt></div>
        <div><dt><i className="kljuc mnogo" />Mnogo poena, {tokovi.mnogo.sansa}%</dt><dd>{tokovi.mnogo.razlog}</dd></div>
      </dl>
    </>
  )
}
