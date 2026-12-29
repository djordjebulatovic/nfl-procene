# Naše procene

Stranica za praćenje NFL procena: **Kolo**, **Dnevnik** i **Merenje**. Next.js, bez baze. Svi podaci su u folderu `data/`.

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

Novo kolo je novi fajl u `data/kola/`, na primer `18.json`. Stranica ga sama prikaže.

Pre svake objave `npm run proveri` pregleda podatke. Ako nešto nije u redu (dve izabrane procene u meču, izabrana ispod granice, pogrešna kvota), objava staje i ostaje stara verzija.

## Pravila koja stranica računa

- **Prag za nulu** je 100 podeljeno sa kvotom.
- **Granica za igru** je prag plus 2 poena (`REZERVA` u `lib/racun.ts`).
- **Bilans** računa ulog od jedne jedinice po tipu.
- **Raspon** oko procenta je Wilsonov interval od 95%.
