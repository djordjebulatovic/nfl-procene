'use client'

import { useActionState } from 'react'
import { prijavi } from './akcije'

export function Forma() {
  const [greska, akcija, radi] = useActionState(prijavi, null)
  return (
    <form action={akcija} className="prijava-forma">
      <label htmlFor="lozinka">Lozinka</label>
      <input id="lozinka" name="lozinka" type="password" autoComplete="current-password" required autoFocus
        aria-invalid={greska ? true : undefined} aria-describedby={greska ? 'greska' : undefined} />
      <button disabled={radi}>{radi ? 'Proveravam' : 'Uđi'}</button>
      {greska && <p id="greska" role="alert">{greska}</p>}
    </form>
  )
}
