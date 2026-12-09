/**
 * Vadleső — DINAMIKUS IDŐJÁRÁS + OFFLINE MÓD (NAGY BŐVÍTÉS, 2026-12-09)
 *
 * Időjárás: Open-Meteo API — ingyenes, API-kulcs nélkül, nyílt adat.
 *   https://api.open-meteo.com/v1/forecast?latitude=..&longitude=..
 *   &current=temperature_2m,weather_code,wind_speed_10m&timezone=auto
 * Hely: a játék GPS-helyzete, ha van (window.VadlesoCurrentPosition),
 * különben egyszeri helymeghatározás (5 mp időkorlát), ha az sem megy,
 * Budapest az alapértelmezett — ezt ki is írjuk.
 * Az adat 30 percig gyorsítótárban van (localStorage), hogy ne kérdezzük
 * le minden nézetváltáskor.
 *
 * A kaland szövege igazodik az időjáráshoz: a tanács
 * (window.VadlesoWeather.advice) az adventure-story.js a történet
 * biztonsági sorába fűzi ("Esik — csúszós az ösvény, vigyázz!").
 *
 * IDŐJÁRÁS-SÁV KIVÉVE (2026-12-09, tulajdonosi kérés): a főmenü
 * alatti időjárás-sáv (ikon + hőmérséklet + szél) kikerült az
 * index.html-ből — a tulajdonos szerint senki nem kíváncsi rá,
 * az időt a térkép mutatja. Ez a modul megmaradt, mert a kaland
 * biztonsági tanácsa és az "Időjós" jelvény továbbra is az
 * időjárás-adatra épül — de a főmenüben már semmit nem jelenít meg.
 * A render() csak akkor rajzolna, ha a #vadleso-weather elem újra
 * bekerülne; jelenleg üresjárat (no-op).
 *
 * Ha nincs net, az időjárás egyszerűen nem jelenik meg — nincs
 * hibaüzenet, nincs összeomlás.
 *
 * Offline mód: nincs szerver, nincs service worker — ezért őszintén:
 *   MŰKÖDIK offline (ha az oldal már betöltődött): a kaland, a helyi
 *   videók (4 kaland-állat), a helyi hangok, a mentett állatok, a
 *   lexikon helyi adatlapjai, a számlálók.
 *   NEM MŰKÖDIK offline: az időjárás-frissítés, a Wikimédiáról jövő
 *   fotók/videók (a 208 távoli videó), az OSM-csempék 11-es nagyítás
 *   fölött (a helyi domborzati csempék z6–z10 a böngésző gyorsító-
 *   tárából jönnek, ha már egyszer betöltődtek).
 * Az online/offline váltást egy kis szalag jelzi, és a szülői nézet
 * is kiírja.
 */
