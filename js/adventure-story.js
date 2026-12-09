/**
 * Vadleső — Felfedezés-kaland (2026-12-08)
 *
 * A tulajdonos koncepciója alapján, nem menükártya-gyűjtemény:
 * családi kirándulós játék, a BIZTONSÁG az első. A kaland menete:
 *   1. Nevezetesség — innen indul a történet (discovery-spots.json 10 helye)
 *   2. Les / kilátó / tanösvény — felmászol, mozgást látsz egy égtáj felé
 *   3. Nagy iránytű — a biztonságos égtáj felé mutat, séta közben is
 *   4. Mini-játék indulás előtt — 9 játék közül sorsolt (nyomfelismerés,
 *      memória, hangfelismerés, kakukktojás, élőhely-párosítás,
 *      árnyékjáték, párosítás, számold meg, melyik hiányzik?)
 *   5. Mini-játék útközben, biztonságos helyen — a másik sorsolt játék
 *   6. Kirakó — a meglévő kötelező 3x3-as fotókirakó (discovery-journey.js)
 *   7. VR/AR állat + fénykép — a kamerás találkozó mintájára, saját történet
 *
 * LÉPÉSRŐL LÉPÉSRE (2026-12-09): egy képernyőn csak az aktuális
 * lépés látszik — görgetéssel sem lehet előre lesni a kirakót,
 * a videót vagy a jutalmat. A következő lépés oldalról csúszik
 * be, csak ha az előző kész. A történetindító 10 sablon közül
 * sorsolódik, a mini-játékok 9 játék közül, kalandonként 2 különböző.
 *   8. Hang a közelben — VALÓDI szívdobogás + lassú légzés hangfelvétel
 *      (Wikimedia Commons, CC BY 3.0 / Public domain); szintetizált csak tartalék
 *
 * A GPS-mag (window.VadlesoWalk), a kalandlánc (discovery-journey.js),
 * a mentések, a térkép és a kamera (camera.js / fox3d.js) érintetlen:
 * erre épít, nem írja át. A kirakóhoz a meglévő showPuzzleStep-et,
 * a mentéshez a meglévő finishDiscovery-t hívja.
 */
