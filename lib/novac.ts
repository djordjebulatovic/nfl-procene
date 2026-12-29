import { linija } from './racun'
import { ime } from './timovi'
import type { NovacKolo, NovacMec, Udeo } from './tipovi'

/** Naš znak: udeo novca bar ovoliko poena iznad udela tiketa, na dan meča. */
export const ODSTUPANJE = 15
const DAN = 24 * 3600 * 1000

export type Trziste = 'pobednik' | 'hendikep' | 'total'
export const NAZIV: Record<Trziste, string> = { pobednik: 'Pobednik', hendikep: 'Hendikep', total: 'Ukupno poena' }

/** Polymarket cene dve strane u zbiru prelaze 100, zato se svode na 100. */
export const sansa = (p: NonNullable<NovacMec['polymarket']>) => (100 * p.domacin) / (p.domacin + p.gost)

/** Ime strane na koju se kladi: tim, tim sa hendikepom, ili Više i Manje. */
function strana(t: Trziste, u: Udeo, domacinIliVise: boolean, tim: { domacin: string; gost: string }) {
  if (t === 'total') return `${domacinIliVise ? 'Više' : 'Manje'} ${u.linija!.toFixed(1)}`
  const naziv = ime(domacinIliVise ? tim.domacin : tim.gost)
  return t === 'hendikep' ? `${naziv} ${linija(domacinIliVise ? u.linija! : -u.linija!)}` : naziv
}

/** Strana sa više novca, i strana na kojoj je novac iznad tiketa. */
export function gdeJeNovac(t: Trziste, u: Udeo, tim: { domacin: string; gost: string }) {
  const vise = u.novac >= 50
  const razlika = u.novac - u.tiketi
  return {
    strana: strana(t, u, vise, tim),
    novac: vise ? u.novac : 100 - u.novac,
    tiketi: vise ? u.tiketi : 100 - u.tiketi,
    odstupa: Math.abs(razlika) >= ODSTUPANJE ? { strana: strana(t, u, razlika > 0, tim), poena: Math.abs(razlika) } : null,
  }
}

/** Za svaki meč poslednji presek u kom ga ima, i prvi radi poređenja. */
export function poMecevima(k: NovacKolo) {
  return Object.entries(k.mecevi)
    .map(([id, tim]) => {
      const niz = k.preseci.filter((p) => p.mecevi[id]).map((p) => ({ vreme: p.vreme, ...p.mecevi[id] }))
      const zadnji = niz[niz.length - 1]
      return { id, ...tim, niz, prvi: niz[0], zadnji, danMeca: Date.parse(tim.pocetak) - Date.parse(zadnji.vreme) <= DAN }
    })
    .sort((a, b) => a.pocetak.localeCompare(b.pocetak))
}

export const nazivKola = (k: number) => (k <= 18 ? `Kolo ${k}` : ['Wild card', 'Divizijsko kolo', 'Finale konferencija', 'Super Bowl'][k - 19])
