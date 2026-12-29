import { DnevnikTabela } from '@/komponente/DnevnikTabela'
import { dnevnik } from '@/lib/podaci'

export const metadata = { title: 'Dnevnik' }

export default function Dnevnik() {
  return <DnevnikTabela tipovi={dnevnik().tipovi} />
}
