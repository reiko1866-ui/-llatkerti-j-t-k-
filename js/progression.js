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

  // JAVÍTÁS (2026-12-09, B4): a "Felfedezett állatok" számláló
  // összehangolása a gyűjteménnyel (vadlesoAnimals). Régi profiloknál
  // előfordulhatott, hogy a gyűjteményben 2 állat volt, a profilban
  // csak 1 felfedezés — mert a felfedezés XP csak a jutalomkiosztás
  // sikerétől függött. A gyűjtemény az egyetlen igazságforrás az
  // állatok számáról: ha több állat van benne, a számlálót felhozzuk.
  try {
    const owned = JSON.parse(localStorage.getItem("vadlesoAnimals") || "[]");
    if (Array.isArray(owned) && owned.length > (Number(profile.stats.discoveries) || 0)) {
      profile.stats.discoveries = owned.length;
    }
  } catch (e) { /* a számláló hiánya nem blokkol */ }

  function save() {
    profile.level = Math.floor(profile.xp / 100) + 1;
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
    const target =
      document.getElementById("home-view") ||
      document.getElementById("game-screen");

    if (!target) return;

    let panel = document.getElementById("vadleso-player-dashboard");

    if (!panel) {
      panel = document.createElement("section");
      panel.id = "vadleso-player-dashboard";
      panel.style.cssText = `
        margin:16px 0;
        padding:18px;
        border-radius:16px;
        background:linear-gradient(145deg,#244b34,#172f25);
        color:#fff4d5;
        border:1px solid #8da77b;
        box-shadow:0 5px 16px rgba(0,0,0,.2);
      `;

      const heading = document.createElement("h2");
      heading.textContent = "🌿 Felfedezői fejlődés";
      panel.appendChild(heading);

      const content = document.createElement("div");
      content.id = "vadleso-player-dashboard-content";
      panel.appendChild(content);

      target.prepend(panel);
    }

    const content = document.getElementById(
      "vadleso-player-dashboard-content"
    );
    if (!content) return;

    content.replaceChildren();

    const lines = [
      "🏅 " + getTitle(),
      "⭐ " + profile.xp + " tapasztalati pont",
      "📈 " + profile.level + ". szint",
      "🐾 Felfedezett állatok: " + profile.stats.discoveries,
      "🔎 Megfigyelések: " + profile.stats.observations,
      "🧠 Teljesített kvízek: " + profile.stats.quizzes,
      "🎮 Teljesített minijátékok: " + profile.stats.minigames,
      "🐾 Állatok saját játékai: " + profile.stats.careGames,
      "💚 Gondozási tevékenységek: " + profile.stats.careActions,
      "🎒 Megszerzett tárgyak: " + profile.stats.itemsEarned,
      "🏆 Jelvények: " + profile.badges.length
    ];

    lines.forEach(line => {
      const p = document.createElement("p");
      p.textContent = line;
      p.style.margin = "7px 0";
      content.appendChild(p);
    });

    const progress = document.createElement("p");
    progress.textContent =
      "Következő szinthez: " +
      (100 - profile.xp % 100) + " XP";
    content.appendChild(progress);

    const habitatTitle = document.createElement("h3");
    habitatTitle.textContent = "🌍 Feloldott élőhelyek";
    content.appendChild(habitatTitle);

    const names = {
      forest: "🌲 Erdő",
      meadow: "🌼 Rét",
      waterside: "🏞️ Vízpart",
      wetlands: "🪷 Mocsár és nádas",
      mountains: "⛰️ Hegyvidék"
    };

    Object.keys(names).forEach(id => {
      const p = document.createElement("p");
      p.textContent = (isHabitatUnlocked(id) ? "🔓 " : "🔒 ") + names[id];
      content.appendChild(p);
    });

    const badgeTitle = document.createElement("h3");
    badgeTitle.textContent = "🎖️ Megszerzett jelvények";
    content.appendChild(badgeTitle);

    if (!profile.badges.length) {
      const p = document.createElement("p");
      p.textContent = "Még nincs jelvényed. Induljon a felfedezés!";
      content.appendChild(p);
    } else {
      profile.badges.forEach(item => {
        const p = document.createElement("p");
        p.textContent = item.icon + " " + item.name;
        content.appendChild(p);
      });
    }
  }

  window.VadlesoProgression = {
    getProfile: () => JSON.parse(JSON.stringify(profile)),
    awardXP,
    isHabitatUnlocked,
    getUnlockedHabitats,
    refresh: render,
    getTitle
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
    return awardXP("Kaland mini-játék: " + gameId, points, "minigames");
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
