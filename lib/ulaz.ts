import { createHmac, timingSafeEqual } from 'node:crypto'

export const KOLACIC = 'ulaz'

export const potpis = (lozinka: string) => createHmac('sha256', lozinka).update('nfl-procene').digest('hex')

export function isto(a: string, b: string) {
  const x = createHmac('sha256', 'poredjenje').update(a).digest()
  const y = createHmac('sha256', 'poredjenje').update(b).digest()
  return timingSafeEqual(x, y)
}
