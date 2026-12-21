/*
  AZ ÚT ADATAI – ezt a fájlt kell szerkeszteni.
  Minden szöveg itt van, a többi fájlhoz nem kell nyúlni.

  FIGYELEM: ha a repó nyilvános, ide NE kerüljön foglalási kód, útlevélszám
  vagy beszállókártya. Ezek a 2. körben PIN-kód mögé kerülnek (Supabase).
*/
window.TRIP = {
  // Az ajándék
  honoree: "Apa",                 // akinek a születésnapja van
  travelers: ["Apa", "Anya"],     // a beszállókártyán szereplő nevek
  from: "a család",          // "Szeretettel: …"
  birthday: "2026-12-23",
  age: 60,

  // Az út időpontja. Amíg nincs lefoglalva, maradjon null.
  // Foglalás után pl.: departure: "2027-05-12", returnDate: "2027-05-17"
  departure: null,
  returnDate: null,
  monthLabel: "2027. május",

  route: { fromCode: "BUD", fromCity: "Budapest", toCode: "BRI", toCity: "Bari" },
  base: "Monopoli",

  // A képeslap hátoldalán lévő szöveg
  postcard:
    "Tavasszal Anyával Pugliába utaztok: hat nap tenger, fehér városok, trullók, " +
    "Matera barlangvárosa, borkóstolók és esti séták a tenger fölött.",

  intro:
    "Hat nap a csizma sarkán: fehérre meszelt városok, sziklára épült óváros, " +
    "trullók és Matera barlangvárosa. Közben borkóstolók, egy cseh sör Bariban " +
    "és esténként aperitivo a piazzán, ahogy az olaszok szokták.",

  // Napi terv: at = tervezett kezdés, stay = ott töltött perc, go = odajutás az előző helyről (by: walk, train, car, taxi, plane; min: perc),
  // walk = gyaloglás a helyszínen (km), back = út vissza a szállásra, opt = kitérő, flight = a repülő idejétől függ
  days: [
    {
      wx: { name: "Bari", lat: 41.1253, lng: 16.8667 },
      back: { by: "walk", min: 15 }, flight: true, title: "Megérkezés Bariba", photo: "bari",
      summary: "Délelőtt landolás, vonattal Monopoliba a szállásra, lepakolás. Délután vissza Bariba az óvárosba, este egy cseh sör, aztán vonattal haza.",
      stops: [
        { at: "11:30", stay: 30, go: { by: "plane", min: 0, note: "Leszállás, csomagok, kijárat" }, time: "Délelőtt", name: "Bari repülőtér", photo: "bariSea", lat: 41.13599, lng: 16.76182,
          text: "A reptéri vonat Bari Centraléig visz, ott átszállás a monopoli vonatra." },
        { at: "13:20", stay: 60, go: { by: "train", min: 80, note: "Reptéri vonat Bari Centraléig, átszállás, onnan Monopoliig (együtt kb. 1–1,5 óra), az állomástól negyedóra séta" }, lodging: true,
          time: "Kora délután", name: "Szállás: bejelentkezés, lepakolás", photo: "monopoli", lat: 40.95100, lng: 17.30180,
          text: "Csomagok le, egy kis pihenő, ebéd a közelben. A szállás még nincs lefoglalva, lent pár jó lehetőség Monopoli óvárosában és az állomás közelében." },
        { at: "15:20", stay: 45, go: { by: "train", min: 55, note: "Séta az állomásra, vonat Bariba kb. 30 perc, onnan 15 perc séta az óvárosba" }, walk: 1, time: "Délután", name: "Szent Miklós-bazilika", photo: "bari", lat: 41.13031, lng: 16.87014,
          text: "Itt őrzik Szent Miklós ereklyéit. Az óváros (Bari Vecchia) közepén áll, a tenger mellett." },
        { at: "16:10", stay: 40, go: { by: "walk", min: 5 }, time: "Délután", name: "Strada Arco Basso", photo: "orecchiette", lat: 41.12731, lng: 16.86711,
          text: "Az asszonyok a házuk előtt, kis asztalokon gyúrják az orecchiettét. Vásárolni is lehet tőlük." },
        { at: "18:00", stay: 75, go: { by: "walk", min: 5, note: "Előtte szabad idő: séta a tengerparti sétányon" }, time: "Este", name: "Opus Pistorum, sör az óvárosban", photo: "beer", lat: 41.12824, lng: 16.87296,
          text: "Boltíves, félhomályos kocsma a Piazza Mercantile mellett (Via Re Manfredi 17), csapolt Pilsner Urquell-lel. Egy korsó, aztán irány a vonat." },
        { at: "19:30", stay: 35, go: { by: "walk", min: 15, note: "Séta a Bari Centrale állomásra" }, time: "Este", name: "Vonattal a szállásra", photo: "monopoli", lat: 41.11770, lng: 16.86960,
          text: "Bari Centraléról Monopoliig kb. fél óra, onnan negyedóra séta a szállásig." }
      ]
    },
    {
      wx: { name: "Polignano a Mare", lat: 40.9956, lng: 17.2186 },
      back: { by: "train", min: 20 }, title: "Polignano a Mare", photo: "polignano",
      summary: "Délelőtt az öböl és a sziklára épült óváros, este aperitivo a tenger fölött.",
      stops: [
        { at: "10:00", stay: 60, go: { by: "train", min: 20, note: "Vonat Monopoliból kb. 10 perc, az állomástól 10 perc séta" }, walk: 1, time: "Délelőtt", name: "Lama Monachile-öböl", photo: "polignano", lat: 40.99639, lng: 17.21813,
          text: "A két szikla közé zárt kis öböl, a város képeslapra illő látképe. A hídról a legszebb." },
        { at: "11:05", stay: 25, go: { by: "walk", min: 5 }, time: "Délelőtt", name: "Domenico Modugno szobra", photo: "modugno", lat: 40.99726, lng: 17.21712,
          text: "A „Volare” énekese Polignanóban született. A szobra a tengerre néz, széttárt karokkal." },
        { at: "18:30", stay: 150, go: { by: "walk", min: 5, note: "Előtte szabad délután: strand vagy pihenő" }, walk: 1.5, time: "Este", name: "Séta az óvárosban és aperitivo", photo: "hero", lat: 40.9953, lng: 17.2191,
          text: "Fehér sikátorok, kilátóteraszok a sziklák fölött, aztán egy Spritz vagy egy pohár bor naplementekor. Vacsora valamelyik óvárosi trattoriában." }
      ]
    },
    {
      wx: { name: "Matera", lat: 40.6664, lng: 16.6043 },
      back: { by: "car", min: 80 }, title: "Alberobello és Matera", photo: "alberobello",
      summary: "A trullók városa borkóstolóval, aztán a sziklába vájt barlangváros. A legtöbb gyaloglás ma lesz.",
      stops: [
        { at: "09:30", stay: 90, go: { by: "car", min: 35, note: "Autóval vagy szervezett túrával" }, walk: 1.5, time: "Délelőtt", name: "Alberobello, Rione Monti", photo: "alberobello", lat: 40.78321, lng: 17.23562,
          text: "Több száz kúpos tetejű kőház, a trullók. UNESCO-világörökség." },
        { at: "11:10", stay: 90, go: { by: "walk", min: 10 }, time: "Délben", name: "Borkóstoló: Cantina Museo Albea", photo: "wine", lat: 40.78790, lng: 17.24176,
          text: "Régi pince és bormúzeum a trullók között (Via Due Macelli 8). Kb. 1,5 óra: pince, múzeum, 3 helyi bor taralli mellé. Fejenként 25 €, előre foglalni." },
        { at: "14:30", stay: 180, go: { by: "car", min: 70, note: "Alberobellóból autóval kb. 1 óra 10 perc, előtte ebéd" }, walk: 3, time: "Délután", name: "Matera, a Sassi", photo: "matera", lat: 40.66348, lng: 16.61183,
          text: "Sziklába vájt házak és templomok egy szurdok oldalán. Sok a lépcső, kényelmes cipő kell." },
        { at: "19:30", stay: 45, go: { by: "walk", min: 15 }, time: "Naplemente", name: "Kilátó a Sassira (Belvedere dei Tre Archi)", photo: "materaNight", lat: 40.66681, lng: 16.60677,
          text: "Estére kigyúlnak a fények a barlangházakban. Ezt a látványt érdemes megvárni." }
      ]
    },
    {
      wx: { name: "Monopoli", lat: 40.9506, lng: 17.2984 },
      back: { by: "taxi", min: 15 }, title: "Monopoli és Ostuni", photo: "monopoli",
      summary: "Kikötő, lemezbolt és borkóstoló, délután a fehér város, este pugliai sör.",
      stops: [
        { at: "09:30", stay: 45, go: { by: "walk", min: 10 }, time: "Délelőtt", name: "Monopoli, régi kikötő", photo: "monopoli", lat: 40.95302, lng: 17.30404,
          text: "Kék halászcsónakok, várfal a tenger mellett, kávé a kikötőben." },
        { at: "10:20", stay: 40, go: { by: "walk", min: 5 }, time: "Délelőtt", name: "Disco Shop Detommaso, lemezbolt", photo: "monopoli", lat: 40.95334, lng: 17.29930,
          text: "Bakelit- és hifibolt 1986 óta, a Via Muzio Sforza 7/A alatt, pár percre a kikötőtől. Egy olasz lemez lehet az út emléke." },
        { at: "11:30", stay: 120, go: { by: "taxi", min: 10 }, time: "Délben", name: "Borkóstoló: Masseria Spina", photo: "wine", lat: 40.96430, lng: 17.26923,
          text: "18. századi tanyaház Monopoli szélén (Viale Aldo Moro 27). Egy órás séta a birtokon, utána sommelier vezeti a kóstolót, 3 pugliai bor. Kb. 40 €/fő, előre foglalni." },
        { at: "16:00", stay: 150, go: { by: "train", min: 50, note: "Taxi az állomásra, vonat kb. 21 perc, Ostuniban busz vagy taxi fel a városba" }, walk: 1.5, time: "Délután", name: "Ostuni óváros", photo: "ostuni", lat: 40.73415, lng: 17.57883,
          text: "A dombra épült, hófehérre meszelt város. Rövid vonatút, naplementekor a legszebb." },
        { at: "20:00", stay: 120, go: { by: "train", min: 50, note: "Vonat vissza Monopoliba, onnan taxi kb. negyedóra" }, time: "Este", name: "Birranova sörfőzde, Triggianello", photo: "beer", lat: 40.92665, lng: 17.16928,
          text: "Pugliai kézműves sörfőzde saját sörözővel Polignano és Conversano között. Van pilsnerük (Ruffiana) és füstölt rauchbierük (Arsa). A söröző (Birreria Birranova, Via Magenta 2) este 19 órától nyit, a sörfőzde maga csak napközben. Taxival kb. negyedóra Monopoliból." }
      ]
    },
    {
      wx: { name: "Lecce", lat: 40.3515, lng: 18.175 },
      back: { by: "walk", min: 10 }, title: "Lecce és a születésnapi vacsora", photo: "lecce",
      summary: "A „déli Firenze” barokk utcái, este ünnepi vacsora.",
      stops: [
        { at: "10:30", stay: 45, go: { by: "train", min: 75, note: "Vonat Monopoliból kb. 1 óra (regionálissal 1 óra 15 perc), az állomástól 15 perc séta" }, walk: 1, time: "Délelőtt", name: "Santa Croce-bazilika", photo: "lecce", lat: 40.35470, lng: 18.17292,
          text: "A lecce-i barokk csúcsa: a homlokzat minden centiméterét kőfaragások borítják." },
        { at: "11:20", stay: 90, go: { by: "walk", min: 5 }, walk: 1, time: "Délután", name: "Piazza Sant'Oronzo", photo: "lecce2", lat: 40.35320, lng: 18.17223,
          text: "A főtéren egy római amfiteátrum fele áll. A közeli cukrászdákban érdemes megkóstolni a pasticciottót." },
        { at: null, stay: 150, go: { by: "car", min: 50, note: "Kitérő: Lecce-ből autóval kb. 50 perc, csak ha belefér" }, opt: true, time: "Kitérő", name: "Manduria, a Primitivo múzeuma", photo: "wine", lat: 40.40615, lng: 17.63577,
          text: "A Primitivo di Manduria hazája: föld alatti, régi pincében berendezett bormúzeum, utána kóstoló. Vonattal nehéz odajutni, csak autóval vagy szervezett túrával éri meg. Foglalni kell." },
        { at: "20:00", stay: 150, go: { by: "train", min: 75, note: "Vonat vissza Monopoliba, előtte pihenő" }, time: "Este", name: "Születésnapi vacsora", photo: "hero", lat: 40.9560, lng: 17.3010,
          text: "Ünnepi vacsora egy jobb étteremben, a szállás közelében. A keretből erre is jut." }
      ]
    },
    {
      wx: { name: "Bari", lat: 41.1253, lng: 16.8667 },
      flight: true, title: "Hazaút", photo: "bariSea",
      summary: "Vonattal vissza Bariba, aztán repülő haza.",
      stops: [
        { at: "10:00", stay: 40, go: { by: "walk", min: 10, note: "Séta a monopoli állomásra" }, time: "Délelőtt", name: "Vonat Bariba", photo: "bariSea", lat: 41.1177, lng: 16.8696,
          text: "Érdemes bő időt hagyni a reptérig: a vonat Bari Centraléról megy tovább a reptérre." },
        { at: "11:00", stay: 120, go: { by: "train", min: 20, note: "Bari Centraléról a reptéri vonat kb. 16–20 perc. Legalább 2 órával a felszállás előtt" }, time: "Délután", name: "Bari repülőtér", photo: "bariSea", lat: 41.13599, lng: 16.76182,
          text: "Közvetlen járat Budapestre, kb. 1 óra 45 perc." }
      ]
    }
  ],

  // Szállás: amíg nincs lefoglalva (lodging: null), a javaslatok látszanak; foglalás után ide jön a választott
  // { name, addr, lat, lng, checkin } és csak az látszik.
  lodging: null,
  station: { name: "Monopoli vasútállomás", lat: 40.95214, lng: 17.29258 },
  stayBudget: "A keret kb. 46 000 Ft/éj (kb. 125 €), reggelivel. Mindegyik a monopoli óvárosban vagy mellette van, negyedórányi sétára az állomástól.",
  stayOptions: [
    { name: "B&B Palazzo Murat", addr: "Via Palestro 41", lat: 40.94975, lng: 17.30071, rating: "4,9", reviews: 135,
      why: "A katedrálistól pár lépésre, a reggeli a tetőteraszon van, helyi termékekkel. A vendégek a házigazda ajánlásait dicsérik.",
      note: "Bejelentkezés 13 és 19 óra között." },
    { name: "B&B Borgo San Martino", addr: "Vico San Martino 7", lat: 40.95210, lng: 17.30276, rating: "4,8", reviews: 119,
      why: "Családi panzió az óváros közepén, egy csendes sikátorban. Tágas, légkondis szobák, a reggeli benne van az árban.",
      note: "" },
    { name: "Sogno d'Epoca 1822", addr: "Via Luigi Cadorna 33", lat: 40.94959, lng: 17.30157, rating: "4,3", reviews: 210,
      why: "Régi, felújított palota a központban, reggeli a tetőteraszon. Ingyen kisbusszal visznek az állomásra és vissza, ami bőrönddel nagy könnyebbség.",
      note: "" },
    { name: "Palazzo Bregante", addr: "Via Cimino 23", lat: 40.95204, lng: 17.30304, rating: "4,4", reviews: 47,
      why: "Elegáns B&B az óvárosban, svédasztalos reggelivel a teraszon. Az egyik legjobbra értékelt szállás a városban.",
      note: "Márványlépcső, a csomagot a vendég viszi fel: érdemes rákérdezni, van-e lift vagy földszinti szoba." },
    { name: "Hotel Palazzo Indelli", addr: "Largo Giuseppe Garibaldi 27", lat: 40.95333, lng: 17.30315, rating: "4,4", reviews: 318,
      why: "Igazi szálloda a régi kikötőnél, recepcióval és bőséges reggelivel. A legkényelmesebb választás.",
      note: "Drágább: a Bookingon kb. 190 dollártól egy éj, ez a keret fölött van." }
  ],

  // Helyek a kezdőlapon (kerek fotók)
  // Lemezvadász: bakelitboltok az útvonal mentén (days = mely napokon esik útba)
  records: [
    { name: "New Records", city: "Bari", days: [1, 6], lat: 41.12185, lng: 16.87360,
      addr: "Via Nicola de Giosa 59", tel: "+39 080 512 9091",
      text: "Független lemezbolt 1982 óta, új és használt bakelittel. Rock és metal is bőven van, nem csak slágerek. Az óvárostól kb. 10 perc séta.",
      hours: "Általában H–Szo 9–13 és 16:30–20:30" },
    { name: "Disco Shop Detommaso", city: "Monopoli", days: [4], lat: 40.95334, lng: 17.29930,
      addr: "Via Muzio Sforza 7/A",
      text: "Bakelit- és hifibolt 1986 óta, pár percre a régi kikötőtől. A 4. nap programjában is benne van.",
      hours: "Délben gyakran zárva (kb. 13–17)" },
    { name: "Disconutshot", city: "Lecce", days: [5], lat: 40.34715, lng: 18.16519,
      addr: "Via Don Bosco 26F", tel: "+39 328 928 2992",
      text: "Kis gyűjtői lemezbolt a lecce-i vasútállomás közelében, használt ritkaságokkal. Ha vonattal jöttök, útba esik.",
      hours: "Délelőtt 10:30-tól; érdemes előtte telefonálni" }
  ],

  places: [
    { name: "Polignano", photo: "hero", day: 2, text: "Sziklára épült fehér óváros, alatta a Lama Monachile kis öble. A „Volare” énekesének szülővárosa." },
    { name: "Bari", photo: "bari", day: 1, text: "Az érkezés városa: Szent Miklós-bazilika, az óváros sikátorai és az orecchiettét gyúró asszonyok." },
    { name: "Alberobello", photo: "alberobello", day: 3, text: "Több mint ezer kúpos tetejű trullo egy dombon. UNESCO-világörökség." },
    { name: "Matera", photo: "matera", day: 3, text: "Sziklába vájt barlangváros egy szurdok oldalán, este ezer kis fénnyel." },
    { name: "Monopoli", photo: "monopoli", day: 4, text: "A szállás városa: régi kikötő kék csónakokkal, várfal a tenger mellett." },
    { name: "Ostuni", photo: "ostuni", day: 4, text: "A „fehér város” egy dombtetőn, naplementekor a legszebb." },
    { name: "Lecce", photo: "lecce", day: 5, text: "A „déli Firenze”: mézszínű barokk homlokzatok és a pasticciotto." },
    { name: "Borok", photo: "wine", day: 3, text: "Primitivo és Negroamaro: kóstoló Alberobellóban egy bormúzeumban és Monopoli mellett egy régi tanyán." },
    { name: "Sörök", photo: "beer", day: 1, text: "Csapolt Pilsner Urquell Bari óvárosában, és pugliai kézműves pilsner meg füstölt sör a Birranovában." },
    { name: "Orecchiette", photo: "orecchiette2", day: 1, text: "A „kis fül” tészta: Bari óvárosában az asszonyok az utcán gyúrják, és minden étlapon ott van, legjobb cime di rapával." }
  ],

  // Májusi időjárás (Polignano a Mare, havi átlag)
  // Úti zene: a retró mód TAPE gombja ezt nyitja meg. Cseréljétek a saját listátokra (Spotify vagy YouTube link).
  playlist: "https://www.youtube.com/results?search_query=canzoni+italiane+anni+60+70",
  weather: { high: 21, low: 15, rain: 16, note: "Többnyire napos, kellemes, a kora nyári hőség előtt." },

  // Foglalások. done: true, ha már megvan.
  bookings: [
    { kind: "Repülőjegy", title: "Budapest – Bari – Budapest", done: false,
      detail: "Wizz Air vagy Ryanair, közvetlen járat. Kézipoggyásszal.",
      where: "A jegyek a légitársaság appjában lesznek." },
    { kind: "Szállás", title: "5 éjszaka Monopoliban", done: false, stays: true,
      detail: "Az óvárosban vagy az állomás közelében, reggelivel, ingyenes lemondással.", where: "" },
    { kind: "Program", title: "Borkóstolók: Albea (Alberobello) és Masseria Spina (Monopoli)", done: false,
      detail: "Mindkettő kb. 1,5–2 óra, 3 bor helyi falatokkal.", where: "" },
    { kind: "Program", title: "Alberobello és Matera", done: false,
      detail: "Egynapos szervezett túra vagy busz és vonat.", where: "" }
  ],

  // Kifejezések témák szerint; ph = kiejtés magyarosan (a hangsúlyos magánhangzó ékezettel)
  phrases: [
    { cat: "Alapok", hu: "Jó napot!", it: "Buongiorno!", ph: "bondzsórno" },
    { cat: "Alapok", hu: "Jó estét!", it: "Buonasera!", ph: "bu-onaszéra" },
    { cat: "Alapok", hu: "Szia! / Viszontlátásra!", it: "Ciao! / Arrivederci!", ph: "csáo / arrivedércsi" },
    { cat: "Alapok", hu: "Kérem.", it: "Per favore.", ph: "per favóre" },
    { cat: "Alapok", hu: "Köszönöm szépen.", it: "Grazie mille.", ph: "gráccie mílle" },
    { cat: "Alapok", hu: "Szívesen.", it: "Prego.", ph: "prégo" },
    { cat: "Alapok", hu: "Elnézést!", it: "Mi scusi!", ph: "mi szkúzi" },
    { cat: "Alapok", hu: "Igen / Nem", it: "Sì / No", ph: "szí / nó" },
    { cat: "Alapok", hu: "Nem értem.", it: "Non capisco.", ph: "non kapíszko" },
    { cat: "Alapok", hu: "Beszél angolul?", it: "Parla inglese?", ph: "párla ingléze" },
    { cat: "Étterem", hu: "Asztalt foglaltunk két főre.", it: "Abbiamo prenotato un tavolo per due.", ph: "abbjámo prenotáto un távolo per dúe" },
    { cat: "Étterem", hu: "Egy asztalt kérünk két főre.", it: "Un tavolo per due, per favore.", ph: "un távolo per dúe, per favóre" },
    { cat: "Étterem", hu: "Kérhetjük az étlapot?", it: "Possiamo avere il menù?", ph: "posszjámo avére il menú" },
    { cat: "Étterem", hu: "Mit ajánl?", it: "Cosa ci consiglia?", ph: "kóza csi konszílja" },
    { cat: "Étterem", hu: "Két kávét kérek.", it: "Due caffè, per favore.", ph: "dúe kaffé, per favóre" },
    { cat: "Étterem", hu: "Szénsavmentes / szénsavas víz", it: "Acqua naturale / frizzante", ph: "ákva naturále / friddzánte" },
    { cat: "Étterem", hu: "Nagyon finom volt!", it: "Era buonissimo!", ph: "éra bu-oníszszimo" },
    { cat: "Étterem", hu: "A számlát kérem.", it: "Il conto, per favore.", ph: "il kónto, per favóre" },
    { cat: "Étterem", hu: "Fizethetek kártyával?", it: "Posso pagare con la carta?", ph: "pósszo pagáre kon la kárta" },
    { cat: "Bor és sör", hu: "Egy pohár vörösbort kérek.", it: "Un calice di vino rosso, per favore.", ph: "un kálicse di víno rósszo" },
    { cat: "Bor és sör", hu: "Egy pohár Primitivót kérek.", it: "Un calice di Primitivo, per favore.", ph: "un kálicse di primitívo" },
    { cat: "Bor és sör", hu: "Megkóstolhatom?", it: "Posso assaggiarlo?", ph: "pósszo asszaddzsárlo" },
    { cat: "Bor és sör", hu: "Egy üveg helyi bort kérünk.", it: "Una bottiglia di vino locale, per favore.", ph: "úna bottílja di víno lokále" },
    { cat: "Bor és sör", hu: "Ez nagyon jó bor!", it: "Questo vino è ottimo!", ph: "kvészto víno é óttimo" },
    { cat: "Bor és sör", hu: "Egy csapolt sört kérek.", it: "Una birra alla spina, per favore.", ph: "úna bírra álla szpína" },
    { cat: "Bor és sör", hu: "Egy nagy / kis sört kérek.", it: "Una birra grande / piccola.", ph: "úna bírra gránde / píkkola" },
    { cat: "Bor és sör", hu: "Van pilsnerük?", it: "Avete una pils?", ph: "avéte úna pilsz" },
    { cat: "Bor és sör", hu: "Egészségedre!", it: "Salute! / Cin cin!", ph: "szalúte / csin csin" },
    { cat: "Úton", hu: "Hol van a vasútállomás?", it: "Dov'è la stazione?", ph: "dové la sztaccióne" },
    { cat: "Úton", hu: "Két jegyet kérek Monopoliba.", it: "Due biglietti per Monopoli, per favore.", ph: "dúe biljétti per monópoli" },
    { cat: "Úton", hu: "Melyik vágányról indul?", it: "Da quale binario parte?", ph: "da kvále binárjo párte" },
    { cat: "Úton", hu: "Ez a vonat Bariba megy?", it: "Questo treno va a Bari?", ph: "kvészto tréno vá a bári" },
    { cat: "Úton", hu: "Messze van?", it: "È lontano?", ph: "é lontáno" },
    { cat: "Úton", hu: "Hívna egy taxit?", it: "Può chiamare un taxi?", ph: "pu-ó kjamáre un táxi" },
    { cat: "Úton", hu: "Hol a mosdó?", it: "Dov'è il bagno?", ph: "dové il bánnyo" },
    { cat: "Vásárlás", hu: "Mennyibe kerül?", it: "Quanto costa?", ph: "kvánto kószta" },
    { cat: "Vásárlás", hu: "Csak nézelődöm.", it: "Sto solo guardando.", ph: "sztó szólo gvardándo" },
    { cat: "Vásárlás", hu: "Van bakelitlemezük?", it: "Avete dischi in vinile?", ph: "avéte díszki in viníle" },
    { cat: "Vásárlás", hu: "Ezt megveszem.", it: "Lo prendo.", ph: "lo préndo" },
    { cat: "Ha baj van", hu: "Segítség!", it: "Aiuto!", ph: "ajúto" },
    { cat: "Ha baj van", hu: "Orvosra van szükségem.", it: "Ho bisogno di un medico.", ph: "o bizónyo di un médiko" },
    { cat: "Ha baj van", hu: "Hol a legközelebbi gyógyszertár?", it: "Dov'è la farmacia più vicina?", ph: "dové la farmacsía pjú vicsína" },
    { cat: "Ha baj van", hu: "Rosszul érzem magam.", it: "Mi sento male.", ph: "mi szénto mále" },
    { cat: "Ha baj van", hu: "Elvesztettem a táskámat.", it: "Ho perso la borsa.", ph: "o pérszo la bórsza" }
  ],


  tips: [
    { title: "Segélyhívó", text: "112 – Olaszországban is ez az általános segélyhívó szám." },
    { title: "Telefon és internet", text: "Az EU-n belül a magyar előfizetés felár nélkül működik, mint itthon." },
    { title: "Vonatjegy", text: "A papír regionális jegyet indulás előtt érvényesíteni kell a peronon álló kis gépben. Az appban vett jegyen ez nem kell." },
    { title: "Étterem", text: "A számlán gyakran van „coperto”, ez a teríték díja, nem borravaló. Borravaló nem kötelező, kerekíteni szokás." },
    { title: "Déli pihenő", text: "Kisebb városokban sok bolt kb. 13 és 17 óra között zárva van. Az éttermek este 19:30 körül nyitnak." },
    { title: "Peroni Bariban", text: "A Peronit 1924 óta Bariban is főzik, a város szinte a sajátjának tekinti. A klasszikus: egy hideg Peroni és focaccia a tengerparti El Chiringuito bódénál (a parton belül költözik, érdemes megnézni, hol van éppen)." },
    { title: "Konnektor", text: "A magyar dugó sok helyen jó, de érdemes vinni egy olcsó olasz (L típusú) átalakítót." },
    { title: "Cipő", text: "Matera és az óvárosok csupa lépcső és sima kő. Kényelmes, jól tapadó cipő kell." }
  ],

  links: [
    { title: "Trenitalia – vonatjegyek", url: "https://www.trenitalia.com" },
    { title: "Időjárás – Monopoli", url: "https://www.ilmeteo.it/meteo/Monopoli" }
  ]
};
