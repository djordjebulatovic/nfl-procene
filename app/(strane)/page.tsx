import { redirect } from 'next/navigation'
import { kolaSaFajlom } from '@/lib/podaci'

export default function Pocetna() {
  redirect(`/kolo/${kolaSaFajlom().at(-1)}`)
}
