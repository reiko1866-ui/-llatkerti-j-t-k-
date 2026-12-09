(function () {
  "use strict";

  const STORAGE_KEY = "vadlesoPlayerProfile";
  const AVATARS = ["🧭", "🌿", "🦉", "🦊", "🦌", "🐸"];

  // NAGY BŐVÍTÉS (2026-12-09): JELVÉNYFAL — minden jelvény egy
  // helyen, azzal, hogyan lehet megszerezni, és mennyi van még hátra.
  // A "haladás" mező: [aktuális érték, cél] — a profil számlálóiból.
  const BADGES = [
    { id: "first-discovery", name: "Első felfedezés", icon: "🐾", info: "Fedezd fel az első állatodat!", progress: p => [p.stats.discoveries || 0, 1] },
    { id: "curious-observer", name: "Kíváncsi megfigyelő", icon: "🔎", info: "Teljesíts 3 kvízt!", progress: p => [p.stats.quizzes || 0, 3] },
    { id: "animal-friend", name: "Az állatok barátja", icon: "💚", info: "Végezz 5 gondozási műveletet!", progress: p => [p.stats.careActions || 0, 5] },
    { id: "great-explorer", name: "Nagy felfedező", icon: "🏅", info: "Fedezz fel 10 állatot!", progress: p => [p.stats.discoveries || 0, 10] },
    { id: "nature-master", name: "Természetmester", icon: "🌳", info: "Érd el az 5. szintet!", progress: p => [Math.floor((p.xp || 0) / 100) + 1, 5] },
    { id: "weather-watcher", name: "Időjós", icon: "🌦️", info: "Nézd meg az időjárást a főmenün!", progress: null },
    { id: "family-adventurer", name: "Családi kalandor", icon: "👨‍👩‍👧", info: "Játssz egy kalandot családi módban!", progress: null },
    { id: "christmas-explorer", name: "Téli felfedező", icon: "🎄", info: "Fejezz be egy karácsonyi kalandot decemberben!", progress: null }
  ];

  const STAT_LABELS = [
    ["discoveries", "🐾 Felfedezett állatok"],
    ["observations", "👁️ Megfigyelések"],
    ["quizzes", "🧠 Sikeres kvízek"],
    ["minigames", "🎯 Mini-játékok"],
    ["careActions", "💚 Gondozási műveletek"],
    ["careGames", "🌱 Gondozási játékok"],
    ["itemsEarned", "🎒 Megszerzett tárgyak"],
    ["itemsUsed", "🧺 Felhasznált tárgyak"],
    ["missions", "🏕️ Küldetések"]
  ];

  function loadProfile() {
    let saved = {};
    try {
      saved = JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
    } catch (error) {
      console.warn("A játékosprofil mentése nem olvasható.", error);
    }

    return {
      ...saved,
      name: saved.name || "Természetjáró",
      avatar: AVATARS.includes(saved.avatar) ? saved.avatar : "🧭",
      xp: Math.max(0, Number(saved.xp) || 0),
      stats: saved.stats || {},
      badges: Array.isArray(saved.badges) ? saved.badges : []
    };
  }

  function saveProfile(profile) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(profile));
  }

  function makeCard(title, content) {
    const card = document.createElement("section");
    card.style.cssText =
      "background:linear-gradient(145deg,#203b2c,#365b40);color:#fff;padding:18px;margin:14px 0;border-radius:16px;border:1px solid #718b67;";
    const heading = document.createElement("h2");
    heading.textContent = title;
    heading.style.cssText = "color:#ffe2a8;margin:0 0 14px;";
    card.appendChild(heading);
    card.appendChild(content);
    return card;
  }

  function render() {
    const root = document.getElementById("player-profile-content");
    if (!root) return;

    const profile = loadProfile();
    const level = Math.floor(profile.xp / 100) + 1;
    const xpInLevel = profile.xp % 100;
    const title = window.VadlesoProgression?.getTitle?.() || "Kezdő természetjáró";

    root.replaceChildren();

    const oldDashboard = document.getElementById("vadleso-player-dashboard");
    if (oldDashboard) oldDashboard.remove();

    const identity = document.createElement("div");
    identity.style.cssText = "text-align:center;padding:20px;background:linear-gradient(145deg,#203b2c,#365b40);border-radius:18px;color:white;";

    const avatar = document.createElement("div");
    avatar.textContent = profile.avatar;
    avatar.style.cssText = "font-size:64px;margin-bottom:8px;";
    identity.appendChild(avatar);

    const playerName = document.createElement("h2");
    playerName.textContent = profile.name;
    playerName.style.cssText = "color:#ffe2a8;margin:5px;";
    identity.appendChild(playerName);

    const rank = document.createElement("p");
    rank.textContent = title;
    identity.appendChild(rank);

    const levelText = document.createElement("p");
    levelText.textContent = "⭐ " + level + ". szint · " + profile.xp + " XP";
    levelText.style.cssText = "font-weight:bold;font-size:18px;";
    identity.appendChild(levelText);

    const progressTrack = document.createElement("div");
    progressTrack.style.cssText = "height:14px;background:#17271d;border-radius:20px;overflow:hidden;margin:12px 0 5px;";
    const progressFill = document.createElement("div");
    progressFill.style.cssText = "height:100%;width:" + xpInLevel + "%;background:#d8bd70;border-radius:20px;";
    progressTrack.appendChild(progressFill);
    identity.appendChild(progressTrack);

    const progressLabel = document.createElement("small");
    progressLabel.textContent = xpInLevel + " / 100 XP a következő szintig";
    identity.appendChild(progressLabel);

    root.appendChild(identity);

    const nameContent = document.createElement("div");
    const nameLabel = document.createElement("label");
    nameLabel.textContent = "Játékos neve";
    nameLabel.style.cssText = "display:block;margin-bottom:6px;";
    const nameInput = document.createElement("input");
    nameInput.type = "text";
    nameInput.maxLength = 24;
    nameInput.value = profile.name;
    nameInput.placeholder = "Írd be a játékosnevedet";
    nameInput.style.cssText = "box-sizing:border-box;width:100%;padding:12px;border-radius:10px;border:1px solid #9aab8d;font-size:16px;";
    nameLabel.appendChild(nameInput);
    nameContent.appendChild(nameLabel);

    const avatarLabel = document.createElement("p");
    avatarLabel.textContent = "Válassz profilképet:";
    avatarLabel.style.cssText = "margin:16px 0 8px;";
    nameContent.appendChild(avatarLabel);

    const avatarRow = document.createElement("div");
    avatarRow.style.cssText = "display:flex;flex-wrap:wrap;gap:8px;";
    AVATARS.forEach(function (choice) {
      const button = document.createElement("button");
      button.type = "button";
      button.textContent = choice;
      button.style.cssText =
        "font-size:27px;padding:8px 13px;border-radius:10px;border:2px solid " +
        (choice === profile.avatar ? "#ffe2a8" : "#718b67") +
        ";background:#294533;";
      button.addEventListener("click", function () {
        const updated = loadProfile();
        updated.avatar = choice;
        saveProfile(updated);
        render();
      });
      avatarRow.appendChild(button);
    });
    nameContent.appendChild(avatarRow);

    const saveButton = document.createElement("button");
    saveButton.type = "button";
    saveButton.textContent = "💾 Profil mentése";
    saveButton.style.cssText = "width:100%;padding:13px;margin-top:16px;border:0;border-radius:10px;background:#f4d8a0;color:#263d2d;font-weight:bold;font-size:16px;";
    saveButton.addEventListener("click", function () {
      const updated = loadProfile();
      updated.name = nameInput.value.trim().slice(0, 24) || "Természetjáró";
      saveProfile(updated);
      render();
    });
    nameContent.appendChild(saveButton);
    root.appendChild(makeCard("✏️ Saját adataid", nameContent));

    const statsContent = document.createElement("div");
    statsContent.style.cssText = "display:grid;grid-template-columns:repeat(auto-fit,minmax(210px,1fr));gap:10px;";
    STAT_LABELS.forEach(function (item) {
      const value = Number(profile.stats[item[0]]) || 0;
      const stat = document.createElement("div");
      stat.textContent = item[1] + ": " + value;
      stat.style.cssText = "padding:12px;background:#294533;border-radius:10px;";
      statsContent.appendChild(stat);
    });
    root.appendChild(makeCard("📊 Eddigi eredményeid", statsContent));

    const badgeContent = document.createElement("div");
    badgeContent.style.cssText = "display:grid;grid-template-columns:repeat(auto-fit,minmax(180px,1fr));gap:10px;";
    BADGES.forEach(function (item) {
      const earned = profile.badges.some(function (badge) {
        return badge && badge.id === item.id;
      });
      const badge = document.createElement("div");
      badge.style.cssText =
        "padding:13px;border-radius:12px;background:" +
        (earned ? "#496d42" : "#26382d") +
        ";border:1px solid " + (earned ? "#d8bd70" : "#526456") + ";";
      const heading = document.createElement("strong");
      heading.textContent = (earned ? item.icon : "🔒") + " " + item.name;
      badge.appendChild(heading);
      const info = document.createElement("p");
      let text = earned ? "✅ Megszerzett jelvény!" : item.info;
      if (!earned && typeof item.progress === "function") {
        try {
          const [have, need] = item.progress(profile);
          text += " (" + Math.min(have, need) + " / " + need + ")";
        } catch (e) { /* a haladás hiánya nem blokkol */ }
      }
      info.textContent = text;
      info.style.cssText = "font-size:13px;margin:8px 0 0;opacity:.9;";
      badge.appendChild(info);
      badgeContent.appendChild(badge);
    });
    const earnedCount = BADGES.filter(item =>
      profile.badges.some(b => b && b.id === item.id)).length;
    root.appendChild(makeCard(
      "🏅 Jelvényfal — " + earnedCount + " / " + BADGES.length + " jelvényed van",
      badgeContent));

    // CSALÁD (DESIGN-JAVÍTÁS, 2026-12-09): a családi mód belépése
    // itt van, a profilban — nem a főmenü alatt külön gombként.
    // A szülői követés ide tartozik: itt van az XP, a jelvényfal
    // és a haladás. A kártya a profil többi kártyájával azonos
    // stílusú (makeCard), a gomb a családi nézetbe visz.
    const familyContent = document.createElement("div");
    const familyInvite = document.createElement("p");
    familyInvite.textContent = "💛 Szeretnél anyával, apával együtt játszani? Vagy akár a barátaiddal? Hívd meg őket is a kalandra — együtt sokkal izgalmasabb! 🌿";
    familyInvite.style.cssText = "margin:0 0 8px;font-size:16px;line-height:1.5;";
    familyContent.appendChild(familyInvite);
    const familyText = document.createElement("p");
    familyText.textContent = "Szülőknek: együtt játszás a gyerekkel, családi kód, és a haladás követése — minden adat a telefonon marad.";
    familyText.style.cssText = "margin:0 0 12px;font-size:13px;opacity:.85;";
    familyContent.appendChild(familyText);
    const familyButton = document.createElement("button");
    familyButton.type = "button";
    familyButton.textContent = "👨‍👩‍👧 Családi mód megnyitása";
    familyButton.style.cssText = "width:100%;padding:13px;border:0;border-radius:10px;background:#f4d8a0;color:#263d2d;font-weight:bold;font-size:16px;cursor:pointer;";
    familyButton.addEventListener("click", function () {
      if (window.VadlesoShowView) window.VadlesoShowView("family");
    });
    familyContent.appendChild(familyButton);
    root.appendChild(makeCard("👨‍👩‍👧 Család", familyContent));

    const habitatContent = document.createElement("div");
    // JAVÍTÁS (2026-12-09, B5): az élőhelyek eddig angol kulcsként
    // jelentek meg ("forest", "meadow") — most magyar néven.
    const HABITAT_LABELS = {
      forest: "🌲 Erdő",
      meadow: "🌼 Rét",
      waterside: "🏞️ Vízpart",
      wetlands: "🪷 Mocsár és nádas",
      mountains: "⛰️ Hegyvidék"
    };
    const habitats = window.VadlesoProgression?.getUnlockedHabitats?.() || [];
    if (Array.isArray(habitats) && habitats.length) {
      habitats.forEach(function (habitat) {
        const key = typeof habitat === "string" ? habitat : habitat.id || habitat.name;
        const line = document.createElement("p");
        line.textContent = HABITAT_LABELS[key] || "🌿 " + (key || "Feloldott élőhely");
        habitatContent.appendChild(line);
      });
    } else {
      const message = document.createElement("p");
      message.textContent = "Az élőhelyek feloldása a fejlődéseddel együtt történik.";
      habitatContent.appendChild(message);
    }
    root.appendChild(makeCard("🗺️ Feloldott élőhelyek", habitatContent));

    const journal = document.createElement("p");
    journal.textContent = "🚶 A sétanapló akkor jelenik meg itt, amikor a GPS-es séták adatai már mentésre kerülnek. Nem mutatunk kitalált távolságokat vagy sétaszámokat.";
    journal.style.cssText = "padding:15px;background:#e8efdf;color:#263d2d;border-radius:12px;line-height:1.5;";
    root.appendChild(journal);
  }

  function addMenuCard() {
    const menu = document.querySelector("#home-view .menu-grid");
    if (!menu || menu.querySelector('[data-view="player-profile"]')) return;

    const card = document.createElement("button");
    card.type = "button";
    card.className = "menu-card";
    card.dataset.view = "player-profile";
    card.textContent = "👤 Játékos adatlapja";
    card.addEventListener("click", function () {
      if (window.VadlesoShowView) {
        window.VadlesoShowView("player-profile");
        render();
      }
    });
    menu.appendChild(card);
  }

  function init() {
    const style = document.createElement("style");
    style.textContent = "#vadleso-player-dashboard{display:none!important}";
    document.head.appendChild(style);
    addMenuCard();
    render();
  }

  window.VadlesoPlayerProfile = { render: render };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
