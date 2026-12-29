const zona = 'Europe/Belgrade'
const DANI = ['nedelja', 'ponedeljak', 'utorak', 'sreda', 'četvrtak', 'petak', 'subota']

const delovi = (iso: string) => {
  const p = Object.fromEntries(
    new Intl.DateTimeFormat('en-GB', { timeZone: zona, year: 'numeric', month: 'numeric', day: 'numeric', hour: '2-digit', minute: '2-digit', hour12: false })
      .formatToParts(new Date(iso)).map((x) => [x.type, x.value]),
  )
  const dan = new Date(Date.UTC(+p.year, +p.month - 1, +p.day)).getUTCDay()
  return { dan: DANI[dan], datum: `${+p.day}.${+p.month}.`, sat: `${p.hour}:${p.minute}` }
}

export const sat = (iso: string) => delovi(iso).sat
export const datumDan = (iso: string) => {
  const d = delovi(iso)
  return `${d.dan[0].toUpperCase()}${d.dan.slice(1)} ${d.datum}`
}
export const kratakDatum = (iso: string) => {
  const [g, m, d] = iso.split('-').map(Number)
  return `${d}.${m}.${g}.`
}

/** Na primer „30.12. u 12:41“ */
export const kratkoVreme = (iso: string) => {
  const d = delovi(iso)
  return `${d.datum} u ${d.sat}`
}
