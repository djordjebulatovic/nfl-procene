// Dodaje jedan presek Polymarketa i novca u data/novac/{kolo}.json.
// Upotreba: node alati/presek.mjs ulaz.json   (oblik ulaza je opisan u README.md)
import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'

const TIMOVI = 'ARI ATL BAL BUF CAR CHI CIN CLE DAL DEN DET GB HOU IND JAX KC LV LAC LA MIA MIN NE NO NYG NYJ PHI PIT SF SEA TB TEN WAS'.split(' ')
const ulaz = JSON.parse(readFileSync(process.argv[2], 'utf8'))
const greske = [], upozorenja = []
const trazi = (uslov, poruka) => uslov || greske.push(poruka)
const uOpsegu = (v, a, b) => typeof v === 'number' && v >= a && v <= b
const datum = (v) => typeof v === 'string' && !Number.isNaN(Date.parse(v)) && /[+Z-]/.test(v.slice(16))

trazi(Number.isInteger(ulaz.kolo) && ulaz.kolo >= 1 && ulaz.kolo <= 22, `kolo ${ulaz.kolo}`)
trazi(datum(ulaz.vreme), 'vreme preseka mora imati datum, sat i zonu')
const starost = (v) => (Date.parse(ulaz.vreme) - Date.parse(v)) / 36e5
for (const k of ['polymarket', 'novac']) {
  const v = ulaz.izvori?.[k]
  if (v) trazi(datum(v) && starost(v) > -1 && starost(v) < 18, `izvor ${k}: podatak je stariji od 18 sati ili nema ispravno vreme (${v})`)
}

const put = `data/novac/${ulaz.kolo}.json`
const fajl = existsSync(put) ? JSON.parse(readFileSync(put, 'utf8')) : { kolo: ulaz.kolo, mecevi: {}, preseci: [] }
const raspored = existsSync(`data/kola/${ulaz.kolo}.json`)
  ? Object.fromEntries(JSON.parse(readFileSync(`data/kola/${ulaz.kolo}.json`, 'utf8')).mecevi.map((m) => [m.id, m])) : null
const prethodni = fajl.preseci.at(-1)
const mecevi = {}

const udeo = (u, g, saLinijom) => {
  if (!u) return null
  trazi(uOpsegu(u.novac, 0, 100) && uOpsegu(u.tiketi, 0, 100), `${g}: novac i tiketi moraju biti od 0 do 100`)
  if (saLinijom) trazi(uOpsegu(u.linija, -30, 80), `${g}: linija ${u.linija}`)
  return { linija: saLinijom ? u.linija : null, novac: u.novac, tiketi: u.tiketi }
}

for (const m of ulaz.mecevi) {
  const id = `${m.domacin}-${m.gost}`.toLowerCase(), g = `${m.domacin}-${m.gost}`
  trazi(TIMOVI.includes(m.domacin) && TIMOVI.includes(m.gost), `${g}: nepoznat tim (Rams je LA, Washington je WAS)`)
  if (raspored) trazi(raspored[id], `${g}: nema ga u rasporedu kola ${ulaz.kolo}, proveri ko je domaćin`)
  trazi(!mecevi[id], `${g}: upisan dvaput`)
  const pocetak = raspored?.[id]?.pocetak ?? m.pocetak
  trazi(datum(pocetak), `${g}: početak mora imati datum, sat i zonu`)
  if (Date.parse(pocetak) <= Date.parse(ulaz.vreme)) { upozorenja.push(`${g}: meč je već počeo, preskačem`); continue }

  const p = m.polymarket
  if (p) {
    trazi(uOpsegu(p.domacin, 0, 100) && uOpsegu(p.gost, 0, 100) && uOpsegu(p.domacin + p.gost, 94, 110), `${g}: Polymarket cene ${p.domacin} i ${p.gost}`)
    trazi(p.promet == null || p.promet >= 0, `${g}: promet ${p.promet}`)
    if (p.total != null) trazi(uOpsegu(p.total, 25, 70), `${g}: total ${p.total}`)
    if (p.hendikep != null) {
      trazi(uOpsegu(p.hendikep, -30, 30), `${g}: hendikep ${p.hendikep}`)
      if (Math.abs(p.hendikep) >= 3) trazi((p.hendikep < 0) === (p.domacin > p.gost), `${g}: hendikep je iz ugla domaćina, minus znači da je domaćin favorit`)
    }
    const pre = prethodni?.mecevi[id]?.polymarket
    if (pre && Math.abs(pre.domacin - p.domacin) > 20) upozorenja.push(`${g}: Polymarket pomak ${pre.domacin} -> ${p.domacin}, proveri`)
    if (pre?.promet && p.promet != null && p.promet < pre.promet * 0.95) upozorenja.push(`${g}: promet je manji nego pre (${pre.promet} -> ${p.promet}), proveri`)
  }
  const n = m.novac
  if (n?.hendikep && p?.hendikep != null) trazi(Math.abs(n.hendikep.linija - p.hendikep) <= 5, `${g}: hendikep u novcu ${n.hendikep.linija}, a na Polymarketu ${p.hendikep}`)
  if (n?.total && p?.total != null) trazi(Math.abs(n.total.linija - p.total) <= 5, `${g}: total u novcu ${n.total.linija}, a na Polymarketu ${p.total}`)

  fajl.mecevi[id] = { domacin: m.domacin, gost: m.gost, pocetak }
  mecevi[id] = {
    polymarket: p ? { domacin: p.domacin, gost: p.gost, hendikep: p.hendikep ?? null, total: p.total ?? null, promet: p.promet ?? null } : null,
    novac: n ? { pobednik: udeo(n.pobednik, `${g} pobednik`), hendikep: udeo(n.hendikep, `${g} hendikep`, true), total: udeo(n.total, `${g} total`, true) } : null,
  }
}
trazi(Object.keys(mecevi).length, 'nema nijednog meča koji još nije počeo')
if (prethodni) trazi(Date.parse(prethodni.vreme) < Date.parse(ulaz.vreme), 'presek mora biti noviji od poslednjeg')

for (const u of upozorenja) console.warn(`Upozorenje: ${u}`)
if (greske.length) { console.error(`Presek nije upisan:\n- ${greske.join('\n- ')}`); process.exit(1) }
fajl.preseci.push({ vreme: ulaz.vreme, izvori: { polymarket: ulaz.izvori?.polymarket ?? null, novac: ulaz.izvori?.novac ?? null }, mecevi })
mkdirSync('data/novac', { recursive: true })
writeFileSync(put, `${JSON.stringify(fajl, null, 1)}\n`)
console.log(`${put}: presek ${fajl.preseci.length}, mečeva ${Object.keys(mecevi).length}, sa Polymarketom ${Object.values(mecevi).filter((x) => x.polymarket).length}, sa novcem ${Object.values(mecevi).filter((x) => x.novac).length}`)
