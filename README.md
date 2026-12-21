# Puglia 2027

Apa és Anya pugliai útja: születésnapi ajándék és útikalauz egyben.
Telefonra telepíthető webapp (PWA), offline is működik. Nincs build-lépés, nincs szerver.

## Mi van benne

- **Kicsomagolás:** elmosott Polignano-fotó, „Kinyitom” gombra kitisztul, felrepül három városkártya és két kerek „tányér” (pizza, cappuccino), és megjelenik a beszállókártya (BUD → BRI).
- **Az út:** nagy fotó kivágott sarokkal, kirajzolódó útvonallal; májusi idő tárcsa, helyek buborékokban (koppintásra fotós lap), a hat nap lapozható kártyákon.
- **Program:** napok fotós fülekkel, nagy fotó a napról, térkép fotós jelölőkkel, minden helyhez „Útvonal ide” gomb (Google Térkép).
- **Éttermek és kávézók:** minden napra ellenőrzött hely (Google Maps: értékelés, cím, nyitvatartás): családi trattoriák, nápolyi pizza Monopoliban, caffè speciale Polignanóban, pasticciotto Leccében, focaccia Bariban. A szünnapok a szövegben vannak, mert a dátum még nem végleges.
- **Foglalások:** repülő, szállás, asztalfoglalások, programok állapota.
- **Hasznos:** olasz mondatok felolvasással, gyakorlati tudnivalók, linkek.
- **Szervezés (rejtett, jelszavas):** teendőlista, költségterv és hozzájárulások, járat-összehasonlítás (Ryanair vs. Wizz Air) dátumos keresőlinkekkel, szállás- és programötletek, QR-kód az átadáshoz.

## Megjelenés

Zsályaszürke alap, fekete pill gombok, üveghatású címkék, valódi fotók (Wikimedia Commons, szabad licenc).
Archivo (változtatható szélességű) címek és szöveg, Bodoni Moda dőlt a logóhoz és az olasz mondatokhoz.
Telefonon lebegő alsó menü, tableten felirattal, asztali gépen felső menü keretben. Minden érintéssel is megy: kártyák húzással lapozhatók,
a térkép csípéssel nagyít (egérgörgővel Ctrl/Cmd mellett). Világos és sötét mód, a mozgás kikapcsolt animáció-beállításnál visszafogott.

## Offline és időjárás

- **Offline az útra** (Hasznos fül): letölti az összes fotót és a térképet az útvonalról (régió z5–11, minden megálló körül z12–14), így térerő nélkül is minden működik. A már letöltött fájlokat nem tölti le újra.
- **Időjárás:** ha a `data/trip.js`-ben be van állítva a `departure` dátum, az utolsó két hétben és az út alatt az Open-Meteo előrejelzése jelenik meg minden napnál (napfülek, a nap fotója, kezdőlap). Addig a májusi átlag látszik. Helyszínek: a napok `wx` mezője.
- **Kifejezések:** témák szerint (Alapok, Étterem, Bor és sör, Úton, Vásárlás, Ha baj van), felolvasással és magyaros kiejtéssel (`ph`).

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

- Betűk: Archivo (címek, szöveg), Bodoni Moda (logó, olasz mondatok) – SIL Open Font License, a `fonts/` mappában.
- Fotók: Wikimedia Commons, a szerzők, licencek és forrásoldalak a `data/photos.js`-ben. Első megnézés után offline is elérhetők.
- QR-kód: qrcode-generator 1.4.4 (MIT), `vendor/qrcode`.
- Térkép: Leaflet 1.9.4 + MapLibre GL 4.7.1 (`vendor/`), alaptérkép: OpenFreeMap (positron / dark), © OpenMapTiles, © OpenStreetMap – ugyanaz, mint a Garage-ban, API-kulcs nélkül.
- Tartalék térkép: Natural Earth 1:10m partvonal (közkincs), `data/land.js`. Ha az utcatérkép nem tölt be
  (nincs net, vagy a claude.ai-os előnézet), ez látszik városnevekkel, regionális nézetben.

## Lemezvadász

A `records` lista (data/trip.js) bakelitboltokat tart: név, város, mely napokon esik útba (`days`), koordináta, cím, rövid leírás, nyitvatartás, telefon. A Program oldalon az adott nap alatt megjelenik a „Lemezvadászat” kártya, a térképen forgó lemez jelöli a boltot, a „Lemezboltok” gombbal pedig az összes bolt egyszerre látszik.

## Retró mód

A fejléc „Retro” gombja (alapból áthúzva, vagyis kikapcsolva) egy 80-as évekbeli japán hifi kinézetre vált; a választás megmarad (localStorage `puglia.retro`). A kezdőlap egy erősítő: a bal mérő az aznapi várható legmagasabb hőmérséklet, a jobb az eső esélye (indulás előtt 15 nappal előrejelzés, addig a `weather` átlaga), a kijelző a visszaszámlálás és a nap programja, a nagy gomb napot választ. PROGRAM és TÉRKÉP a kiválasztott napot nyitja, PHONO az aznapi lemezboltot, TAPE a `playlist` linket, POWER kikapcsolja a retró módot. Alatta a napok lemezborítók, a helyek kis lemezek. A többi oldalt a `css/retro.css` alakítja át. Fájlok: `js/retro.js`, `css/retro.css`, `fonts/DSEG*` (DSEG, SIL OFL).

## Euró–forint számológép

A Hasznos oldalon. Árfolyam: az EKB napi középárfolyama a Frankfurter API-ból (kulcs nélkül), tartaléknak az open.er-api.com; 6 óránként frissül, offline az utolsó letöltöttel számol (`puglia.eurhuf.v1`). Retró módban 80-as évekbeli zsebszámológép LCD-vel. Retró bekapcsolásakor relé-kattanás és kijelző-önteszt fut le.

## Napi idővonal

A megállóknál `at` (tervezett kezdés), `stay` (ott töltött perc), `go` (odajutás az előző helyről: `by` walk/train/car/taxi/plane, `min` perc, `note`), `walk` (gyaloglás a helyszínen, km); a napnál `back` (vissza a szállásra) és `flight` (a repülő idejétől függ). A Program oldal ebből számolja a nap kezdetét és végét, az utazási időt és a gyaloglást, és figyelmeztet: sok gyaloglás (≥ 6 km), sok utazás (≥ 2,5 óra), késő este (23 óra után), szoros csatlakozás (ha a menetidő miatt nem érnek oda a tervezett időre).

## Szállás

`stayOptions` (data/trip.js): szállásjavaslatok Monopoliban (név, cím, koordináta, Google-értékelés, miért jó, megjegyzés). Az 1. nap „Szállás” megállójánál (`lodging: true`) és a Foglalások szállás-tételénél (`stays: true`) lenyitható listában látszanak, az állomástól számolt sétaidővel. Foglalás után a `lodging` mezőbe kerüljön a választott (`{ name, addr, lat, lng, checkin }`), és akkor csak az látszik.
