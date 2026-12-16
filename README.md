# Puglia 2027

Apa és Anya pugliai útja: születésnapi ajándék és útikalauz egyben.
Telefonra telepíthető webapp (PWA), offline is működik. Nincs build-lépés, nincs szerver.

## Mi van benne (1. kör)

- **Kicsomagolás:** az első megnyitáskor egy „60”-as kártya, ami beszállókártyává fordul.
- **Az út:** visszaszámláló (ha van dátum), rövid leírás, a hat nap listája.
- **Program:** napokra bontva, térképpel, minden helyhez „Útvonal ide” gomb (Google Térkép).
- **Foglalások:** repülő, szállás, programok állapota.
- **Hasznos:** olasz mondatok felolvasással, gyakorlati tudnivalók, linkek.

## Szerkesztés

Minden szöveg és adat a `data/trip.js` fájlban van:

- `honoree`, `travelers`, `from`: nevek a kártyán (pl. `from: "Dani és a testvérei"`).
- `departure`, `returnDate`: foglalás után írd be, pl. `"2027-05-12"`. Ekkor indul a visszaszámláló.
- `days`: a napi program. A koordinátákat a Google Térképről lehet kimásolni (jobb klikk a helyre).
- `bookings`: `done: true`, ha megvan.

Minden módosítás után a `sw.js` elején növeld a `VERSION` számát (pl. `puglia-v2`),
különben a telepített app a régi verziót mutathatja.

**Ne kerüljön a repóba** foglalási kód, útlevélszám vagy beszállókártya, mert a repó nyilvános.
Ezek a 2. körben PIN-kód mögé kerülnek (Supabase).

## Közzététel GitHub Pages-en

1. Új repó, pl. `erdelyidani/puglia` (a tartalmat a gyökérbe tedd, ne almappába).
2. Settings → Pages → Source: *Deploy from a branch*, Branch: `main`, mappa: `/ (root)`.
3. Pár perc múlva elérhető: `https://erdelyidani.github.io/puglia/`

## Az átadás

- A kicsomagolós rész csak az első megnyitáskor jön elő. Ha te már kipróbáltad a saját telefonodon,
  a `?ajandek` végződéssel újra előhozod: `https://erdelyidani.github.io/puglia/?ajandek`
- Az app alján „Az ajándékot újra megnézem” gombbal is visszahozható.
- iPhone-on: Safari → Megosztás → *Főképernyőhöz adás*. Androidon: Chrome menü → *Alkalmazás telepítése*.

## Következő kör (2.)

- Közös fotónapló: Apa és Anya az út alatt feltöltik a képeket, a család itthonról követi.
- Szervezői rész a testvéreknek: ki mennyit dobott be, mi van kifizetve (Apa és Anya nem látja).
- Foglalási dokumentumok PIN-kód mögött.
- Mindhárom Supabase-t használ, mint a Garage.

## Felhasznált dolgok

- Betűk: Bodoni Moda (címek), Atkinson Hyperlegible (szöveg) – SIL Open Font License, a `fonts/` mappában.
- Térkép: Leaflet 1.9.4 + MapLibre GL 4.7.1 (`vendor/`), alaptérkép: OpenFreeMap (positron / dark), © OpenMapTiles, © OpenStreetMap – ugyanaz, mint a Garage-ban, API-kulcs nélkül.
- Tartalék térkép: Natural Earth 1:10m partvonal (közkincs), `data/land.js`. Ha az utcatérkép nem tölt be
  (nincs net, vagy a claude.ai-os előnézet), ez látszik városnevekkel, regionális nézetben.
