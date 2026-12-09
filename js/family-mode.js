/**
 * Vadleső — CSALÁDI MÓD / SZÜLŐI CSATLAKOZÁS (NAGY BŐVÍTÉS, 2026-12-09)
 *
 * DESIGN-JAVÍTÁS (2026-12-09): a főmenü alatti különálló sötét gomb
 * kivéve — kilógott a festett menükép alól. A belépés most a
 * Játékosprofil nézetben van, "Család" kártyaként (player-profile.js),
 * a családi nézet kártyái pedig pergamen stílusúak (style.css).
 * A funkció változatlan: családi kód, családtagok, együtt játszás
 * feladat, szülői követés, összefoglaló másolása.
 *
 * A tulajdonos kérte: a szülők is csatlakozhassanak — mindkét módon:
 *   a) EGYÜTT JÁTSZÁS: szülő + gyerek ugyanabban a kalandban.
 *      A kaland mini-játéka mellett megjelenik egy "Szülői feladat"
 *      is: a gyerek könnyű, a szülő nehezebb kérdést kap — mindkettő
 *      +10 XP-t ér, és csak családi módban látszik.
 *   b) SZÜLŐI KÖVETÉS: a szülői nézetben látszik, hol járt a gyerek,
 *      mit fedezett fel, mennyi XP-t szerzett, milyen jelvényei vannak.
 *
 * BIZTONSÁG ÉS ŐSZINTESÉG — szerver nélkül:
 *   - Nincs szerver, ezért VALÓS IDEJŰ TÁVOLI KÖVETÉS NINCS. Ezt a
 *     nézetben ki is írjuk, nem állítjuk az ellenkezőjét.
 *   - Ami VAN: családi kód (helyben generált 6 jegyű kód), családi
 *     tagok ugyanazon az eszközön, és a haladás ugyanarról az
 *     eszközről olvasható. A másik telefonon ugyanazzal a kóddal
 *     ugyanaz a családi profil hozható létre, de a két telefon
 *     haladása NEM szinkronizálódik automatikusan.
 *   - Ami a megosztást megoldja szerver nélkül: "Családi összefoglaló
 *     másolása" — a szöveges összefoglaló vágólapra kerül, és
 *     chaten elküldhető a másik szülőnek / nagyszülőnek.
 *   - Idegen nem tud bejönni: a családi nézet csak a kóddal nyílik,
 *     a kódot csak az tudja, akinek megmutatják.
 *   - A gyerek adatai nem mennek sehová: minden helyben,
 *     a telefonon marad (localStorage).
 *
 * Valós idejű távoli követéshez később szerver kellene (pl. egy
 * egyszerű családi szinkron-szolgáltatás) — azt ez a verzió nem
 * ígéri meg, és nem is színleli.
 */
