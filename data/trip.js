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
  from: "a gyerekeitek",          // "Szeretettel: …"
  birthday: "2026-12-23",
  age: 60,

  // Az út időpontja. Amíg nincs lefoglalva, maradjon null.
  // Foglalás után pl.: departure: "2027-05-12", returnDate: "2027-05-17"
  departure: null,
  returnDate: null,
  monthLabel: "2027. május",

  route: { fromCode: "BUD", fromCity: "Budapest", toCode: "BRI", toCity: "Bari" },
  base: "Monopoli vagy Polignano a Mare",

  // A képeslap hátoldalán lévő szöveg
  postcard:
    "Tavasszal Anyával Pugliába utaztok: hat nap tenger, fehér városok, trullók, " +
    "Matera barlangvárosa és egy délután a konyhában, orecchiettét gyúrni.",

  intro:
    "Hat nap a csizma sarkán: fehérre meszelt városok, sziklára épült óváros, " +
    "trullók és Matera barlangvárosa. Közben egy délután a konyhában is, " +
    "ahol helyi asszonyok megmutatják, hogyan készül az orecchiette.",

  days: [
    {
      title: "Megérkezés Bariba",
      summary: "Délelőtt landolás, délután séta az óvárosban, este vonattal a szállásra.",
      stops: [
        { time: "Délelőtt", name: "Bari repülőtér", lat: 41.1389, lng: 16.7606,
          text: "A reptérről vonat visz a belvárosba (Bari Centrale), onnan gyalog az óváros." },
        { time: "Délután", name: "Szent Miklós-bazilika", lat: 41.1306, lng: 16.8703,
          text: "Itt őrzik Szent Miklós ereklyéit. Az óváros (Bari Vecchia) közepén áll, a tenger mellett." },
        { time: "Délután", name: "Strada Arco Basso", lat: 41.1291, lng: 16.8689,
          text: "Az asszonyok a házuk előtt, kis asztalokon gyúrják az orecchiettét. Vásárolni is lehet tőlük." },
        { time: "Este", name: "Vonattal a szállásra", lat: 41.1177, lng: 16.8696,
          text: "Bari Centrale állomásról fél-háromnegyed óra Polignanóig vagy Monopoliig." }
      ]
    },
    {
      title: "Polignano és a főzőkurzus",
      summary: "Délelőtt a sziklára épült óváros, délután orecchiette-készítés vacsorával.",
      stops: [
        { time: "Délelőtt", name: "Lama Monachile-öböl", lat: 40.9960, lng: 17.2190,
          text: "A két szikla közé zárt kis öböl, a város képeslapra illő látképe. A hídról a legszebb." },
        { time: "Délelőtt", name: "Domenico Modugno szobra", lat: 40.9985, lng: 17.2203,
          text: "A „Volare” énekese Polignanóban született. A szobra a tengerre néz, széttárt karokkal." },
        { time: "Délután", name: "Orecchiette-főzőkurzus", lat: 40.9952, lng: 17.2185,
          text: "Kb. két óra tésztagyúrás helyi szakácsokkal, utána közös vacsora borral. Anyának szól, de közös program." }
      ]
    },
    {
      title: "Alberobello és Matera",
      summary: "A trullók városa, aztán a sziklába vájt barlangváros. A legtöbb gyaloglás ma lesz.",
      stops: [
        { time: "Délelőtt", name: "Alberobello, Rione Monti", lat: 40.7815, lng: 17.2370,
          text: "Több száz kúpos tetejű kőház, a trullók. UNESCO-világörökség." },
        { time: "Délután", name: "Matera, a Sassi", lat: 40.6665, lng: 16.6105,
          text: "Sziklába vájt házak és templomok egy szurdok oldalán. Sok a lépcső, kényelmes cipő kell." },
        { time: "Naplemente", name: "Kilátó a Sassira", lat: 40.6640, lng: 16.6145,
          text: "Estére kigyúlnak a fények a barlangházakban. Ezt a látványt érdemes megvárni." }
      ]
    },
    {
      title: "Monopoli és Ostuni",
      summary: "Lassú délelőtt a kikötőben, délután a fehér város.",
      stops: [
        { time: "Délelőtt", name: "Monopoli, régi kikötő", lat: 40.9530, lng: 17.3050,
          text: "Kék halászcsónakok, várfal a tenger mellett, kávé a kikötőben." },
        { time: "Délután", name: "Ostuni óváros", lat: 40.7330, lng: 17.5790,
          text: "A dombra épült, hófehérre meszelt város. Rövid vonatút, naplementekor a legszebb." }
      ]
    },
    {
      title: "Lecce és a születésnapi vacsora",
      summary: "A „déli Firenze” barokk utcái, este ünnepi vacsora.",
      stops: [
        { time: "Délelőtt", name: "Santa Croce-bazilika", lat: 40.3546, lng: 18.1730,
          text: "A lecce-i barokk csúcsa: a homlokzat minden centiméterét kőfaragások borítják." },
        { time: "Délután", name: "Piazza Sant'Oronzo", lat: 40.3530, lng: 18.1720,
          text: "A főtéren egy római amfiteátrum fele áll. A közeli cukrászdákban érdemes megkóstolni a pasticciottót." },
        { time: "Este", name: "Születésnapi vacsora", lat: 40.9560, lng: 17.3010,
          text: "Ünnepi vacsora egy jobb étteremben, a szállás közelében. A keretből erre is jut." }
      ]
    },
    {
      title: "Hazaút",
      summary: "Vonattal vissza Bariba, aztán repülő haza.",
      stops: [
        { time: "Délelőtt", name: "Vonat Bariba", lat: 41.1177, lng: 16.8696,
          text: "Érdemes bő időt hagyni a reptérig: a vonat Bari Centraléról megy tovább a reptérre." },
        { time: "Délután", name: "Bari repülőtér", lat: 41.1389, lng: 16.7606,
          text: "Közvetlen járat Budapestre, kb. 1 óra 45 perc." }
      ]
    }
  ],

  // Foglalások. done: true, ha már megvan.
  bookings: [
    { kind: "Repülőjegy", title: "Budapest – Bari – Budapest", done: false,
      detail: "Wizz Air vagy Ryanair, közvetlen járat. Kézipoggyásszal.",
      where: "A jegyek a légitársaság appjában lesznek." },
    { kind: "Szállás", title: "5 éjszaka Monopoliban vagy Polignanóban", done: false,
      detail: "Vasútállomáshoz közel, reggelivel.", where: "" },
    { kind: "Program", title: "Orecchiette-főzőkurzus", done: false,
      detail: "Polignano óvárosában, kb. 2 óra, vacsorával és borral.", where: "" },
    { kind: "Program", title: "Alberobello és Matera", done: false,
      detail: "Egynapos szervezett túra vagy busz és vonat.", where: "" }
  ],

  phrases: [
    { hu: "Jó napot!", it: "Buongiorno!" },
    { hu: "Jó estét!", it: "Buonasera!" },
    { hu: "Köszönöm szépen.", it: "Grazie mille." },
    { hu: "Elnézést!", it: "Mi scusi!" },
    { hu: "A számlát kérem.", it: "Il conto, per favore." },
    { hu: "Mennyibe kerül?", it: "Quanto costa?" },
    { hu: "Két kávét kérek.", it: "Due caffè, per favore." },
    { hu: "Egy pohár vörösbort kérek.", it: "Un bicchiere di vino rosso, per favore." },
    { hu: "Szénsavmentes / szénsavas víz", it: "Acqua naturale / frizzante" },
    { hu: "Hol van a vasútállomás?", it: "Dov'è la stazione?" },
    { hu: "Beszél angolul?", it: "Parla inglese?" },
    { hu: "Nagyon finom volt!", it: "Era buonissimo!" },
    { hu: "Segítség!", it: "Aiuto!" }
  ],

  tips: [
    { title: "Segélyhívó", text: "112 – Olaszországban is ez az általános segélyhívó szám." },
    { title: "Telefon és internet", text: "Az EU-n belül a magyar előfizetés felár nélkül működik, mint itthon." },
    { title: "Vonatjegy", text: "A papír regionális jegyet indulás előtt érvényesíteni kell a peronon álló kis gépben. Az appban vett jegyen ez nem kell." },
    { title: "Étterem", text: "A számlán gyakran van „coperto”, ez a teríték díja, nem borravaló. Borravaló nem kötelező, kerekíteni szokás." },
    { title: "Déli pihenő", text: "Kisebb városokban sok bolt kb. 13 és 17 óra között zárva van. Az éttermek este 19:30 körül nyitnak." },
    { title: "Konnektor", text: "A magyar dugó sok helyen jó, de érdemes vinni egy olcsó olasz (L típusú) átalakítót." },
    { title: "Cipő", text: "Matera és az óvárosok csupa lépcső és sima kő. Kényelmes, jól tapadó cipő kell." }
  ],

  links: [
    { title: "Trenitalia – vonatjegyek", url: "https://www.trenitalia.com" },
    { title: "Időjárás – Monopoli", url: "https://www.ilmeteo.it/meteo/Monopoli" }
  ]
};
