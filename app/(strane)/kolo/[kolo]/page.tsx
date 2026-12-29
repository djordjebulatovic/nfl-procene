import Link from 'next/link'
import { notFound } from 'next/navigation'
import { Ishod } from '@/komponente/Ishod'
import { MecRed } from '@/komponente/MecRed'
import { dnevnik, kolaSaFajlom, kolo as ucitajKolo, provere, rezultati, svaKola } from '@/lib/podaci'
import { bilans, br, znak } from '@/lib/racun'
import { ime } from '@/lib/timovi'
import type { Mec, Tip } from '@/lib/tipovi'
import { datumDan, kratakDatum, sat } from '@/lib/vreme'

type P = { params: Promise<{ kolo: string }> }

export const dynamicParams = false
export const generateStaticParams = () => [...svaKola().map(String), 'primer'].map((kolo) => ({ kolo }))
export const generateMetadata = async ({ params }: P) => {
  const { kolo } = await params
  return { title: kolo === 'primer' ? 'Primer' : `Kolo ${kolo}` }
}

const poDanima = <T,>(lista: T[], kljuc: (x: T) => string) => {
  const m = new Map<string, T[]>()
  for (const x of lista) m.set(kljuc(x), [...(m.get(kljuc(x)) ?? []), x])
  return [...m]
}

export default async function Kolo({ params }: P) {
  const { kolo } = await params
  const primer = kolo === 'primer'
  if (!primer && !svaKola().includes(Number(kolo))) notFound()
  const saFajlom = primer || kolaSaFajlom().includes(Number(kolo))
  const tipovi = primer ? [] : dnevnik().tipovi.filter((t) => t.kolo === Number(kolo))

  return (
    <>
      <nav className="kola" aria-label="Kola">
        {svaKola().reverse().map((k) => (
          <Link key={k} href={`/kolo/${k}`} aria-current={String(k) === kolo ? 'page' : undefined}>{k}</Link>
        ))}
      </nav>
      {saFajlom ? <SaProcenama kolo={kolo} primer={primer} /> : <IzDnevnika kolo={Number(kolo)} tipovi={tipovi} />}
    </>
  )
}

function SaProcenama({ kolo, primer }: { kolo: string; primer: boolean }) {
  const k = ucitajKolo(kolo)
  const td = provere().prviTd.redovi
  const saProcenom = k.mecevi.filter((m) => m.procene.length)
  const uPripremi = k.mecevi.find((m) => m.status === 'priprema')
  const izabranih = k.mecevi.flatMap((m) => m.procene).filter((p) => p.izabrana).length
  return (
    <>
      <div className="naslov">
        <h1>{k.naslov}</h1>
        {primer ? (
          <p className="obavestenje">Ovo je primer sa izmišljenim brojevima, da se vidi kako izgleda popunjen meč. Ne ulazi u merenje.</p>
        ) : saProcenom.length ? (
          <p>{saProcenom.length} od {k.mecevi.length} mečeva ima procene, izabrano je {izabranih}.</p>
        ) : (
          <p>Još nema procena sa procentom.{uPripremi && ` U pripremi je ${ime(uPripremi.domacin)} – ${ime(uPripremi.gost)}.`} <Link href="/kolo/primer">Pogledaj primer popunjenog meča</Link></p>
        )}
      </div>
      {poDanima(k.mecevi, (m: Mec) => datumDan(m.pocetak)).map(([dan, mecevi]) => (
        <section key={dan} className="dan">
          <h2>{dan}</h2>
          {mecevi.map((m) => <MecRed key={m.id} mec={m} tdRedovi={td} otvoren={primer || m.status === 'priprema' || m.status === 'spremno'} />)}
        </section>
      ))}
      {k.linije && <p className="izvor">Linije su američke ({k.linije.izvor}), stanje {kratakDatum(k.linije.datum)} BB linija se vidi kad je upišemo.</p>}
    </>
  )
}

function IzDnevnika({ kolo, tipovi }: { kolo: number; tipovi: Tip[] }) {
  const b = bilans(tipovi)
  const r = rezultati()
  const mecevi = poDanima(tipovi, (t) => `${t.kolo}-${t.domacin}-${t.gost}`)
    .map(([k, t]) => ({ k, t, rez: r[k] }))
    .sort((a, z) => (a.rez?.pocetak ?? '').localeCompare(z.rez?.pocetak ?? ''))
  return (
    <>
      <div className="naslov">
        <h1>Kolo {kolo}</h1>
        <p>{b.w} dobijenih, {b.l} izgubljenih, {znak(b.jedinice)} jedinica. Tada još nismo beležili procente uz tipove.</p>
      </div>
      {poDanima(mecevi, (m) => (m.rez ? datumDan(m.rez.pocetak) : 'Bez datuma')).map(([dan, lista]) => (
        <section key={dan} className="dan">
          <h2>{dan}</h2>
          {lista.map(({ k, t, rez }) => (
            <article key={k} className="mec prosli">
              <div className="mec-vrh">
                <span className="sat">{rez ? sat(rez.pocetak) : ''}</span>
                <h3>{ime(t[0].domacin)} – {ime(t[0].gost)}</h3>
                {rez && <span className="rezultat">{rez.domacin}:{rez.gost}</span>}
              </div>
              <ul className="tipovi">
                {t.map((x) => (
                  <li key={x.id}>
                    <Ishod ishod={x.ishod} />
                    <span className="tip">{x.tip}</span>
                    <span className="kvota">{x.kvota.toFixed(2)}</span>
                    {x.napomena && <span className="napomena">{x.napomena}</span>}
                  </li>
                ))}
              </ul>
            </article>
          ))}
        </section>
      ))}
      <p className="izvor">Prosečna kvota {b.kvota.toFixed(2)}, prag za nulu {br(b.prag)}%.</p>
    </>
  )
}
