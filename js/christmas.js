/**
 * Vadleső — IDEIGLENES KARÁCSONYI HANGULAT (2026-12-09)
 *
 * A tulajdonos kérte karácsonyra: havazás, karácsonyi díszítés,
 * "🎄 Karácsonyi kaland" különleges küldetés — IDEIGLENESEN.
 *
 * Szabályok, amiket betart:
 * - Nem nyúl a GPS-maghoz, a térképhez, a mentésekhez, az
 *   állatokhoz (az állatok VALÓDI fotók maradnak, nem rajzoljuk
 *   át őket), és a kaland menetéhez sem: a karácsonyi kaland
 *   ugyanaz a 7 lépéses kaland, csak téli történetindítóval.
 * - Semmi jogvédett anyag: a hópehely unicode karakter (❄),
 *   a díszítés CSS, a zene pedig szabad licencű: "Csendes éj"
 *   (Silent Night), Kevin MacLeod előadásában, CC BY 3.0,
 *   Wikimedia Commonsról (assets/audio/christmas-silent-night.ogg).
 * - Zene: LEJÁTSZÁSI LISTA — 4 dal (Csendes éj, Jingle Bells,
 *   We Wish You a Merry Christmas, Deck the Halls), véletlen
 *   sorrendben, egymás után, halkan (0,22). A kalandban a
 *   szívdobogás indulásakor elhallgat
 *   (ott a csend a lényeg), a kaland végén / a nézet
 *   elhagyásakor visszajön. A menü zenéjével nem szól egyszerre:
 *   amíg a karácsonyi zene szól, a VadlesoAudio indításait
 *   (start/explore/home) a modul átmenetileg átengedi üresen.
 * - Kikapcsolható, és magától elmúlik: decemberben automatikusan
 *   bekapcsol, januárban eltűnik. A Beállításokban bármikor ki-
 *   és bekapcsolható; a választás localStorage-ben megmarad.
 * - Nem tolakodó: a hó a háttérben esik (pointer-events: none,
 *   nem takarja a gombokat), a szalag kicsi, és bezárható.
 *   Díszítés: fényfüzér a képernyő tetején, karácsonyfa a
 *   sarokban, sűrűbb havazás (60 pehely).
 *
 * Bekapcsolás logikája:
 *   - ha a játékos kifejezetten BEkapcsolta  -> be
 *   - ha a játékos kifejezetten KIkapcsolta  -> ki
 *   - egyébként: decemberben be, máskor ki
 */
