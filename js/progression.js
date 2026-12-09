/* Vadleső – központi játékos- és fejlődési rendszer */
(function () {
  "use strict";

  const KEY = "vadlesoPlayerProfile";

  const thresholds = [
    { level: 1, name: "Kezdő természetjáró" },
    { level: 2, name: "Kíváncsi felfedező" },
    { level: 3, name: "Gyakorlott megfigyelő" },
    { level: 4, name: "Erdők vándora" },
    { level: 5, name: "A természet barátja" },
    { level: 6, name: "Tapasztalt vadleső" },
    { level: 7, name: "Természetvédő" },
    { level: 8, name: "Élőhelyek kutatója" },
    { level: 9, name: "Mestermegfigyelő" },
    { level: 10, name: "A Vadleső mestere" }
  ];

  const habitatLevels = {
    forest: 1,
    meadow: 2,
    waterside: 3,
    wetlands: 4,
    mountains: 5
  };

  function emptyProfile() {
    return {
      xp: 0,
      level: 1,
      stats: {
        discoveries: 0,
        observations: 0,
        quizzes: 0,
        minigames: 0,
        careGames: 0,
        careActions: 0,
        itemsEarned: 0,
        itemsUsed: 0,
        missions: 0
      },
      badges: [],
      createdAt: new Date().toISOString()
    };
  }

  function load() {
    try {
      const saved = JSON.parse(localStorage.getItem(KEY));
      if (!saved || typeof saved !== "object") return emptyProfile();

      const profile = {
        ...emptyProfile(),
        ...saved,
        stats: {
          ...emptyProfile().stats,
          ...(saved.stats || {})
        }
      };

      profile.xp = Math.max(0, Number(profile.xp) || 0);
      profile.level = Math.floor(profile.xp / 100) + 1;
      profile.badges = Array.isArray(profile.badges)
        ? profile.badges : [];

      return profile;
    } catch (error) {
      console.error("Profilbetöltési hiba:", error);
      return emptyProfile();
    }
  }

  let profile = load();
  reconcileStats();

  // NAGY BŐVÍTÉS (2026-12-09): a számlálók EGYETLEN közös forrása.
  // Régi hiba: a profilban tárolt számlálók (Megfigyelések, Mini-játékok,
  // Felfedezett állatok) és a tényleges napló/gyűjtemény elcsúsztak
  // egymástól (pl. profil: Megfigyelések 1, napló: 2), mert a számláló
  // külön növekedett, és a régi profilokban a hiba megmaradt.
  // Mostantól minden mentéskor és betöltéskor a számlálót a forrásból
  // számoljuk újra:
  //   - Felfedezett állatok = a gyűjtemény (vadlesoAnimals) egyedi fajai
  //   - Megfigyelések       = a megfigyelési napló (vadlesoObservations)
  //   - Mini-játékok        = a mini-játék napló (vadlesoMinigameLog)
  // Az XP és a szint továbbra is a tárolt érték (az nem vezethető le).
  function readLog(key) {
    try {
      const data = JSON.parse(localStorage.getItem(key) || "[]");
      return Array.isArray(data) ? data : [];
    } catch (e) { return []; }
  }

  function reconcileStats() {
    const animals = readLog("vadlesoAnimals");
    const uniqueSpecies = new Set(
      animals.map(a => String(a.id || a.species || "")).filter(Boolean)
    );
    profile.stats.discoveries = uniqueSpecies.size;
    profile.stats.observations = readLog("vadlesoObservations").length;
    const gameLog = readLog("vadlesoMinigameLog");
    // Régi profilokban még nincs játék-napló: akkor a tárolt értéket
    // tartjuk meg, de a napló hossza sosem lehet kisebb nála — ha a
    // napló hosszabb, az az igazság.
    profile.stats.minigames = gameLog.length
      ? Math.max(gameLog.length, Number(profile.stats.minigames) || 0)
      : (Number(profile.stats.minigames) || 0);
    profile.level = Math.floor(profile.xp / 100) + 1;
  }

  function save() {
    reconcileStats();
    localStorage.setItem(KEY, JSON.stringify(profile));
    render();
  }

  function badge(id, name, icon) {
    if (profile.badges.some(item => item.id === id)) return;

    profile.badges.push({
      id,
      name,
      icon,
      earnedAt: new Date().toISOString()
    });
  }

  function updateBadges() {
    if (profile.stats.discoveries >= 1)
      badge("first-discovery", "Első felfedezés", "🐾");

    if (profile.stats.quizzes >= 3)
      badge("curious-observer", "Kíváncsi megfigyelő", "🔎");

    if (profile.stats.careActions >= 5)
      badge("animal-friend", "Állatbarát", "💚");

    if (profile.stats.discoveries >= 10)
      badge("great-explorer", "Nagy felfedező", "🏅");

    if (profile.level >= 5)
      badge("nature-master", "Természetmest er", "🌳");
  }

  function awardXP(event, amount, stat) {
    const points = Math.max(0, Number(amount) || 0);
    const previousLevel = profile.level;

    profile.xp += points;

    if (stat) {
      profile.stats[stat] =
        (Number(profile.stats[stat]) || 0) + 1;
    }

    updateBadges();
    save();

    if (profile.level > previousLevel) {
      setTimeout(() => {
        alert(
          "🎉 Szintet léptél!\n" +
          "Új szinted: " + profile.level +
          "\n" + getTitle()
        );
      }, 100);
    }

    console.log("Vadleső fejlődés:", event, points, "XP");
    return points;
  }

  function getTitle() {
    return thresholds[Math.min(profile.level - 1, thresholds.length - 1)].name;
  }

  function isHabitatUnlocked(habitat) {
    const required = habitatLevels[habitat];
    return required !== undefined && profile.level >= required;
  }

  function getUnlockedHabitats() {
    return Object.keys(habitatLevels).filter(isHabitatUnlocked);
  }

  function render() {
    // NAGY BŐVÍTÉS (2026-12-09): a főmenübe NE készüljön fejlődési
    // panel — az volt a "7. kártya / 0 XP · Szint 1" sor, ami az első
    // betöltéskor megjelent, majd eltűnt, és ellentmondott a profilnak.
    // A fejlődés a Játékosprofil nézetben látszik (player-profile.js),
    // a főmenün csak a 6 színes kártya marad.
    const stale = document.getElementById("vadleso-player-dashboard");
    if (stale && stale.parentNode) stale.parentNode.removeChild(stale);
    // A főmenü esetleges adatelemeit frissítjük, ha vannak.
    try {
      document.querySelectorAll("[data-profile-xp-chip]").forEach(el => {
        el.textContent = profile.xp + " XP";
      });
      document.querySelectorAll("[data-profile-level]").forEach(el => {
        el.textContent = String(profile.level);
      });
      document.querySelectorAll("[data-profile-discoveries]").forEach(el => {
        el.textContent = String(profile.stats.discoveries);
      });
    } catch (e) { /* nem blokkol */ }
  }

  window.VadlesoProgression = {
    getProfile: () => JSON.parse(JSON.stringify(profile)),
    awardXP,
    isHabitatUnlocked,
    getUnlockedHabitats,
    refresh: render,
    getTitle,
    awardBadge,
    reconcile: reconcileStats
  };

  /* Küldetések összekötése a fejlődési rendszerrel */
  if (window.VadlesoMissions &&
      !window.VadlesoMissions._progressionConnected) {

    const original = window.VadlesoMissions.recordProgress;

    if (typeof original === "function") {
      window.VadlesoMissions.recordProgress = async function (
        eventType, amount = 1, options = {}
      ) {
        const result = await original.apply(this, arguments);
        const count = Math.max(1, Number(amount) || 1);

        if (options.skipXP) return result;

        if (eventType === "discovery") {
          awardXP("Felfedezés", 40 * count, "discoveries");
        } else if (eventType === "observe") {
          awardXP("Megfigyelés", 20 * count, "observations");
        } else if (eventType === "care") {
          awardXP("Gondozás", 10 * count, "careActions");
        }

        return result;
      };

      window.VadlesoMissions._progressionConnected = true;
    }
  }

  /* Minden közös minijáték-motorral futó játék bekötése */
  if (window.VadlesoMinigames &&
      !window.VadlesoMinigames._progressionConnected) {
    const originalStart = window.VadlesoMinigames.start;

    window.VadlesoMinigames.start = function (task, onComplete) {
      const callback = function (success, completedTask) {
        if (success) {
          awardXP("Sikeres minijáték", 15, "minigames");
        }
        if (typeof onComplete === "function") {
          onComplete(success, completedTask);
        }
      };
      return originalStart.call(this, task, callback);
    };

    window.VadlesoMinigames._progressionConnected = true;
  }

  /* Állatok saját játékainak közös jutalmazása (gondozási játékok).
     Ez NEM a kaland mini-játékaihoz való: azok az
     awardAdventureMiniGame-et használják. */
  function awardMiniGame(gameId, points = 25) {
    profile.stats.careGames =
      (Number(profile.stats.careGames) || 0) + 1;
    return awardXP("Állatok saját játéka: " + gameId, points);
  }

  window.VadlesoProgression.awardMiniGame = awardMiniGame;

  /* JAVÍTÁS (2026-12-09, B4): a kaland mini-játékai
     (nyomfelismerés, memória, különleges pillanat) a
     stats.minigames számlálót növelik — eddig tévesen a
     "Gondozási játékok" számlálót növelték, ezért mutatta a
     profil "Mini-játékok: 0"-t és "Gondozási játékok: 6"-ot
     úgy, hogy egyet sem gondoztak. */
  function awardAdventureMiniGame(gameId, points = 25) {
    // A játék bekerül a mini-játék naplóba is — ez a számláló forrása.
    try {
      const log = readLog("vadlesoMinigameLog");
      log.push({ game: String(gameId), at: new Date().toISOString() });
      localStorage.setItem("vadlesoMinigameLog", JSON.stringify(log.slice(-500)));
    } catch (e) { /* a napló hiánya nem blokkol */ }
    return awardXP("Kaland mini-játék: " + gameId, points, "minigames");
  }

  // Jelvény kézi kiosztása más moduloknak (időjárás, családi kaland,
  // karácsony) — csak egyszer, duplikáció nélkül.
  function awardBadge(id, name, icon) {
    if (!id || !name) return false;
    if (profile.badges.some(item => item.id === id)) return false;
    profile.badges.push({
      id, name, icon: icon || "🏅",
      earnedAt: new Date().toISOString()
    });
    save();
    return true;
  }

  window.VadlesoProgression.awardAdventureMiniGame = awardAdventureMiniGame;

  /* Leltár összekötése a játékosprofillal */
  if (window.VadlesoInventory &&
      !window.VadlesoInventory._progressionConnected) {

    const originalAdd = window.VadlesoInventory.add;

    if (typeof originalAdd === "function") {
      window.VadlesoInventory.add = function () {
        const result = originalAdd.apply(this, arguments);

        if (result && result.success) {
          profile.stats.itemsEarned +=
            Math.max(1, Number(arguments[1]) || 1);
          save();
        }

        return result;
      };
    }

    const originalUse = window.VadlesoInventory.use;

    if (typeof originalUse === "function") {
      window.VadlesoInventory.use = function () {
        const result = originalUse.apply(this, arguments);

        if (result && result.success) {
          profile.stats.itemsUsed +=
            Math.max(1, Number(arguments[1]) || 1);
          save();
        }

        return result;
      };
    }

    window.VadlesoInventory._progressionConnected = true;
  }

  document.addEventListener("DOMContentLoaded", render);
  render();

  console.log("Vadleső központi fejlődési rendszer betöltve.");
})();
