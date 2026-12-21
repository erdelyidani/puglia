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
    "trullók és Matera barlangvárosa. Közben borkóstolók, pugliai pilsner egy sörfőzdében " +
    "és esténként aperitivo a piazzán, ahogy az olaszok szokták. Egy szállás, rövid utak.",

  // Napi terv: at = tervezett kezdés, stay = ott töltött perc, go = odajutás az előző helyről (by: walk, train, car, taxi, plane; min: perc),
  // walk = gyaloglás a helyszínen (km), back = út vissza a szállásra, opt = kitérő, flight = a repülő idejétől függ
  days: [
    {
      wx: { name: "Monopoli", lat: 40.9506, lng: 17.2984 },
      back: { by: "walk", min: 5 }, flight: true, title: "Megérkezés Monopoliba", photo: "monopoli",
      summary: "Leszállás után egyenesen a szállásra, pihenő. Késő délután lemezbolt, aperitivo a régi kikötőben, vacsora az óvárosban, mind pár percre a szállástól.",
      stops: [
        { at: "11:30", stay: 30, go: { by: "plane", min: 0, note: "Leszállás, csomagok, kijárat" },
          time: "Délelőtt", name: "Bari repülőtér", photo: "bariSea", lat: 41.13599, lng: 16.76182,
          text: "Innen egyenesen Monopoliba, a szállásra. Bari a hazaúton lesz soron, az utolsó napon." },
        { at: "13:15", stay: 165, go: { by: "train", min: 75, note: "Reptéri vonat Bari Centraléig, átszállás a monopoli vonatra (együtt kb. 1–1,5 óra), az állomásról taxival 5 perc. Kényelmesebb, ha előre foglalt transzfer visz: autóval kb. 50 perc" }, lodging: true,
          time: "Kora délután", name: "Szállás: bejelentkezés, pihenő", photo: "monopoli", lat: 40.95100, lng: 17.30180,
          text: "Csomagok le, ebéd a közelben, aztán pihenő az utazás után. A szállás még nincs lefoglalva, lent pár jó lehetőség Monopoli óvárosában." },
        { at: "17:00", stay: 40, go: { by: "walk", min: 5 },
          time: "Késő délután", name: "Disco Shop Detommaso, lemezbolt", photo: "monopoli", lat: 40.95334, lng: 17.29930,
          text: "Bakelit- és hifibolt 1986 óta, a Via Muzio Sforza 7/A alatt. Délután 5 körül nyit újra, ilyenkor érdemes benézni. Egy olasz lemez lehet az út első emléke." },
        { at: "17:50", stay: 70, go: { by: "walk", min: 5 },
          time: "Este", name: "Aperitivo a régi kikötőben", photo: "monopoli", lat: 40.95302, lng: 17.30404,
          text: "Kék halászcsónakok, várfal a tenger mellett. Egy Spritz vagy egy pohár bor a kikötő egyik bárjában, ahogy az olaszok kezdik az estét." },
        { at: "19:30", stay: 120, go: { by: "walk", min: 5 },
          time: "Este", name: "Vacsora az óvárosban", photo: "orecchiette2", lat: 40.95200, lng: 17.30250,
          text: "Orecchiette cime di rapával vagy friss hal egy óvárosi trattoriában, pár lépésre a szállástól." }
      ]
    },
    {
      wx: { name: "Polignano a Mare", lat: 40.9956, lng: 17.2186 },
      back: { by: "taxi", min: 15 }, title: "Polignano a Mare és a sörfőzde", photo: "polignano",
      summary: "Délelőtt szabad (pihenő vagy séta Monopoliban). Délután Polignano öble és óvárosa, aperitivo naplementekor, este pugliai sör a Birranovában.",
      stops: [
        { at: "16:00", stay: 60, go: { by: "taxi", min: 15, note: "A szállásról taxival kb. negyedóra, egyenesen az óváros szélére. Vonattal is megy (5–10 perc), de onnan még 10 perc séta" }, walk: 0.5,
          time: "Délután", name: "Lama Monachile-öböl", photo: "polignano", lat: 40.99639, lng: 17.21813,
          text: "A két szikla közé zárt kis öböl, a város képeslapra illő látképe. A hídról a legszebb." },
        { at: "17:05", stay: 20, go: { by: "walk", min: 5 },
          time: "Délután", name: "Domenico Modugno szobra", photo: "modugno", lat: 40.99726, lng: 17.21712,
          text: "A „Volare” énekese Polignanóban született. A szobra a tengerre néz, széttárt karokkal." },
        { at: "17:30", stay: 120, go: { by: "walk", min: 5 }, walk: 1,
          time: "Este", name: "Séta az óvárosban és aperitivo", photo: "hero", lat: 40.9953, lng: 17.2191,
          text: "Fehér sikátorok, kilátóteraszok a sziklák fölött, aztán egy Spritz vagy egy pohár bor a tenger fölött." },
        { at: "20:00", stay: 150, go: { by: "taxi", min: 15, note: "Taxival kb. negyedóra Polignanóból" },
          time: "Este", name: "Birranova sörfőzde, Triggianello", photo: "beer", lat: 40.92665, lng: 17.16928,
          text: "Pugliai kézműves sörfőzde saját sörözővel Polignano és Conversano között. Van pilsnerük (Ruffiana) és füstölt rauchbierük (Arsa), mellé vacsora. A söröző (Birreria Birranova, Via Magenta 2) este 19 órától nyit. Hazafelé taxival negyedóra." }
      ]
    },
    {
      wx: { name: "Matera", lat: 40.6664, lng: 16.6043 },
      back: { by: "car", min: 80 }, title: "Alberobello és Matera", photo: "alberobello",
      summary: "Sofőrös túrával vagy autóval: a trullók városa borkóstolóval, aztán Matera barlangvárosa tuk-tukkal, hogy ne kelljen a lépcsőket járni.",
      stops: [
        { at: "09:30", stay: 90, go: { by: "car", min: 35, note: "Előre foglalt sofőrös túrával vagy bérelt autóval, a szállásról" }, walk: 1,
          time: "Délelőtt", name: "Alberobello, Rione Monti", photo: "alberobello", lat: 40.78321, lng: 17.23562,
          text: "Több száz kúpos tetejű kőház, a trullók. UNESCO-világörökség. A domb enyhe, kényelmesen bejárható." },
        { at: "11:10", stay: 90, go: { by: "walk", min: 10 },
          time: "Délben", name: "Borkóstoló: Cantina Museo Albea", photo: "wine", lat: 40.78790, lng: 17.24176,
          text: "Régi pince és bormúzeum a trullók között (Via Due Macelli 8). Kb. 1,5 óra: pince, múzeum, 3 helyi bor taralli mellé. Fejenként 25 €, előre foglalni." },
        { at: "14:45", stay: 150, go: { by: "car", min: 70, note: "Alberobellóból autóval kb. 1 óra 10 perc, előtte ebéd" }, walk: 1,
          time: "Délután", name: "Matera, a Sassi tuk-tukkal", photo: "matera", lat: 40.66348, lng: 16.61183,
          text: "Sziklába vájt házak és templomok egy szurdok oldalán. Gyalog sok a lépcső, ezért Ape Calessinóval (kis olasz tuk-tuk) érdemes bejárni: kb. 45–50 perces kör fotómegállókkal, sofőrrel. Utána kávé a Piazza Vittorio Venetón." },
        { at: "19:00", stay: 45, go: { by: "taxi", min: 10, note: "A sofőrrel vagy taxival; gyalog sok lépcső" },
          time: "Naplemente", name: "Kilátó a Sassira (Belvedere dei Tre Archi)", photo: "materaNight", lat: 40.66681, lng: 16.60677,
          text: "Estére kigyúlnak a fények a barlangházakban. Ezt a látványt érdemes megvárni, aztán vissza a szállásra." }
      ]
    },
    {
      wx: { name: "Lecce", lat: 40.3515, lng: 18.175 },
      back: { by: "train", min: 75 }, title: "Lecce", photo: "lecce",
      summary: "Egy vonatút oda, egy vissza: délelőtt a barokk óváros, ebéd és pasticciotto, a vonat előtt lemezbolt az állomás mellett. Délutánra vissza Monopoliban.",
      stops: [
        { at: "10:30", stay: 45, go: { by: "train", min: 75, note: "Vonat Monopoliból kb. 1 óra (regionálissal 1 óra 15 perc), Lecce állomásról taxival 5 perc" },
          time: "Délelőtt", name: "Santa Croce-bazilika", photo: "lecce", lat: 40.35470, lng: 18.17292,
          text: "A lecce-i barokk csúcsa: a homlokzat minden centiméterét kőfaragások borítják." },
        { at: "11:20", stay: 120, go: { by: "walk", min: 5 }, walk: 0.5,
          time: "Délben", name: "Piazza Sant'Oronzo, ebéd", photo: "lecce2", lat: 40.35320, lng: 18.17223,
          text: "A főtéren egy római amfiteátrum fele áll. Ebéd a környéken, utána a közeli cukrászdákban érdemes megkóstolni a pasticciottót." },
        { at: "13:45", stay: 40, go: { by: "taxi", min: 5, note: "Taxival vissza az állomás felé, a bolt mellette van" },
          time: "Délután", name: "Disconutshot, lemezbolt", photo: "lecce", lat: 40.34715, lng: 18.16519,
          text: "Kis gyűjtői lemezbolt a vasútállomás mellett (Via Don Bosco 26F), használt ritkaságokkal. Érdemes előtte felhívni, nyitva van-e. Utána vonat vissza, este pihenő." }
      ]
    },
    {
      wx: { name: "Ostuni", lat: 40.7290, lng: 17.5770 },
      back: { by: "walk", min: 5 }, title: "Ostuni és a születésnapi vacsora", photo: "ostuni",
      summary: "Délelőtt a fehér város tuk-tukkal, délután pihenő, aztán borkóstoló egy régi tanyán, este ünnepi vacsora.",
      stops: [
        { at: "10:00", stay: 150, go: { by: "train", min: 35, note: "Vonat Monopoliból kb. 20 perc, Ostuni állomásról taxival fel az óvárosba (az állomás lent van, 2–3 km-re)" }, walk: 0.5,
          time: "Délelőtt", name: "Ostuni óváros tuk-tukkal", photo: "ostuni", lat: 40.73415, lng: 17.57883,
          text: "A dombra épült, hófehérre meszelt város meredek utcáit tuk-tukkal érdemes bejárni: kb. 30–40 perces kör a kilátókkal. Utána ebéd kilátással, majd vissza a szállásra pihenni." },
        { at: "16:30", stay: 120, go: { by: "taxi", min: 10, note: "A szállásról taxival, előtte pihenő" },
          time: "Délután", name: "Borkóstoló: Masseria Spina", photo: "wine", lat: 40.96430, lng: 17.26923,
          text: "18. századi tanyaház Monopoli szélén (Viale Aldo Moro 27). Séta a birtokon, utána sommelier vezeti a kóstolót, 3 pugliai bor. Kb. 40 €/fő, előre foglalni. Foglaláskor érdemes jelezni, hogy rövidebb sétát kérnétek." },
        { at: "20:00", stay: 150, go: { by: "taxi", min: 10 },
          time: "Este", name: "Születésnapi vacsora", photo: "hero", lat: 40.9560, lng: 17.3010,
          text: "Ünnepi vacsora egy jobb étteremben, a szállás közelében, az út utolsó estéjén. A keretből erre is jut." }
      ]
    },
    {
      wx: { name: "Bari", lat: 41.1253, lng: 16.8667 },
      flight: true, title: "Bari és hazaút", photo: "bari",
      summary: "Kijelentkezés, vonat Bariba, a csomag megőrzőbe. Lemezbolt, Szent Miklós-bazilika, az orecchiettés utca és ebéd az óvárosban, aztán reptéri vonat. Ha a gép kora délután indul, a bari rész elmarad.",
      stops: [
        { at: "10:00", stay: 35, go: { by: "taxi", min: 5, note: "Kijelentkezés, taxival az állomásra" },
          time: "Délelőtt", name: "Vonat Bariba, csomag a megőrzőbe", photo: "bariSea", lat: 41.11770, lng: 16.86960,
          text: "Monopoliból Bari Centraléig kb. fél óra. A bőröndök az állomás csomagmegőrzőjébe mennek (Kipoint, az 1-es vágány végén, naponta 8–20 óráig), így üres kézzel lehet körülnézni." },
        { at: "10:50", stay: 40, go: { by: "walk", min: 10 },
          time: "Délelőtt", name: "New Records, lemezbolt", photo: "bari", lat: 41.12185, lng: 16.87360,
          text: "Független lemezbolt 1982 óta (Via Nicola de Giosa 59), új és használt bakelit, rock és metal is bőven. Az állomás és az óváros között." },
        { at: "11:45", stay: 45, go: { by: "taxi", min: 5 },
          time: "Délben", name: "Szent Miklós-bazilika", photo: "bari", lat: 41.13031, lng: 16.87014,
          text: "Itt őrzik Szent Miklós ereklyéit. Az óváros (Bari Vecchia) közepén áll, a tenger mellett." },
        { at: "12:35", stay: 30, go: { by: "walk", min: 5 },
          time: "Délben", name: "Strada Arco Basso", photo: "orecchiette", lat: 41.12731, lng: 16.86711,
          text: "Az asszonyok a házuk előtt, kis asztalokon gyúrják az orecchiettét. Vásárolni is lehet tőlük, jó ajándék hazavinni." },
        { at: "13:10", stay: 75, go: { by: "walk", min: 5 },
          time: "Délben", name: "Ebéd az óvárosban", photo: "orecchiette2", lat: 41.12780, lng: 16.86850,
          text: "Utolsó olasz ebéd egy óvárosi trattoriában, utána taxival vissza az állomásra a csomagokért." },
        { at: "15:30", stay: 120, go: { by: "train", min: 40, note: "Taxi az állomásra a csomagokért, onnan reptéri vonat kb. 16–20 perc. Legalább 2 órával a felszállás előtt kint kell lenni" },
          time: "Délután", name: "Bari repülőtér", photo: "bariSea", lat: 41.13599, lng: 16.76182,
          text: "Közvetlen járat Budapestre, kb. 1 óra 45 perc. Ez a terv kb. 17:30 utáni indulással számol." }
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
    { name: "New Records", city: "Bari", days: [6], lat: 41.12185, lng: 16.87360,
      addr: "Via Nicola de Giosa 59", tel: "+39 080 512 9091",
      text: "Független lemezbolt 1982 óta, új és használt bakelittel. Rock és metal is bőven van, nem csak slágerek. Az utolsó napon, a bari állomás és az óváros között.",
      hours: "Általában H–Szo 9–13 és 16:30–20:30" },
    { name: "Disco Shop Detommaso", city: "Monopoli", days: [1], lat: 40.95334, lng: 17.29930,
      addr: "Via Muzio Sforza 7/A",
      text: "Bakelit- és hifibolt 1986 óta, pár percre a régi kikötőtől. Az 1. nap programjában is benne van.",
      hours: "Délben gyakran zárva (kb. 13–17)" },
    { name: "Disconutshot", city: "Lecce", days: [4], lat: 40.34715, lng: 18.16519,
      addr: "Via Don Bosco 26F", tel: "+39 328 928 2992",
      text: "Kis gyűjtői lemezbolt a lecce-i vasútállomás közelében, használt ritkaságokkal. A hazafelé vonat előtt útba esik.",
      hours: "Délelőtt 10:30-tól; érdemes előtte telefonálni" }
  ],

  places: [
    { name: "Polignano", photo: "hero", day: 2, text: "Sziklára épült fehér óváros, alatta a Lama Monachile kis öble. A „Volare” énekesének szülővárosa." },
    { name: "Bari", photo: "bari", day: 6, text: "A hazaút városa: Szent Miklós-bazilika, az óváros sikátorai és az orecchiettét gyúró asszonyok." },
    { name: "Alberobello", photo: "alberobello", day: 3, text: "Több mint ezer kúpos tetejű trullo egy dombon. UNESCO-világörökség." },
    { name: "Matera", photo: "matera", day: 3, text: "Sziklába vájt barlangváros egy szurdok oldalán, este ezer kis fénnyel." },
    { name: "Monopoli", photo: "monopoli", day: 1, text: "A szállás városa: régi kikötő kék csónakokkal, várfal a tenger mellett." },
    { name: "Ostuni", photo: "ostuni", day: 5, text: "A „fehér város” egy dombtetőn, a meredek utcákon tuk-tukkal." },
    { name: "Lecce", photo: "lecce", day: 4, text: "A „déli Firenze”: mézszínű barokk homlokzatok és a pasticciotto." },
    { name: "Borok", photo: "wine", day: 3, text: "Primitivo és Negroamaro: kóstoló Alberobellóban egy bormúzeumban és Monopoli mellett egy régi tanyán." },
    { name: "Sörök", photo: "beer", day: 2, text: "Pugliai kézműves pilsner és füstölt sör a Birranova sörfőzde sörözőjében, Polignano mellett." },
    { name: "Orecchiette", photo: "orecchiette2", day: 6, text: "A „kis fül” tészta: Bari óvárosában az asszonyok az utcán gyúrják, és minden étlapon ott van, legjobb cime di rapával." }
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