(function () {
  "use strict";

  /* ---------- Adatok ---------- */

  var SPECIES = {
    "red-fox": {
      name: "Vörös róka",
      photo: "assets/images/animals/mammals/vulpes-vulpes.png",
      icon: "🦊"
    },
    "roe-deer": {
      name: "Őz",
      photo: "assets/images/animals/mammals/capreolus-capreolus.jpg",
      icon: "🦌"
    },
    "red-squirrel": {
      name: "Vörös mókus",
      photo: "assets/images/animals/mammals/sciurus-vulgaris.jpg",
      icon: "🐿️"
    },
    "rana-dalmatina": {
      name: "Erdei béka",
      photo: "assets/images/animals/rana-dalmatina.jpg",
      icon: "🐸"
    }
  };

  // Történet-indítók (1-2 mondat, gyereknek) — a hely leírásából.
  // RÉGI, kézzel írt indítók: tartalékként megmaradtak, de a kaland
  // már nem ezeket használja, mert mind ugyanúgy kezdődött
  // ("Felmászok a magas lesre" — a 20. magas les...). Helyette a
  // STORY_TEMPLATES sablonjai közül sorsol a játék, hely- és
  // állatfüggően, kalandonként mást.
  var STORIES = {
    "normafa-budapest": "A Normafa rétjén reggelente mókusok szaladgálnak a fák között. Ma valaki mozgást látott a fák tetején — vajon merre ment?",
    "varosliget-budapest": "A Városliget tavai körül mókusok ugrálnak ágról ágra. A fák között most megmozdult valami — felmászol, hogy megnézd?",
    "margit-sziget-budapest": "A Margit-sziget öreg fái között mókusok élnek. A japánkert felől neszt hallottál — vajon ki lehet az?",
    "harmashatar-hegy-budapest": "A Hármashatár-hegy kilátójából messzire látni. Hajnalban rókanyomokat találtak az ösvényen — most te követed őket!",
    "dobogoko-pilis": "Dobogókő kilátójából az egész Pilis látszik. Az erdő szélén őzek legelnek — ha csendben vagy, megpillanthatod őket.",
    "nepliget-budapest": "A Népliget csendesebb részein alkonyatkor róka is megfordul. Valami megmozdult a fasorok között — nézzük meg, merre ment!",
    "velencei-to-velence": "A Velencei-tó nádasa mellett tavasszal békák élnek. A vízparton most megmozdult a nád — vajon ki ugrott el?",
    "hortobagy-halasto": "A Hortobágy pusztáján, a halastavaknál őzek élnek. A kilátóból mozgást láttál a puszta felé — kövessük a nyomokat!",
    "tihany-balaton": "Tihany kilátóiról a Balaton csillog. A félsziget erdeiben őzek élnek — a levendulamező felől neszt hallottál.",
    "zebegeny-duna-part": "Zebegény Duna-partján, a nedves réteken békák élnek. A parton most megmozdult valami a víz közelében — nézzük meg!"
  };

  // Változatos történetindító sablonok (2026-12-09): a kaland
  // helyválasztáskor egyet kisorsol — nem ugyanazt, mint az előző
  // kalandban. {species} = az állat neve kisbetűvel,
  // {cardinal} = a biztonságos égtáj. A "button" a Tovább-gomb
  // felirata, a "climb" az iránytű-képernyő mondata, a "viewpoint"
  // a megfigyelőpont neve — így sosem "a 20. magas les" indul.
  var STORY_TEMPLATES = [
    { id: "kilato", viewpoint: "Kilátó", button: "🧗 Felmászok a kilátóra",
      story: "Felmásztál a kilátóba, és a szemeddel pásztáztad a tájat. Egyszer csak megmozdult valami a bokrok között — {species} lehet az?",
      climb: "Felmásztál a kilátóra — és mozgást láttál {cardinal} felé!" },
    { id: "tanosveny", viewpoint: "Tanösvény", button: "🥾 Elindulok a tanösvényen",
      story: "A tanösvény tábláit olvasgatva haladtál, amikor friss nyomot vettél észre a sárban. A nyom {cardinal} felé vezet — vajon ki hagyta?",
      climb: "A tanösvényen haladva friss nyomot találtál — {cardinal} felé vezet!" },
    { id: "tisztas", viewpoint: "Erdei tisztás", button: "🌿 Kiérek a tisztásra",
      story: "Kiértél az erdei tisztásra, leültél egy kidőlt fára, és csak hallgatóztál. Valami motoszkál a fák tövében — hallod?",
      climb: "A tisztásról figyeled a fákat — mozgást láttál {cardinal} felé!" },
    { id: "topart", viewpoint: "Tópart", button: "🌊 Kisétálok a tópartra",
      story: "A tóparton a nád között megrezdült a víz. Valami beugrott — vagy kiugrott? Egy {species} bújt el a nádasban?",
      climb: "A tópartról a nádast figyeled — mozgást láttál {cardinal} felé!" },
    { id: "varrom", viewpoint: "Várrom", button: "🏰 Felmegyek a várromhoz",
      story: "A várrom kövei között hűvös a levegő. A fal tövében apró lábnyomokat láttál — valaki nemrég járt itt. Kövessük!",
      climb: "A várromból körbenéztél — mozgást láttál {cardinal} felé!" },
    { id: "ret", viewpoint: "Rét", button: "🌼 Átsétálok a réten",
      story: "A réten átvezető ösvényen sétáltál, amikor egy madár riasztva felreppent előtted. Valami megijesztette — vajon mi volt az?",
      climb: "A rétről figyeled a tájat — mozgást láttál {cardinal} felé!" },
    { id: "erdoszel", viewpoint: "Erdőszél", button: "🌲 Bemegyek az erdő szélére",
      story: "Az erdő szélén álltál, amikor a fák közül halk roppanást hallottál. Egy ág mozdult meg — valaki figyel téged!",
      climb: "Az erdő széléről figyelsz — mozgást láttál {cardinal} felé!" },
    { id: "patak", viewpoint: "Patakpart", button: "💧 Lemegyek a patakpartra",
      story: "A patakparton köveket ugráltál, amikor a vízben körök terjedtek szét. Valami beugrott a vízbe — nézzük meg, mi volt az!",
      climb: "A patakpartról figyeled a vizet — mozgást láttál {cardinal} felé!" },
    { id: "hajnal", viewpoint: "Hajnali erdő", button: "🌅 Elindulok hajnalban",
      story: "Kora reggel indultál, amikor még harmatos a fű. A ködben egy árny suhant el {cardinal} felé — kövesd csendben!",
      climb: "Hajnalban a ködben egy árny suhant el — {cardinal} felé!" },
    { id: "alkonyat", viewpoint: "Alkonyati erdő", button: "🌇 Elindulok alkonyatkor",
      story: "Alkonyatkor az erdő más hangokat ad. A fák között két szem csillant meg egy pillanatra — {species} lehet az?",
      climb: "Alkonyatkor két szem csillant meg a fák között — {cardinal} felé!" }
  ];

  // KARÁCSONYI történetindítók (2026-12-09, ideiglenes): csak
  // akkor sorsolódnak, ha a karácsonyi hangulat be van kapcsolva
  // (decemberben automatikusan, vagy kézzel a Beállításokban).
  // Téli képek, hóban nyomok, téli bunda — a béka kimarad a
  // karácsonyi kaland helyválasztásából, mert télen téli álmot
  // alszik. Ugyanaz a sablon-alak, mint a STORY_TEMPLATES-é.
  var CHRISTMAS_STORIES = [
    { id: "karacsony-ho", viewpoint: "Havas kilátó", button: "🎄 Felmászok a havas kilátóra",
      story: "Hó esik, és a kilátó lépcsője ropog a lábad alatt. A friss hóban apró lábnyomok vezetnek {cardinal} felé — egy {species} járhatott itt nemrég!",
      climb: "A havas kilátóból lenéztél — friss nyomok vezetnek {cardinal} felé a hóban!" },
    { id: "karacsony-fenyo", viewpoint: "Fenyves", button: "🎄 Bemegyek a fenyvesbe",
      story: "A fenyők ágán megült a hó, és karácsonyfa-illat van a levegőben. Valami megmozdult a fenyők között — egy téli bundás {species} bújt el?",
      climb: "A fenyvesből figyeled a hóesést — mozgást láttál {cardinal} felé!" },
    { id: "karacsony-nyom", viewpoint: "Havas ösvény", button: "🎄 Követem a hóban a nyomokat",
      story: "A hóban olyan tiszták a nyomok, mint egy mesekönyvben. Egy sor apró lábnyom kanyarog {cardinal} felé — vajon ki hagyta?",
      climb: "A havas ösvényen friss nyomokat találtál — {cardinal} felé vezetnek!" },
    { id: "karacsony-alkony", viewpoint: "Téli alkonyat", button: "🎄 Elindulok a téli alkonyatban",
      story: "Téli alkonyatkor korán sötétedik, és a hó kékesen csillog. A fák között egy pillanatra megcsillant két szem — {species} lehet az?",
      climb: "A téli alkonyatban két szem csillant meg a fák között — {cardinal} felé!" }
  ];

  // Karácsonyi hangulat be van-e kapcsolva? (js/christmas.js —
  // ha az a modul nincs betöltve, nincs karácsonyi történet.)
  function isChristmas() {
    try {
      return !!(window.VadlesoChristmas &&
        typeof window.VadlesoChristmas.isActive === "function" &&
        window.VadlesoChristmas.isActive());
    } catch (e) { return false; }
  }

  // Hangfelismerés: LEÍRT hangok — őszintén: a játékban nincs
  // állathang-fájl, ezért a hangot szövegként kapod, és a fotók
  // közül kell kiválasztanod, kié. Nem állítjuk, hogy lejátszanánk.
  var SOUNDS = {
    "red-fox": { sound: "„Vakk-vakk!”", hint: "Rövid, ugatásszerű hang az éjszakában." },
    // JAVÍTÁS (2026-12-09): az őz hangja NE legyen ugyanaz a
    // "Vakk-vakk", mint a rókáé — a kettő összekeverhető volt.
    // Az őz riasztóhangja tényleg ugatásszerű, de az őzanya
    // hívóhangja halk, fütty-szerű — ez egyértelműen más.
    "roe-deer": { sound: "„Fütty-fütty!”", hint: "Halk, fütty-szerű hívóhang — az őzanya így hívja a gidáját." },
    "red-squirrel": { sound: "„Csip-csip, csattogás!”", hint: "Csipogó, csattogó hang a fák közül." },
    "rana-dalmatina": { sound: "„Bre-ke-ke!”", hint: "A béka a vízparton brekeg." }
  };

  // Kakukktojás-készletek: 3 egy csoportba tartozó állat + 1 kilógó.
  // Minden fotó valódi, a repóban lévő állatfotó.
  var ODD_ONE_OUT_SETS = [
    { members: ["red-fox", "roe-deer", "red-squirrel"], odd: "rana-dalmatina",
      reason: "A béka kétéltű — vízhez kötődik, a többiek emlősök." },
    { members: ["red-fox", "canis-lupus", "lynx-lynx"], odd: "lepus-europaeus",
      reason: "A nyúl növényevő préda — a többiek ragadozók." },
    { members: ["castor-fiber", "lutra-lutra", "rana-dalmatina"], odd: "red-squirrel",
      reason: "A mókus nem vízhez kötődik — a többiek vízparton élnek." },
    { members: ["red-fox", "erinaceus-roumanicus", "meles-meles"], odd: "red-squirrel",
      reason: "A mókus nappal aktív — a többiek éjjel is mozognak." }
  ];

  // További állatfotók a kakukktojás-játékhoz (fajazonosító → fotó, név).
  var EXTRA_ANIMALS = {
    "canis-lupus": { name: "Szürke farkas", photo: "assets/images/animals/mammals/canis-lupus.jpg" },
    "lynx-lynx": { name: "Hiúz", photo: "assets/images/animals/mammals/lynx-lynx.jpg" },
    "lepus-europaeus": { name: "Mezei nyúl", photo: "assets/images/animals/mammals/lepus-europaeus.jpg" },
    "castor-fiber": { name: "Eurázsiai hód", photo: "assets/images/animals/mammals/castor-fiber.jpg" },
    "lutra-lutra": { name: "Vidra", photo: "assets/images/animals/mammals/lutra-lutra.jpg" },
    "erinaceus-roumanicus": { name: "Keleti sün", photo: "assets/images/animals/mammals/erinaceus-roumanicus.jpg" },
    "meles-meles": { name: "Borz", photo: "assets/images/animals/mammals/meles-meles.jpg" }
  };

  // Élőhely-párosítás: melyik állat hol él LEGINKÁBB?
  // JAVÍTÁS (2026-12-09): a mókus FŐ élőhelye az ERDŐ, nem a
  // városi park — a park csak másodlagos, fás parkban élhet.
  // Több állatnak több élőhelye is igaz (róka: erdő, rét, park;
  // őz: erdő és rét; béka: vízpart és nedves erdő), ezért a játék
  // fajonként csak EGY igaz élőhelyet kínál fel: a többi
  // választási lehetőség olyan élőhely, ahol az adott állat
  // NEM él, vagy ami biztosan nem a fő élőhelye. Így nincs olyan
  // kérdés, ahol két válasz is igaz lenne, de a játék csak
  // egyet fogadna el helyesnek.
  //   primary     — a faj FŐ élőhelye (a helyes válasz)
  //   alsoTrue    — más élőhelyek, ahol szintén előfordul
  //                 (a játék NEM kínálja fel, a magyarázat
  //                 viszont megemlíti őket)
  //   distractors — 3 olyan élőhely, ami biztosan NEM a faj
  //                 fő élőhelye (innen jönnek a rossz válaszok)
  var HABITAT_INFO = {
    "red-fox": {
      primary: "Erdő",
      alsoTrue: ["Rét", "Városi park"],
      distractors: ["Vízpart", "Sivatag", "Tenger"],
      explain: "A róka fő élőhelye az erdő — de nagyon alkalmazkodó, réten és városi parkban is megél."
    },
    "roe-deer": {
      primary: "Rét",
      alsoTrue: ["Erdő"],
      distractors: ["Vízpart", "Városi park", "Sivatag"],
      explain: "Az őz fő élőhelye a rét és az erdőszél — erdőben is jár, de legelni a rétre jön ki."
    },
    "red-squirrel": {
      primary: "Erdő",
      alsoTrue: ["Városi park"],
      distractors: ["Vízpart", "Rét", "Sivatag"],
      explain: "A mókus fő élőhelye az erdő — városi parkban is élhet, ha vannak fák, de alapvetően erdei állat."
    },
    "rana-dalmatina": {
      primary: "Vízpart",
      alsoTrue: ["Nedves erdő"],
      distractors: ["Rét", "Városi park", "Sivatag"],
      explain: "Az erdei béka fő élőhelye a vízpart — nedves erdőben is él, de víz nélkül nem marad meg."
    }
  };

  // A "les" nem mindig les: kilátó, tanösvény, bármi, amit kiránduláskor használnak.
  var VIEWPOINTS = {
    lookout: "Kilátó",
    mountain: "Hegyi kilátó",
    meadow: "Erdei tisztás — megfigyelőpont",
    park: "Park — megfigyelőpont",
    lake: "Tóparti megfigyelőpont",
    bridge: "Folyóparti megfigyelőpont",
    castle: "Várrom — megfigyelőpont",
    historic_site: "Nevezetesség — megfigyelőpont",
    nature_trail: "Tanösvény — megfigyelőpont",
    forest_hide: "Erdei les",
    waterfall: "Vizesés — megfigyelőpont"
  };

  var CARDINALS = ["É", "ÉK", "K", "DK", "D", "DNY", "NY", "ÉNY"];

  // JAVÍTÁS (2026-12-09, B6): a "-val/-vel" rag nem toldható rá
  // mechanikusan a faj nevére ("mókusval", "rókaval" hibás).
  // Fajonként a helyes, toldalékolt alak:
  var SPECIES_WITH_SUFFIX = {
    "red-fox": "rókával",
    "roe-deer": "őzzel",
    "red-squirrel": "mókussal",
    "rana-dalmatina": "békával"
  };

  // Tárgyeset a "Láttam egy ..." mondathoz — a név + "t" toldalék
  // mechanikusan hibás lenne ("rókat", "békat").
  var SPECIES_ACCUSATIVE = {
    "red-fox": "rókát",
    "roe-deer": "őzet",
    "red-squirrel": "mókust",
    "rana-dalmatina": "békát"
  };

  // Rövid megfigyelőpont-nevek a "Felmásztál ..." mondathoz —
  // a VIEWPOINTS hosszú alakja ("Erdei tisztás — megfigyelőpont")
  // oda nem illik, és a névelő is hibás lenne ("a erdei tisztás").
  var VIEWPOINT_SHORT = {
    lookout: "kilátóra",
    mountain: "hegyi kilátóra",
    meadow: "erdei tisztásra",
    park: "parkba",
    lake: "tópartra",
    bridge: "folyópartra",
    castle: "várromhoz",
    historic_site: "nevezetességhez",
    nature_trail: "tanösvényre",
    forest_hide: "erdei lesre",
    waterfall: "vízeséshez"
  };

  /* ---------- Állapot ---------- */

  var state = {
    places: [],
    place: null,
    species: null,
    step: 0,
    heading: null, // fok, deviceorientation-ból; null = nincs irányérzékelő
    compassTimer: null,
    heartbeat: null, // { ctx, timer }
    cameraStream: null,
    photoDataUrl: null,
    arMode: null, // "video" | "frame"
    videoOk: false,
    specialMoment: false, // "Most!" ablak aktív-e
    specialTaken: false, // különleges pillanatban készült-e a fotó
    skippedPhoto: false, // a játékos nem fényképezte le az állatot
    placesLoaded: false,
    storyTemplate: null, // az aktuális kaland kisorsolt történetindítója
    christmasBonusGiven: false, // karácsonyi +20 XP csak egyszer / kaland
    games: [], // az aktuális kaland 2 mini-játéka (különbözőek)
    gameSlot: 0 // 1 = indulás előtti, 2 = útközbeni mini-játék
  };

  function $(id) { return document.getElementById(id); }

  function show(el) { if (el) el.classList.remove("hidden"); }
  function hide(el) { if (el) el.classList.add("hidden"); }

  function showView(name) {
    if (typeof window.VadlesoShowView === "function") window.VadlesoShowView(name);
  }

  /* ---------- Segédek ---------- */

  function distanceMeters(lat1, lon1, lat2, lon2) {
    if (window.VadlesoDiscovery && window.VadlesoDiscovery.distanceMeters) {
      return window.VadlesoDiscovery.distanceMeters(lat1, lon1, lat2, lon2);
    }
    var rad = function (v) { return v * Math.PI / 180; };
    var dLat = rad(lat2 - lat1), dLon = rad(lon2 - lon1);
    var a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
      Math.cos(rad(lat1)) * Math.cos(rad(lat2)) *
      Math.sin(dLon / 2) * Math.sin(dLon / 2);
    return 6371000 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  function bearingDegrees(lat1, lon1, lat2, lon2) {
    var rad = function (v) { return v * Math.PI / 180; };
    var deg = function (v) { return v * 180 / Math.PI; };
    var dLon = rad(lon2 - lon1);
    var y = Math.sin(dLon) * Math.cos(rad(lat2));
    var x = Math.cos(rad(lat1)) * Math.sin(rad(lat2)) -
      Math.sin(rad(lat1)) * Math.cos(rad(lat2)) * Math.cos(dLon);
    return (deg(Math.atan2(y, x)) + 360) % 360;
  }

  function cardinalName(deg) {
    return CARDINALS[Math.round(deg / 45) % 8];
  }

  // Friss, pontos GPS-helyzet? (Ugyanaz a mérce, mint a kalandláncban:
  // pontosság ≤ 35 m, legfeljebb 60 másodperces.)
  function usablePosition() {
    var p = window.VadlesoCurrentPosition;
    if (!p) return null;
    var age = Date.now() - Number(p.timestamp);
    if (!Number.isFinite(Number(p.latitude)) ||
        !Number.isFinite(Number(p.longitude)) ||
        !Number.isFinite(Number(p.accuracy)) ||
        Number(p.accuracy) > 35 || age < 0 || age > 60000) return null;
    return p;
  }

  // JAVÍTÁS (2026-12-09, B4): a kaland mini-játékai (nyomfelismerés,
  // memória) eddig az awardMiniGame-en keresztül a "Gondozási játékok"
  // számlálót növelték, a "Mini-játékok" pedig 0 maradt. Most a
  // VadlesoProgression.awardAdventureMiniGame-et hívjuk, ami a
  // stats.minigames-et növeli. A gondozási játékok továbbra is az
  // awardMiniGame-et használják (animal-care.js).
  function award(points, gameId) {
    if (!window.VadlesoProgression) return;
    try {
      if (typeof window.VadlesoProgression.awardAdventureMiniGame === "function") {
        window.VadlesoProgression.awardAdventureMiniGame(gameId, points);
      } else if (typeof window.VadlesoProgression.awardMiniGame === "function") {
        window.VadlesoProgression.awardMiniGame(gameId, points);
      }
    } catch (e) { /* nem blokkol */ }
  }

  // JAVÍTÁS (2026-12-08): a kaland állapota localStorage-be mentődik,
  // hogy oldalfrissítés után folytatható legyen, ne kezdődjön elölről.
  // Csak a hely azonosítóját és a lépés számát mentjük (nincs személyes adat).
  var SAVE_KEY = "vadlesoAdventureState";

  function saveState() {
    try {
      if (!state.place) { localStorage.removeItem(SAVE_KEY); return; }
      localStorage.setItem(SAVE_KEY, JSON.stringify({
        placeId: state.place.id,
        step: state.step,
        savedAt: Date.now()
      }));
    } catch (e) { /* a mentés hiánya nem blokkolja a játékot */ }
  }

  function clearState() {
    try { localStorage.removeItem(SAVE_KEY); } catch (e) { /* nem blokkol */ }
  }

  function loadSavedState() {
    try {
      var raw = localStorage.getItem(SAVE_KEY);
      if (!raw) return null;
      var data = JSON.parse(raw);
      if (!data || !data.placeId || !data.step) return null;
      // 24 óránál régebbi félbehagyott kalandot nem folytatunk.
      if (Date.now() - Number(data.savedAt || 0) > 24 * 3600 * 1000) return null;
      return data;
    } catch (e) { return null; }
  }

  // LÉPÉSRŐL LÉPÉSRE (2026-12-09): a kaland egy képernyőn csak
  // EGY lépést mutat. A jövőbeli lépések nem a DOM-ban vannak
  // láthatóan lent, görgetéssel sem lehet előre lesni a kirakót,
  // a videót vagy a jutalmat — a következő lépés csak akkor
  // jelenik meg, oldalról becsúszva, ha az előző kész. A
  // folyamatjelző is csak az aktuális lépés nevét írja ki, a
  // jövőbeli lépések nevét nem sorolja fel.
  var STEP_NAMES = {
    0: "Helyválasztás",
    1: "A történet",
    2: "Les és nagy iránytű",
    3: "Mini-játék indulás előtt",
    4: "Mini-játék útközben",
    5: "Kirakó",
    6: "Az állat megjelenik"
  };

  // A kaland összes képernyője — egyszerre csak egy látszik.
  var STEP_PANELS = [
    "adventure-places", "adventure-story", "adventure-compass-panel",
    "adventure-game", "adventure-puzzle-host", "adventure-ar"
  ];

  function showStepPanel(id) {
    STEP_PANELS.forEach(function (pid) {
      var el = $(pid);
      if (!el) return;
      if (pid === id) {
        el.classList.remove("hidden");
        // Oldalról becsúszó animáció: az osztály levétele +
        // visszarakása újraindítja a CSS-animációt.
        el.classList.remove("adventure-slide-in");
        void el.offsetWidth;
        el.classList.add("adventure-slide-in");
      } else {
        el.classList.add("hidden");
      }
    });
    // A folyamatjelző csak akkor látszik, ha már elkezdődött a
    // kaland (helyválasztáskor még rejtve — ott nincs mit jelezni).
    var steps = $("adventure-steps");
    if (steps) {
      if (wizardStep() > 0) steps.classList.remove("hidden");
      else steps.classList.add("hidden");
    }
  }

  function wizardStep() {
    // state.step (1–7) → varázsló-lépés (0–6).
    if (state.step <= 0) return 0;
    if (state.step === 1) return 1;
    if (state.step <= 3) return 2;
    if (state.step === 4) return 3;
    if (state.step === 5) return 4;
    if (state.step === 6) return 5;
    return 6;
  }

  function setStep(n) {
    state.step = n;
    var progress = $("adventure-step-progress");
    if (progress) {
      var w = wizardStep();
      progress.textContent = (w + 1) + ". lépés / 7 — " + STEP_NAMES[w];
    }
    var bar = $("adventure-step-bar-fill");
    if (bar) bar.style.width = Math.round(((wizardStep() + 1) / 7) * 100) + "%";
    // Régi lépéslista: ha még létezik a DOM-ban, frissítjük,
    // de a HTML-ben már csak a folyamatjelző van.
    var items = document.querySelectorAll("#adventure-step-list li");
    if (items && items.length) {
      items.forEach(function (li) {
        var s = Number(li.dataset.step);
        li.classList.toggle("done", s < n);
        li.classList.toggle("current", s === n);
      });
    }
    saveState();
  }

  // Véletlen sorrend + az előző kalanddal való egyezés elkerülése.
  function pickDifferent(list, lastKey, storageKey) {
    var last = null;
    try { last = localStorage.getItem(storageKey); } catch (e) { last = null; }
    var pool = list.filter(function (item) { return item[lastKey] !== last; });
    if (!pool.length) pool = list.slice();
    var picked = pool[Math.floor(Math.random() * pool.length)];
    try { localStorage.setItem(storageKey, picked[lastKey]); } catch (e) { /* nem blokkol */ }
    return picked;
  }

  function shuffle(arr) {
    var a = arr.slice();
    for (var i = a.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = a[i]; a[i] = a[j]; a[j] = t;
    }
    return a;
  }

  function fillTemplate(text) {
    var sp = state.species ? state.species.name.toLowerCase() : "az állat";
    var card = "?";
    try {
      var b = safeBearing();
      if (b) card = cardinalName(b.deg);
    } catch (e) { card = "?"; }
    return String(text || "")
      .replace(/\{species\}/g, sp)
      .replace(/\{cardinal\}/g, card);
  }

  /* ---------- 1. Nevezetességek ---------- */

  function speciesInfo(speciesId) {
    var info = SPECIES[speciesId];
    if (info) return info;
    var known = window.VadlesoNotice && window.VadlesoNotice.species &&
      window.VadlesoNotice.species[speciesId];
    return {
      name: (known && known.name) || speciesId,
      photo: "",
      icon: (known && known.icon) || "🐾"
    };
  }

  async function loadPlaces() {
    var list = $("adventure-place-list");
    if (state.placesLoaded) return;
    try {
      var data = null;
      if (window.VadlesoSpots && typeof window.VadlesoSpots.load === "function") {
        data = await window.VadlesoSpots.load();
      }
      var raw = (data && Array.isArray(data.locations)) ? data.locations : [];
      state.places = raw
        .map(function (place) {
          return window.VadlesoSpots.normalizePlace
            ? window.VadlesoSpots.normalizePlace(place)
            : place;
        })
        .filter(function (place) { return place && place.journeyReady; });
      // Tartalék, ha a data/discovery-spots.json még üres az élő oldalon:
      // a 2 legismertebb hely beépített másolata (ugyanazokkal a
      // koordinátákkal és GPS-állomásokkal, mint az 1. fázis fájljában).
      if (!state.places.length) {
        var fallback = [
          { id: "normafa-budapest", name: "Normafa, Budapest", latitude: 47.50328, longitude: 18.96589, type: "meadow", habitat: "forest", speciesId: "red-squirrel", description: "Nyilvános kirándulóhely a Budai-hegységben: rét, erdőszél és jelölt turistaösvények. Mókusokat gyakran látni a fák között.", safetyNote: "Csak jelölt ösvényeken közlekedj, és gyerekként mindig felnőttel menj kirándulni!", stages: [{ latitude: 47.50328, longitude: 18.96589, name: "Normafa rét – első nyomállomás" }, { latitude: 47.50438, longitude: 18.96649, name: "Normafa erdőszél – második nyomállomás" }] },
          { id: "varosliget-budapest", name: "Városliget, Budapest", latitude: 47.51559, longitude: 19.07861, type: "park", habitat: "urban", speciesId: "red-squirrel", description: "Budapest legnagyobb közparkja: tavak, fasorok és rétek. A mókusok a park fái között élnek, és nappal is megfigyelhetők.", safetyNote: "Maradj a park sétányain, és gyerekként mindig felnőttel fedezz fel!", stages: [{ latitude: 47.51559, longitude: 19.07861, name: "Városliget – első nyomállomás" }, { latitude: 47.51669, longitude: 19.07921, name: "Városliget fasor – második nyomállomás" }] }
        ];
        state.places = fallback
          .map(function (place) {
            return window.VadlesoSpots.normalizePlace
              ? window.VadlesoSpots.normalizePlace(place)
              : place;
          })
          .filter(function (place) { return place && place.journeyReady; });
      }
      state.placesLoaded = true;
    } catch (error) {
      if (list) list.innerHTML = "<p>A helyszínek most nem tölthetők be. Frissítsd az oldalt!</p>";
      return;
    }
    renderPlaces();
  }

  function formatDistance(m) {
    if (m < 1000) return Math.round(m) + " m";
    // Magyar tizedesvessző: "1,2 km".
    return (Math.round(m / 100) / 10).toString().replace(".", ",") + " km";
  }

  function placeCard(place, distanceText) {
    var sp = speciesInfo(place.speciesId);
    var multi = window.VadlesoSpots && window.VadlesoSpots.hasMultipleSpecies
      ? window.VadlesoSpots.hasMultipleSpecies(place) : false;
    var card = document.createElement("button");
    card.type = "button";
    card.className = "adventure-place-card";
    card.dataset.placeId = place.id;
    card.innerHTML =
      (sp.photo
        ? '<img class="adventure-place-photo" src="' + sp.photo + '" alt="' + sp.name + '">'
        : "") +
      "<strong>" + place.name + "</strong>" +
      // ÁLLATVÁLASZTÁS (2026-12-09): több állat is élhet egy helyen,
      // ezért a kártya nem egyetlen fajt ígér, hanem azt, hogy
      // több állat közül sorsolódik ki a kaland állata.
      "<small>" + (multi ? "🐾 Több állat is él itt" : sp.icon + " " + sp.name) + " · " +
      (VIEWPOINTS[place.type] || "Megfigyelőpont") +
      (distanceText ? " · 📍 " + distanceText : "") + "</small>";
    card.addEventListener("click", function () { choosePlace(place.id); });
    return card;
  }

  // JAVÍTÁS (2026-12-09, B1+B2): a helylista egy 2 oszlopos rács
  // (#adventure-place-list). Korábban a bevezető megjegyzés, a
  // GPS-gomb és a keresőmező is a rács GYEREKE volt, ezért a
  // bevezető keskeny bal oszlopba szorult, szavanként tört, a
  // kereső csak fél szélességű lett, a GPS-gomb pedig magas, üres
  // zöld csempének látszott. Most a rácsban CSAK helykártyák vannak;
  // a megjegyzés, a GPS-gomb és a kereső külön, teljes szélességű
  // eszköztárban (#adventure-place-tools) él, a rács ELŐTT.
  // A kereső most SZŰRI a rácsot: beíráskor a rácsban csak a
  // találatok jelennek meg — korábban a találatok a szűretlen
  // 2-es rács ALÁ kerültek, és a hely kétszer is látszott.
  function placeTools() {
    var list = $("adventure-place-list");
    if (!list) return null;
    var tools = document.getElementById("adventure-place-tools");
    if (!tools) {
      tools = document.createElement("div");
      tools.id = "adventure-place-tools";
      tools.className = "adventure-place-tools";
      list.parentNode.insertBefore(tools, list);
    }
    return tools;
  }

  function renderPlaceCards(list, places, noteHtml) {
    list.replaceChildren();
    places.forEach(function (place) {
      list.appendChild(placeCard(place, place._distanceText || ""));
    });
    var tools = placeTools();
    if (tools) {
      tools.replaceChildren();
      if (noteHtml) {
        var note = document.createElement("p");
        note.className = "adventure-places-note";
        note.innerHTML = noteHtml;
        tools.appendChild(note);
      }
    }
  }

  function withDistances(pos) {
    return state.places.map(function (place) {
      var m = distanceMeters(Number(pos.latitude), Number(pos.longitude),
        Number(place.latitude), Number(place.longitude));
      var copy = Object.assign({}, place);
      copy._distance = m;
      copy._distanceText = formatDistance(m);
      return copy;
    }).sort(function (a, b) { return a._distance - b._distance; });
  }

  function renderNearest(pos) {
    var list = $("adventure-place-list");
    if (!list) return;
    var near = withDistances(pos).filter(function (p) { return p._distance <= 20000; });
    if (near.length) {
      renderPlaceCards(list, near.slice(0, 5),
        "📍 A legközelebbi " + Math.min(5, near.length) +
        " hely 20 km-en belül — válassz egyet, és indul a kaland!");
    } else {
      var closest = withDistances(pos).slice(0, 3);
      renderPlaceCards(list, closest,
        "📍 20 km-en belül most nincs kalandhely — ezek vannak a legközelebb. " +
        "Ha odamész, a lista frissül. Addig kereshetsz is:");
    }
    addSearchBox();
  }

  function renderTrialAndSearch() {
    var list = $("adventure-place-list");
    if (!list) return;
    // GPS nélkül: csak a 2 próbamód-hely + kereső. A többi 636 hely
    // nem kerül listába — csak akkor jelenik meg, ha a játékos
    // GPS szerint a közelébe ér (lásd renderNearest).
    var trial = [];
    ["normafa-budapest", "varosliget-budapest"].forEach(function (id) {
      state.places.forEach(function (p) { if (p.id === id) trial.push(p); });
    });
    if (!trial.length) trial = state.places.slice(0, 2);
    renderPlaceCards(list, trial,
      "🏠 GPS-helyzet most nincs, ezért próbamódban játszhatsz: " +
      "válassz a 2 hely közül, vagy keress név szerint!");
    var tools = placeTools();
    var gpsBtn = document.createElement("button");
    gpsBtn.type = "button";
    gpsBtn.className = "action-button adventure-secondary";
    gpsBtn.textContent = "📍 GPS-helyzet lekérése — közeli helyek";
    gpsBtn.addEventListener("click", function () { renderPlaces(); });
    tools.appendChild(gpsBtn);
    addSearchBox();
  }

  // Ékezet-érzéketlen keresés: "gyomro" megtalálja "Gyömrő"-t is.
  function foldText(text) {
    return String(text || "").toLowerCase()
      .normalize("NFD").replace(/[\u0300-\u036f]/g, "");
  }

  function addSearchBox() {
    var tools = placeTools();
    if (!tools) return;
    var old = tools.querySelector(".adventure-search");
    if (old) old.remove();
    var wrap = document.createElement("div");
    wrap.className = "adventure-search";
    wrap.innerHTML =
      '<label for="adventure-place-search">🔎 Hely keresése név szerint:</label>' +
      '<input id="adventure-place-search" type="search" autocomplete="off" ' +
      'placeholder="pl. Gyömrő, Normafa, Eger…">';
    tools.appendChild(wrap);
    var input = wrap.querySelector("#adventure-place-search");
    var list = $("adventure-place-list");
    // A szűrés előtti állapot, hogy a keresés törlésekor
    // vissza tudjuk állítani az eredeti kártyákat.
    var baseCards = Array.prototype.slice.call(list.children);
    input.addEventListener("input", function () {
      var q = foldText(input.value.trim());
      if (q.length < 2) {
        list.replaceChildren();
        baseCards.forEach(function (card) { list.appendChild(card); });
        return;
      }
      var found = state.places.filter(function (place) {
        return foldText(place.name).indexOf(q) !== -1;
      }).slice(0, 10);
      list.replaceChildren();
      if (!found.length) {
        list.innerHTML = "<p>Nincs ilyen nevű hely a listában.</p>";
        return;
      }
      found.forEach(function (place) {
        list.appendChild(placeCard(place, ""));
      });
    });
  }

  function renderPlaces() {
    var list = $("adventure-place-list");
    if (!list) return;
    if (!state.places.length) {
      list.innerHTML = "<p>Most nincs kalandra kész hely. Próbáld újra később!</p>";
      return;
    }
    // 1) Ha a játék már ismeri a friss GPS-helyzetet, abból dolgozunk.
    var pos = usablePosition();
    if (pos) {
      renderNearest(pos);
      var savedPos = loadSavedState();
      if (savedPos) restoreAdventure(savedPos);
      return;
    }
    // 2) Egy lövésnyi GPS-lekérés (nem folyamatos követés).
    list.innerHTML = "<p>Közeli helyek keresése…</p>";
    if (navigator.geolocation && typeof navigator.geolocation.getCurrentPosition === "function") {
      var done = false;
      var timer = setTimeout(function () {
        if (!done) { done = true; renderTrialAndSearch(); }
      }, 8000);
      try {
        navigator.geolocation.getCurrentPosition(
          function (p) {
            if (done) return;
            done = true;
            clearTimeout(timer);
            renderNearest(p.coords);
          },
          function () {
            if (done) return;
            done = true;
            clearTimeout(timer);
            renderTrialAndSearch();
          },
          { enableHighAccuracy: false, timeout: 7000, maximumAge: 60000 }
        );
      } catch (e) {
        done = true;
        clearTimeout(timer);
        renderTrialAndSearch();
      }
    } else {
      renderTrialAndSearch();
    }
    // 3) Ha közben frissítés érkezik (pl. a kaland folytatása),
    // a helyreállítás a mentett állapotból történik (lásd init).
    var saved = loadSavedState();
    if (saved) restoreAdventure(saved);
  }

  // KARÁCSONYI KALAND (2026-12-09, ideiglenes): a karácsonyi
  // kártya / szalag innen indítja a kalandot — téli helyet
  // választ (róka / őz / mókus; a béka kimarad, mert télen téli
  // álmot alszik). A kaland menete ugyanaz a 7 lépés, csak a
  // történetindító téli (lásd choosePlace + CHRISTMAS_STORIES).
  function startChristmasAdventure(placeIds) {
    var ids = placeIds && placeIds.length ? placeIds :
      ["normafa-budapest", "harmashatar-hegy-budapest",
       "dobogoko-pilis", "varosliget-budapest"];
    var found = null;
    ids.forEach(function (id) {
      if (found) return;
      state.places.forEach(function (p) { if (p.id === id) found = p; });
    });
    if (!found && state.places.length) found = state.places[0];
    if (!found) return;
    showView("explore");
    choosePlace(found.id);
  }

  // TÓPARTI TÁRSAK (2026-12-09): tóparti helyen a kaland elején
  // megmutatjuk, kik élnek még a víz körül — réce, halak,
  // vízimadarak a lexikonból, fotóval. Nem kalandállatok (nincs
  // hozzájuk videó), csak megfigyelhető társak.
  function renderWaterNeighbours(place) {
    var section = $("adventure-story");
    if (!section) return;
    var old = document.getElementById("adventure-water-neighbours");
    if (old) old.remove();
    var list = window.VadlesoSpots && window.VadlesoSpots.waterNeighbours
      ? window.VadlesoSpots.waterNeighbours(place) : [];
    if (!list.length) return;
    var box = document.createElement("div");
    box.id = "adventure-water-neighbours";
    box.style.cssText = "margin:14px 0;padding:12px;border:2px solid #7fb0c9;border-radius:14px;background:#e8f2f7;color:#23404f;text-align:left;";
    var html = "<strong>💧 Tóparti társak — nézz körül, kik élnek még itt!</strong>";
    list.forEach(function (n) {
      html += '<div style="display:flex;gap:10px;align-items:center;margin-top:10px;">' +
        '<img src="' + n.photo + '" alt="' + n.name + '" style="width:64px;height:64px;object-fit:cover;border-radius:10px;flex:0 0 auto;">' +
        '<span><strong>' + n.name + '</strong><br><small>' + n.fact + '</small></span></div>';
    });
    html += "<small>Őket csak megfigyeljük — nem zavarjuk meg, és nem etetjük őket.</small>";
    box.innerHTML = html;
    var safety = $("adventure-story-safety");
    if (safety && safety.parentNode) safety.parentNode.insertBefore(box, safety.nextSibling);
    else section.appendChild(box);
  }

  function choosePlace(placeId) {
    var place = null;
    state.places.forEach(function (p) { if (p.id === placeId) place = p; });
    if (!place) return;
    // ÁLLATVÁLASZTÁS (2026-12-09): a helyhez tartozó állatot a napi
    // sorsolás adja (speciesOptions vagy helytípus) — a hely
    // másolatán, hogy az eredeti lista speciesId-je változatlan
    // maradjon. A sorsolás naponta rögzített, ezért a történet
    // fotója, a feladatok és a mentés ugyanazt az állatot kapja.
    var picked = window.VadlesoSpots && window.VadlesoSpots.pickSpecies
      ? window.VadlesoSpots.pickSpecies(place)
      : place.speciesId;
    var runPlace = Object.assign({}, place);
    if (picked) runPlace.speciesId = picked;
    state.place = runPlace;
    state.species = speciesInfo(runPlace.speciesId);
    state.games = pickGames();
    state.gameSlot = 0;
    // Történetindító sorsolása: karácsonyi hangulatban a téli
    // sablonok közül, egyébként a 10 általános közül — sosem
    // ugyanazt, mint az előző kalandban.
    state.storyTemplate = pickDifferent(
      isChristmas() ? CHRISTMAS_STORIES : STORY_TEMPLATES,
      "id", "vadlesoLastStoryTemplate");
    setStep(1);
    showStepPanel("adventure-story");
    $("adventure-story-title").textContent =
      (isChristmas() ? "🎄 " : "") + "📖 " + place.name + " — a történet";
    var photo = $("adventure-story-photo");
    if (state.species.photo) {
      photo.src = state.species.photo;
      photo.alt = state.species.name;
      photo.classList.remove("hidden");
    } else {
      photo.classList.add("hidden");
    }
    // Történet: a kisorsolt sablon szövege (hely- és állatfüggő).
    // Ha valamiért nincs sablon, a hely leírása a tartalék.
    $("adventure-story-text").textContent =
      state.storyTemplate ? fillTemplate(state.storyTemplate.story) :
      (place.description ? place.description + " Vajon merre ment?" : "");
    $("adventure-story-type").textContent =
      "🔭 Megfigyelőpont: " + (state.storyTemplate ? state.storyTemplate.viewpoint :
      (VIEWPOINTS[place.type] || "megfigyelőpont")) +
      " — a megfigyelőpont nem mindig les: lehet kilátó, tanösvény, vagy bármi, amit kiránduláskor használnak.";
    var safetyText = "🛡️ " + (place.safetyNote || "Csak jelölt ösvényeken, felnőttel menj!");
    // NAGY BŐVÍTÉS (2026-12-09): dinamikus időjárás — a kaland
    // szövege igazodik a valós időjáráshoz (ha van adat).
    try {
      var wAdvice = window.VadlesoWeather && window.VadlesoWeather.advice;
      if (wAdvice) safetyText += " " + wAdvice;
    } catch (e) { /* az időjárás-tanács hiánya nem blokkol */ }
    $("adventure-story-safety").textContent = safetyText;
    renderWaterNeighbours(runPlace);
    var climbBtn = $("adventure-climb-button");
    if (climbBtn && state.storyTemplate) climbBtn.textContent = state.storyTemplate.button;
  }

  /* ---------- 2–3. Les + nagy iránytű ---------- */

  function targetStage() {
    if (!state.place || !state.place.stages || !state.place.stages[1]) return null;
    return state.place.stages[1];
  }

  function safeBearing() {
    if (!state.place || !state.place.stages || !state.place.stages[0] ||
        !state.place.stages[1]) return null;
    var pos = usablePosition();
    if (pos) {
      return {
        deg: bearingDegrees(Number(pos.latitude), Number(pos.longitude),
          Number(state.place.stages[1].latitude), Number(state.place.stages[1].longitude)),
        fromGps: true
      };
    }
    return {
      deg: bearingDegrees(
        Number(state.place.stages[0].latitude), Number(state.place.stages[0].longitude),
        Number(state.place.stages[1].latitude), Number(state.place.stages[1].longitude)),
      fromGps: false
    };
  }

  function updateCompass() {
    var b = safeBearing();
    if (!b) return;
    var needle = $("adventure-compass-needle");
    var rose = $("adventure-compass-rose");
    if (state.heading !== null) {
      if (rose) rose.setAttribute("transform", "rotate(" + (-state.heading) + " 100 100)");
      if (needle) needle.setAttribute("transform",
        "rotate(" + (b.deg - state.heading) + " 100 100)");
    } else {
      if (rose) rose.removeAttribute("transform");
      if (needle) needle.setAttribute("transform", "rotate(" + b.deg + " 100 100)");
    }
    var readout = $("adventure-compass-readout");
    var pos = usablePosition();
    var dist = "";
    if (pos && targetStage()) {
      var m = Math.round(distanceMeters(Number(pos.latitude), Number(pos.longitude),
        Number(targetStage().latitude), Number(targetStage().longitude)));
      dist = " — a következő állomás " + m + " méterre van.";
    }
    if (readout) {
      readout.textContent = "A biztonságos irány: " + cardinalName(b.deg) +
        " (" + Math.round(b.deg) + "°)" + dist;
    }
    var note = $("adventure-compass-note");
    if (note) {
      note.textContent = b.fromGps
        ? "GPS-helyzeted alapján mutatja az irányt. Ha elfordulsz, az iránytű veled fordul."
        : "GPS-helyzet most nincs — a térkép szerinti irányt mutatja (a két állomás között). Indítsd el a GPS-sétát a térképen, és élő lesz!";
    }
  }

  function startCompassUpdates() {
    stopCompassUpdates();
    updateCompass();
    state.compassTimer = setInterval(updateCompass, 2000);
  }

  function stopCompassUpdates() {
    if (state.compassTimer) { clearInterval(state.compassTimer); state.compassTimer = null; }
  }

  function wireHeading() {
    var button = $("adventure-heading-button");
    if (!button || button.dataset.wired) return;
    button.dataset.wired = "true";
    button.addEventListener("click", function () {
      function listen() {
        window.addEventListener("deviceorientation", function (event) {
          var heading = null;
          if (typeof event.webkitCompassHeading === "number") {
            heading = event.webkitCompassHeading;
          } else if (typeof event.alpha === "number") {
            heading = (360 - event.alpha) % 360;
          }
          if (heading !== null && Number.isFinite(heading)) {
            state.heading = heading;
            updateCompass();
          }
        });
        button.textContent = "🧭 Irányérzékelő bekapcsolva";
        button.disabled = true;
        updateCompass();
      }
      // iPhone-on engedély kell, és csak koppintásra kérhető.
      if (window.DeviceOrientationEvent &&
          typeof window.DeviceOrientationEvent.requestPermission === "function") {
        window.DeviceOrientationEvent.requestPermission()
          .then(function (result) {
            if (result === "granted") listen();
            else button.textContent = "🧭 Az irányérzékelő nem engedélyezett — az iránytű északra tájolt marad.";
          })
          .catch(function () {
            button.textContent = "🧭 Az irányérzékelő nem érhető el — az iránytű északra tájolt marad.";
          });
      } else if ("DeviceOrientationEvent" in window) {
        listen();
      } else {
        button.textContent = "🧭 Ezen a készüléken nincs irányérzékelő — az iránytű északra tájolt marad.";
        button.disabled = true;
      }
    });
  }

  function climbLookout() {
    if (!state.place) return;
    setStep(2);
    showStepPanel("adventure-compass-panel");
    wireHeading();
    startCompassUpdates();
    $("adventure-compass-text").textContent =
      state.storyTemplate ? fillTemplate(state.storyTemplate.climb) :
      ("Felmásztál " + (VIEWPOINT_SHORT[state.place.type] || "a megfigyelőpontra") +
      " — és mozgást láttál " + cardinalName(safeBearing().deg) + " felé! " +
      "Az az irány MINDIG a biztonságos helyet mutatja: forgalomtól elzárt, sétáló helyet.");
    setStep(3);
  }

  /* ---------- Mini-játékok: 9 játék, kalandonként 2 különböző ----------
   * Változatosság (2026-12-09): a két mini-játék helye (indulás
   * előtt + útközben) NEM mindig ugyanaz. A kaland elején 9 játék
   * közül sorsolunk 2 különbözőt, és az előző kaland párosítását
   * sem ismételjük meg. A készlet:
   *   tracks  — nyomfelismerés (a kaland állatáról, meglévő feladatok)
   *   memory  — memóriajáték valódi fotókkal (meglévő)
   *   sound   — hangfelismerés: leírt hang + fotóválasztás
   *   odd     — kakukktojás: 4 fotó, 1 kilóg
   *   habitat — élőhely-párosítás: hol él az állat?
   *   shadow  — árnyékjáték: sziluettből kell felismerni az állatot (új)
   *   pairs   — párosítás: állat + nyoma / élőhelye, 3 pár (új)
   *   count   — számold meg: hány állat van a képen? 3 kör (új)
   *   missing — melyik hiányzik? 4 fotó, egyet elrejtünk (új)
   * A "hang" leírva szerepel — nincs hangfájl a játékban, ezt a
   * játék ki is írja, nem tesz úgy, mintha lejátszaná. */

  var GAME_POOL = ["tracks", "memory", "sound", "odd", "habitat",
    "shadow", "pairs", "count", "missing"];
  var GAME_TITLES = {
    tracks: "Nyomfelismerés",
    memory: "Memória",
    sound: "Hangfelismerés",
    odd: "Kakukktojás",
    habitat: "Ki hol él?",
    shadow: "Árnyékjáték",
    pairs: "Párosítás",
    count: "Számold meg!",
    missing: "Melyik hiányzik?"
  };

  function pickGames() {
    var shuffled = shuffle(GAME_POOL);
    var pair = shuffled.slice(0, 2);
    // Az előző kaland párosítását ne ismételjük: ha ugyanaz a
    // két játék jönne ki (bármilyen sorrendben), cseréljük az
    // egyiket a készlet egy harmadik tagjára.
    var last = null;
    try { last = JSON.parse(localStorage.getItem("vadlesoLastGames") || "null"); } catch (e) { last = null; }
    if (last && last.length === 2 &&
        pair.indexOf(last[0]) !== -1 && pair.indexOf(last[1]) !== -1) {
      var spare = GAME_POOL.filter(function (g) { return pair.indexOf(g) === -1; });
      if (spare.length) pair[1] = spare[Math.floor(Math.random() * spare.length)];
    }
    try { localStorage.setItem("vadlesoLastGames", JSON.stringify(pair)); } catch (e) { /* nem blokkol */ }
    return pair;
  }

  // Egy mini-játék indítása a sorsolt készletből. onDone = mit
  // csináljon a játék, ha kész (következő lépés).
  function startGameSlot(slot, onDone) {
    state.gameSlot = slot;
    var gameId = (state.games && state.games[slot - 1]) || (slot === 1 ? "tracks" : "memory");
    if (slot === 1) setStep(4);
    else setStep(5);
    if (gameId === "tracks") startTracksGame(onDone);
    else if (gameId === "memory") startMemoryGame(false, onDone);
    else if (gameId === "sound") startSoundGame(onDone);
    else if (gameId === "odd") startOddOneOutGame(onDone);
    else if (gameId === "habitat") startHabitatGame(onDone);
    else if (gameId === "shadow") startShadowGame(onDone);
    else if (gameId === "pairs") startPairsGame(onDone);
    else if (gameId === "count") startCountGame(onDone);
    else if (gameId === "missing") startMissingGame(onDone);
    else startTracksGame(onDone);
  }

  function gameEl() { return $("adventure-game"); }

  function showGame(html) {
    var el = gameEl();
    el.replaceChildren();
    var box = document.createElement("div");
    box.className = "adventure-game-box";
    box.innerHTML = html;
    el.appendChild(box);
    showStepPanel("adventure-game");
    return box;
  }

  function startTracksGame(onDone) {
    var doneNext = typeof onDone === "function" ? onDone : offerStep5;
    var el = gameEl();
    el.replaceChildren();
    // JAVÍTÁS (2026-12-08): a nyomfelismerő a KALAND ÁLLATÁRÓL szól.
    // A discovery-journey.js tasks táblája fajonként tartalmaz
    // nyomfelismerő kérdéseket (róka / őz / mókus / béka) — azt
    // használjuk. A régi hód-trükk (castor-fiber, mert annál jött ki
    // a "tracks" típus a hash-ből) megszűnt: a kérdés eddig a
    // hódról szólt, miközben a kaland állata mókus vagy róka volt.
    var tasks = window.VadlesoJourney && window.VadlesoJourney.tasks &&
      window.VadlesoJourney.tasks[state.place.speciesId];
    var task = tasks && tasks[0];
    if (task) {
      var box = document.createElement("div");
      box.className = "adventure-game-box";
      box.innerHTML =
        "<h3>🔎 Nyomfelismerés — " + state.species.name + "</h3>" +
        "<p>" + task.question + "</p>" +
        '<p class="adventure-tracks-feedback" aria-live="polite"></p>';
      var feedback = box.querySelector(".adventure-tracks-feedback");
      var answers = task.answers.slice();
      for (var i = answers.length - 1; i > 0; i--) {
        var j = Math.floor(Math.random() * (i + 1));
        var tmp = answers[i]; answers[i] = answers[j]; answers[j] = tmp;
      }
      var done = false;
      answers.forEach(function (answer, idx) {
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "action-button adventure-answer";
        btn.textContent = answer;
        btn.addEventListener("click", function () {
          if (done) return;
          if (idx !== answers.indexOf(task.answers[task.correct])) {
            // Hibás válasz: visszajelzés, újra lehet próbálni —
            // a gombok nem tiltódnak le, a kaland nem akad el.
            feedback.textContent = "🌱 Nem egészen! Nézd meg újra a nyomokat, és próbáld meg még egyszer.";
            return;
          }
          done = true;
          box.querySelectorAll("button").forEach(function (b) { b.disabled = true; });
          feedback.textContent = "🌟 Sikeres megfigyelési kihívás! " +
            (task.explanation || "") + " +25 XP.";
          award(25, "nyomfelismeres");
          var advanced = false;
          var advance = function () {
            if (advanced) return;
            advanced = true;
            doneNext();
          };
          var next = document.createElement("button");
          next.type = "button";
          next.className = "action-button";
          next.textContent = "➡️ Tovább a következő játékhoz";
          next.addEventListener("click", advance);
          box.appendChild(next);
          setTimeout(advance, 1500);
        });
        box.appendChild(btn);
      });
      el.appendChild(box);
      showStepPanel("adventure-game");
      return;
    }
    // Tartalék: ha a faj feladatai nem érhetők el, általános
    // nyomfelismerő — de a szövege egyértelműen jelzi, hogy ez NEM
    // a kaland állatáról szól.
    if (window.VadlesoAnimalGames &&
        typeof window.VadlesoAnimalGames.start === "function") {
      var note = document.createElement("p");
      note.textContent = "Ez most egy általános nyomfelismerő játék " +
        "(az eurázsiai hód nyomairól) — nem a kaland állatáról szól, " +
        "mert ahhoz most nem érhető el feladat.";
      el.appendChild(note);
      window.VadlesoAnimalGames.start(
        { id: "castor-fiber", names: { hu: "Eurázsiai hód" }, taxonomy: { class: "Emlősök" } },
        el,
        function () { award(25, "nyomfelismeres"); }
      );
      showStepPanel("adventure-game");
      var check = setInterval(function () {
        var ok = el.querySelector(".care-game-panel p") &&
          /Sikeres megfigyelési kihívás/.test(el.textContent);
        if (ok) { clearInterval(check); setTimeout(doneNext, 1200); }
      }, 500);
    } else {
      showGame("<h3>🔎 Nyomfelismerés</h3><p>A nyomfelismerő játék most nem érhető el. Frissítsd az oldalt!</p>");
    }
  }

  /* ---------- 5. Mini-játék útközben: a 2. állomáson nyílik ----------
   * A kapu (megérkezés-ellenőrzés) ugyanaz marad, de a mögötte
   * nyíló játék már nem mindig memória: a kaland elején kisorsolt
   * 2. játék indul — hangfelismerés, kakukktojás vagy
   * élőhely-párosítás is lehet. */

  function offerStep5() {
    setStep(5);
    var nextTitle = GAME_TITLES[(state.games && state.games[1]) || "memory"] || "Mini-játék";
    var box = showGame(
      "<h3>🧠 Mini-játék útközben — " + nextTitle + "</h3>" +
      "<p>Sétálj tovább a biztonságos irányba, a 2. állomásig! " +
      "Ott, biztonságos helyen nyílik a játék.</p>" +
      '<p id="adventure-step5-status">Távolság ellenőrzése…</p>' +
      '<button type="button" id="adventure-arrived-button" class="action-button">📍 Megérkeztem — ellenőrzés</button> ' +
      '<button type="button" id="adventure-walk-start-button" class="action-button">🧭 GPS séta indítása</button> ' +
      '<button type="button" id="adventure-trial-button" class="action-button adventure-secondary">🏠 Próbamód: megérkeztem (GPS nélkül)</button>'
    );
    var status = box.querySelector("#adventure-step5-status");
    function refreshStatus() {
      var pos = usablePosition();
      var target = targetStage();
      if (!target) { status.textContent = "Ehhez a helyhez nincs 2. állomás."; return; }
      if (!pos) {
        status.textContent = "GPS-helyzet most nincs. Indítsd el a GPS-sétát, vagy próbáld ki otthon a Próbamóddal!";
        return;
      }
      var m = Math.round(distanceMeters(Number(pos.latitude), Number(pos.longitude),
        Number(target.latitude), Number(target.longitude)));
      status.textContent = m <= 35
        ? "Megérkeztél! A 2. állomás " + m + " méterre van — nyithatod a memóriajátékot."
        : "A 2. állomás még " + m + " méterre van. Sétálj tovább az iránytű szerint!";
    }
    refreshStatus();
    box.querySelector("#adventure-arrived-button").addEventListener("click", function () {
      var pos = usablePosition();
      var target = targetStage();
      if (!pos) {
        status.textContent = "Friss GPS-helyzet most nincs. Indítsd el a GPS-sétát, várj a pontos helymeghatározásra — vagy használd a Próbamódot otthon!";
        return;
      }
      var m = distanceMeters(Number(pos.latitude), Number(pos.longitude),
        Number(target.latitude), Number(target.longitude));
      if (m <= 35) startGameSlot(2, offerPuzzle);
      else {
        status.textContent = "Még " + Math.round(m) + " méter van hátra a 2. állomásig. Sétálj tovább!";
        refreshStatus();
      }
    });
    box.querySelector("#adventure-walk-start-button").addEventListener("click", function () {
      if (window.VadlesoWalk && typeof window.VadlesoWalk.start === "function") {
        window.VadlesoWalk.start();
        status.textContent = "GPS-séta elindult — várj a pontos helymeghatározásra, majd ellenőrizd újra!";
      } else {
        status.textContent = "A GPS-séta most nem indítható el.";
      }
    });
    box.querySelector("#adventure-trial-button").addEventListener("click", function () {
      startGameSlot(2, offerPuzzle);
    });
  }

  function startMemoryGame(trial, onDone) {
    var doneNext = typeof onDone === "function" ? onDone : offerPuzzle;
    var animals = ["red-fox", "roe-deer", "red-squirrel", "rana-dalmatina"];
    var cards = [];
    animals.forEach(function (id) {
      cards.push({ id: id, photo: SPECIES[id].photo, name: SPECIES[id].name });
      cards.push({ id: id, photo: SPECIES[id].photo, name: SPECIES[id].name });
    });
    for (var i = cards.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var tmp = cards[i]; cards[i] = cards[j]; cards[j] = tmp;
    }
    var box = showGame(
      "<h3>🧠 Memória — az állatok képeivel</h3>" +
      "<p>Fordíts fel két kártyát! Találd meg a 4 párt." +
      (trial ? " (Próbamód — GPS nélkül)" : "") + "</p>" +
      '<div class="adventure-memory-grid"></div>' +
      '<p class="adventure-memory-status" aria-live="polite"></p>'
    );
    var grid = box.querySelector(".adventure-memory-grid");
    var statusEl = box.querySelector(".adventure-memory-status");
    var first = null, lock = false, matched = 0;
    cards.forEach(function (card) {
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "adventure-memory-card";
      btn.innerHTML = '<img src="' + card.photo + '" alt="' + card.name + '"><span>❓</span>';
      btn.addEventListener("click", function () {
        if (lock || btn.classList.contains("flipped") || btn.classList.contains("matched")) return;
        btn.classList.add("flipped");
        if (!first) { first = btn; return; }
        var firstId = first.dataset.speciesId;
        if (firstId === card.id) {
          first.classList.add("matched");
          btn.classList.add("matched");
          first = null;
          matched++;
          statusEl.textContent = "Pár megvan! " + matched + " / 4 pár.";
          if (matched === 4) {
            statusEl.textContent = "🎉 Mind a 4 párt megtaláltad! +25 XP.";
            award(25, "memoria");
            setTimeout(doneNext, 1200);
          }
        } else {
          lock = true;
          var prev = first;
          first = null;
          setTimeout(function () {
            prev.classList.remove("flipped");
            btn.classList.remove("flipped");
            lock = false;
          }, 900);
        }
      });
      btn.dataset.speciesId = card.id;
      grid.appendChild(btn);
    });
  }

  /* ---------- ÚJ: Hangfelismerés (leírt hang + fotóválasztás) ----------
   * 4 kör, mind a 4 kaland-állat hangja egyszer sorra kerül
   * (véletlen sorrendben). Őszinte felirat: nincs hangfájl a
   * játékban, a hangot leírva kapod — a fotók közül kell
   * kiválasztanod, kié. Helyes válasz körönként, +25 XP a
   * 4 kör végén. Hibás válasz: visszajelzés, újra lehet próbálni. */
  function startSoundGame(onDone) {
    var doneNext = typeof onDone === "function" ? onDone : offerPuzzle;
    var order = shuffle(["red-fox", "roe-deer", "red-squirrel", "rana-dalmatina"]);
    var round = 0;
    function nextRound() {
      if (round >= order.length) {
        var box = showGame(
          "<h3>🔊 Hangfelismerés — kész!</h3>" +
          "<p>🎉 Mind a 4 hangot felismerted! +25 XP.</p>" +
          '<button type="button" id="adventure-sound-next" class="action-button">➡️ Tovább a következő lépésre</button>'
        );
        award(25, "hangfelismeres");
        box.querySelector("#adventure-sound-next").addEventListener("click", doneNext);
        setTimeout(doneNext, 1500);
        return;
      }
      var correctId = order[round];
      var sound = SOUNDS[correctId];
      var choices = shuffle([correctId].concat(
        shuffle(["red-fox", "roe-deer", "red-squirrel", "rana-dalmatina"]
          .filter(function (id) { return id !== correctId; })).slice(0, 2)));
      var box = showGame(
        "<h3>🔊 Hangfelismerés — " + (round + 1) + ". / 4</h3>" +
        "<p><strong>Hallod? " + sound.sound + "</strong></p>" +
        "<p>" + sound.hint + "</p>" +
        "<p><small>Őszintén: a hangot most leírva kapod, mert nincs hangfájl a játékban — a fotók közül válaszd ki, kié ez a hang!</small></p>" +
        '<div class="adventure-choice-grid"></div>' +
        '<p class="adventure-sound-feedback" aria-live="polite"></p>'
      );
      var grid = box.querySelector(".adventure-choice-grid");
      var feedback = box.querySelector(".adventure-sound-feedback");
      choices.forEach(function (id) {
        var info = SPECIES[id];
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "adventure-choice-card";
        btn.innerHTML = (info.photo ? '<img src="' + info.photo + '" alt="' + info.name + '">' : "") +
          "<span>" + info.name + "</span>";
        btn.addEventListener("click", function () {
          if (id === correctId) {
            feedback.textContent = "🌟 Igen! Ez a " + info.name.toLowerCase() + " hangja.";
            grid.querySelectorAll("button").forEach(function (b) { b.disabled = true; });
            round++;
            setTimeout(nextRound, 1000);
          } else {
            feedback.textContent = "🌱 Nem egészen! Hallgasd meg újra a leírást, és próbáld meg még egyszer.";
          }
        });
        grid.appendChild(btn);
      });
    }
    nextRound();
  }

  /* ---------- ÚJ: Kakukktojás ----------
   * 4 valódi állatfotó: 3 egy csoportba tartozik, 1 kilóg.
   * Egy kör, +25 XP helyes válaszra. Hibás válasz: visszajelzés,
   * újra lehet próbálni. A készlet véletlenszerűen sorsolódik. */
  function startOddOneOutGame(onDone) {
    var doneNext = typeof onDone === "function" ? onDone : offerPuzzle;
    var set = ODD_ONE_OUT_SETS[Math.floor(Math.random() * ODD_ONE_OUT_SETS.length)];
    var all = set.members.concat([set.odd]);
    var order = shuffle(all);
    var box = showGame(
      "<h3>🥚 Kakukktojás</h3>" +
      "<p>Négy állat van itt. Hárman egy csoportba tartoznak — <strong>egy viszont kilóg!</strong> Melyik az?</p>" +
      '<div class="adventure-choice-grid"></div>' +
      '<p class="adventure-odd-feedback" aria-live="polite"></p>'
    );
    var grid = box.querySelector(".adventure-choice-grid");
    var feedback = box.querySelector(".adventure-odd-feedback");
    order.forEach(function (id) {
      var info = SPECIES[id] || EXTRA_ANIMALS[id];
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "adventure-choice-card";
      btn.innerHTML = (info.photo ? '<img src="' + info.photo + '" alt="' + info.name + '">' : "") +
        "<span>" + info.name + "</span>";
      btn.addEventListener("click", function () {
        if (id === set.odd) {
          feedback.textContent = "🌟 Igen! " + set.reason + " +25 XP.";
          award(25, "kakukktojas");
          grid.querySelectorAll("button").forEach(function (b) { b.disabled = true; });
          var next = document.createElement("button");
          next.type = "button";
          next.className = "action-button";
          next.textContent = "➡️ Tovább a következő lépésre";
          next.addEventListener("click", doneNext);
          box.appendChild(next);
          setTimeout(doneNext, 1500);
        } else {
          feedback.textContent = "🌱 Nem ő a kakukktojás! Nézd meg újra mind a négyet.";
        }
      });
      grid.appendChild(btn);
    });
  }

  /* ---------- ÚJ: Élőhely-párosítás ("Ki hol él?") ----------
   * 3 kör, körönként egy állatfotó + "Mi a fő élőhelye?" —
   * fajonként csak EGY igaz élőhely van a 4 válasz között
   * (lásd HABITAT_INFO). +25 XP a 3 kör végén.
   * Hibás válasz: visszajelzés, újra lehet próbálni. */
  function startHabitatGame(onDone) {
    var doneNext = typeof onDone === "function" ? onDone : offerPuzzle;
    var order = shuffle(["red-fox", "roe-deer", "red-squirrel", "rana-dalmatina"]).slice(0, 3);
    var round = 0;
    function nextRound() {
      if (round >= order.length) {
        var box = showGame(
          "<h3>🏡 Ki hol él? — kész!</h3>" +
          "<p>🎉 Mind a 3 állat élőhelyét eltaláltad! +25 XP.</p>" +
          '<button type="button" id="adventure-habitat-next" class="action-button">➡️ Tovább a következő lépésre</button>'
        );
        award(25, "elohely");
        box.querySelector("#adventure-habitat-next").addEventListener("click", doneNext);
        setTimeout(doneNext, 1500);
        return;
      }
      var id = order[round];
      var info = SPECIES[id];
      var hab = HABITAT_INFO[id];
      var correct = hab.primary;
      // Csak a fő élőhely igaz a felkínált 4 közül: a rossz
      // válaszok olyan élőhelyek, ahol az állat nem él, vagy
      // ami biztosan nem a fő élőhelye.
      var choices = shuffle([correct].concat(hab.distractors));
      var box = showGame(
        "<h3>🏡 Ki hol él? — " + (round + 1) + ". / 3</h3>" +
        "<p>Mi a " + info.name.toLowerCase() + " <strong>fő</strong> élőhelye?</p>" +
        '<div class="adventure-choice-grid adventure-choice-single">' +
        (info.photo ? '<img class="adventure-choice-hero" src="' + info.photo + '" alt="' + info.name + '">' : "") +
        "</div>" +
        '<div class="adventure-choice-list"></div>' +
        '<p class="adventure-habitat-feedback" aria-live="polite"></p>'
      );
      var list = box.querySelector(".adventure-choice-list");
      var feedback = box.querySelector(".adventure-habitat-feedback");
      choices.forEach(function (habitat) {
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "action-button adventure-answer";
        btn.textContent = habitat;
        btn.addEventListener("click", function () {
          if (habitat === correct) {
            feedback.textContent = "🌟 Igen! " + hab.explain;
            list.querySelectorAll("button").forEach(function (b) { b.disabled = true; });
            round++;
            setTimeout(nextRound, 1000);
          } else {
            feedback.textContent = "🌱 Nem egészen! Gondold át, hol él LEGINKÁBB ez az állat.";
          }
        });
        list.appendChild(btn);
      });
    }
    nextRound();
  }

  // Párosítás: minden állathoz a nyoma + élőhelye. A nyom
  // leírása a játékban szerepel — nem állítjuk, hogy valódi
  // nyomfotó, a szöveg a nyom leírása.
  var PAIR_TRACKS = {
    "red-fox": { track: "🦊 Mancsnyom a sárban — 4 ujj, karmok nyoma", habitat: "Erdő" },
    "roe-deer": { track: "🦌 Kétágú patanyom a puha földben", habitat: "Erdőszél, rét" },
    "red-squirrel": { track: "🐿️ Megrágott toboz a fa tövében", habitat: "Erdő" },
    "rana-dalmatina": { track: "🐸 Ugrásnyomok a vízparti iszapban", habitat: "Vízpart" },
    "canis-lupus": { track: "🐺 Nagy mancsnyom — mint a kutyáé, csak nagyobb", habitat: "Erdő" },
    "lynx-lynx": { track: "🐆 Nagy, kerek mancsnyom — karom nyoma nélkül", habitat: "Erdő" },
    "lepus-europaeus": { track: "🐇 Hosszú hátsó láb nyoma — elöl kicsi, hátul nagy", habitat: "Rét" },
    "castor-fiber": { track: "🦫 Rágott faforgács a vízparton", habitat: "Vízpart" },
    "lutra-lutra": { track: "🦦 Csúszdanyom a parton — a vidra hason csúszott", habitat: "Vízpart" },
    "erinaceus-roumanicus": { track: "🦔 Apró tappancsnyom a harmatos fűben", habitat: "Erdő" },
    "meles-meles": { track: "🦡 Ásónyom a földben — a borz kaparta ki", habitat: "Erdő" }
  };

  // Minden játszható állat (a 4 kaland-állat + a kakukktojás
  // készleteiből már ismert 7 faj) — névvel és valódi fotóval.
  function animalInfo(id) {
    return SPECIES[id] || EXTRA_ANIMALS[id] || null;
  }
  var ALL_GAME_ANIMALS = ["red-fox", "roe-deer", "red-squirrel",
    "rana-dalmatina", "canis-lupus", "lynx-lynx", "lepus-europaeus",
    "castor-fiber", "lutra-lutra", "erinaceus-roumanicus", "meles-meles"];

  // "Tovább" gomb + automatikus továbblépés (mint a többi
  // játéknál): a játékos megnyomhatja, de 1,5 mp múlva magától is
  // továbbmegy — a kaland sehol nem akad el.
  function gameDoneButton(box, doneNext, label) {
    var advanced = false;
    var advance = function () {
      if (advanced) return;
      advanced = true;
      doneNext();
    };
    var next = document.createElement("button");
    next.type = "button";
    next.className = "action-button";
    next.textContent = label || "➡️ Tovább a következő lépésre";
    next.addEventListener("click", advance);
    box.appendChild(next);
    setTimeout(advance, 1500);
    return advance;
  }

  /* ---------- ÚJ: Árnyékjáték ----------
   * A valódi fotóból CSS filterrel (brightness(0)) készült
   * sziluett — nem rajzolt kép. 3 fotó közül kell kiválasztani,
   * kié az árnyék. Egy kör, +25 XP helyes válaszra. Hibás
   * válasz: visszajelzés, újra lehet próbálni. */
  function startShadowGame(onDone) {
    var doneNext = typeof onDone === "function" ? onDone : offerPuzzle;
    var correctId = ALL_GAME_ANIMALS[Math.floor(Math.random() * ALL_GAME_ANIMALS.length)];
    var correct = animalInfo(correctId);
    var distractors = shuffle(ALL_GAME_ANIMALS.filter(function (id) { return id !== correctId; })).slice(0, 2);
    var choices = shuffle([correctId].concat(distractors));
    var box = showGame(
      "<h3>👤 Árnyékjáték</h3>" +
      "<p>Nézd meg az árnyékot! Melyik állat vetíti? Válaszd ki a fotók közül!</p>" +
      '<div class="adventure-shadow-wrap">' +
      '<img class="adventure-shadow-img" src="' + correct.photo + '" alt="Állat árnyéka">' +
      "</div>" +
      '<div class="adventure-choice-grid"></div>' +
      '<p class="adventure-shadow-feedback" aria-live="polite"></p>'
    );
    var grid = box.querySelector(".adventure-choice-grid");
    var feedback = box.querySelector(".adventure-shadow-feedback");
    choices.forEach(function (id) {
      var info = animalInfo(id);
      var btn = document.createElement("button");
      btn.type = "button";
      btn.className = "adventure-choice-card";
      btn.innerHTML = (info.photo ? '<img src="' + info.photo + '" alt="' + info.name + '">' : "") +
        "<span>" + info.name + "</span>";
      btn.addEventListener("click", function () {
        if (id === correctId) {
          feedback.textContent = "🌟 Igen! Ez a " + info.name.toLowerCase() + " árnyéka. +25 XP.";
          award(25, "arnyekjatek");
          grid.querySelectorAll("button").forEach(function (b) { b.disabled = true; });
          gameDoneButton(box, doneNext);
        } else {
          feedback.textContent = "🌱 Nem egészen! Nézd meg újra az árnyék alakját — fülek, farok, lábak!";
        }
      });
      grid.appendChild(btn);
    });
  }

  /* ---------- ÚJ: Párosítás ----------
   * 3 kör: körönként egy állatfotó, hozzá kell párosítani a
   * nyomát (3 leírás-kártya közül). A nyom leírása szöveg —
   * őszintén jelezve, hogy leírás, nem nyomfotó. +25 XP a
   * 3 kör végén. Hibás válasz: visszajelzés, újra lehet próbálni. */
  function startPairsGame(onDone) {
    var doneNext = typeof onDone === "function" ? onDone : offerPuzzle;
    var order = shuffle(ALL_GAME_ANIMALS).slice(0, 3);
    var round = 0;
    function nextRound() {
      if (round >= order.length) {
        var box = showGame(
          "<h3>🔗 Párosítás — kész!</h3>" +
          "<p>🎉 Mind a 3 párt megtaláltad! +25 XP.</p>"
        );
        award(25, "parositas");
        gameDoneButton(box, doneNext);
        return;
      }
      var id = order[round];
      var info = animalInfo(id);
      var correctTrack = PAIR_TRACKS[id].track;
      var distractors = shuffle(ALL_GAME_ANIMALS.filter(function (x) { return x !== id; }))
        .slice(0, 2).map(function (x) { return PAIR_TRACKS[x].track; });
      var choices = shuffle([correctTrack].concat(distractors));
      var box = showGame(
        "<h3>🔗 Párosítás — " + (round + 1) + ". / 3</h3>" +
        "<p>Melyik nyom tartozik ehhez az állathoz?</p>" +
        '<div class="adventure-choice-grid adventure-choice-single">' +
        (info.photo ? '<img class="adventure-choice-hero" src="' + info.photo + '" alt="' + info.name + '">' : "") +
        "</div>" +
        "<p><small>A nyomok leírását olvasod — valódi nyomfotó most nincs a játékban.</small></p>" +
        '<div class="adventure-choice-list"></div>' +
        '<p class="adventure-pairs-feedback" aria-live="polite"></p>'
      );
      var list = box.querySelector(".adventure-choice-list");
      var feedback = box.querySelector(".adventure-pairs-feedback");
      choices.forEach(function (track) {
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "action-button adventure-answer";
        btn.textContent = track;
        btn.addEventListener("click", function () {
          if (track === correctTrack) {
            feedback.textContent = "🌟 Igen! Ez a " + info.name.toLowerCase() + " nyoma.";
            list.querySelectorAll("button").forEach(function (b) { b.disabled = true; });
            round++;
            setTimeout(nextRound, 1000);
          } else {
            feedback.textContent = "🌱 Nem ez a nyoma! Nézd meg az állatot, és gondold át: mekkora, hol jár?";
          }
        });
        list.appendChild(btn);
      });
    }
    nextRound();
  }

  /* ---------- ÚJ: Számold meg! ----------
   * 3 kör: körönként egy fotó többször egymás mellett (2–4
   * példányban, véletlen darabszámmal), meg kell számolni,
   * hány állat van a képen. 3 szám közül kell választani.
   * +25 XP a 3 kör végén. Hibás válasz: visszajelzés,
   * újra lehet próbálni. Őszintén: ugyanannak a fotónak
   * a példányait számolod — a képen tényleg ennyi állat van. */
  function startCountGame(onDone) {
    var doneNext = typeof onDone === "function" ? onDone : offerPuzzle;
    var order = shuffle(ALL_GAME_ANIMALS).slice(0, 3);
    var round = 0;
    function nextRound() {
      if (round >= order.length) {
        var box = showGame(
          "<h3>🔢 Számold meg! — kész!</h3>" +
          "<p>🎉 Mind a 3 képet jól megszámoltad! +25 XP.</p>"
        );
        award(25, "szamoldmeg");
        gameDoneButton(box, doneNext);
        return;
      }
      var id = order[round];
      var info = animalInfo(id);
      var count = 2 + Math.floor(Math.random() * 3); // 2, 3 vagy 4
      var numberChoices = shuffle([count,
        Math.max(1, count - 1),
        Math.min(6, count + 1)].filter(function (v, i, a) { return a.indexOf(v) === i; }));
      var imgs = "";
      for (var i = 0; i < count; i++) {
        imgs += '<img class="adventure-count-img" src="' + info.photo + '" alt="' + info.name + '">';
      }
      var box = showGame(
        "<h3>🔢 Számold meg! — " + (round + 1) + ". / 3</h3>" +
        "<p>Hány " + info.name.toLowerCase() + " van a képen? Számold meg őket!</p>" +
        '<div class="adventure-count-grid">' + imgs + "</div>" +
        '<div class="adventure-choice-list"></div>' +
        '<p class="adventure-count-feedback" aria-live="polite"></p>'
      );
      var list = box.querySelector(".adventure-choice-list");
      var feedback = box.querySelector(".adventure-count-feedback");
      numberChoices.forEach(function (n) {
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "action-button adventure-answer";
        btn.textContent = String(n);
        btn.addEventListener("click", function () {
          if (n === count) {
            feedback.textContent = "🌟 Igen! Pontosan " + count + " van a képen.";
            list.querySelectorAll("button").forEach(function (b) { b.disabled = true; });
            round++;
            setTimeout(nextRound, 1000);
          } else {
            feedback.textContent = "🌱 Nem egészen! Számold meg újra, lassan, egyesével — mutass rá mindegyikre!";
          }
        });
        list.appendChild(btn);
      });
    }
    nextRound();
  }

  /* ---------- ÚJ: Melyik hiányzik? ----------
   * 4 állatfotó — a játékos megnézi, megjegyzi, majd a
   * gombbal elrejt egyet. 3 fotó közül kell kiválasztani,
   * ki tűnt el. Egy kör, +25 XP helyes válaszra. Hibás
   * válasz: visszajelzés, újra lehet próbálni — az üres
   * hely és a 3 választási lehetőség megmarad. */
  function startMissingGame(onDone) {
    var doneNext = typeof onDone === "function" ? onDone : offerPuzzle;
    var set = shuffle(ALL_GAME_ANIMALS).slice(0, 4);
    var missingId = set[Math.floor(Math.random() * set.length)];
    var others = shuffle(ALL_GAME_ANIMALS.filter(function (id) { return set.indexOf(id) === -1; })).slice(0, 2);
    var choices = shuffle([missingId].concat(others));
    var box = showGame(
      "<h3>🕵️ Melyik hiányzik?</h3>" +
      "<p>Nézd meg jól a 4 állatot, jegyezd meg őket! Ha kész vagy, nyomd meg a gombot — egyet elrejtek.</p>" +
      '<div class="adventure-choice-grid adventure-missing-set"></div>' +
      '<button type="button" id="adventure-missing-hide" class="action-button">🙈 Elrejtem az egyiket!</button>' +
      '<p class="adventure-missing-feedback" aria-live="polite"></p>'
    );
    var grid = box.querySelector(".adventure-missing-set");
    var feedback = box.querySelector(".adventure-missing-feedback");
    set.forEach(function (id) {
      var info = animalInfo(id);
      var card = document.createElement("div");
      card.className = "adventure-choice-card adventure-missing-card";
      card.dataset.animalId = id;
      card.innerHTML = (info.photo ? '<img src="' + info.photo + '" alt="' + info.name + '">' : "") +
        "<span>" + info.name + "</span>";
      grid.appendChild(card);
    });
    box.querySelector("#adventure-missing-hide").addEventListener("click", function () {
      var hideBtn = box.querySelector("#adventure-missing-hide");
      hideBtn.disabled = true;
      var card = grid.querySelector('[data-animal-id="' + missingId + '"]');
      if (card) {
        card.classList.add("adventure-missing-hidden");
        card.innerHTML = '<div class="adventure-missing-empty">❓</div><span>???</span>';
      }
      feedback.textContent = "Egyik állat eltűnt! Melyik hiányzik? Válaszd ki!";
      var choiceGrid = document.createElement("div");
      choiceGrid.className = "adventure-choice-grid";
      box.appendChild(choiceGrid);
      choices.forEach(function (id) {
        var info = animalInfo(id);
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "adventure-choice-card";
        btn.innerHTML = (info.photo ? '<img src="' + info.photo + '" alt="' + info.name + '">' : "") +
          "<span>" + info.name + "</span>";
        btn.addEventListener("click", function () {
          if (id === missingId) {
            feedback.textContent = "🌟 Igen! A " + info.name.toLowerCase() + " hiányzik. +25 XP.";
            award(25, "melyikhianyzik");
            choiceGrid.querySelectorAll("button").forEach(function (b) { b.disabled = true; });
            gameDoneButton(box, doneNext);
          } else {
            feedback.textContent = "🌱 Ő nem hiányzik — ő ott van a képen! Nézd meg újra a 4 helyet.";
          }
        });
        choiceGrid.appendChild(btn);
      });
    });
  }

  /* ---------- 6. Kirakó (meglévő, kötelező) + szívdobogás ---------- */

  function offerPuzzle() {
    setStep(6);
    var box = showGame(
      "<h3>🧩 Kirakó — már közel vagy!</h3>" +
      "<p>Csak a szíved dobogását hallod… lassan lélegezz. " +
      "Rakd össze az állat képét — csak a kész kirakó után jelenik meg az állat!</p>" +
      '<button type="button" id="adventure-puzzle-button" class="action-button">🧩 Kirakó indítása</button>'
    );
    box.querySelector("#adventure-puzzle-button").addEventListener("click", function () {
      startHeartbeat();
      preloadAnimalVideo();
      startPuzzle();
    });
  }

  function puzzleError(message) {
    var box = showGame(
      "<h3>🧩 Kirakó</h3><p>" + message + "</p>" +
      '<button type="button" id="adventure-puzzle-retry" class="action-button">🔄 Újrapróbálom a kirakót</button>'
    );
    box.querySelector("#adventure-puzzle-retry").addEventListener("click", function () {
      startPuzzle();
    });
  }

  // A mentés + jutalom csak sikeres kirakás után futhat, és csak
  // akkor lépünk tovább az AR-lépésre, ha a mentés tényleg sikerült.
  // A finishDiscovery a siker végén this.active = null-t állít be,
  // mentési hibánál viszont az active a kalandon marad — ezt
  // ellenőrizzük, mielőtt továbbmennénk.
  function finishAfterPuzzle() {
    var journey = { place: state.place, speciesId: state.place.speciesId };
    function afterSave() {
      var ok = !window.VadlesoJourney || window.VadlesoJourney.active !== journey;
      if (ok) { openAR(); return; }
      puzzleError("A mentés nem sikerült — a kirakó megvan, " +
        "de a felfedezés nem mentődött el. Próbáld újra a mentést!");
    }
    try {
      if (window.VadlesoJourney &&
          typeof window.VadlesoJourney.finishDiscovery === "function") {
        var done = window.VadlesoJourney.finishDiscovery(journey);
        Promise.resolve(done).then(afterSave).catch(function () {
          puzzleError("A mentés közben hiba történt. Próbáld újra a kirakót!");
        });
      } else if (window.VadlesoNotice &&
          typeof window.VadlesoNotice.saveDiscoveredAnimal === "function") {
        Promise.resolve(window.VadlesoNotice.saveDiscoveredAnimal(
          journey.speciesId, journey.place)).then(function () { openAR(); });
      } else {
        openAR();
      }
    } catch (e) {
      puzzleError("A mentés közben hiba történt. Próbáld újra a kirakót!");
    }
  }

  // Beépített tartalék-kirakó: akkor indul, ha a discovery-journey.js
  // kirakója nem érhető el (pl. az élő oldalon még a kirakó előtti,
  // régi discovery-journey.js van fent — ez volt a 2026-12-08-i élő
  // hiba oka: a régi fájlban nincs showPuzzleStep, ezért a
  // "Kirakó indítása" gombra csak a hibaüzenet jelent meg, és nem
  // volt újrapróbálkozási lehetőség). Ugyanaz a 3×3-as HÚZÓS
  // kirakó (2026-12-09): a darabot húzni kell a helyére, nem
  // kattintgatni; rossz helyre húzva visszacsúszik. A hely
  // állatának valódi fotójából; ha a fotó nem tölthető be,
  // emoji-darabokkal játszik.
  function startFallbackPuzzle() {
    var host = $("adventure-puzzle-host");
    showStepPanel("adventure-puzzle-host");
    host.replaceChildren();
    var speciesId = state.place.speciesId;
    var photoUrl = SPECIES[speciesId] ? SPECIES[speciesId].photo : "";
    var speciesName = state.species ? state.species.name : "az állat";
    var panel = document.createElement("div");
    panel.className = "adventure-puzzle-panel";
    panel.innerHTML =
      "<h3>🧩 Állatkirakó — " + speciesName + "</h3>" +
      "<p>Rakd össze a képet! Húzd a darabokat a helyükre — fogd meg, " +
      "és húzd oda, ahová illik. Ha rossz helyre húzod, visszacsúszik. " +
      "Csak a kész kirakó után kerül be az állat a gyűjteményedbe.</p>" +
      '<p class="adventure-puzzle-feedback" aria-live="polite"></p>' +
      '<div class="adventure-puzzle-grid"></div>' +
      '<button type="button" class="action-button adventure-puzzle-reshuffle">🔀 Újrakeverés</button>';
    host.appendChild(panel);
    var feedback = panel.querySelector(".adventure-puzzle-feedback");
    var grid = panel.querySelector(".adventure-puzzle-grid");
    var emojis = ["🌲", "🍂", "🐾", "🌿", "🍄", "🌼", "🪵", "🍃", "🌰"];
    var order = [0, 1, 2, 3, 4, 5, 6, 7, 8];
    var solved = false;
    var usePhoto = false;

    function shuffle(source) {
      var arr = source.slice();
      for (var i = arr.length - 1; i > 0; i--) {
        var j = Math.floor(Math.random() * (i + 1));
        var t = arr[i]; arr[i] = arr[j]; arr[j] = t;
      }
      if (arr.every(function (v, idx) { return v === idx; })) {
        var t2 = arr[0]; arr[0] = arr[1]; arr[1] = t2;
      }
      return arr;
    }

    // HÚZÓS kirakó (2026-12-09): a darabot húzni kell a helyére
    // (touch + egér, pointer events). Csak a megfelelő hely
    // közelébe húzva ragad be; rossz helyre húzva visszacsúszik.
    // Húzás közben a darab megnő és kiemelkedik.
    function revertTile(tile) {
      tile.classList.remove("dragging");
      tile.style.zIndex = "";
      tile.style.transition = "transform .18s ease";
      tile.style.transform = "";
      setTimeout(render, 180);
    }

    function render() {
      grid.replaceChildren();
      order.forEach(function (value, position) {
        var tile = document.createElement("button");
        tile.type = "button";
        tile.className = "adventure-puzzle-tile";
        tile.draggable = false;
        tile.setAttribute("aria-label", "Kirakódarab " + (position + 1));
        if (usePhoto) {
          tile.style.backgroundImage = "url(" + photoUrl + ")";
          tile.style.backgroundSize = "300% 300%";
          tile.style.backgroundPosition =
            (value % 3) * 50 + "% " + Math.floor(value / 3) * 50 + "%";
        } else {
          tile.textContent = emojis[value];
        }
        var down = false;
        var startX = 0;
        var startY = 0;
        var dragging = false;
        var justDragged = false;

        tile.addEventListener("pointerdown", function (event) {
          if (solved) return;
          event.preventDefault();
          down = true;
          startX = event.clientX;
          startY = event.clientY;
          dragging = false;
          justDragged = false;
          try { tile.setPointerCapture(event.pointerId); } catch (e) {}
        });

        tile.addEventListener("pointermove", function (event) {
          if (solved || !down) return;
          var dx = event.clientX - startX;
          var dy = event.clientY - startY;
          if (!dragging && Math.sqrt(dx * dx + dy * dy) > 8) {
            dragging = true;
            tile.classList.add("dragging");
          }
          if (dragging) {
            tile.style.transform =
              "translate(" + dx + "px," + dy + "px) scale(1.12)";
            tile.style.zIndex = "10";
          }
        });

        tile.addEventListener("pointerup", function (event) {
          if (!down) return;
          down = false;
          if (!dragging) {
            feedback.textContent =
              "Húzd a darabot a helyére! 👆 Fogd meg, és húzd oda, ahová illik.";
            return;
          }
          justDragged = true;
          setTimeout(function () { justDragged = false; }, 100);
          tile.classList.remove("dragging");
          tile.style.zIndex = "";

          var tiles = Array.prototype.slice.call(grid.children);
          var size = tile.getBoundingClientRect().width || 100;
          var target = -1;
          var best = Infinity;
          tiles.forEach(function (other, index) {
            var r = other.getBoundingClientRect();
            var d = Math.sqrt(
              Math.pow(event.clientX - (r.left + r.width / 2), 2) +
              Math.pow(event.clientY - (r.top + r.height / 2), 2)
            );
            if (d < best) { best = d; target = index; }
          });
          var near = target >= 0 && best < size * 0.6;
          var snaps = near && (value === target || order[target] === position);

          if (!snaps) {
            feedback.textContent = "Nem oda illik — próbáld máshová! 🙂";
            revertTile(tile);
            return;
          }

          var t = order[position]; order[position] = order[target]; order[target] = t;
          feedback.textContent = "";
          render();
          if (order.every(function (v, idx) { return v === idx; })) {
            solved = true;
            feedback.textContent = "🎉 Kész a kirakó! Mentjük a felfedezést...";
            grid.querySelectorAll("button").forEach(function (b) { b.disabled = true; });
            setTimeout(finishAfterPuzzle, 700);
          }
        });

        tile.addEventListener("pointercancel", function () {
          if (!down) return;
          down = false;
          dragging = false;
          revertTile(tile);
        });

        tile.addEventListener("click", function (event) {
          if (justDragged) {
            event.preventDefault();
            event.stopPropagation();
          }
        });
        grid.appendChild(tile);
      });
    }

    panel.querySelector(".adventure-puzzle-reshuffle").addEventListener("click", function () {
      if (solved) return;
      order = shuffle(order);
      render();
    });
    order = shuffle(order);
    // JAVÍTÁS (2026-12-09): a rács AZONNAL kirajzolódik emoji
    // csempékkel — korábban a fotó betöltésére vártunk, és a panel
    // akár 4 másodpercig üres volt. Ha a fotó betöltődik, ugyanaz
    // a keverés fotós csempékre vált (a sorrend megmarad).
    render();
    if (!photoUrl) return;
    var probe = new Image();
    var decided = false;
    var decide = function (ok) {
      if (decided) return;
      decided = true;
      usePhoto = ok;
      if (!ok) {
        feedback.textContent = "A fotó most nem tölthető be — emoji kirakóval játszol. " +
          "Helyes sorrend: " + emojis.join(" ");
      } else {
        render();
      }
    };
    probe.onload = function () { decide(true); };
    probe.onerror = function () { decide(false); };
    probe.src = photoUrl;
    setTimeout(function () { decide(false); }, 4000);
  }

  function startPuzzle() {
    if (!state.place) {
      puzzleError("Nincs kiválasztott hely — válassz egy helyet, és kezdd elölről a kalandot!");
      return;
    }
    // HIBA OKA (élő, 2026-12-08): az élő oldalon a
    // discovery-journey.js RÉGI változata van fent (22 KB, nincs benne
    // showPuzzleStep), mert azt a fájlt sosem töltötték fel a
    // Termuxból — az 1. fázis javítás óta csak az adventure-story.js
    // és a discovery-spots.json került fel. Ezért a régi őrfeltétel
    // mindig elbukott, és csak a "frissítsd az oldalt" üzenet
    // jelent meg, újrapróbálkozás nélkül. Most: (a) a javító zip
    // tartalmazza a discovery-journey.js-t is, és (b) ha a kirakó
    // mégsem érhető el, beépített tartalék-kirakó indul helyette —
    // a kaland már nem akad el ezen a ponton.
    var hasPuzzle = window.VadlesoJourney &&
      typeof window.VadlesoJourney.showPuzzleStep === "function";
    if (!hasPuzzle) { startFallbackPuzzle(); return; }
    var host = $("adventure-puzzle-host");
    showStepPanel("adventure-puzzle-host");
    // A kirakó a #discovery-notice panelbe rajzolódik — azt ide
    // költöztetjük, hogy a kalandképernyőn látszódjon, ne a zárt
    // térképfiókban. Előbb létrehozzuk (ha még nincs), aztán
    // áthelyezzük; a panelt nem módosítjuk, csak a helyét.
    try {
      var panel = document.getElementById("discovery-notice");
      if (!panel && typeof window.VadlesoJourney.getPanel === "function") {
        panel = window.VadlesoJourney.getPanel();
      }
      if (panel) host.appendChild(panel);
      var journey = { place: state.place, speciesId: state.place.speciesId };
      window.VadlesoJourney.active = journey;
      window.VadlesoJourney.showPuzzleStep(journey, finishAfterPuzzle);
    } catch (e) {
      startFallbackPuzzle();
    }
  }

  /* ---------- 8. Szívdobogás + lassú légzés — VALÓDI hangfelvétel ----------
   * JAVÍTÁS (2026-12-09): a korábbi Web Audio szintetizált "bumm-bumm"
   * helyett most valódi felvételek szólnak, halkan, ismétlődve:
   *   - szívdobogás: "Human heart beating at 61 bpm", Benboncan
   *     (Freesound), CC BY 3.0, Wikimedia Commons
   *     (assets/audio/heartbeat-real.ogg, 14 mp, 61/perc)
   *   - lassú légzés: "Breathing man", hugh, Public domain,
   *     Wikimedia Commons (assets/audio/breathing-real.ogg, 22 mp)
   * Ha a hangfájl nem töltődik be vagy nem indul el, visszaesünk
   * a régi szintetizált dobogásra — csend sosem lesz. */

  var HEARTBEAT_AUDIO_URL = "assets/audio/heartbeat-real.ogg";
  var BREATHING_AUDIO_URL = "assets/audio/breathing-real.ogg";

  function startHeartbeat() {
    stopHeartbeat();
    var note = $("adventure-heartbeat-note");
    var heart = $("adventure-heart");
    if (heart) heart.classList.remove("hidden");
    if (note) note.textContent = "❤️ Csak a szíved dobogását hallod… lassan lélegezz.";
    // A zene elhallgat, ha a játék engedi.
    if (window.VadlesoAudio && typeof window.VadlesoAudio.stop === "function") {
      try { window.VadlesoAudio.stop(); } catch (e) { /* nem blokkol */ }
    }
    // KARÁCSONY (2026-12-09): a karácsonyi zene is elhallgat —
    // a kirakónál csak a szívdobogás és a lassú légzés szól.
    if (window.VadlesoChristmas && typeof window.VadlesoChristmas.pauseMusic === "function") {
      try { window.VadlesoChristmas.pauseMusic(); } catch (e) { /* nem blokkol */ }
    }
    // Először a valódi felvételeket próbáljuk.
    var played = tryRealHeartbeat(note);
    if (!played) startSynthHeartbeat(note);
  }

  function tryRealHeartbeat(note) {
    if (typeof window.Audio !== "function") return false;
    var hb, br;
    try {
      hb = new Audio(HEARTBEAT_AUDIO_URL);
      hb.loop = true;
      hb.volume = 0.6;
      hb.preload = "auto";
      br = new Audio(BREATHING_AUDIO_URL);
      br.loop = true;
      br.volume = 1.0; // a légzésfelvétel eleve nagyon halk (max. -32 dB)
      br.preload = "auto";
    } catch (e) {
      return false;
    }
    state.heartbeat = { audio: [hb, br], ctx: null, timer: null, real: true };
    var fellBack = false;
    var fallback = function () {
      if (fellBack) return;
      fellBack = true;
      if (!state.heartbeat || !state.heartbeat.real) return;
      stopHeartbeat();
      startSynthHeartbeat(note);
    };
    hb.addEventListener("error", fallback);
    br.addEventListener("error", function () {
      // A légzés hiánya nem rontja el a dobogást: csak a szív szól tovább.
      try { br.pause(); } catch (e) { /* nem blokkol */ }
    });
    var hbPlay = null, brPlay = null;
    try { hbPlay = hb.play(); } catch (e) { fallback(); return true; }
    try { brPlay = br.play(); } catch (e) { /* a légzés hiánya nem blokkol */ }
    if (hbPlay && typeof hbPlay.catch === "function") {
      hbPlay.catch(function () { fallback(); });
    }
    if (brPlay && typeof brPlay.catch === "function") {
      brPlay.catch(function () { /* a légzés hiánya nem blokkol */ });
    }
    return true;
  }

  // Tartalék: a régi szintetizált dobogás — csak akkor, ha a valódi
  // hangfájl nem indul el. Csend sosem lesz.
  function startSynthHeartbeat(note) {
    var audioOk = false;
    try {
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) throw new Error("nincs Web Audio");
      var ctx = new Ctx();
      if (ctx.state === "suspended") {
        ctx.resume().catch(function () {});
      }
      state.heartbeat = { audio: null, ctx: ctx, timer: null, real: false };
      audioOk = true;
      var thump = function (when, vol) {
        var osc = ctx.createOscillator();
        var gain = ctx.createGain();
        osc.type = "sine";
        osc.frequency.setValueAtTime(58, when);
        osc.frequency.exponentialRampToValueAtTime(38, when + 0.12);
        gain.gain.setValueAtTime(0.0001, when);
        gain.gain.exponentialRampToValueAtTime(vol, when + 0.02);
        gain.gain.exponentialRampToValueAtTime(0.0001, when + 0.16);
        osc.connect(gain);
        gain.connect(ctx.destination);
        osc.start(when);
        osc.stop(when + 0.2);
      };
      var beat = function () {
        if (!state.heartbeat || state.heartbeat.ctx !== ctx) return;
        var now = ctx.currentTime + 0.05;
        thump(now, 0.5); // lub
        thump(now + 0.18, 0.32); // dub
      };
      beat();
      state.heartbeat.timer = setInterval(beat, 1000);
    } catch (error) {
      state.heartbeat = null;
    }
    if (!audioOk && note) {
      note.textContent = "❤️ Csak a szíved dobogását hallod… lassan lélegezz. (A hang most nem indult el — koppints újra a kirakó indítására, vagy nézd a pulzáló szívet.)";
    }
  }

  function stopHeartbeat() {
    if (state.heartbeat) {
      if (state.heartbeat.audio) {
        state.heartbeat.audio.forEach(function (a) {
          try { a.pause(); a.removeAttribute("src"); a.load(); } catch (e) { /* nem blokkol */ }
        });
      }
      if (state.heartbeat.timer) clearInterval(state.heartbeat.timer);
      if (state.heartbeat.ctx) {
        try { state.heartbeat.ctx.close(); } catch (e) { /* nem blokkol */ }
      }
      state.heartbeat = null;
    }
    var heart = $("adventure-heart");
    if (heart) heart.classList.add("hidden");
  }

  /* ---------- 7. VR/AR állat + fénykép + saját történet ---------- */

  /* ---------- 7. VIDEÓS ÁLLAT + FÉNYKÉP + saját történet ----------
     * JAVÍTÁS (2026-12-09, A): az állat már nem álló kép, hanem MOZGÓ
     * videó (a discovery-journey.js media URL-jei: Wikimedia webm,
     * CC licenccel, mind a 4 fajhoz). A játékos a videó bármely
     * pillanatában rákoppint a "Lefényképezem!" gombra — ekkor a
     * videó aktuális képkockáját mentjük le canvas-szal.
     * "Nem fényképezem le" opció is van: ekkor az állat "elsétál",
     * és a történetbe az kerül, hogy "Láttam, de nem zavartam meg".
     * "Különleges pillanat": időzített (3–8 mp-enként véletlenszerűen
     * felvillanó "Most!" ablak, kb. 2,5 mp) — NEM videóelemzés, nem
     * állítjuk, hogy a játék felismeri az állat tekintetét; a
     * pillanatot az óra sorsolja. Ha akkor fényképezed le, a fotó
     * "Különleges pillanat" jelölést kap +10 extra XP-t.
     * Ha a videó nem indul el, visszaesünk a képkeret módra
     * (a játék erdei képe előtt az állat fotója), és ezt kiírjuk. */

  function animalVideo() {
    var journeyMedia = window.VadlesoJourney && window.VadlesoJourney.media;
    var media = journeyMedia && journeyMedia[state.place.speciesId];
    // Tartalék: a faj-JSON azonosítója alapján is keressük (a fotó
    // fájlnevéből: pl. "vulpes-vulpes.png" -> "vulpes-vulpes"), így
    // a videós fényképezés minden olyan fajnál működik, amelyhez
    // van videó a media objektumban, nem csak a 4 kaland-fajnál.
    if (!media && journeyMedia && state.species && state.species.photo) {
      var base = state.species.photo.split("/").pop().replace(/\.[^.]+$/, "");
      if (base) media = journeyMedia[base];
    }
    var customUrl = state.place && state.place.videoUrl;
    return {
      url: customUrl || (media && media.url) || "",
      media: (!customUrl && media) ? media : null
    };
  }

  function openAR() {
    setStep(7);
    var panel = $("adventure-ar");
    showStepPanel("adventure-ar");
    // KARÁCSONYI AJÁNDÉK (2026-12-09, ideiglenes): karácsonyi
    // hangulatban a kirakó utáni állatmegjelenés +20 XP-t ad —
    // egyszer egy kalandban. Az awardXP nem növel számlálót
    // (nincs stat), ezért nem rontja el a profil számait.
    var christmasBonus = "";
    if (isChristmas() && !state.christmasBonusGiven) {
      state.christmasBonusGiven = true;
      try {
        if (window.VadlesoProgression &&
            typeof window.VadlesoProgression.awardXP === "function") {
          window.VadlesoProgression.awardXP("Karácsonyi kaland", 20);
        }
      } catch (e) { /* a bónusz hiánya nem blokkolhat */ }
      try {
        if (window.VadlesoMissions &&
            typeof window.VadlesoMissions.recordProgress === "function") {
          window.VadlesoMissions.recordProgress("christmas-discovery");
        }
      } catch (e) { /* a küldetésjelölés hiánya nem blokkolhat */ }
      // NAGY BŐVÍTÉS (2026-12-09): "Téli felfedező" jelvény a
      // karácsonyi kalandért — a jelvényfalon látszik.
      try {
        if (window.VadlesoProgression &&
            typeof window.VadlesoProgression.awardBadge === "function") {
          window.VadlesoProgression.awardBadge(
            "christmas-explorer", "Téli felfedező", "🎄");
        }
      } catch (e) { /* a jelvény hiánya nem blokkolhat */ }
      christmasBonus = " 🎄 Karácsonyi ajándék: +20 XP!";
    }
    $("adventure-ar-text").textContent =
      "Ott van! Egy " + state.species.name.toLowerCase() +
      " — nézd a videót, és kapd el a jó pillanatot!" + christmasBonus;
    var foxBtn = $("adventure-fox3d-button");
    if (state.place.speciesId === "red-fox") show(foxBtn);
    else hide(foxBtn);
    hide($("adventure-photo-preview"));
    hide($("adventure-save-story-button"));
    hide($("adventure-view-stories-button"));
    state.photoDataUrl = null;
    state.videoOk = false;
    state.specialMoment = false;
    state.specialTaken = false;
    state.specialXpGiven = false;
    state.skippedPhoto = false;
    var input = $("adventure-story-input");
    input.value = "A " + state.place.name + " környékén találkoztam egy " +
      (SPECIES_WITH_SUFFIX[state.place.speciesId] || state.species.name.toLowerCase() + "val") + ".";
    var skipBtn = $("adventure-skip-photo-button");
    if (skipBtn) show(skipBtn);
    var photoBtn = $("adventure-photo-button");
    if (photoBtn) {
      photoBtn.classList.remove("adventure-photo-hot");
      photoBtn.textContent = "📷 Lefényképezem!";
    }
    startAnimalVideo();
  }

  function stopMomentTimer() {
    if (state.momentTimer) { clearTimeout(state.momentTimer); state.momentTimer = null; }
    if (state.momentEndTimer) { clearTimeout(state.momentEndTimer); state.momentEndTimer = null; }
  }

  function scheduleMoment() {
    stopMomentTimer();
    // 3–8 másodpercenként véletlenszerűen felvillan a "Most!" ablak.
    var delay = 3000 + Math.random() * 5000;
    state.momentTimer = setTimeout(function () {
      state.specialMoment = true;
      var photoBtn = $("adventure-photo-button");
      var note = $("adventure-moment-note");
      if (photoBtn) {
        photoBtn.classList.add("adventure-photo-hot");
        photoBtn.textContent = "📷 MOST! Különleges pillanat!";
      }
      if (note) note.textContent = "✨ Most! Az állat épp feléd fordul — kapd el!";
      state.momentEndTimer = setTimeout(function () {
        state.specialMoment = false;
        if (photoBtn) {
          photoBtn.classList.remove("adventure-photo-hot");
          photoBtn.textContent = "📷 Lefényképezem!";
        }
        if (note) note.textContent = "Figyeld a videót — a „Most!” jelzés bármikor felvillanhat.";
        scheduleMoment();
      }, 2500);
    }, delay);
  }

  // A kaland állatának videóját már a kirakó alatt előtöltjük,
  // hogy az AR-lépésnél ne kelljen nulláról indulnia a letöltésnek
  // (ez is az akadozás ellen van — a helyi 720p videó így a kirakó
  // végére már a gyorsítótárban van).
  function preloadAnimalVideo() {
    try {
      var video = $("adventure-animal-video");
      var info = animalVideo();
      if (!video || !info.url) return;
      video.crossOrigin = "anonymous";
      if (video.getAttribute("src") !== info.url) {
        video.src = info.url;
        video.load();
      }
    } catch (e) { /* az előtöltés hiánya nem blokkolhat */ }
  }

  function startAnimalVideo() {
    var video = $("adventure-animal-video");
    var overlay = $("adventure-ar-overlay");
    var cameraVideo = $("adventure-camera-video");
    var note = $("adventure-ar-note");
    var credit = $("adventure-video-credit");
    var momentNote = $("adventure-moment-note");
    stopARCamera();
    stopMomentTimer();
    state.arMode = "video";
    if (overlay) overlay.classList.add("hidden");
    if (cameraVideo) cameraVideo.classList.add("hidden");
    if (momentNote) momentNote.textContent = "Figyeld a videót — a „Most!” jelzés bármikor felvillanhat.";
    var info = animalVideo();
    if (!video || !info.url) {
      startFrameMode("Ehhez az állathoz most nincs videó — képkeret módban fényképezhetsz.");
      return;
    }
    video.classList.remove("hidden");
    // JAVÍTÁS (2026-12-09, fotó-hiba oka): a crossOrigin NÉLKÜL
    // betöltött távoli videó "szennyezi" (taint) a canvas-t, és a
    // toDataURL() SecurityError-t dob — a fényképező gomb ezért
    // csendben semmit sem csinált. A Wikimedia ad
    // access-control-allow-origin: *-ot, így az anonymous CORS
    // betöltéssel a canvas tiszta marad, és a képkocka menthető.
    // A 4 kaland-videó most már helyi fájl (same-origin), a többi
    // faj távoli videójánál pedig ez a crossOrigin védi a fotózást.
    // A crossOrigin-t a src beállítása ELŐTT kell megadni, különben
    // a böngésző már CORS nélkül indította a letöltést.
    video.crossOrigin = "anonymous";
    video.src = info.url;
    video.muted = true;
    video.loop = true;
    video.playsInline = true;
    if (credit) {
      if (info.media) {
        credit.textContent = "Videó: " + info.media.title + " · " +
          info.media.author + " · " + info.media.license + " · Wikimedia Commons";
      } else {
        credit.textContent = "";
      }
    }
    if (note) note.textContent = "A videó betöltése…";
    var decided = false;
    var decideOk = function () {
      if (decided) return;
      decided = true;
      state.videoOk = true;
      if (note) note.textContent = "Az állat mozog a videón — kapd el a jó pillanatot, vagy hagyd elsétálni!";
      scheduleMoment();
    };
    var decideFail = function () {
      if (decided) return;
      decided = true;
      startFrameMode("A videó most nem indult el — képkeret módban fényképezhetsz.");
    };
    video.addEventListener("playing", decideOk, { once: true });
    video.addEventListener("error", decideFail, { once: true });
    var playPromise = null;
    try { playPromise = video.play(); } catch (e) { decideFail(); return; }
    if (playPromise && typeof playPromise.catch === "function") {
      playPromise.catch(function () { decideFail(); });
    }
    setTimeout(function () {
      if (!decided && video.readyState < 2) decideFail();
    }, 8000);
  }

  // Képkeret mód: a játék erdei képe előtt az állat fotója.
  // (Korábban a start.png menükép volt a háttér — az rátakarta a
  // "Vadleső" táblát a mókus fotója, és a menü fogaskerék-ikonja
  // lógott a keret sarkára. Most sima erdei színátmenet a háttér.)
  function startFrameMode(message) {
    stopMomentTimer();
    state.arMode = "frame";
    state.videoOk = false;
    var video = $("adventure-animal-video");
    var overlay = $("adventure-ar-overlay");
    var cameraVideo = $("adventure-camera-video");
    if (video) video.classList.add("hidden");
    if (cameraVideo) cameraVideo.classList.add("hidden");
    if (overlay) {
      overlay.src = state.species.photo || "";
      overlay.alt = state.species.name;
      overlay.classList.remove("hidden");
    }
    var note = $("adventure-ar-note");
    if (note) note.textContent = message || "Képkeret mód: az állat a játék erdei képe előtt jelenik meg.";
    var momentNote = $("adventure-moment-note");
    if (momentNote) momentNote.textContent = "";
  }

  function stopARCamera() {
    if (state.cameraStream) {
      state.cameraStream.getTracks().forEach(function (t) { t.stop(); });
      state.cameraStream = null;
    }
    var video = $("adventure-camera-video");
    if (video) video.srcObject = null;
  }

  function drawPhotoCaption(ctx) {
    ctx.fillStyle = "rgba(0,0,0,0.45)";
    ctx.fillRect(0, 0, 800, 44);
    ctx.fillStyle = "#ffe4a0";
    ctx.font = "bold 26px Georgia, serif";
    ctx.textAlign = "center";
    ctx.fillText("Vadleső — " + state.place.name, 400, 32);
    if (state.specialTaken) {
      ctx.fillStyle = "rgba(0,0,0,0.45)";
      ctx.fillRect(0, 556, 800, 44);
      ctx.fillStyle = "#ffe4a0";
      ctx.fillText("✨ Különleges pillanat", 400, 586);
    }
  }

  function takeARPhoto() {
    var video = $("adventure-animal-video");
    var overlay = $("adventure-ar-overlay");
    var note = $("adventure-ar-note");
    var canvas = document.createElement("canvas");
    canvas.width = 800;
    canvas.height = 600;
    var ctx = canvas.getContext("2d");
    // JAVÍTÁS (2026-12-09, fotó-hiba): a fénykép készítése most
    // try/catch-ben van. Régen a canvas.toDataURL() hibája (tainted
    // canvas, CORS nélküli távoli videó) kivételt dobott, a gomb
    // csendben semmit sem csinált, nem volt visszajelzés, nem volt
    // előnézet, és a mentett kártya a kirakó mintaképét kapta.
    // Most: hibánál őszinte üzenet + újrapróbálkozás, és a
    // "Különleges pillanat" +10 XP csak SIKERES fénykép után jár
    // (régen a hiba előtt, a kép elkészülte előtt már megadta).
    // A történet mentése csak akkor jelenik meg, ha a fotó tényleg elkészült.
    var photoFailed = function () {
      state.photoDataUrl = null;
      if (note) note.textContent = "📷 Nem sikerült lefényképezni — próbáld újra! Ha többször sem megy, használd a „Nem fényképezem le” gombot, a történeted úgy is megmarad.";
    };
    var finish = function () {
      var dataUrl = "";
      try {
        dataUrl = canvas.toDataURL("image/jpeg", 0.85);
      } catch (e) {
        photoFailed();
        return;
      }
      if (!dataUrl || dataUrl.indexOf("data:image/jpeg") !== 0) {
        photoFailed();
        return;
      }
      // Csak most, a sikeres fénykép után jár a különleges pillanat XP.
      // (A "Különleges pillanat" felirat a fotóra már a rajzoláskor
      // rákerült — az XP-t viszont csak a sikeres menthető kép után adjuk.)
      if (state.arMode === "video" && state.specialTaken && !state.specialXpGiven) {
        state.specialXpGiven = true;
        award(10, "kulonleges-pillanat");
        stopMomentTimer();
        var photoBtn = $("adventure-photo-button");
        if (photoBtn) {
          photoBtn.classList.remove("adventure-photo-hot");
          photoBtn.textContent = "📷 Lefényképezem!";
        }
      }
      state.photoDataUrl = dataUrl;
      var preview = $("adventure-photo-preview");
      preview.src = state.photoDataUrl;
      preview.classList.remove("hidden");
      show($("adventure-save-story-button"));
      if (note) {
        note.textContent = state.specialTaken
          ? "✨ Különleges pillanat — sikerült elkapnod! +10 extra XP. Írd meg a saját történeted, és mentsd el."
          : "Elkészült a fénykép! Írd meg a saját történeted, és mentsd el.";
      }
    };
    // Videó módban: az aktuális képkocka a fénykép.
    if (state.arMode === "video" && video && video.videoWidth) {
      // A felirat a fotóra kerüljön rá, ha épp különleges pillanat van —
      // az XP-t viszont csak a sikeres fénykép után adjuk (a finish-ben).
      state.specialTaken = state.specialMoment;
      try {
        var vw = video.videoWidth, vh = video.videoHeight;
        var scale = Math.max(800 / vw, 600 / vh);
        var dw = vw * scale, dh = vh * scale;
        ctx.drawImage(video, (800 - dw) / 2, (600 - dh) / 2, dw, dh);
      } catch (e) {
        photoFailed();
        return;
      }
      drawPhotoCaption(ctx);
      finish();
      return;
    }
    // Képkeret mód: erdei színátmenet háttér + állatfotó.
    var grad = ctx.createLinearGradient(0, 0, 0, 600);
    grad.addColorStop(0, "#2c5a3c");
    grad.addColorStop(1, "#163522");
    ctx.fillStyle = grad;
    ctx.fillRect(0, 0, 800, 600);
    ctx.fillStyle = "#3a6b46";
    ctx.beginPath();
    ctx.arc(150, 520, 180, 0, Math.PI * 2);
    ctx.arc(650, 540, 200, 0, Math.PI * 2);
    ctx.fill();
    if (overlay && overlay.complete && overlay.naturalWidth) {
      try {
        var w = 420, h = 420 * overlay.naturalHeight / overlay.naturalWidth;
        if (h > 400) { h = 400; w = 400 * overlay.naturalWidth / overlay.naturalHeight; }
        ctx.drawImage(overlay, (800 - w) / 2, 600 - h - 20, w, h);
      } catch (e) {
        photoFailed();
        return;
      }
    }
    drawPhotoCaption(ctx);
    finish();
  }

  // "Nem fényképezem le": az állat elsétál, a történet fotó nélkül
  // is megmarad — "Láttam, de nem zavartam meg".
  function skipARPhoto() {
    state.skippedPhoto = true;
    state.photoDataUrl = null;
    stopMomentTimer();
    var photoBtn = $("adventure-photo-button");
    if (photoBtn) photoBtn.classList.remove("adventure-photo-hot");
    var input = $("adventure-story-input");
    input.value = "Láttam egy " +
      (SPECIES_ACCUSATIVE[state.place.speciesId] || state.species.name.toLowerCase() + "t") +
      " a " + state.place.name + " környékén, de nem zavartam meg — hadd éljen nyugodtan.";
    show($("adventure-save-story-button"));
    var note = $("adventure-ar-note");
    if (note) note.textContent = "Az állat elsétált — de a találkozás megmarad a történetedben. Írd meg, és mentsd el!";
  }

  function saveStory() {
    // JAVÍTÁS (2026-12-09): fotó nélkül nem mentünk "fényképes"
    // történetet — ha a fotó nem készült el (és nem is lett kihagyva),
    // nem engedjük tovább a mentést, hanem visszaküldjük fotózni.
    if (!state.skippedPhoto && !state.photoDataUrl) {
      var note = $("adventure-ar-note");
      if (note) note.textContent = "📷 Előbb fényképezd le az állatot — vagy ha nem szeretnéd, nyomd meg a „Nem fényképezem le” gombot, és úgy mentsd el a történetet!";
      return;
    }
    var text = ($("adventure-story-input").value || "").trim() ||
      (state.skippedPhoto
        ? "Láttam egy " + (SPECIES_ACCUSATIVE[state.place.speciesId] || state.species.name.toLowerCase() + "t") + ", de nem zavartam meg."
        : "Találkoztam egy " + (SPECIES_WITH_SUFFIX[state.place.speciesId] || state.species.name.toLowerCase() + "val") + ".");
    var stories = [];
    try { stories = JSON.parse(localStorage.getItem("vadlesoMyStories") || "[]"); } catch (e) { stories = []; }
    if (!Array.isArray(stories)) stories = [];
    stories.unshift({
      id: "story-" + Date.now(),
      speciesId: state.place.speciesId,
      speciesName: state.species.name,
      placeId: state.place.id,
      placeName: state.place.name,
      date: new Date().toISOString(),
      photo: state.photoDataUrl || "",
      specialMoment: !!state.specialTaken,
      skippedPhoto: !!state.skippedPhoto,
      story: text
    });
    stories = stories.slice(0, 20);
    try {
      localStorage.setItem("vadlesoMyStories", JSON.stringify(stories));
    } catch (error) {
      alert("A történet most nem menthető — a telefon tárhelye tele lehet. Próbáld újra, vagy törölj egy régebbi történetet!");
      return;
    }
    stopHeartbeat();
    if (window.VadlesoChristmas && typeof window.VadlesoChristmas.resumeMusic === "function") {
      try { window.VadlesoChristmas.resumeMusic(); } catch (e) { /* nem blokkol */ }
    }
    stopARCamera();
    stopMomentTimer();
    clearState();
    renderMyStories();
    show($("adventure-view-stories-button"));
    var note = $("adventure-ar-note");
    if (note) note.textContent = "🎉 Elmentve! A fényképed és a történeted a Saját élményemben van.";
  }

  /* ---------- Saját történetek (my-experiences nézet) ---------- */

  function renderMyStories() {
    var list = $("my-stories-list");
    if (!list) return;
    var stories = [];
    try { stories = JSON.parse(localStorage.getItem("vadlesoMyStories") || "[]"); } catch (e) { stories = []; }
    if (!Array.isArray(stories) || !stories.length) {
      list.innerHTML = "<p>Még nincs saját történeted. Fejezz be egy kalandot, fényképezd le az állatot — és itt lesz a történeted!</p>";
      return;
    }
    list.replaceChildren();
    stories.forEach(function (s) {
      var card = document.createElement("div");
      card.className = "my-story-card";
      var date = "";
      try { date = new Date(s.date).toLocaleDateString("hu-HU"); } catch (e) { date = ""; }
      var badge = s.specialMoment ? " ✨ Különleges pillanat" : "";
      card.innerHTML =
        (s.photo
          ? '<img src="' + s.photo + '" alt="' + (s.speciesName || "állat") + '">'
          : '<p class="my-story-no-photo">📷 Nem fényképeztem le — csak megfigyeltem.</p>') +
        "<strong>" + (s.speciesName || "") + " — " + (s.placeName || "") + badge + "</strong>" +
        "<small>" + date + "</small>" +
        "<p>" + (s.story || "") + "</p>";
      list.appendChild(card);
    });
  }

  /* ---------- Vezérlés ---------- */

  // Frissítés utáni folytatás: a mentett helyet és lépést
  // visszaállítjuk, és a kaland onnan folytatható, ahol abbamaradt.
  function restoreAdventure(saved) {
    if (state.place || state.restored) return;
    var place = null;
    state.places.forEach(function (p) { if (p.id === saved.placeId) place = p; });
    if (!place) return;
    state.restored = true;
    state.place = place;
    state.species = speciesInfo(place.speciesId);
    // A folytatásnál is csak EGY képernyő látszik: a történet
    // szövege előkészül, de nem jelenik meg a kaland összes
    // lépése egyszerre — a Folytatás-doboz az egyetlen látható panel.
    state.storyTemplate = pickDifferent(STORY_TEMPLATES, "id", "vadlesoLastStoryTemplate");
    state.games = pickGames();
    state.gameSlot = 0;
    $("adventure-story-title").textContent = "📖 " + place.name + " — a történet";
    var photo = $("adventure-story-photo");
    if (state.species.photo) {
      photo.src = state.species.photo;
      photo.alt = state.species.name;
      photo.classList.remove("hidden");
    } else {
      photo.classList.add("hidden");
    }
    $("adventure-story-text").textContent =
      state.storyTemplate ? fillTemplate(state.storyTemplate.story) :
      (place.description ? place.description + " Vajon merre ment?" : "");
    $("adventure-story-type").textContent =
      "🔭 Megfigyelőpont: " + (state.storyTemplate ? state.storyTemplate.viewpoint :
      (VIEWPOINTS[place.type] || "megfigyelőpont")) +
      " — a megfigyelőpont nem mindig les: lehet kilátó, tanösvény, vagy bármi, amit kiránduláskor használnak.";
    var safetyText = "🛡️ " + (place.safetyNote || "Csak jelölt ösvényeken, felnőttel menj!");
    // NAGY BŐVÍTÉS (2026-12-09): dinamikus időjárás — a kaland
    // szövege igazodik a valós időjáráshoz (ha van adat).
    try {
      var wAdvice = window.VadlesoWeather && window.VadlesoWeather.advice;
      if (wAdvice) safetyText += " " + wAdvice;
    } catch (e) { /* az időjárás-tanács hiánya nem blokkol */ }
    $("adventure-story-safety").textContent = safetyText;
    setStep(Math.min(saved.step || 1, 7));
    if (saved.step >= 2) {
      wireHeading();
      startCompassUpdates();
      updateCompass();
    }
    if (saved.step >= 4) {
      var box = showGame(
        "<h3>↩ Folytatás</h3><p>Frissítés előtt a " + saved.step +
        ". lépésnél tartottál (" + place.name + "). Innen folytathatod!</p>" +
        '<button type="button" id="adventure-resume-button" class="action-button">▶ Folytatás a ' +
        saved.step + ". lépéstől</button>"
      );
      box.querySelector("#adventure-resume-button").addEventListener("click", function () {
        if (saved.step >= 7) openAR();
        else if (saved.step === 6) offerPuzzle();
        else if (saved.step === 5) offerStep5();
        else startGameSlot(1, offerStep5);
      });
    } else {
      // 1–3. lépésnél a történet-képernyő a folytatás.
      showStepPanel("adventure-story");
    }
  }

  function resetAdventure() {
    stopHeartbeat();
    if (window.VadlesoChristmas && typeof window.VadlesoChristmas.resumeMusic === "function") {
      try { window.VadlesoChristmas.resumeMusic(); } catch (e) { /* nem blokkol */ }
    }
    stopCompassUpdates();
    stopARCamera();
    stopMomentTimer();
    state.place = null;
    state.species = null;
    state.step = 0;
    state.restored = false;
    state.storyTemplate = null;
    state.christmasBonusGiven = false;
    state.games = [];
    state.gameSlot = 0;
    clearState();
    setStep(0);
    ["adventure-story", "adventure-compass-panel", "adventure-steps",
     "adventure-game", "adventure-puzzle-host", "adventure-ar"].forEach(function (id) {
      hide($(id));
    });
    // Új kaland: csak a helyválasztó látszik — a folyamatjelző is rejtve.
    var steps = $("adventure-steps");
    if (steps) steps.classList.add("hidden");
    showStepPanel("adventure-places");
    var places = $("adventure-places");
    if (places) places.classList.remove("hidden");
    var game = gameEl();
    if (game) game.replaceChildren();
    var host = $("adventure-puzzle-host");
    if (host) host.replaceChildren();
    var note = $("adventure-heartbeat-note");
    if (note) note.textContent = "";
    var list = $("adventure-place-list");
    if (list) list.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  // A régi GPS nélküli próbakaland panelje (trail-test-mode.js) az
  // explore-view ELSŐ gyerekeként jelenik meg — az új kalandképernyő
  // tetején zavarná a történetet. A panelt nem módosítjuk, csak
  // lemozgatjuk a kalandképernyő aljára, a többi eszköz mellé.
  function moveTrialPanelDown() {
    var panel = document.getElementById("trail-test-panel");
    var view = $("explore-view");
    if (panel && view && panel.parentNode === view &&
        view.firstElementChild === panel) {
      view.appendChild(panel);
    }
  }

  function init() {
    loadPlaces();
    renderMyStories();
    // A próbakaland panelje csak a Felfedezés-nézet első megnyitásakor
    // jön létre (discovery-wiring) — figyeljük, és ha megjelenik,
    // levisszük alulra.
    var exploreView = $("explore-view");
    if (exploreView && window.MutationObserver) {
      var trialObserver = new MutationObserver(moveTrialPanelDown);
      trialObserver.observe(exploreView, { childList: true });
    }
    moveTrialPanelDown();
    var climb = $("adventure-climb-button");
    if (climb) climb.addEventListener("click", climbLookout);
    var change = $("adventure-change-place");
    if (change) change.addEventListener("click", resetAdventure);
    var walk = $("adventure-walk-button");
    if (walk) walk.addEventListener("click", function () { startGameSlot(1, offerStep5); });
    var photo = $("adventure-photo-button");
    if (photo) photo.addEventListener("click", takeARPhoto);
    var skipPhoto = $("adventure-skip-photo-button");
    if (skipPhoto) skipPhoto.addEventListener("click", skipARPhoto);
    var fox3d = $("adventure-fox3d-button");
    if (fox3d) fox3d.addEventListener("click", function () {
      if (typeof window.startFoxEncounter === "function") window.startFoxEncounter();
    });
    var save = $("adventure-save-story-button");
    if (save) save.addEventListener("click", saveStory);
    var viewStories = $("adventure-view-stories-button");
    if (viewStories) viewStories.addEventListener("click", function () {
      renderMyStories();
      showView("my-experiences");
    });
    var anew = $("adventure-new-button");
    if (anew) anew.addEventListener("click", resetAdventure);
    // A Saját élményem nézet megnyitásakor frissüljön a történetlista.
    var myView = $("my-experiences-view");
    if (myView && window.MutationObserver) {
      var observer = new MutationObserver(function () {
        if (!myView.classList.contains("hidden")) renderMyStories();
      });
      observer.observe(myView, { attributes: true, attributeFilter: ["class"] });
    }
    // Ha elhagyjuk a Felfedezés-nézetet, álljon le a szívdobogás és az iránytű.
    var exploreView = $("explore-view");
    if (exploreView && window.MutationObserver) {
      var viewObserver = new MutationObserver(function () {
        if (exploreView.classList.contains("hidden")) {
          stopHeartbeat();
          if (window.VadlesoChristmas && typeof window.VadlesoChristmas.resumeMusic === "function") {
            try { window.VadlesoChristmas.resumeMusic(); } catch (e) { /* nem blokkol */ }
          }
          stopCompassUpdates();
          stopARCamera();
          stopMomentTimer();
        }
      });
      viewObserver.observe(exploreView, { attributes: true, attributeFilter: ["class"] });
    }
  }

  window.VadlesoAdventure = {
    init: init,
    reset: resetAdventure,
    renderMyStories: renderMyStories,
    // KARÁCSONYI KALAND (2026-12-09, ideiglenes): a karácsonyi
    // modul (js/christmas.js) innen indítja a téli kalandot.
    startChristmasAdventure: startChristmasAdventure
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
