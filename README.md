# Naše procene

Stranica za praćenje NFL procena: **Kolo**, **Novac**, **Dnevnik** i **Merenje**. Next.js, bez baze. Svi podaci su u folderu `data/`.

## Pokretanje na računaru

```bash
npm install
echo "LOZINKA=izaberi-lozinku" > .env.local
npm run dev
```

## Vercel

1. Stavi projekat u **privatan** GitHub repo.
2. Na Vercelu izaberi Add New, Project, pa taj repo. Podešavanja ostaju kako ih Vercel predloži.
3. Pre objave dodaj promenljivu `LOZINKA` u Environment Variables. Bez nje niko ne može da uđe.
4. Svaki novi commit u repo sam objavljuje novu verziju.

Ako promeniš lozinku, ponovo objavi projekat. Svi se tada ponovo prijavljuju.

## Podaci

| Fajl | Šta je unutra |
|---|---|
| `data/dnevnik.json` | svi odigrani tipovi |
| `data/kola/17.json` | mečevi jednog kola, tokovi i procene sa procentom |
| `data/kola/primer.json` | izmišljen popunjen meč, ne ulazi u merenje |
| `data/provere.json` | situacije proverene na obe sezone, tok meča, prvi TD |
| `data/rezultati.json` | rezultati i termini odigranih mečeva |
| `data/novac/17.json` | dnevni preseci: Polymarket, udeo novca i tiketa |

Novo kolo je novi fajl u `data/kola/`, na primer `18.json`. Stranica ga sama prikaže.

Pre svake objave `npm run proveri` pregleda podatke. Ako nešto nije u redu (dve izabrane procene u meču, izabrana ispod granice, pogrešna kvota), objava staje i ostaje stara verzija.

## Dnevni presek novca

`node alati/presek.mjs ulaz.json` dodaje jedan presek u `data/novac/{kolo}.json`. Ako nešto nije ispravno, ne upisuje ništa i kaže šta. Oblik ulaza:

```json
{
  "kolo": 17,
  "vreme": "2026-12-30T12:41:00+01:00",
  "izvori": { "polymarket": "2026-12-30T12:10:00+01:00", "novac": "2026-12-30T12:06:00+01:00" },
  "mecevi": [{
    "domacin": "CIN", "gost": "BAL", "pocetak": "2027-01-01T02:15:00+01:00",
    "polymarket": { "domacin": 82, "gost": 19, "hendikep": -10.5, "total": 52.5, "promet": 32140 },
    "novac": {
      "pobednik": { "novac": 85, "tiketi": 91 },
      "hendikep": { "linija": -10.5, "novac": 85, "tiketi": 71 },
      "total": { "linija": 52.5, "novac": 1, "tiketi": 62 }
    }
  }]
}
```

- **Pobednik i hendikep** su uvek iz ugla domaćina, minus znači da je domaćin favorit. Izvor često navede prvo gosta, tada je domaćin 100 minus taj broj.
- **Total** je iz ugla Više. Ako izvor da samo Manje, Više je 100 minus taj broj.
- **Promet** je u dolarima, za ceo meč na Polymarketu.
- **Oznake timova** su u `lib/timovi.ts`. Rams je `LA`, Washington je `WAS`.
- **Nema podatka** se piše kao `null`. Broj se nikad ne pogađa.
- **`pocetak`** je potreban samo ako kolo nema fajl u `data/kola/`. Plej-of ide kao kolo 19, 20, 21 i 22.

## Pravila koja stranica računa

- **Prag za nulu** je 100 podeljeno sa kvotom.
- **Granica za igru** je prag plus 2 poena (`REZERVA` u `lib/racun.ts`).
- **Bilans** računa ulog od jedne jedinice po tipu.
- **Raspon** oko procenta je Wilsonov interval od 95%.
