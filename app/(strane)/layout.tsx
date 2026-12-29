import { Navigacija } from '@/komponente/Navigacija'
import { dnevnik, kolaSaFajlom } from '@/lib/podaci'
import { kratakDatum } from '@/lib/vreme'
import { odjavi } from '../prijava/akcije'

export default function Okvir({ children }: { children: React.ReactNode }) {
  return (
    <>
      <header className="vrh">
        <div className="vrh-unutra">
          <span className="naziv">Naše procene</span>
          <Navigacija zadnjeKolo={kolaSaFajlom().at(-1)!} />
          <form action={odjavi}><button className="odjava">Odjavi se</button></form>
        </div>
      </header>
      <main className="strana">{children}</main>
      <footer className="dno">Podaci upisani {kratakDatum(dnevnik().azurirano)} Procene nisu garancija ishoda.</footer>
    </>
  )
}