(function () {
  "use strict";

  var CACHE_KEY = "vadlesoWeatherCache";
  var CACHE_MS = 30 * 60 * 1000;
  var DEFAULT_PLACE = { lat: 47.4979, lon: 19.0402, label: "Budapest" };

  // WMO időjárási kódok -> magyar szöveg + ikon + tanács
  var CODES = {
    0:  { label: "Derült, napos", icon: "☀️", advice: "☀️ Napsütés van — vigyél vizet és sapkát!" },
    1:  { label: "Felhőtlen, enyhén felhős", icon: "🌤️", advice: "🌤️ Szép idő van kirándulni!" },
    2:  { label: "Változóan felhős", icon: "⛅", advice: "⛅ Felhős az ég, de jó idő van kirándulni." },
    3:  { label: "Borult", icon: "☁️", advice: "☁️ Borult az ég — azért kirándulni lehet!" },
    45: { label: "Ködös", icon: "🌫️", advice: "🌫️ Köd van — maradj a jól ismert ösvényen, és ne menj messzire!" },
    48: { label: "Zúzmarás köd", icon: "🌫️", advice: "🌫️ Köd és zúzmara — csúszós lehet, vigyázz!" },
    51: { label: "Gyenge szitálás", icon: "🌦️", advice: "🌦️ Szitál — csúszós az ösvény, vigyázz!" },
    53: { label: "Szitálás", icon: "🌦️", advice: "🌦️ Szitál — csúszós az ösvény, vigyázz!" },
    55: { label: "Erős szitálás", icon: "🌧️", advice: "🌧️ Erősen szitál — inkább rövidebb sétát tervezz!" },
    61: { label: "Gyenge eső", icon: "🌧️", advice: "🌧️ Esik — csúszós az ösvény, vigyázz, és vigyél esőkabátot!" },
    63: { label: "Eső", icon: "🌧️", advice: "🌧️ Esik — csúszós az ösvény, vigyázz, és vigyél esőkabátot!" },
    65: { label: "Erős eső", icon: "⛈️", advice: "⛈️ Erősen esik — ma inkább maradj fedett helyen, a kaland megvár!" },
    66: { label: "Fagyos eső", icon: "🌧️", advice: "🌧️ Fagyos eső — nagyon csúszós, ma ne indulj el!" },
    67: { label: "Erős fagyos eső", icon: "🌧️", advice: "🌧️ Fagyos eső — nagyon csúszós, ma ne indulj el!" },
    71: { label: "Gyenge havazás", icon: "🌨️", advice: "🌨️ Havazik — öltözz melegen, és vigyázz a csúszós ösvényen!" },
    73: { label: "Havazás", icon: "❄️", advice: "❄️ Havazik — öltözz melegen, és vigyázz a csúszós ösvényen!" },
    75: { label: "Erős havazás", icon: "❄️", advice: "❄️ Erősen havazik — csak rövid, biztonságos sétát tervezz!" },
    77: { label: "Hószemek", icon: "🌨️", advice: "🌨️ Hószemek hullanak — öltözz melegen!" },
    80: { label: "Gyenge zápor", icon: "🌦️", advice: "🌦️ Zápor — csúszós az ösvény, vigyázz!" },
    81: { label: "Zápor", icon: "🌧️", advice: "🌧️ Zápor — csúszós az ösvény, vigyázz!" },
    82: { label: "Erős zápor", icon: "⛈️", advice: "⛈️ Erős zápor — ma inkább maradj fedett helyen!" },
    85: { label: "Hózápor", icon: "🌨️", advice: "🌨️ Hózápor — öltözz melegen!" },
    86: { label: "Erős hózápor", icon: "❄️", advice: "❄️ Erős hózápor — csak rövid, biztonságos sétát tervezz!" },
    95: { label: "Zivatar", icon: "⛈️", advice: "⛈️ Zivatar van — ma ne indulj kirándulni, a kaland megvár!" },
    96: { label: "Zivatar jégesővel", icon: "⛈️", advice: "⛈️ Zivatar jégesővel — ma ne indulj kirándulni!" },
    99: { label: "Erős zivatar jégesővel", icon: "⛈️", advice: "⛈️ Erős zivatar — ma ne indulj kirándulni!" }
  };

  var current = null; // { temp, code, label, icon, advice, place, at }
  var inFlight = null; // futó lekérés ígérete — amíg fut, ne induljon új

  function readCache() {
    try {
      var raw = JSON.parse(localStorage.getItem(CACHE_KEY) || "null");
      if (raw && (Date.now() - (raw.at || 0)) < CACHE_MS) return raw;
    } catch (e) { /* a gyorsítótár hiánya nem blokkol */ }
    return null;
  }

  function writeCache(data) {
    try { localStorage.setItem(CACHE_KEY, JSON.stringify(data)); } catch (e) { /* nem blokkol */ }
  }

  function getPosition() {
    return new Promise(function (resolve) {
      // 1) A játék GPS-helyzete, ha már van.
      var p = window.VadlesoCurrentPosition;
      if (p && Number.isFinite(p.latitude) && Number.isFinite(p.longitude)) {
        resolve({ lat: p.latitude, lon: p.longitude, label: "itt, ahol vagy" });
        return;
      }
      // 2) Egyszeri helymeghatározás — ha a játékos nem engedi,
      //    vagy nincs GPS, Budapest az alapértelmezett.
      if (!navigator.geolocation) { resolve(DEFAULT_PLACE); return; }
      var done = false;
      var timer = null;
      if (typeof setTimeout === "function") {
        timer = setTimeout(function () {
          if (!done) { done = true; resolve(DEFAULT_PLACE); }
        }, 5000);
      }
      try {
        navigator.geolocation.getCurrentPosition(
          function (pos) {
            if (done) return; done = true; if (timer) clearTimeout(timer);
            resolve({ lat: pos.coords.latitude, lon: pos.coords.longitude, label: "itt, ahol vagy" });
          },
          function () {
            if (done) return; done = true; if (timer) clearTimeout(timer);
            resolve(DEFAULT_PLACE);
          },
          { timeout: 5000, maximumAge: 600000 }
        );
      } catch (e) { if (!done) { done = true; if (timer) clearTimeout(timer); resolve(DEFAULT_PLACE); } }
    });
  }

  async function fetchWeather() {
    if (inFlight) return inFlight;
    inFlight = (async function () {
    var cached = readCache();
    if (cached) { current = cached; render(); return current; }
    if (typeof fetch !== "function") { render(); return null; }
    try {
      var place = await getPosition();
      var url = "https://api.open-meteo.com/v1/forecast" +
        "?latitude=" + place.lat.toFixed(4) +
        "&longitude=" + place.lon.toFixed(4) +
        "&current=temperature_2m,weather_code,wind_speed_10m&timezone=auto";
      var res = await fetch(url);
      if (!res.ok) throw new Error("Open-Meteo HTTP " + res.status);
      var data = await res.json();
      var code = Number(data.current && data.current.weather_code);
      var info = CODES[code] || { label: "Változó idő", icon: "🌤️", advice: "🌤️ Nézz ki az ablakon, mielőtt elindulsz!" };
      current = {
        temp: Math.round(Number(data.current.temperature_2m)),
        code: code,
        label: info.label,
        icon: info.icon,
        advice: info.advice,
        wind: Math.round(Number(data.current.wind_speed_10m || 0)),
        place: place.label,
        at: Date.now()
      };
      writeCache(current);
      // "Időjós" jelvény az első sikeres lekérésért.
      try {
        if (window.VadlesoProgression && typeof window.VadlesoProgression.awardBadge === "function") {
          window.VadlesoProgression.awardBadge("weather-watcher", "Időjós", "🌦️");
        }
      } catch (e) { /* a jelvény hiánya nem blokkol */ }
    } catch (e) {
      // Nincs net / az API nem érhető el: nincs időjárás, nincs hiba.
      current = null;
    }
    render();
    return current;
    })();
    try { return await inFlight; }
    finally { inFlight = null; }
  }

  function render() {
    var host = document.getElementById("vadleso-weather");
    if (!host) return;
    host.replaceChildren();
    if (!current) {
      // Offline / nincs adat: ne mutassunk semmit, csak egy halk sort.
      if (!navigator.onLine) {
        var off = document.createElement("p");
        off.className = "vadleso-weather-offline";
        off.textContent = "📶 Nincs internet — offline módban játszol. Az időjárás most nem frissül.";
        host.appendChild(off);
      }
      return;
    }
    var line = document.createElement("p");
    line.className = "vadleso-weather-line";
    line.textContent = current.icon + " " + current.label + " · " +
      current.temp + " °C · szél " + current.wind + " km/h · " + current.place;
    host.appendChild(line);
    var tip = document.createElement("p");
    tip.className = "vadleso-weather-advice";
    tip.textContent = current.advice;
    host.appendChild(tip);
  }

  /* ---------- Offline szalag ---------- */

  function removeEl(el) {
    if (!el) return;
    if (typeof el.remove === "function") el.remove();
    else if (el.parentNode) el.parentNode.removeChild(el);
  }

  function showOfflineBanner() {
    var old = document.getElementById("vadleso-offline-banner");
    if (old) removeEl(old);
    if (navigator.onLine) return;
    var screen = document.getElementById("game-screen");
    if (!screen) return;
    var banner = document.createElement("div");
    banner.id = "vadleso-offline-banner";
    banner.setAttribute("role", "status");
    banner.textContent = "📶 Nincs internet — offline mód: a kaland, a helyi videók és a mentett állatok működnek, a térkép és az időjárás most nem frissül.";
    screen.insertBefore(banner, screen.firstChild);
  }

  function hideOfflineBanner() {
    removeEl(document.getElementById("vadleso-offline-banner"));
  }

  function init() {
    // A főmenü időjárás-sávja kivéve (2026-12-09): render() már
    // nem rajzol a főmenübe — a #vadleso-weather elem nincs az
    // index.html-ben, a render() ilyenkor üresjárat. A fetch viszont
    // kell: a kaland biztonsági tanácsa és az "Időjós" jelvény
    // az időjárás-adatra épül.
    fetchWeather();
    showOfflineBanner();
    window.addEventListener("online", function () {
      hideOfflineBanner();
      fetchWeather();
    });
    window.addEventListener("offline", function () {
      showOfflineBanner();
      render();
    });
  }

  window.VadlesoWeather = {
    fetch: fetchWeather,
    getCurrent: function () { return current; },
    get advice() { return current ? current.advice : ""; },
    isOffline: function () { return !navigator.onLine; },
    offlineNote: "Offline: a kaland, a helyi videók és hangok, a mentett állatok és a helyi lexikon működnek. Nem frissül: időjárás, távoli fotók/videók, OSM-térkép 11-es nagyítás fölött."
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
