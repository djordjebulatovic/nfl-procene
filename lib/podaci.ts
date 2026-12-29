import 'server-only'
import { existsSync, readdirSync, readFileSync } from 'node:fs'
import path from 'node:path'
import type { Kolo, NovacKolo, Situacija, Tip } from './tipovi'

const koren = path.join(process.cwd(), 'data')
const citaj = <T,>(ime: string): T => JSON.parse(readFileSync(path.join(koren, ime), 'utf8')) as T

export const dnevnik = () => citaj<{ azurirano: string; tipovi: Tip[] }>('dnevnik.json')

export const rezultati = () =>
  citaj<Record<string, { pocetak: string; domacin: number; gost: number }>>('rezultati.json')

export const provere = () =>
  citaj<{
    prag: number; pragKvota: number; napomena: string; situacije: Situacija[]
    tok: { napomena: string; redovi: [string, number, number, number][] }
    prviTd: { napomena: string; redovi: [number, number, number, number][] }
  }>('provere.json')

export const kolo = (ime: string) => citaj<Kolo>(`kola/${ime}.json`)

/** Kola koja imaju svoj fajl u data/kola (bez primera). */
export const kolaSaFajlom = () =>
  readdirSync(path.join(koren, 'kola'))
    .map((f) => Number(f.replace('.json', '')))
    .filter((n) => Number.isInteger(n))
    .sort((a, b) => a - b)

/** Sva kola: ona iz dnevnika i ona sa fajlom. */
export const svaKola = () =>
  [...new Set([...dnevnik().tipovi.map((t) => t.kolo), ...kolaSaFajlom()])].sort((a, b) => a - b)

/** Poslednje kolo za koje postoje preseci Polymarketa i novca. */
export const zadnjiNovac = (): NovacKolo | null => {
  const mapa = path.join(koren, 'novac')
  if (!existsSync(mapa)) return null
  const zadnje = readdirSync(mapa).map((f) => Number(f.replace('.json', ''))).filter(Number.isInteger).sort((a, b) => a - b).at(-1)
  return zadnje === undefined ? null : citaj<NovacKolo>(`novac/${zadnje}.json`)
}
