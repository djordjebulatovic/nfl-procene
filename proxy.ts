import { NextResponse, type NextRequest } from 'next/server'
import { KOLACIC, isto, potpis } from '@/lib/ulaz'

/** Bez lozinke se ne vidi ništa osim strane za prijavu. */
export function proxy(zahtev: NextRequest) {
  const lozinka = process.env.LOZINKA
  const kolacic = zahtev.cookies.get(KOLACIC)?.value
  if (lozinka && kolacic && isto(kolacic, potpis(lozinka))) return NextResponse.next()

  const cilj = zahtev.nextUrl.clone()
  cilj.pathname = '/prijava'
  cilj.search = ''
  return NextResponse.redirect(cilj)
}

export const config = { matcher: ['/((?!prijava|_next/static|icon.svg).*)'] }