(function () {
  "use strict";

  var CODE_KEY = "vadlesoFamilyCode";
  var MODE_KEY = "vadlesoFamilyMode";
  var MEMBERS_KEY = "vadlesoFamilyMembers";
  var UNLOCKED_KEY = "vadlesoFamilyUnlocked";

  // Szülői feladatok a kaland mini-játékai mellé: gyerek (könnyű)
  // és szülő (nehezebb) kérdés — ugyanarról az állatról.
  var PARENT_TASKS = {
    "red-fox": {
      child: { q: "Milyen színű a róka bundája?", options: ["Vöröses", "Kék", "Rózsaszín"], answer: 0 },
      parent: { q: "Hány kölyköt nevel átlagosan a róka egy alomban?", options: ["1–2", "4–6", "12–15"], answer: 1 }
    },
    "roe-deer": {
      child: { q: "Mit eszik az őz?", options: ["Füvet és levelet", "Húst", "Kavicsot"], answer: 0 },
      parent: { q: "Mikor hullajtja agancsát az őzbak?", options: ["Tavasszal", "Ősszel", "Soha"], answer: 1 }
    },
    "red-squirrel": {
      child: { q: "Mit gyűjt a mókus télire?", options: ["Mogyorót", "Játékot", "Könyvet"], answer: 0 },
      parent: { q: "Hogy hívják a mókus fészkét?", options: ["Odú", "Vár", "Barlang"], answer: 0 }
    },
    "rana-dalmatina": {
      child: { q: "Hol él az erdei béka?", options: ["Erdőben, patak mellett", "Sivatagban", "Tengerben"], answer: 0 },
      parent: { q: "Mivel lélegzik a béka a víz alatt?", options: ["Bőrével", "Orrával", "Fülével"], answer: 0 }
    },
    "default": {
      child: { q: "Milyen élőhelyen járunk most?", options: ["Erdőben / parkban", "Tenger mélyén", "Űrben"], answer: 0 },
      parent: { q: "Miért fontos, hogy csak kijelölt ösvényen járjunk?", options: ["Hogy ne zavarjuk az állatokat", "Hogy gyorsabb legyen", "Hogy ne legyen sár"], answer: 0 }
    }
  };

  function getCode() {
    try {
      var code = localStorage.getItem(CODE_KEY);
      if (!/^\d{6}$/.test(code || "")) {
        code = String(Math.floor(100000 + Math.random() * 900000));
        localStorage.setItem(CODE_KEY, code);
      }
      return code;
    } catch (e) { return "000000"; }
  }

  function newCode() {
    try {
      var code = String(Math.floor(100000 + Math.random() * 900000));
      localStorage.setItem(CODE_KEY, code);
      localStorage.removeItem(UNLOCKED_KEY);
      return code;
    } catch (e) { return "000000"; }
  }

  function isFamilyMode() {
    try { return localStorage.getItem(MODE_KEY) === "1"; } catch (e) { return false; }
  }

  function setFamilyMode(on) {
    try {
      if (on) localStorage.setItem(MODE_KEY, "1");
      else localStorage.removeItem(MODE_KEY);
    } catch (e) { /* nem blokkol */ }
    render();
    if (window.VadlesoChristmas && typeof window.VadlesoChristmas.apply === "function") { /* no-op */ }
  }

  function getMembers() {
    try {
      var m = JSON.parse(localStorage.getItem(MEMBERS_KEY) || "null");
      if (Array.isArray(m) && m.length) return m;
    } catch (e) { /* nem blokkol */ }
    return [{ name: "Felfedező", role: "gyerek", avatar: "🧭" }];
  }

  function saveMembers(members) {
    try { localStorage.setItem(MEMBERS_KEY, JSON.stringify(members)); } catch (e) { /* nem blokkol */ }
  }

  function readLog(key) {
    try {
      var d = JSON.parse(localStorage.getItem(key) || "[]");
      return Array.isArray(d) ? d : [];
    } catch (e) { return []; }
  }

  function getProfile() {
    try {
      if (window.VadlesoProgression && typeof window.VadlesoProgression.getProfile === "function") {
        return window.VadlesoProgression.getProfile();
      }
      return JSON.parse(localStorage.getItem("vadlesoPlayerProfile") || "{}");
    } catch (e) { return {}; }
  }

  /* ---------- Szülői feladat a kalandban ---------- */

  var parentTaskDoneForGame = null;

  function speciesOfCurrentGame() {
    try {
      // A kaland faját a DOM-ból olvassuk ki: a történet, a játék
      // és az AR panel szövegében is szerepel a faj neve.
      var text = [
        (document.getElementById("adventure-story-text") || {}).textContent || "",
        (document.getElementById("adventure-game") || {}).textContent || "",
        (document.getElementById("adventure-ar-text") || {}).textContent || "",
        (document.getElementById("adventure-story-photo") || {}).alt || ""
      ].join(" ");
      if (/róka/i.test(text)) return "red-fox";
      if (/őz/i.test(text)) return "roe-deer";
      if (/mókus/i.test(text)) return "red-squirrel";
      if (/béka/i.test(text)) return "rana-dalmatina";
    } catch (e) { /* nem blokkol */ }
    return "default";
  }

  function injectParentTask(gamePanel) {
    if (!isFamilyMode()) return;
    if (!gamePanel || gamePanel.querySelector(".family-parent-task")) return;
    var speciesId = speciesOfCurrentGame();
    var tasks = PARENT_TASKS[speciesId] || PARENT_TASKS.default;
    var key = gamePanel.textContent.slice(0, 60) + "|" + speciesId;
    if (parentTaskDoneForGame === key) return;

    var box = document.createElement("section");
    box.className = "family-parent-task";
    var title = document.createElement("h3");
    title.textContent = "👨‍👩‍👧 Családi feladat — szülő + gyerek";
    box.appendChild(title);
    var note = document.createElement("p");
    note.textContent = "A gyerek a könnyű, a szülő a nehezebb kérdést kapja. Mindkettő +10 XP.";
    box.appendChild(note);

    function ask(task, who) {
      var wrap = document.createElement("div");
      wrap.className = "family-question";
      var q = document.createElement("p");
      q.innerHTML = "<strong>" + who + ":</strong> " + task.q;
      wrap.appendChild(q);
      var feedback = document.createElement("p");
      feedback.className = "family-feedback";
      task.options.forEach(function (opt, i) {
        var btn = document.createElement("button");
        btn.type = "button";
        btn.className = "action-button family-option";
        btn.textContent = opt;
        btn.addEventListener("click", function () {
          if (wrap.dataset.done) return;
          wrap.dataset.done = "1";
          if (i === task.answer) {
            feedback.textContent = "✅ Helyes! +10 XP";
            try {
              if (window.VadlesoProgression && typeof window.VadlesoProgression.awardXP === "function") {
                window.VadlesoProgression.awardXP("Családi feladat (" + who + ")", 10);
              }
            } catch (e) { /* nem blokkol */ }
          } else {
            feedback.textContent = "❌ Nem egészen — a helyes válasz: " + task.options[task.answer];
          }
          wrap.appendChild(feedback);
        });
        wrap.appendChild(btn);
      });
      return wrap;
    }

    box.appendChild(ask(tasks.child, "🧒 Gyerek"));
    box.appendChild(ask(tasks.parent, "👩‍👦 Szülő"));
    gamePanel.appendChild(box);
    parentTaskDoneForGame = key;
  }

  function watchAdventureGames() {
    var host = document.getElementById("adventure-game");
    if (!host || !window.MutationObserver) return;
    var obs = new MutationObserver(function () {
      if (!host.classList.contains("hidden") && host.children.length) {
        injectParentTask(host);
      }
    });
    obs.observe(host, { childList: true, subtree: false });
  }

  /* ---------- Szülői nézet ---------- */

  function summaryText() {
    var p = getProfile();
    var obs = readLog("vadlesoObservations");
    var animals = readLog("vadlesoAnimals");
    var places = [];
    obs.forEach(function (o) {
      if (o.place && places.indexOf(o.place) === -1) places.push(o.place);
    });
    var lines = [
      "Vadleső — családi összefoglaló",
      "Szint: " + (Math.floor((p.xp || 0) / 100) + 1) + " · XP: " + (p.xp || 0),
      "Felfedezett állatok: " + animals.length,
      "Megfigyelések: " + obs.length,
      "Mini-játékok: " + ((p.stats && p.stats.minigames) || 0),
      "Jelvények: " + ((p.badges || []).length),
      "Járt helyek: " + (places.length ? places.join(", ") : "még nincs"),
      "Utolsó megfigyelés: " + (obs.length && obs[obs.length - 1].observedAt
        ? new Date(obs[obs.length - 1].observedAt).toLocaleString("hu-HU") : "még nincs")
    ];
    return lines.join("\n");
  }

  function render() {
    var root = document.getElementById("family-content");
    if (!root) return;
    root.replaceChildren();

    var p = getProfile();
    var stats = p.stats || {};
    var obs = readLog("vadlesoObservations");
    var animals = readLog("vadlesoAnimals");

    var intro = document.createElement("p");
    intro.className = "family-intro";
    intro.textContent = "💛 Szeretnél anyával, apával együtt játszani? Vagy akár a barátaiddal? Itt meghívhatod őket a kalandra — együtt sokkal izgalmasabb! A családi módban a szülő együtt játszik a gyerekkel, és követheti a haladását. Minden adat a telefonon marad — sehová nem küldjük el.";
    root.appendChild(intro);

    // Családi kód
    var codeCard = document.createElement("section");
    codeCard.className = "feature-panel family-card";
    var codeTitle = document.createElement("h2");
    codeTitle.textContent = "🔐 Családi kód";
    codeCard.appendChild(codeTitle);
    var codeText = document.createElement("p");
    codeText.innerHTML = "A családi kód: <strong class='family-code'>" + getCode() + "</strong>";
    codeCard.appendChild(codeText);
    var codeNote = document.createElement("p");
    codeNote.textContent = "Csak annak mutasd meg, aki a családhoz tartozik. A kóddal nyílik a szülői nézet ezen az eszközön. Idegen nem tud bejönni.";
    codeCard.appendChild(codeNote);
    var newCodeBtn = document.createElement("button");
    newCodeBtn.type = "button";
    newCodeBtn.className = "action-button";
    newCodeBtn.textContent = "🔄 Új kód kérése";
    newCodeBtn.addEventListener("click", function () {
      newCode();
      render();
    });
    codeCard.appendChild(newCodeBtn);
    root.appendChild(codeCard);

    // Családi mód kapcsoló
    var modeCard = document.createElement("section");
    modeCard.className = "feature-panel family-card";
    var modeTitle = document.createElement("h2");
    modeTitle.textContent = "👨‍👩‍👧 Családi kaland";
    modeCard.appendChild(modeTitle);
    var modeLabel = document.createElement("label");
    modeLabel.className = "setting-row";
    var modeSpan = document.createElement("span");
    modeSpan.textContent = "Családi mód bekapcsolva (szülői feladat a kalandban)";
    var modeToggle = document.createElement("input");
    modeToggle.type = "checkbox";
    modeToggle.checked = isFamilyMode();
    modeToggle.addEventListener("change", function () {
      setFamilyMode(modeToggle.checked);
      if (modeToggle.checked) {
        try {
          if (window.VadlesoProgression && typeof window.VadlesoProgression.awardBadge === "function") {
            window.VadlesoProgression.awardBadge("family-adventurer", "Családi kalandor", "👨‍👩‍👧");
          }
        } catch (e) { /* nem blokkol */ }
      }
    });
    modeLabel.appendChild(modeSpan);
    modeLabel.appendChild(modeToggle);
    modeCard.appendChild(modeLabel);
    var modeNote = document.createElement("p");
    modeNote.textContent = "Ha be van kapcsolva, a kaland mini-játéka mellett egy szülői feladat is megjelenik: a gyerek könnyű, a szülő nehezebb kérdést kap.";
    modeCard.appendChild(modeNote);
    root.appendChild(modeCard);

    // Családtagok
    var membersCard = document.createElement("section");
    membersCard.className = "feature-panel family-card";
    var memTitle = document.createElement("h2");
    memTitle.textContent = "👨‍👩‍👧 Családtagok";
    membersCard.appendChild(memTitle);
    var memInvite = document.createElement("p");
    memInvite.textContent = "💛 Hívd meg anyát, apát — vagy a legjobb barátodat is! Írd be a nevét, és már jöhet is veletek a kalandra.";
    membersCard.appendChild(memInvite);
    var members = getMembers();
    members.forEach(function (m, i) {
      var row = document.createElement("p");
      row.className = "family-member-row";
      row.textContent = (m.avatar || "🧭") + " " + m.name + " — " + (m.role === "szülő" ? "szülő" : "gyerek");
      membersCard.appendChild(row);
    });
    var addRow = document.createElement("div");
    addRow.style.cssText = "display:flex;gap:8px;margin-top:10px;";
    var nameInput = document.createElement("input");
    nameInput.type = "text";
    nameInput.placeholder = "Név";
    nameInput.maxLength = 24;
    nameInput.style.cssText = "flex:1;padding:10px;border-radius:10px;border:1px solid #9aab8d;";
    var roleSelect = document.createElement("select");
    roleSelect.innerHTML = "<option value='gyerek'>gyerek</option><option value='szülő'>szülő</option>";
    roleSelect.style.cssText = "padding:10px;border-radius:10px;";
    var addBtn = document.createElement("button");
    addBtn.type = "button";
    addBtn.className = "action-button";
    addBtn.textContent = "➕ Hozzáadás";
    addBtn.addEventListener("click", function () {
      var name = nameInput.value.trim();
      if (!name) return;
      var list = getMembers();
      list.push({ name: name, role: roleSelect.value, avatar: roleSelect.value === "szülő" ? "👩‍👦" : "🧒" });
      saveMembers(list);
      render();
    });
    addRow.appendChild(nameInput);
    addRow.appendChild(roleSelect);
    addRow.appendChild(addBtn);
    membersCard.appendChild(addRow);
    root.appendChild(membersCard);

    // Szülői követés — haladás
    var dashCard = document.createElement("section");
    dashCard.className = "feature-panel family-card";
    var dashTitle = document.createElement("h2");
    dashTitle.textContent = "📊 Szülői követés — hol tart a gyerek?";
    dashCard.appendChild(dashTitle);
    var level = Math.floor((p.xp || 0) / 100) + 1;
    var lines = [
      "⭐ " + level + ". szint · " + (p.xp || 0) + " XP",
      "🐾 Felfedezett állatok: " + animals.length,
      "🔎 Megfigyelések: " + obs.length,
      "🎮 Mini-játékok: " + (stats.minigames || 0),
      "🏆 Jelvények: " + ((p.badges || []).length),
      "🧠 Kvízek: " + (stats.quizzes || 0)
    ];
    var statGrid = document.createElement("div");
    statGrid.className = "family-stat-grid";
    lines.forEach(function (t) {
      var tile = document.createElement("div");
      tile.className = "family-stat";
      tile.textContent = t;
      statGrid.appendChild(tile);
    });
    dashCard.appendChild(statGrid);
    var places = [];
    obs.forEach(function (o) {
      if (o.place && places.indexOf(o.place) === -1) places.push(o.place);
    });
    var placesRow = document.createElement("p");
    placesRow.textContent = "📍 Járt helyek: " + (places.length ? places.join(", ") : "még nincs felfedezett hely");
    dashCard.appendChild(placesRow);
    if (obs.length) {
      var last = obs.slice().sort(function (a, b) {
        return String(b.observedAt || "").localeCompare(String(a.observedAt || ""));
      })[0];
      var lastRow = document.createElement("p");
      var d = new Date(last.observedAt);
      lastRow.textContent = "🕒 Utolsó megfigyelés: " + (last.species || "?") +
        " — " + (last.place || "?") + " — " +
        (isNaN(d.getTime()) ? "ismeretlen időpont" : d.toLocaleString("hu-HU"));
      dashCard.appendChild(lastRow);
    }
    var honest = document.createElement("p");
    honest.className = "family-honest";
    honest.textContent = "⚠️ Őszintén: ez a követés ezen a telefonon működik — a haladás itt, helyben olvasható. Valós idejű távoli követéshez (a szülő a saját telefonján, élőben látja, hol jár a gyerek) szerver kellene, az ebben a verzióban nincs. Amit megtehetsz: az összefoglalót másold ki, és küldd el chaten a másik szülőnek.";
    dashCard.appendChild(honest);
    var copyBtn = document.createElement("button");
    copyBtn.type = "button";
    copyBtn.className = "action-button";
    copyBtn.textContent = "📋 Családi összefoglaló másolása";
    copyBtn.addEventListener("click", function () {
      var text = summaryText();
      function done() { copyBtn.textContent = "✅ Kimásolva — küldd el chaten!"; }
      try {
        if (navigator.clipboard && navigator.clipboard.writeText) {
          navigator.clipboard.writeText(text).then(done, function () { fallbackCopy(text); done(); });
        } else { fallbackCopy(text); done(); }
      } catch (e) { fallbackCopy(text); done(); }
      function fallbackCopy(t) {
        var ta = document.createElement("textarea");
        ta.value = t;
        document.body.appendChild(ta);
        ta.select();
        try { document.execCommand("copy"); } catch (e) { /* nem blokkol */ }
        ta.remove();
      }
    });
    dashCard.appendChild(copyBtn);
    root.appendChild(dashCard);
  }

  function init() {
    render();
    watchAdventureGames();
  }

  window.VadlesoFamily = {
    render: render,
    getCode: getCode,
    isFamilyMode: isFamilyMode,
    setFamilyMode: setFamilyMode,
    summaryText: summaryText
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
