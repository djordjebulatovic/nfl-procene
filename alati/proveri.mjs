// Proverava podatke pre objave. Ako nešto nije u redu, objava se zaustavlja i ostaje stara verzija.
import { existsSync, readdirSync, readFileSync } from 'node:fs'

const greske = []
const trazi = (uslov, poruka) => uslov || greske.push(poruka)
const citaj = (put) => {
  try { return JSON.parse(readFileSync(put, 'utf8')) } catch (e) { greske.push(`${put}: ne može da se pročita (${e.message})`); return null }
}
const ishodi = ['W', 'L', null]

const d = citaj('data/dnevnik.json')
if (d) {
  const id = new Set()
  for (const t of d.tipovi) {
    const g = `dnevnik ${t.id}`
    trazi(!id.has(t.id), `${g}: id se ponavlja`); id.add(t.id)
    trazi(t.kvota > 1 && t.kvota < 50, `${g}: kvota ${t.kvota}`)
    trazi(ishodi.includes(t.ishod), `${g}: ishod mora biti W, L ili null`)
    trazi(Number.isInteger(t.kolo) && t.tip && t.domacin && t.gost, `${g}: fali kolo, tip ili tim`)
  }
}

for (const f of readdirSync('data/kola')) {
  const k = citaj(`data/kola/${f}`)
  if (!k) continue
  for (const m of k.mecevi) {
    const g = `${f} ${m.id}`
    trazi(!Number.isNaN(Date.parse(m.pocetak)) && /[+Z]/.test(m.pocetak.slice(10)), `${g}: početak mora imati datum, sat i zonu`)
    trazi(m.procene.filter((p) => p.izabrana).length <= 1, `${g}: izabrana sme biti samo jedna procena`)
    if (m.tokovi) trazi(m.tokovi.mnogo.sansa + m.tokovi.malo.sansa <= 100, `${g}: šanse za tokove prelaze 100`)
    for (const p of m.procene) {
      trazi(p.procenat > 0 && p.procenat < 100, `${g} ${p.id}: procenat ${p.procenat}`)
      trazi(p.kvota === null || p.kvota > 1, `${g} ${p.id}: kvota ${p.kvota}`)
      trazi(ishodi.includes(p.ishod), `${g} ${p.id}: ishod mora biti W, L ili null`)
      if (p.izabrana && p.kvota) trazi(p.procenat >= 100 / p.kvota + 2, `${g} ${p.id}: izabrana, a nije 2 poena iznad praga`)
    }
  }
}
for (const f of existsSync('data/novac') ? readdirSync('data/novac') : []) {
  const k = citaj(`data/novac/${f}`)
  if (!k) continue
  let pre = 0
  for (const p of k.preseci) {
    const t = Date.parse(p.vreme)
    trazi(t > pre, `novac/${f} ${p.vreme}: preseci moraju ići po vremenu`); pre = t
    for (const [id, m] of Object.entries(p.mecevi)) {
      const g = `novac/${f} ${p.vreme} ${id}`
      trazi(k.mecevi[id], `${g}: meč nije na spisku`)
      for (const u of Object.values(m.novac ?? {})) trazi(!u || (u.novac >= 0 && u.novac <= 100 && u.tiketi >= 0 && u.tiketi <= 100), `${g}: udeo van opsega`)
      if (m.polymarket) trazi(m.polymarket.domacin + m.polymarket.gost >= 94 && m.polymarket.domacin + m.polymarket.gost <= 110, `${g}: Polymarket cene`)
    }
  }
}
citaj('data/provere.json'); citaj('data/rezultati.json')

if (greske.length) { console.error(`Greške u podacima (${greske.length}):\n- ${greske.join('\n- ')}`); process.exit(1) }
console.log('Podaci su u redu.')
