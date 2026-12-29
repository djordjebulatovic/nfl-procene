'use server'

import { cookies } from 'next/headers'
import { redirect } from 'next/navigation'
import { KOLACIC, isto, potpis } from '@/lib/ulaz'

export async function prijavi(_: string | null, forma: FormData): Promise<string | null> {
  const lozinka = process.env.LOZINKA
  if (!lozinka) return 'Lozinka nije podešena. Dodaj promenljivu LOZINKA u podešavanjima projekta na Vercelu, pa ponovo objavi stranicu.'
  if (!isto(String(forma.get('lozinka') ?? ''), lozinka)) {
    await new Promise((r) => setTimeout(r, 800))
    return 'Lozinka nije tačna. Pokušaj ponovo.'
  }
  ;(await cookies()).set(KOLACIC, potpis(lozinka), {
    httpOnly: true, sameSite: 'lax', secure: process.env.NODE_ENV === 'production', path: '/', maxAge: 60 * 60 * 24 * 90,
  })
  redirect('/')
}

export async function odjavi() {
  ;(await cookies()).delete(KOLACIC)
  redirect('/prijava')
}
