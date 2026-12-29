import type { Ishod } from './tipovi'

/** Koliko procenata tipova mora da prođe da bi kvota bila na nuli. */
export const prag = (kvota: number) => 100 / kvota

/** Igra se samo ako je procena bar ovoliko poena iznad praga. */
export const REZERVA = 2

export type Stavka = { kvota: number; ishod: Ishod }

export function bilans(stavke: Stavka[]) {
  const reseni = stavke.filter((s) => s.ishod)
  const w = reseni.filter((s) => s.ishod === 'W').length
  const n = reseni.length
  const jedinice = reseni.reduce((z, s) => z + (s.ishod === 'W' ? s.kvota - 1 : -1), 0)
  const kvota = n ? reseni.reduce((z, s) => z + s.kvota, 0) / n : 0
  return { w, l: n - w, n, jedinice, kvota, procenat: n ? (100 * w) / n : 0, prag: n ? prag(kvota) : 0 }
}

/** Wilsonov raspon od 95%: gde se verovatno nalazi stvarni procenat. */
export function raspon(w: number, n: number): [number, number] {
  if (!n) return [0, 100]
  const z = 1.96, p = w / n, d = 1 + (z * z) / n
  const s = (p + (z * z) / (2 * n)) / d
  const o = (z * Math.sqrt((p * (1 - p)) / n + (z * z) / (4 * n * n))) / d
  return [100 * (s - o), 100 * (s + o)]
}

/** Šansa za prvi TD, po veličini hendikepa. */
export function prviTd(hendikepDomacina: number, redovi: [number, number, number, number][]) {
  const h = Math.abs(hendikepDomacina)
  const red = redovi.find(([od, do_]) => h >= od && h <= do_) ?? redovi[redovi.length - 1]
  return h === 0 ? null : { favoritJeDomacin: hendikepDomacina < 0, sansa: red[2], pobeda4: red[3] }
}

export const br = (x: number, d = 1) => x.toFixed(d).replace('.', ',')
export const znak = (x: number, d = 2) => (x < 0 ? '−' : '+') + br(Math.abs(x), d)
export const linija = (x: number) => (x === 0 ? '0' : (x < 0 ? '−' : '+') + Math.abs(x).toFixed(1))
