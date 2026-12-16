# Puglia 2027

Apa és Anya pugliai útja: születésnapi ajándék és útikalauz egyben.
Telefonra telepíthető webapp (PWA), offline is működik. Nincs build-lépés, nincs szerver.

## Mi van benne

- **Kicsomagolás:** az első megnyitáskor egy olasz képeslap („Saluti dalla Puglia”), ami megfordítva elárulja az ajándékot, 60-as bélyeggel és budapesti postabélyegzővel.
- **Az út:** visszaszámláló (ha van dátum), rövid leírás, a hat nap listája.
- **Program:** napokra bontva, térképpel, minden helyhez „Útvonal ide” gomb (Google Térkép).
- **Foglalások:** repülő, szállás, programok állapota.
- **Hasznos:** olasz mondatok felolvasással, gyakorlati tudnivalók, linkek.
- **Szervezés (rejtett, jelszavas):** teendőlista, költségterv és hozzájárulások, járat-összehasonlítás (Ryanair vs. Wizz Air) dátumos keresőlinkekkel, szállás- és programötletek, QR-kód az átadáshoz.

## Megjelenés

1960-as évekbeli olasz utazási plakátok és képeslapok: rajzolt jelenetek minden naphoz (sötét módban éjszakai változat kivilágított ablakokkal), Bodoni Moda címek (Parma) és Titillium Web szöveg (Urbino). Színek: Adriai kék, égkék, citromsárga, paradicsompiros, olajzöld.

## Szervezői oldal

- **Belépés:** 5 gyors koppintás (vagy hosszú nyomás) a bal felső „Puglia” feliratra; számítógépen az `admin` szó begépelése vagy Ctrl/Cmd+Shift+A.
- A tartalma a `data/admin.enc.js` fájlban van, **AES-GCM titkosítással** (PBKDF2, 250 000 kör). Jelszó nélkül a GitHubon sem olvasható.
- A pipák, a tényleges összegek és a hozzájárulások az adott eszközön mentődnek (localStorage). A „Módosítások másolása Claude-nak” gombbal kimásolható, és beépíthető az alapadatokba.
- Az alapadat frissítése: `ADMIN_PASS='…' node tools/admin-crypt.mjs decrypt data/admin.enc.js > admin-source.json`, szerkesztés, majd `encrypt` ugyanígy. Az `admin-source.json` soha ne kerüljön a repóba.

## Szerkesztés

Minden szöveg és adat a `data/trip.js` fájlban van:

- `honoree`, `travelers`, `from`: nevek a kártyán (pl. `from: "Dani és a testvérei"`).
- `departure`, `returnDate`: foglalás után írd be, pl. `"2027-05-12"`. Ekkor indul a visszaszámláló.
- `days`: a napi program. A koordinátákat a Google Térképről lehet kimásolni (jobb klikk a helyre).
- `bookings`: `done: true`, ha megvan.

Minden módosítás után a `sw.js` elején növeld a `VERSION` számát (pl. `puglia-v5`),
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

## Következő kör

- Közös fotónapló: Apa és Anya az út alatt feltöltik a képeket, a család itthonról követi (Supabase, mint a Garage).
- A szervezői adatok szinkronizálása az eszközök és a testvérek között (Supabase).
- Foglalási dokumentumok a szervezői rész mögött.

## Felhasznált dolgok

- Betűk: Bodoni Moda (címek), Titillium Web (szöveg) – SIL Open Font License, a `fonts/` mappában.
- QR-kód: qrcode-generator 1.4.4 (MIT), `vendor/qrcode`.
- Térkép: Leaflet 1.9.4 + MapLibre GL 4.7.1 (`vendor/`), alaptérkép: OpenFreeMap (positron / dark), © OpenMapTiles, © OpenStreetMap – ugyanaz, mint a Garage-ban, API-kulcs nélkül.
- Tartalék térkép: Natural Earth 1:10m partvonal (közkincs), `data/land.js`. Ha az utcatérkép nem tölt be
  (nincs net, vagy a claude.ai-os előnézet), ez látszik városnevekkel, regionális nézetben.
