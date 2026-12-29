'use client'

import { useMemo, useState } from 'react'
import { bilans, br, znak } from '@/lib/racun'
import { ime } from '@/lib/timovi'
import type { Tip } from '@/lib/tipovi'
import { Ishod } from './Ishod'

const SVE = ''
const izborTrzista = (t: Tip) => (t.trziste === 'Igrač' ? `Igrač, ${t.vrsta}` : t.trziste)

export function DnevnikTabela({ tipovi }: { tipovi: Tip[] }) {
  const [f, setF] = useState({ kolo: SVE, trziste: SVE, smer: SVE, ishod: SVE, izvor: SVE, snaga: SVE, trazi: SVE })
  const promeni = (k: keyof typeof f) => (e: { target: { value: string } }) => setF((s) => ({ ...s, [k]: e.target.value }))

  const izbori = useMemo(() => ({
    kolo: [...new Set(tipovi.map((t) => String(t.kolo)))].reverse(),
    trziste: ['Svi igrači', ...[...new Set(tipovi.map(izborTrzista))].sort((a, b) => a.localeCompare(b, 'sr'))],
  }), [tipovi])

  const lista = useMemo(() => {
    const q = f.trazi.trim().toLocaleLowerCase('sr')
    return tipovi.filter((t) =>
      (!f.kolo || String(t.kolo) === f.kolo) &&
      (!f.trziste || (f.trziste === 'Svi igrači' ? t.trziste === 'Igrač' : izborTrzista(t) === f.trziste)) &&
      (!f.smer || t.smer === f.smer) &&
      (!f.ishod || (f.ishod === 'ceka' ? !t.ishod : t.ishod === f.ishod)) &&
      (!f.izvor || (f.izvor === 'sharp' ? !!t.izvor?.includes('S') : t.izvor === f.izvor)) &&
      (!f.snaga || t.snaga === f.snaga) &&
      (!q || `${t.tip} ${ime(t.domacin)} ${ime(t.gost)} ${t.napomena ?? ''}`.toLocaleLowerCase('sr').includes(q)),
    ).reverse()
  }, [tipovi, f])

  const b = bilans(lista)
  const filtrirano = Object.values(f).some(Boolean)

  return (
    <>
      <div className="naslov">
        <h1>Dnevnik</h1>
        <p aria-live="polite">
          {b.n ? <>
            {b.w} dobijenih i {b.l} izgubljenih, to je <b>{br(b.procenat)}%</b>. Prosečna kvota {b.kvota.toFixed(2)} traži {br(b.prag)}%, pa je bilans <b>{znak(b.jedinice)}</b> jedinica.
          </> : 'Nema završenih tipova za ovaj izbor.'}
        </p>
      </div>

      <div className="filteri">
        <Izbor naziv="Kolo" v={f.kolo} na={promeni('kolo')} opcije={izbori.kolo.map((k) => [k, k])} />
        <Izbor naziv="Tržište" v={f.trziste} na={promeni('trziste')} opcije={izbori.trziste.map((k) => [k, k])} />
        <Izbor naziv="Smer" v={f.smer} na={promeni('smer')} opcije={[['Manje', 'Manje'], ['Više', 'Više']]} />
        <Izbor naziv="Ishod" v={f.ishod} na={promeni('ishod')} opcije={[['W', 'Dobijeni'], ['L', 'Izgubljeni'], ['ceka', 'Čekaju']]} />
        <Izbor naziv="Izvor" v={f.izvor} na={promeni('izvor')} opcije={[['F', 'Fudbal'], ['sharp', 'Sharp']]} />
        <Izbor naziv="Snaga" v={f.snaga} na={promeni('snaga')} opcije={[['jak', 'Jak'], ['srednji', 'Srednji']]} />
        <label className="polje trazi"><span>Traži</span><input type="search" value={f.trazi} onChange={promeni('trazi')} placeholder="Igrač ili tim" /></label>
        {filtrirano && <button type="button" className="ponisti" onClick={() => setF({ kolo: SVE, trziste: SVE, smer: SVE, ishod: SVE, izvor: SVE, snaga: SVE, trazi: SVE })}>Poništi izbor</button>}
      </div>

      {lista.length ? (
        <table className="dnevnik">
          <thead><tr><th>Kolo</th><th>Meč</th><th>Tip</th><th className="broj">Kvota</th><th>Rezultat</th><th>Ishod</th></tr></thead>
          <tbody>
            {lista.map((t) => (
              <tr key={t.id}>
                <td className="d-kolo">{t.kolo}</td>
                <td className="d-mec">{ime(t.domacin)} – {ime(t.gost)}</td>
                <td className="d-tip"><b>{t.tip}</b>{t.napomena && <span className="napomena">{t.napomena}</span>}</td>
                <td className="d-kvota broj" title={t.kvotaPrava === false ? 'Pretpostavljena kvota' : undefined}>{t.kvota.toFixed(2)}{t.kvotaPrava === false && <span className="napomena">pretpostavka</span>}</td>
                <td className="d-rez">{t.rezultat ?? ''}</td>
                <td className="d-ishod"><Ishod ishod={t.ishod} /></td>
              </tr>
            ))}
          </tbody>
        </table>
      ) : <p className="prazno">Nijedan tip ne odgovara izboru. Promeni filter ili ga poništi.</p>}
    </>
  )
}

function Izbor({ naziv, v, na, opcije }: { naziv: string; v: string; na: (e: { target: { value: string } }) => void; opcije: [string, string][] }) {
  return (
    <label className="polje"><span>{naziv}</span>
      <select value={v} onChange={na}><option value="">Sve</option>{opcije.map(([a, b]) => <option key={a} value={a}>{b}</option>)}</select>
    </label>
  )
}
