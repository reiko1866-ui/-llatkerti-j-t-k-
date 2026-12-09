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
 *   a díszítés CSS, zene nincs — a játék meglévő zenéje szól.
 * - Kikapcsolható, és magától elmúlik: decemberben automatikusan
 *   bekapcsol, januárban eltűnik. A Beállításokban bármikor ki-
 *   és bekapcsolható; a választás localStorage-ben megmarad.
 * - Nem tolakodó: a hó a háttérben esik (pointer-events: none,
 *   nem takarja a gombokat), a szalag kicsi, és bezárható.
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
  var FLAKE_COUNT = 36;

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
      '<button type="button" id="christmas-banner-close" class="christmas-banner-close" aria-label="Karácsonyi hangulat kikapcsolása">✕</button>';
    screen.insertBefore(banner, screen.firstChild);
    bannerEl = banner;
    var start = document.getElementById("christmas-banner-start");
    if (start) start.addEventListener("click", startAdventure);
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

  /* ---------- Beállítások-kapcsoló ---------- */

  function syncToggle() {
    var toggle = document.getElementById("christmas-toggle");
    if (toggle) toggle.checked = isActive();
  }

  function wireToggle() {
    var toggle = document.getElementById("christmas-toggle");
    if (!toggle || toggle.dataset.wired) return;
    toggle.dataset.wired = "true";
    toggle.checked = isActive();
    toggle.addEventListener("change", function () { setEnabled(toggle.checked); });
  }

  /* ---------- Ki / be ---------- */

  function apply() {
    var active = isActive();
    document.body.classList.toggle("christmas-mode", active);
    if (active) {
      startSnow();
      showBanner();
      ensureExploreCard();
    } else {
      stopSnow();
      hideBanner();
      removeExploreCard();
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
    apply: apply
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
