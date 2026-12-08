/**
 * Vadleső — Felfedezés-kaland (2026-12-08)
 *
 * A tulajdonos koncepciója alapján, nem menükártya-gyűjtemény:
 * családi kirándulós játék, a BIZTONSÁG az első. A kaland menete:
 *   1. Nevezetesség — innen indul a történet (discovery-spots.json 10 helye)
 *   2. Les / kilátó / tanösvény — felmászol, mozgást látsz egy égtáj felé
 *   3. Nagy iránytű — a biztonságos égtáj felé mutat, séta közben is
 *   4. Mini-játék indulás előtt — nyomfelismerés (VadlesoAnimalGames)
 *   5. Mini-játék útközben, biztonságos helyen — memória, valódi fotókkal
 *   6. Kirakó — a meglévő kötelező 3x3-as fotókirakó (discovery-journey.js)
 *   7. VR/AR állat + fénykép — a kamerás találkozó mintájára, saját történet
 *   8. Hang a közelben — szívdobogás + lassú légzés (Web Audio, szintetizált)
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
    arMode: null, // "camera" | "frame"
    placesLoaded: false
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

  function award(points, gameId) {
    if (window.VadlesoProgression &&
        typeof window.VadlesoProgression.awardMiniGame === "function") {
      try { window.VadlesoProgression.awardMiniGame(gameId, points); } catch (e) { /* nem blokkol */ }
    }
  }

  function setStep(n) {
    state.step = n;
    document.querySelectorAll("#adventure-step-list li").forEach(function (li) {
      var s = Number(li.dataset.step);
      li.classList.toggle("done", s < n);
      li.classList.toggle("current", s === n);
    });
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
      // JAVÍTÁS (2026-12-08, este): ha az élő oldalon a
      // data/discovery-spots.json még üres (a 1. fázis javítás
      // nem került fel GitHubra), a kaland ne maradjon üres.
      // Ilyenkor a 2 legismertebb hely beépített másolata
      // jelenik meg, ugyanazokkal a koordinátákkal és
      // GPS-állomásokkal, mint az 1. fázis fájljában.
      // Amint a valódi fájl felkerül, az veszi át a helyét.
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

  function renderPlaces() {
    var list = $("adventure-place-list");
    if (!list) return;
    list.replaceChildren();
    if (!state.places.length) {
      list.innerHTML = "<p>Most nincs kalandra kész hely. Próbáld újra később!</p>";
      return;
    }
    state.places.forEach(function (place) {
      var sp = speciesInfo(place.speciesId);
      var card = document.createElement("button");
      card.type = "button";
      card.className = "adventure-place-card";
      card.dataset.placeId = place.id;
      card.innerHTML =
        (sp.photo
          ? '<img class="adventure-place-photo" src="' + sp.photo + '" alt="' + sp.name + '">'
          : "") +
        "<strong>" + place.name + "</strong>" +
        "<small>" + sp.icon + " " + sp.name + " · " +
        (VIEWPOINTS[place.type] || "Megfigyelőpont") + "</small>";
      card.addEventListener("click", function () { choosePlace(place.id); });
      list.appendChild(card);
    });
  }

  function choosePlace(placeId) {
    var place = null;
    state.places.forEach(function (p) { if (p.id === placeId) place = p; });
    if (!place) return;
    state.place = place;
    state.species = speciesInfo(place.speciesId);
    setStep(1);
    show($("adventure-steps"));
    $("adventure-story-title").textContent = "📖 " + place.name + " — a történet";
    var photo = $("adventure-story-photo");
    if (state.species.photo) {
      photo.src = state.species.photo;
      photo.alt = state.species.name;
      photo.classList.remove("hidden");
    } else {
      photo.classList.add("hidden");
    }
    // Történet: ha van külön bejegyzés, az; ha nincs (a több száz új
    // helynél nincs kézzel írt történet), a leírásból készül:
    // leírás + kérdés. A leírás nyílt adatból / sablonból származik.
    var storyText = STORIES[place.id];
    $("adventure-story-text").textContent =
      storyText || (place.description ? place.description + " Vajon merre ment?" : "");
    $("adventure-story-type").textContent =
      "🔭 Megfigyelőpont: " + (VIEWPOINTS[place.type] || "megfigyelőpont") +
      " — a les nem mindig les: lehet kilátó, tanösvény, vagy bármi, amit kiránduláskor használnak.";
    $("adventure-story-safety").textContent =
      "🛡️ " + (place.safetyNote || "Csak jelölt ösvényeken, felnőttel menj!");
    show($("adventure-story"));
    $("adventure-story").scrollIntoView({ behavior: "smooth", block: "start" });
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
    show($("adventure-compass-panel"));
    wireHeading();
    startCompassUpdates();
    $("adventure-compass-text").textContent =
      "Felmásztál a " + (VIEWPOINTS[state.place.type] || "megfigyelőpont").toLowerCase() +
      "ra — és mozgást láttál " + cardinalName(safeBearing().deg) + " felé! " +
      "Az az irány MINDIG a biztonságos helyet mutatja: forgalomtól elzárt, sétáló helyet.";
    setStep(3);
    $("adventure-compass-panel").scrollIntoView({ behavior: "smooth", block: "start" });
  }

  /* ---------- 4. Mini-játék indulás előtt: nyomfelismerés ---------- */

  function gameEl() { return $("adventure-game"); }

  function showGame(html) {
    var el = gameEl();
    el.replaceChildren();
    var box = document.createElement("div");
    box.className = "adventure-game-box";
    box.innerHTML = html;
    el.appendChild(box);
    show(el);
    el.scrollIntoView({ behavior: "smooth", block: "start" });
    return box;
  }

  function startTracksGame() {
    setStep(4);
    var el = gameEl();
    el.replaceChildren();
    if (window.VadlesoAnimalGames &&
        typeof window.VadlesoAnimalGames.start === "function") {
      // A meglévő nyomfelismerő feladat (eurázsiai hód: ennél az
      // azonosítónál jön ki a "tracks" típus). Jutalom: +25 XP.
      window.VadlesoAnimalGames.start(
        { id: "castor-fiber", names: { hu: "Eurázsiai hód" }, taxonomy: { class: "Emlősök" } },
        el,
        function () { award(25, "nyomfelismeres"); }
      );
      show(el);
      // A játék saját "Sikeres megfigyelési kihívás!" visszajelzése után
      // egy kis késéssel lépünk tovább — a játékos lássa a sikert.
      var check = setInterval(function () {
        var done = el.querySelector(".care-game-panel p") &&
          /Sikeres megfigyelési kihívás/.test(el.textContent);
        if (done) {
          clearInterval(check);
          setTimeout(offerStep5, 1200);
        }
      }, 500);
      // Biztonsági korlát: ha valamiért nem érzékeljük a sikert,
      // a játékos kézzel is továbbléphet.
      setTimeout(function () {
        if (state.step === 4 && !el.querySelector("[data-adventure-continue]")) {
          var btn = document.createElement("button");
          btn.type = "button";
          btn.className = "action-button";
          btn.dataset.adventureContinue = "1";
          btn.textContent = "➡️ Tovább a következő játékhoz";
          btn.addEventListener("click", offerStep5);
          el.appendChild(btn);
        }
      }, 1000);
    } else {
      showGame("<h3>🔎 Nyomfelismerés</h3><p>A nyomfelismerő játék most nem érhető el. Frissítsd az oldalt!</p>");
    }
  }

  /* ---------- 5. Mini-játék útközben: memória, valódi fotókkal ---------- */

  function offerStep5() {
    setStep(5);
    var box = showGame(
      "<h3>🧠 Mini-játék útközben</h3>" +
      "<p>Sétálj tovább a biztonságos irányba, a 2. állomásig! " +
      "Ott, biztonságos helyen nyílik a memóriajáték.</p>" +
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
      if (m <= 35) startMemoryGame(false);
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
      startMemoryGame(true);
    });
  }

  function startMemoryGame(trial) {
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
            setTimeout(offerPuzzle, 1200);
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
      startPuzzle();
    });
  }

  function startPuzzle() {
    if (!state.place || !window.VadlesoJourney ||
        typeof window.VadlesoJourney.showPuzzleStep !== "function") {
      showGame("<h3>🧩 Kirakó</h3><p>A kirakó most nem érhető el. Frissítsd az oldalt!</p>");
      return;
    }
    var host = $("adventure-puzzle-host");
    show(host);
    // A kirakó a #discovery-notice panelbe rajzolódik — azt ide
    // költöztetjük, hogy a kalandképernyőn látszódjon, ne a zárt
    // térképfiókban. Előbb létrehozzuk (ha még nincs), aztán
    // áthelyezzük; a panelt nem módosítjuk, csak a helyét.
    var panel = document.getElementById("discovery-notice");
    if (!panel && typeof window.VadlesoJourney.getPanel === "function") {
      panel = window.VadlesoJourney.getPanel();
    }
    if (panel) host.appendChild(panel);
    var journey = { place: state.place, speciesId: state.place.speciesId };
    window.VadlesoJourney.active = journey;
    window.VadlesoJourney.showPuzzleStep(journey, function () {
      // Csak sikeres kirakás után: mentés + jutalom (ahogy eddig).
      var done = window.VadlesoJourney.finishDiscovery(journey);
      Promise.resolve(done).then(function () { openAR(); });
    });
    host.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  /* ---------- 8. Szívdobogás (Web Audio, szintetizált) ---------- */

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
    var audioOk = false;
    try {
      var Ctx = window.AudioContext || window.webkitAudioContext;
      if (!Ctx) throw new Error("nincs Web Audio");
      var ctx = new Ctx();
      if (ctx.state === "suspended") {
        // Gombnyomásra indultunk, ezért általában elindul.
        ctx.resume().catch(function () {});
      }
      state.heartbeat = { ctx: ctx, timer: null };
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
      if (state.heartbeat.timer) clearInterval(state.heartbeat.timer);
      try { state.heartbeat.ctx.close(); } catch (e) { /* nem blokkol */ }
      state.heartbeat = null;
    }
    var heart = $("adventure-heart");
    if (heart) heart.classList.add("hidden");
  }

  /* ---------- 7. VR/AR állat + fénykép + saját történet ---------- */

  function openAR() {
    setStep(7);
    var panel = $("adventure-ar");
    show(panel);
    $("adventure-ar-text").textContent =
      "Ott van! Egy " + state.species.name.toLowerCase() +
      " — maradj csendben, és fényképezd le! A kép a saját történeted lesz.";
    var overlay = $("adventure-ar-overlay");
    overlay.src = state.species.photo || "";
    overlay.alt = state.species.name;
    var foxBtn = $("adventure-fox3d-button");
    if (state.place.speciesId === "red-fox") show(foxBtn);
    else hide(foxBtn);
    hide($("adventure-photo-preview"));
    hide($("adventure-save-story-button"));
    hide($("adventure-view-stories-button"));
    state.photoDataUrl = null;
    var input = $("adventure-story-input");
    input.value = "A " + state.place.name + " környékén találkoztam egy " +
      state.species.name.toLowerCase() + "val.";
    startARCamera();
    panel.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function startARCamera() {
    var video = $("adventure-camera-video");
    var note = $("adventure-ar-note");
    stopARCamera();
    state.arMode = "frame";
    if (note) note.textContent = "Képkeret mód: az állat a játék erdei képe előtt jelenik meg.";
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      if (note) note.textContent = "Ez a böngésző nem támogatja a kamerát — képkeret módban fényképezhetsz.";
      return;
    }
    navigator.mediaDevices.getUserMedia({
      audio: false,
      video: { facingMode: { ideal: "environment" } }
    }).then(function (stream) {
      state.cameraStream = stream;
      state.arMode = "camera";
      video.srcObject = stream;
      return video.play();
    }).then(function () {
      if (note) note.textContent = "A kamera működik — az állat ott van előtted, mint egy VR-ben!";
    }).catch(function (error) {
      state.arMode = "frame";
      if (note) note.textContent = "A kamera nem indult el (" + (error && error.name ? error.name : "hiba") +
        ") — képkeret módban fényképezhetsz. A kamera HTTPS-kapcsolatot kér.";
    });
  }

  function stopARCamera() {
    if (state.cameraStream) {
      state.cameraStream.getTracks().forEach(function (t) { t.stop(); });
      state.cameraStream = null;
    }
    var video = $("adventure-camera-video");
    if (video) video.srcObject = null;
  }

  function takeARPhoto() {
    var video = $("adventure-camera-video");
    var overlay = $("adventure-ar-overlay");
    var canvas = document.createElement("canvas");
    canvas.width = 800;
    canvas.height = 600;
    var ctx = canvas.getContext("2d");
    var drawOverlay = function () {
      if (overlay && overlay.complete && overlay.naturalWidth) {
        var w = 480, h = 480 * overlay.naturalHeight / overlay.naturalWidth;
        if (h > 420) { h = 420; w = 420 * overlay.naturalWidth / overlay.naturalHeight; }
        ctx.drawImage(overlay, (800 - w) / 2, 600 - h - 20, w, h);
      }
      ctx.fillStyle = "rgba(0,0,0,0.45)";
      ctx.fillRect(0, 0, 800, 44);
      ctx.fillStyle = "#ffe4a0";
      ctx.font = "bold 26px Georgia, serif";
      ctx.textAlign = "center";
      ctx.fillText("Vadleső — " + state.place.name, 400, 32);
      state.photoDataUrl = canvas.toDataURL("image/jpeg", 0.85);
      var preview = $("adventure-photo-preview");
      preview.src = state.photoDataUrl;
      preview.classList.remove("hidden");
      show($("adventure-save-story-button"));
      var note = $("adventure-ar-note");
      if (note) note.textContent = "Elkészült a fénykép! Írd meg a saját történeted, és mentsd el.";
    };
    if (state.arMode === "camera" && video && video.videoWidth) {
      var vw = video.videoWidth, vh = video.videoHeight;
      var scale = Math.max(800 / vw, 600 / vh);
      var dw = vw * scale, dh = vh * scale;
      ctx.drawImage(video, (800 - dw) / 2, (600 - dh) / 2, dw, dh);
      drawOverlay();
    } else {
      // Képkeret mód: a játék erdei kezdőképe a háttér.
      var bg = new Image();
      bg.onload = function () {
        ctx.drawImage(bg, 0, 0, 800, 600);
        drawOverlay();
      };
      bg.onerror = function () {
        ctx.fillStyle = "#244b32";
        ctx.fillRect(0, 0, 800, 600);
        drawOverlay();
      };
      bg.src = "assets/images/start.png";
    }
  }

  function saveStory() {
    if (!state.photoDataUrl) return;
    var text = ($("adventure-story-input").value || "").trim() ||
      "Találkoztam egy " + state.species.name.toLowerCase() + "val.";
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
      photo: state.photoDataUrl,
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
    stopARCamera();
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
      card.innerHTML =
        '<img src="' + s.photo + '" alt="' + (s.speciesName || "állat") + '">' +
        "<strong>" + (s.speciesName || "") + " — " + (s.placeName || "") + "</strong>" +
        "<small>" + date + "</small>" +
        "<p>" + (s.story || "") + "</p>";
      list.appendChild(card);
    });
  }

  /* ---------- Vezérlés ---------- */

  function resetAdventure() {
    stopHeartbeat();
    stopCompassUpdates();
    stopARCamera();
    state.place = null;
    state.species = null;
    state.step = 0;
    setStep(0);
    ["adventure-story", "adventure-compass-panel", "adventure-steps",
     "adventure-game", "adventure-puzzle-host", "adventure-ar"].forEach(function (id) {
      hide($(id));
    });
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
    if (walk) walk.addEventListener("click", startTracksGame);
    var photo = $("adventure-photo-button");
    if (photo) photo.addEventListener("click", takeARPhoto);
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
          stopCompassUpdates();
          stopARCamera();
        }
      });
      viewObserver.observe(exploreView, { attributes: true, attributeFilter: ["class"] });
    }
  }

  window.VadlesoAdventure = {
    init: init,
    reset: resetAdventure,
    renderMyStories: renderMyStories
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
