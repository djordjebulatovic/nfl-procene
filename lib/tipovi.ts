export type Ishod = 'W' | 'L' | null

export type Tip = {
  id: string; kolo: number; red: number; domacin: string; gost: string; tip: string
  trziste: string; vrsta: string | null; smer: 'Manje' | 'Više' | null
  snaga: string; izvor: string | null; kvota: number; kvotaPrava: boolean | null
  ishod: Ishod; rezultat: string | null; napomena: string | null
  uslov: string | null; uslovIspunjen: string | null; zatvaranje: string | null
}

export type Tok = 'mnogo' | 'malo' | 'oba'

export type Procena = {
  id: string; tip: string; trziste: string; kvota: number | null; kvotaPrava: boolean
  procenat: number; tok: Tok; zasto: string; uslov: string | null
  izabrana: boolean; ishod: Ishod; ostvareno: string | null
}

export type Mec = {
  id: string; pocetak: string; domacin: string; gost: string
  linijaSad: { hendikep: number; total: number } | null
  linijaBb: { hendikep: number; h1: number; h2: number; total: number; manje: number; vise: number; vreme: string } | null
  status: 'ceka' | 'priprema' | 'spremno' | 'zavrseno'
  priprema: string | null
  kandidati: string[]
  tokovi: { mnogo: { sansa: number; razlog: string }; malo: { sansa: number; razlog: string } } | null
  procene: Procena[]
  provere: { sharp: string | null; polymarket: string | null; sudija: string | null }
  rezultat: string | null
}

export type Kolo = {
  kolo: number | string; naslov: string; primer?: boolean
  linije: { izvor: string; datum: string } | null
  mecevi: Mec[]
}

export type Situacija = { naziv: string; s2025: [number, number]; s2026: [number, number]; status: 'papir' | 'podatak' | 'ne' }