(function () {
  "use strict";

  var KEY_ON = "vadlesoChristmasOn";
  var KEY_OFF = "vadlesoChristmasOff";
  var KEY_MUSIC_OFF = "vadlesoChristmasMusicOff";
  var FLAKE_COUNT = 60; // több hó, sűrűbb havazás

  /* Zene: LEJÁTSZÁSI LISTA — 4 halk, nyugodt, gyerekbarát
     karácsonyi dal, mind szabad licencű, Wikimedia Commonsról
     ellenőrizve és onnan letöltve (a dallamok közkincsek):
     1. "Csendes éj" (Silent Night) — Kevin MacLeod, CC BY 3.0,
        2,3 MB, 2:11.
     2. "Jingle Bells (Calm)" — Kevin MacLeod, CC BY 3.0,
        1,3 MB, 2:22 (tömörítve, eredeti 2,1 MB).
     3. "We Wish You a Merry Christmas" — Kevin MacLeod,
        közkincs felvétel (Public domain), 1,6 MB, 2:18
        (tömörítve, eredeti 3,1 MB).
     4. "Deck the Halls" — Kevin MacLeod, CC BY 2.0,
        2,5 MB, 4:07 (tömörítve, eredeti 3,2 MB).
     A dalok véletlen sorrendben, egymás után szólnak, halkan. */
  var PLAYLIST = [
    { url: "assets/audio/christmas-silent-night.ogg", title: "Csendes éj", author: "Kevin MacLeod", license: "CC BY 3.0" },
    { url: "assets/audio/christmas-jingle-bells.ogg", title: "Jingle Bells", author: "Kevin MacLeod", license: "CC BY 3.0" },
    { url: "assets/audio/christmas-we-wish-you.ogg", title: "We Wish You a Merry Christmas", author: "Kevin MacLeod", license: "Public domain" },
    { url: "assets/audio/christmas-deck-the-halls.ogg", title: "Deck the Halls", author: "Kevin MacLeod", license: "CC BY 2.0" }
  ];
  var MUSIC_VOLUME = 0.22; // halkan, háttérben

  function isDecember() {
    try { return new Date().getMonth() === 11; } catch (e) { return false; }
  }

  function explicitOn() {
    try { return localStorage.getItem(KEY_ON) === "1"; } catch (e) { return false; }
  }

  function explicitOff() {
    try { return localStorage.getItem(KEY_OFF) === "1"; } catch (e) { return false; }
  }

  function isActive() {
    if (explicitOn()) return true;
    if (explicitOff()) return false;
    return isDecember();
  }

  /* ---------- Karácsonyi zene ---------- */

  var musicAudio = null;   // a karácsonyi zene Audio-objektuma
  var musicPlaying = false;
  var musicPausedByAdventure = false; // a szívdobogás idejére némítva
  var audioWrapped = false;

  function musicOff() {
    try { return localStorage.getItem(KEY_MUSIC_OFF) === "1"; } catch (e) { return false; }
  }

  function soundEnabled() {
    var toggle = document.getElementById("sound-toggle");
    return !toggle || toggle.checked;
  }

  function musicWanted() {
    return isActive() && !musicOff() && soundEnabled() && !musicPausedByAdventure;
  }

  // Lejátszási lista: véletlen sorrend, a dalok egymás után.
  var playOrder = [];
  var playIndex = 0;

  function shuffleOrder() {
    playOrder = PLAYLIST.map(function (_, i) { return i; });
    for (var i = playOrder.length - 1; i > 0; i--) {
      var j = Math.floor(Math.random() * (i + 1));
      var t = playOrder[i]; playOrder[i] = playOrder[j]; playOrder[j] = t;
    }
    playIndex = 0;
  }

  function currentTrack() {
    if (!playOrder.length) shuffleOrder();
    return PLAYLIST[playOrder[playIndex % playOrder.length]];
  }

  function playNextTrack() {
    playIndex++;
    if (playIndex >= playOrder.length) shuffleOrder();
    if (!musicAudio) return;
    var track = currentTrack();
    try {
      musicAudio.src = track.url;
      musicAudio.load();
      var p = musicAudio.play();
      if (p && typeof p.catch === "function") p.catch(function () { musicPlaying = false; });
    } catch (e) { musicPlaying = false; }
    syncMusicButton();
  }

  function startMusic() {
    if (musicPlaying) return;
    if (!musicWanted()) return;
    if (typeof window.Audio !== "function") return;
    try {
      if (!musicAudio) {
        musicAudio = new Audio(currentTrack().url);
        musicAudio.loop = false; // a lista megy tovább, nem egy dal ismétlődik
        musicAudio.volume = MUSIC_VOLUME;
        musicAudio.preload = "auto";
        musicAudio.addEventListener("ended", function () {
          // Egy dal véget ért -> jöjjön a következő a listából.
          if (musicWanted()) playNextTrack();
          else musicPlaying = false;
        });
        musicAudio.addEventListener("error", function () {
          // Hibás fájl: ugorjunk a következő dalra, ne hallgasson el a zene.
          if (musicWanted()) playNextTrack(); else musicPlaying = false;
        });
      }
      // A karácsonyi zene nem szólhat együtt a menü/kaland zenéjével.
      if (window.VadlesoAudio && typeof window.VadlesoAudio.stop === "function") {
        try { window.VadlesoAudio.stop(); } catch (e) { /* nem blokkol */ }
      }
      var p = musicAudio.play();
      if (p && typeof p.catch === "function") {
        p.catch(function () {
          // Automatikus lejátszást a böngésző tiltja az első
          // koppintásig — az első érintéskor újra próbáljuk.
          musicPlaying = false;
        });
        p.then(function () { musicPlaying = true; });
      } else {
        musicPlaying = true;
      }
      syncMusicButton();
    } catch (e) { musicPlaying = false; }
  }

  function stopMusic() {
    if (musicAudio) { try { musicAudio.pause(); } catch (e) { /* nem blokkol */ } }
    musicPlaying = false;
    syncMusicButton();
  }

  // A kaland hívja: a szívdobogás indulásakor a zene elhallgat —
  // ott csak a dobogás és a lassú légzés hallatszik.
  function pauseMusic() {
    musicPausedByAdventure = true;
    stopMusic();
  }

  // A kaland hívja a kaland végén / a nézet elhagyásakor.
  function resumeMusic() {
    musicPausedByAdventure = false;
    startMusic();
  }

  function setMusicEnabled(on) {
    try {
      if (on) localStorage.removeItem(KEY_MUSIC_OFF);
      else localStorage.setItem(KEY_MUSIC_OFF, "1");
    } catch (e) { /* a választás mentése nem blokkolhat */ }
    if (on) startMusic(); else stopMusic();
    syncMusicToggle();
  }

  function syncMusicButton() {
    var btn = document.getElementById("christmas-music-button");
    if (!btn) return;
    btn.textContent = musicPlaying ? "🔊" : "🔇";
    btn.setAttribute("aria-label", musicPlaying ?
      "Karácsonyi zene kikapcsolása" : "Karácsonyi zene bekapcsolása");
    btn.title = musicPlaying ? "Karácsonyi zene: be" : "Karácsonyi zene: ki";
  }

  // Amíg a karácsonyi zene szól, a játék normál zenéje ne induljon
  // el nézetváltáskor — különben két dallam szólna egyszerre.
  function wrapAudio() {
    if (audioWrapped || !window.VadlesoAudio) return;
    audioWrapped = true;
    ["start", "explore", "home"].forEach(function (name) {
      var original = window.VadlesoAudio[name];
      if (typeof original !== "function") return;
      window.VadlesoAudio[name] = function () {
        if (musicPlaying) return; // karácsonyi zene szól, nem keverjük
        return original.apply(window.VadlesoAudio, arguments);
      };
    });
  }

  function reducedMotion() {
    try {
      return window.matchMedia &&
        window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    } catch (e) { return false; }
  }

  /* ---------- Havazás ---------- */

  var snowLayer = null; // a hóréteg elemére mutatunk, nem DOM-kereséssel

  function startSnow() {
    stopSnow();
    if (reducedMotion()) return; // mozgásérzékenyeknek nincs hulló hó
    var layer = document.createElement("div");
    layer.id = "christmas-snow";
    layer.setAttribute("aria-hidden", "true");
    for (var i = 0; i < FLAKE_COUNT; i++) {
      var flake = document.createElement("span");
      flake.className = "christmas-flake";
      flake.textContent = "❄";
      flake.style.left = (Math.random() * 100).toFixed(1) + "%";
      flake.style.fontSize = (10 + Math.random() * 16).toFixed(0) + "px";
      flake.style.animationDuration = (6 + Math.random() * 8).toFixed(1) + "s";
      flake.style.animationDelay = (-Math.random() * 14).toFixed(1) + "s";
      flake.style.opacity = (0.5 + Math.random() * 0.5).toFixed(2);
      layer.appendChild(flake);
    }
    document.body.appendChild(layer);
    snowLayer = layer;
  }

  function stopSnow() {
    if (snowLayer && snowLayer.parentNode) snowLayer.parentNode.removeChild(snowLayer);
    snowLayer = null;
  }

  /* ---------- Karácsonyi fényfüzér ---------- */

  var lightsEl = null;

  function startDecor() {
    stopDecor();
    var colors = ["#ff5b5b", "#ffd34d", "#7ddb7d", "#6db3ff", "#ff9de2", "#ffb347"];
    var lights = document.createElement("div");
    lights.id = "christmas-lights";
    lights.setAttribute("aria-hidden", "true");
    for (var i = 0; i < 18; i++) {
      var bulb = document.createElement("span");
      bulb.className = "christmas-bulb";
      bulb.style.background = colors[i % colors.length];
      bulb.style.animationDelay = (i * 0.23).toFixed(2) + "s";
      lights.appendChild(bulb);
    }
    document.body.appendChild(lights);
    lightsEl = lights;
    // A sarokban lévő külön karácsonyfa-dísz megszűnt (2026-12-09):
    // mostantól a főmenü alján van egy IGAZI, interaktív
    // karácsonyfa a téli sávban — két fa felesleges lenne.
  }

  function stopDecor() {
    if (lightsEl && lightsEl.parentNode) lightsEl.parentNode.removeChild(lightsEl);
    lightsEl = null;
  }

  /* ---------- Karácsonyi szalag a főképernyő tetején ---------- */

  var bannerEl = null; // a szalag elemére mutatunk, nem DOM-kereséssel

  function showBanner() {
    hideBanner();
    var screen = document.getElementById("game-screen");
    if (!screen) return;
    var banner = document.createElement("div");
    banner.id = "christmas-banner";
    banner.setAttribute("role", "status");
    banner.innerHTML =
      '<span class="christmas-banner-text">🎄 Kellemes karácsonyt, felfedező! ❄️ Havazik, és vár a Karácsonyi kaland.</span>' +
      '<button type="button" id="christmas-banner-start" class="christmas-banner-button">🎄 Karácsonyi kaland</button>' +
      '<button type="button" id="christmas-music-button" class="christmas-banner-close" aria-label="Karácsonyi zene be- vagy kikapcsolása">🔊</button>' +
      '<button type="button" id="christmas-banner-close" class="christmas-banner-close" aria-label="Karácsonyi hangulat kikapcsolása">✕</button>';
    screen.insertBefore(banner, screen.firstChild);
    bannerEl = banner;
    var start = document.getElementById("christmas-banner-start");
    if (start) start.addEventListener("click", startAdventure);
    var musicBtn = document.getElementById("christmas-music-button");
    if (musicBtn) musicBtn.addEventListener("click", function () {
      setMusicEnabled(musicOff());
    });
    syncMusicButton();
    var close = document.getElementById("christmas-banner-close");
    if (close) close.addEventListener("click", function () { setEnabled(false); });
  }

  function hideBanner() {
    if (bannerEl && bannerEl.parentNode) bannerEl.parentNode.removeChild(bannerEl);
    bannerEl = null;
  }

  /* ---------- Karácsonyi kaland indítása ---------- */

  // Téli helyek, sorrendben: Normafa (mókus), Hármashatár-hegy
  // (róka), Dobogókő (őz), Városliget (mókus) — mind a 4 kaland-
  // faj téli bundában is megfigyelhető. A béka kimarad: télen
  // téli álmot alszik, nem kalandozik.
  var WINTER_PLACE_IDS = [
    "normafa-budapest",
    "harmashatar-hegy-budapest",
    "dobogoko-pilis",
    "varosliget-budapest"
  ];

  function startAdventure() {
    try {
      if (window.VadlesoAdventure &&
          typeof window.VadlesoAdventure.startChristmasAdventure === "function") {
        window.VadlesoAdventure.startChristmasAdventure(WINTER_PLACE_IDS);
        return;
      }
    } catch (e) { /* tartalék: kattintás a helykártyára */ }
    // Tartalék, ha a kalandmodul hookja nem érhető el: megnyitjuk
    // a Felfedezést, és rákattintunk a Normafa-kártyára.
    if (typeof window.VadlesoShowView === "function") window.VadlesoShowView("explore");
    setTimeout(function () {
      var card = document.querySelector(
        '.adventure-place-card[data-place-id="normafa-budapest"]');
      if (card) card.click();
    }, 400);
  }

  /* ---------- Karácsonyi kártya a Felfedezés helyválasztóján ---------- */

  function ensureExploreCard() {
    if (!isActive()) return;
    var section = document.getElementById("adventure-places");
    if (!section || document.getElementById("christmas-explore-card")) return;
    var list = document.getElementById("adventure-place-list");
    var card = document.createElement("button");
    card.type = "button";
    card.id = "christmas-explore-card";
    card.className = "christmas-explore-card";
    card.innerHTML =
      "<strong>🎄 Karácsonyi kaland</strong>" +
      "<small>❄️ Téli történet, hóban nyomok, téli bundás állat — " +
      "róka, őz vagy mókus. +20 XP karácsonyi ajándék!</small>";
    card.addEventListener("click", startAdventure);
    if (list && list.parentNode === section) section.insertBefore(card, list);
    else section.appendChild(card);
  }

  function removeExploreCard() {
    var card = document.getElementById("christmas-explore-card");
    if (card && card.parentNode) card.parentNode.removeChild(card);
  }

  /* ============================================================
     TÉLI ALSÓ SÁV — FENYŐFA, DÍSZEK, SZÁNCSENGŐ (2026-12-09)
     A tulajdonos kérte, pontosan így:
     - A főmenü alján egy fenyőfa (téli sáv, index.html).
       Minden nap egy dísz kerül rá: december 1-jén 1 dísz,
       december 2-án 2, stb., max. 24-ig. A naptári nap adja a
       díszek számát; a localStorage-ben (vadlesoTreeDays)
       nyilvántartjuk, melyik decemberi napon járt már a
       játékos — az aznapi dísz arany fénnyel "gyűjtött".
       Decemberen kívül, kézzel bekapcsolt karácsonyi
       hangulatban mind a 24 dísz rajta van.
     - Ha a játékos rányom a fára, SZÁNCSENGŐ csilingel:
       "Sleigh bells.wav", The Midnite Wolf, CC0 (közkincs),
       Wikimedia Commonsról letöltve, Ogg Vorbisra tömörítve
       (1,3 MB -> 98 KB, 9,8 mp).
       assets/audio/christmas-sleigh-bells.ogg
     - A fa csak karácsonyi hangulatban látszik; a mellette
       lévő Család kártya mindig ott van a sávban.
     ============================================================ */

  var TREE_DAYS_KEY = "vadlesoTreeDays";
  var ORNAMENT_COLORS = ["#ff5b5b", "#ffd34d", "#6db3ff", "#ff9de2", "#7ddb7d", "#ffb347"];
  // 24 dísz helye a fán (háromszög alakban, %):
  var ORNAMENT_SPOTS = [
    [50, 7],
    [40, 17], [60, 17],
    [32, 28], [50, 28], [68, 28],
    [26, 40], [44, 40], [56, 40], [74, 40],
    [20, 52], [36, 52], [50, 52], [64, 52], [80, 52],
    [16, 64], [30, 64], [44, 64], [58, 64], [72, 64], [84, 64],
    [28, 78], [50, 78], [72, 78]
  ];
  var bellAudio = null;

  function treeDayKey(date) {
    return date.getFullYear() + "-" +
      String(date.getMonth() + 1).padStart(2, "0") + "-" +
      String(date.getDate()).padStart(2, "0");
  }

  function recordTreeDay() {
    try {
      var now = new Date();
      if (now.getMonth() !== 11) return;
      var days = JSON.parse(localStorage.getItem(TREE_DAYS_KEY) || "[]");
      if (!Array.isArray(days)) days = [];
      var key = treeDayKey(now);
      if (days.indexOf(key) === -1) {
        days.push(key);
        localStorage.setItem(TREE_DAYS_KEY, JSON.stringify(days));
      }
    } catch (e) { /* nem blokkol */ }
  }

  function treeVisitedDays() {
    try {
      var days = JSON.parse(localStorage.getItem(TREE_DAYS_KEY) || "[]");
      if (!Array.isArray(days)) return [];
      var year = new Date().getFullYear();
      return days.filter(function (d) { return String(d).indexOf(year + "-12-") === 0; });
    } catch (e) { return []; }
  }

  function treeOrnamentCount() {
    var now = new Date();
    if (now.getMonth() === 11) return Math.min(now.getDate(), 24);
    var visited = treeVisitedDays().length;
    return visited > 0 ? visited : 24; // decemberen kívül: teljes fa
  }

  function updateTree() {
    var tree = document.getElementById("winter-tree");
    var layer = document.getElementById("winter-ornaments");
    var countEl = document.getElementById("winter-tree-count");
    if (!tree || !layer) return;
    if (!isActive()) { tree.classList.add("hidden"); return; }
    tree.classList.remove("hidden");
    recordTreeDay();
    var visited = treeVisitedDays();
    var count = treeOrnamentCount();
    layer.replaceChildren();
    for (var i = 0; i < count; i++) {
      var spot = ORNAMENT_SPOTS[i % ORNAMENT_SPOTS.length];
      var dot = document.createElement("span");
      dot.className = "winter-ornament";
      dot.style.left = spot[0] + "%";
      dot.style.top = spot[1] + "%";
      dot.style.background = ORNAMENT_COLORS[i % ORNAMENT_COLORS.length];
      // Az aznapi dísz arany fénnyel "gyűjtött", ha a játékos
      // aznap már járt a játékban.
      var day = i + 1;
      var key = new Date().getFullYear() + "-12-" + String(day).padStart(2, "0");
      if (visited.indexOf(key) !== -1) dot.classList.add("collected");
      dot.title = "dec. " + day + ".";
      layer.appendChild(dot);
    }
    if (countEl) countEl.textContent = "🎄 Karácsonyfa · " + count + " / 24 dísz";
  }

  function ringSleighBell() {
    if (!soundEnabled()) return;
    try {
      if (typeof window.Audio !== "function") return;
      if (!bellAudio) {
        bellAudio = new Audio("assets/audio/christmas-sleigh-bells.ogg");
        bellAudio.volume = 0.8;
        bellAudio.preload = "auto";
      }
      bellAudio.currentTime = 0;
      var p = bellAudio.play();
      if (p && typeof p.catch === "function") p.catch(function () { /* nem blokkol */ });
    } catch (e) { /* nem blokkol */ }
    var tree = document.getElementById("winter-tree");
    if (tree) {
      tree.classList.remove("winter-tree-ring");
      void tree.offsetWidth; // animáció újraindítása
      tree.classList.add("winter-tree-ring");
    }
  }

  function wireTree() {
    var tree = document.getElementById("winter-tree");
    if (!tree || tree.dataset.wired) return;
    tree.dataset.wired = "true";
    tree.addEventListener("click", ringSleighBell);
  }

  /* ============================================================
     HÓ A FŐMENÜ KÁRTYÁIN — LESEPERHETŐ, CSAK SÖPRÉSSEL
     (2026-12-09, tulajdonosi pontosítás)
     - A hó a 6 festett menükártya tetején ül (a hotspotok
       %-os helyzete alapján), fehér foltok formájában.
     - KOPPINTÁS önmagában SEMMIT nem csinál a hóval.
     - SÖPRÉS (touch swipe / egérhúzás a kártyán): minden
       seprő mozdulat csak EGY réteget vesz le. A hónak 4
       rétege / fokozata van: 4 seprés kell, mire egy kártya
       teljesen hómentes lesz. A hó fokozatosan vékonyodik,
       ritkul — ez látszik is (átlátszóság lépésenként).
     - A hó réteg nem kattintható (pointer-events: none):
       a kártyák alatta MINDIG kattinthatók maradnak.
     - A hó 3 perc múlva, illetve a következő belépéskor
       újra megjelenik (az állapot csak memóriában él,
       nem mentődik el).
     ============================================================ */

  var SNOW_LEVELS = 4; // 4 seprés kell egy kártya letakarításához
  var SNOW_RESTORE_MS = 3 * 60 * 1000; // 3 perc múlva újra havazik
  var SNOW_CARDS = [
    { id: "explore", left: 3, top: 19, width: 46, height: 23 },
    { id: "map", left: 51, top: 19, width: 46, height: 23 },
    { id: "encyclopedia", left: 3, top: 43, width: 46, height: 22 },
    { id: "collection", left: 51, top: 43, width: 46, height: 22 },
    { id: "player-card", left: 3, top: 66, width: 46, height: 22 },
    { id: "my-experiences", left: 51, top: 66, width: 46, height: 22 }
  ];

  var cardSnowLayer = null;
  var cardSnowLevels = {}; // kártya id -> megmaradt rétegek (4..0)
  var cardSnowRestoreTimer = null;
  var swipeState = null; // egy folyamatban lévő húzás állapota

  function buildCardSnow() {
    removeCardSnow();
    var wrap = document.querySelector(".etalon-image-wrap");
    if (!wrap) return;
    var layer = document.createElement("div");
    layer.id = "winter-card-snow";
    layer.setAttribute("aria-hidden", "true");
    SNOW_CARDS.forEach(function (card) {
      cardSnowLevels[card.id] = SNOW_LEVELS;
      var patch = document.createElement("div");
      patch.className = "winter-snow-patch winter-snow-level-4";
      patch.dataset.card = card.id;
      patch.style.left = card.left + "%";
      patch.style.top = card.top + "%";
      patch.style.width = card.width + "%";
      patch.style.height = card.height + "%";
      // Pár hópehely-jel a folton, hogy "hó" legyen, ne sima fehér sáv.
      for (var i = 0; i < 3; i++) {
        var flake = document.createElement("span");
        flake.className = "winter-snow-flake";
        flake.textContent = "❄";
        flake.style.left = (12 + i * 32) + "%";
        flake.style.top = (10 + (i % 2) * 38) + "%";
        patch.appendChild(flake);
      }
      layer.appendChild(patch);
    });
    wrap.appendChild(layer);
    cardSnowLayer = layer;
    wireSnowSwipe(wrap);
  }

  function removeCardSnow() {
    if (cardSnowLayer && cardSnowLayer.parentNode) {
      cardSnowLayer.parentNode.removeChild(cardSnowLayer);
    }
    cardSnowLayer = null;
    cardSnowLevels = {};
    if (cardSnowRestoreTimer) { clearTimeout(cardSnowRestoreTimer); cardSnowRestoreTimer = null; }
  }

  function cardAtPoint(wrap, clientX, clientY) {
    var rect = wrap.getBoundingClientRect();
    if (!rect.width || !rect.height) return null;
    var x = (clientX - rect.left) / rect.width * 100;
    var y = (clientY - rect.top) / rect.height * 100;
    for (var i = 0; i < SNOW_CARDS.length; i++) {
      var c = SNOW_CARDS[i];
      if (x >= c.left && x <= c.left + c.width && y >= c.top && y <= c.top + c.height) return c.id;
    }
    return null;
  }

  function sweepSnowCard(cardId) {
    if (!(cardId in cardSnowLevels)) return;
    if (cardSnowLevels[cardId] <= 0) return;
    cardSnowLevels[cardId]--;
    var patch = cardSnowLayer && cardSnowLayer.querySelector('[data-card="' + cardId + '"]');
    if (patch) {
      patch.classList.remove("winter-snow-level-4", "winter-snow-level-3",
        "winter-snow-level-2", "winter-snow-level-1");
      patch.classList.add("winter-snow-level-" + cardSnowLevels[cardId]);
    }
    // 3 perc múlva a hó mindenhová visszakerül.
    if (cardSnowRestoreTimer) clearTimeout(cardSnowRestoreTimer);
    cardSnowRestoreTimer = setTimeout(function () {
      if (!cardSnowLayer) return;
      SNOW_CARDS.forEach(function (c) {
        cardSnowLevels[c.id] = SNOW_LEVELS;
        var p = cardSnowLayer.querySelector('[data-card="' + c.id + '"]');
        if (p) {
          p.classList.remove("winter-snow-level-3", "winter-snow-level-2",
            "winter-snow-level-1", "winter-snow-level-0");
          p.classList.add("winter-snow-level-4");
        }
      });
    }, SNOW_RESTORE_MS);
  }

  function wireSnowSwipe(wrap) {
    if (!wrap || wrap.dataset.snowWired) return;
    wrap.dataset.snowWired = "true";
    // touch-action: a böngésző ne vegye el a húzást görgetésnek
    // a képen — a seprést mi kezeljük.
    wrap.style.touchAction = "pan-y";
    wrap.addEventListener("pointerdown", function (e) {
      swipeState = {
        startX: e.clientX, startY: e.clientY,
        moved: false, sweptCards: {}
      };
    });
    wrap.addEventListener("pointermove", function (e) {
      if (!swipeState) return;
      var dx = e.clientX - swipeState.startX;
      var dy = e.clientY - swipeState.startY;
      // Csak akkor számít seprésnek, ha tényleg HÚZTA az ujját /
      // az egeret (legalább 24 px) — egy koppintás nem mozdul
      // ennyit, ezért az nem csinál semmit a hóval.
      if (Math.sqrt(dx * dx + dy * dy) < 24) return;
      swipeState.moved = true;
      var cardId = cardAtPoint(wrap, e.clientX, e.clientY);
      // Egy húzáson belül egy kártyáról csak egy réteg jön le —
      // ahhoz, hogy mind a 4 réteg lejöjjön, 4 külön seprés kell.
      if (cardId && !swipeState.sweptCards[cardId]) {
        swipeState.sweptCards[cardId] = true;
        sweepSnowCard(cardId);
      }
    });
    function endSwipe() { swipeState = null; }
    wrap.addEventListener("pointerup", endSwipe);
    wrap.addEventListener("pointercancel", endSwipe);
    wrap.addEventListener("pointerleave", endSwipe);
  }

  /* ---------- Beállítások-kapcsolók ---------- */

  function syncToggle() {
    var toggle = document.getElementById("christmas-toggle");
    if (toggle) toggle.checked = isActive();
    syncMusicToggle();
  }

  function syncMusicToggle() {
    var toggle = document.getElementById("christmas-music-toggle");
    if (toggle) toggle.checked = !musicOff();
  }

  function wireToggle() {
    var toggle = document.getElementById("christmas-toggle");
    if (!toggle || toggle.dataset.wired) return;
    toggle.dataset.wired = "true";
    toggle.checked = isActive();
    toggle.addEventListener("change", function () { setEnabled(toggle.checked); });
    wireMusicToggle();
  }

  function wireMusicToggle() {
    var toggle = document.getElementById("christmas-music-toggle");
    if (!toggle || toggle.dataset.wired) return;
    toggle.dataset.wired = "true";
    toggle.checked = !musicOff();
    toggle.addEventListener("change", function () { setMusicEnabled(toggle.checked); });
  }

  /* ---------- Ki / be ---------- */

  function apply() {
    var active = isActive();
    document.body.classList.toggle("christmas-mode", active);
    if (active) {
      startSnow();
      startDecor();
      showBanner();
      ensureExploreCard();
      startMusic();
      wireTree();
      updateTree();
      buildCardSnow();
    } else {
      musicPausedByAdventure = false;
      stopMusic();
      stopSnow();
      stopDecor();
      hideBanner();
      removeExploreCard();
      removeCardSnow();
      var tree = document.getElementById("winter-tree");
      if (tree) tree.classList.add("hidden");
    }
    syncToggle();
  }

  function setEnabled(on) {
    try {
      if (on) {
        localStorage.setItem(KEY_ON, "1");
        localStorage.removeItem(KEY_OFF);
      } else {
        localStorage.setItem(KEY_OFF, "1");
        localStorage.removeItem(KEY_ON);
      }
    } catch (e) { /* a választás mentése nem blokkolhat */ }
    apply();
  }

  function init() {
    apply();
    wireToggle();
    wrapAudio();
    // A böngésző az első koppintásig tiltja a hangot: akkor
    // újra megpróbáljuk elindítani a karácsonyi zenét.
    var gesture = function () {
      if (musicWanted() && !musicPlaying) startMusic();
    };
    document.addEventListener("pointerdown", gesture);
    document.addEventListener("keydown", gesture);
    // Ha a játékos a fő Hangok kapcsolót kikapcsolja, a karácsonyi
    // zene is hallgasson el; visszakapcsoláskor jöjjön vissza.
    var soundToggle = document.getElementById("sound-toggle");
    if (soundToggle && !soundToggle.dataset.christmasWired) {
      soundToggle.dataset.christmasWired = "true";
      soundToggle.addEventListener("change", function () {
        if (soundToggle.checked) startMusic(); else stopMusic();
      });
    }
    // A Felfedezés-nézet megnyitásakor tegyük ki a karácsonyi
    // kártyát (a helylista újrarajzolása nem bántja: a kártya
    // a szekcióban, a lista ELŐTT él, nem a listában).
    var exploreView = document.getElementById("explore-view");
    if (exploreView && window.MutationObserver) {
      var observer = new MutationObserver(function () {
        if (!exploreView.classList.contains("hidden")) ensureExploreCard();
      });
      observer.observe(exploreView, { attributes: true, attributeFilter: ["class"] });
    }
    // A Beállítások nézet később is előkerülhet: a kapcsolót
    // akkor is bekötjük, amikor először látszik.
    var settingsView = document.getElementById("settings-view");
    if (settingsView && window.MutationObserver) {
      var settingsObserver = new MutationObserver(function () {
        if (!settingsView.classList.contains("hidden")) wireToggle();
      });
      settingsObserver.observe(settingsView, { attributes: true, attributeFilter: ["class"] });
    }
  }

  window.VadlesoChristmas = {
    isActive: isActive,
    isDecember: isDecember,
    setEnabled: setEnabled,
    startAdventure: startAdventure,
    apply: apply,
    pauseMusic: pauseMusic,
    resumeMusic: resumeMusic,
    setMusicEnabled: setMusicEnabled,
    updateTree: updateTree,
    ringSleighBell: ringSleighBell,
    isMusicPlaying: function () { return musicPlaying; }
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
