window.VadlesoNotice = {
  species: {
    "red-fox": {
      name: "Vörös róka",
      scientificName: "Vulpes vulpes",
      icon: "🦊",
      rarity: "Gyakori"
    },
    "roe-deer": {
      name: "Őz",
      scientificName: "Capreolus capreolus",
      icon: "🦌",
      rarity: "Gyakori"
    },
    "red-squirrel": {
      name: "Vörös mókus",
      scientificName: "Sciurus vulgaris",
      icon: "🐿️",
      rarity: "Gyakori"
    },
    "rana-dalmatina": {
      name: "Erdei béka",
      scientificName: "Rana dalmatina",
      icon: "🐸",
      rarity: "Nem gyakori"
    }
  },

  getPanel() {
    let panel = document.getElementById("discovery-notice");

    if (!panel) {
      panel = document.createElement("section");
      panel.id = "discovery-notice";
      panel.setAttribute("role", "status");

      panel.style.cssText = `
        margin: 14px 0;
        padding: 18px;
        border: 2px solid #b9c98d;
        border-radius: 16px;
        background: linear-gradient(145deg,#315c3c,#1d3d2c);
        color: #fff4d5;
        text-align: center;
        font-weight: bold;
        box-shadow: 0 5px 16px rgba(0,0,0,.22);
      `;

      const map = document.getElementById("map");
      if (map) {
        map.insertAdjacentElement("afterend", panel);
      } else {
        const explore = document.getElementById("explore-view");
        if (explore) explore.prepend(panel);
      }
    }

    return panel;
  },

  show(message) {
    const panel = this.getPanel();
    panel.replaceChildren();
    panel.textContent = message;
  },

  readAnimals() {
    try {
      const animals = JSON.parse(
        localStorage.getItem("vadlesoAnimals") || "[]"
      );

      return Array.isArray(animals) ? animals : [];
    } catch (error) {
      console.error("Állatgyűjtemény olvasási hiba:", error);
      return [];
    }
  },

  recordObservation(speciesId, place) {
    const species = this.species[speciesId];
    if (!species) {
      return {
        success: false,
        message: "Ismeretlen faj, a megfigyelés nem menthető."
      };
    }

    const storageKey = "vadlesoObservations";
    let observations = [];

    try {
      const stored = localStorage.getItem(storageKey);
      observations = stored ? JSON.parse(stored) : [];

      if (!Array.isArray(observations)) {
        return {
          success: false,
          message: "A megfigyelési napló formátuma hibás."
        };
      }
    } catch (error) {
      console.error("Megfigyelési napló olvasási hiba:", error);
      return {
        success: false,
        message: "A megfigyelési napló nem olvasható."
      };
    }

    const location = place || {};
    const latitude = Number(location.latitude ?? location.lat);
    const longitude = Number(
      location.longitude ?? location.lon ?? location.lng
    );

    const observation = {
      id: speciesId + "-" + Date.now(),
      speciesId,
      species: species.name,
      scientificName: species.scientificName,
      observedAt: new Date().toISOString(),
      place: location.name || "GPS-es felfedezés",
      placeId: String(
        location.id ||
        location.name ||
        `${Number.isFinite(latitude) ? latitude : ""}-${Number.isFinite(longitude) ? longitude : ""}`
      ),
      latitude: Number.isFinite(latitude) ? latitude : null,
      longitude: Number.isFinite(longitude) ? longitude : null
    };

    observations.push(observation);

    try {
      localStorage.setItem(storageKey, JSON.stringify(observations));
    } catch (error) {
      console.error("Megfigyelési napló mentési hiba:", error);
      return {
        success: false,
        message: "A megfigyelést nem sikerült elmenteni."
      };
    }

    return {
      success: true,
      observation
    };
  },

  async saveDiscoveredAnimal(speciesId, place) {
    const species = this.species[speciesId];

    if (!species) {
      console.error("Ismeretlen fajazonosító:", speciesId);
      return {
        success: false,
        message: "Ehhez az állathoz még nincs beállítva fajadat."
      };
    }

    const animals = this.readAnimals();
    const alreadyOwned = animals.some(animal => animal.id === speciesId);

    if (!alreadyOwned) {
      let animalData = null;

      if (
        window.VadlesoAnimalDatabase &&
        typeof window.VadlesoAnimalDatabase.lookup === "function"
      ) {
        try {
          const result = await window.VadlesoAnimalDatabase.lookup(
            species.scientificName
          );

          if (result && result.success !== false) {
            animalData = result;
          }
        } catch (error) {
          console.warn("Külső fajadat most nem érhető el:", error);
        }
      }

      const discoveredAnimal = {
        id: speciesId,
        icon: species.icon,
        species: species.name,
        scientificName: species.scientificName,
        gbifId: animalData?.gbifId || null,
        inaturalistId: animalData?.inaturalistId || null,
        photo: animalData?.photos?.[0] || null,
        name: "",
        favorite: false,
        rarity: species.rarity,
        discoveredAt: new Date().toISOString(),
        discoveryPlace: place?.name || "GPS-es felfedezés"
      };

      animals.push(discoveredAnimal);

      try {
        localStorage.setItem(
          "vadlesoAnimals",
          JSON.stringify(animals)
        );
      } catch (error) {
        console.error("Állatgyűjtemény mentési hiba:", error);
        return {
          success: false,
          message: "Az állatot nem sikerült elmenteni a gyűjteménybe."
        };
      }

      if (typeof window.renderCollection === "function") {
        window.renderCollection();
      } else if (typeof renderCollection === "function") {
        renderCollection();
      }
    }

    // NAGY BŐVÍTÉS (2026-12-09): ugyanaz a faj ugyanarról a helyről
    // 2 percen belül ne kerüljön be kétszer a naplóba — a kirakó utáni
    // mentés dupla hívása (pl. újbóli kattintás) eddig duplán írta a
    // megfigyelést, miközben a profil számlálója csak egyszer nőtt.
    // Későbbi, valódi új megfigyelés (2 perc után) természetesen számít.
    let recent = [];
    try {
      const log = JSON.parse(localStorage.getItem("vadlesoObservations") || "[]");
      const lat = Number(place?.latitude ?? place?.lat);
      const lon = Number(place?.longitude ?? place?.lon ?? place?.lng);
      const placeKey = String(place?.id || place?.name ||
        `${Number.isFinite(lat) ? lat : ""}-${Number.isFinite(lon) ? lon : ""}`);
      recent = (Array.isArray(log) ? log : []).filter(o =>
        o.speciesId === speciesId &&
        String(o.placeId || "") === placeKey &&
        (Date.now() - Date.parse(o.observedAt || 0)) < 120000
      );
    } catch (e) { recent = []; }
    if (recent.length) {
      return {
        success: true,
        alreadyOwned,
        observationRecorded: false,
        message: species.name + " megfigyelése már bekerült a naplódba!"
      };
    }

    const recorded = this.recordObservation(speciesId, place);

    if (!recorded.success) {
      return {
        success: false,
        alreadyOwned,
        message: recorded.message
      };
    }

    if (typeof window.VadlesoRefreshDiscoveryMarkers === "function") {
      window.VadlesoRefreshDiscoveryMarkers();
    }

    // JAVÍTÁS (2026-12-09, B4): a megfigyelés és a felfedezés XP-je
    // eddig CSAK akkor járt, ha a küldetésmodul (VadlesoMissions)
    // betöltődött — ha nem, csendben elmaradt, ezért mutatta a
    // profil "Megfigyelések: 0"-t és "Felfedezett állatok: 1"-et,
    // miközben a naplóban és a gyűjteményben megvolt az állat.
    // Most: a küldetésmodul a fő út, de ha nincs, a fejlődési
    // rendszer (VadlesoProgression) közvetlenül adja a pontokat.
    // A felfedezés (+40 XP, discoveries+1) is ITT történik, új
    // állatnál — nem a jutalomkiosztásban, mert az ételjutalom
    // sikere nem határozhatja meg, hogy felfedezésnek számít-e.
    try {
      if (window.VadlesoMissions &&
          typeof window.VadlesoMissions.recordProgress === "function") {
        await window.VadlesoMissions.recordProgress("observe");
      } else if (window.VadlesoProgression &&
          typeof window.VadlesoProgression.awardXP === "function") {
        window.VadlesoProgression.awardXP("Megfigyelés", 20, "observations");
      }
    } catch (error) {
      console.warn("Megfigyelési XP vagy küldetés frissítési hiba:", error);
    }

    if (!alreadyOwned) {
      try {
        if (window.VadlesoMissions &&
            typeof window.VadlesoMissions.recordProgress === "function") {
          await window.VadlesoMissions.recordProgress("discovery");
        } else if (window.VadlesoProgression &&
            typeof window.VadlesoProgression.awardXP === "function") {
          window.VadlesoProgression.awardXP("Felfedezés", 40, "discoveries");
        }
      } catch (error) {
        console.warn("Felfedezési XP vagy küldetés frissítési hiba:", error);
      }
    }

    return {
      success: true,
      alreadyOwned,
      observationRecorded: true,
      message: alreadyOwned
        ? species.name + " új megfigyelése bekerült a naplódba!"
        : species.name + " bekerült a gyűjteményedbe, és a megfigyelésed is elmentettük!"
    };
  },

  async giveReward(place, speciesId, isNewDiscovery = true) {
    const placeId = String(
      place.id ||
      place.name ||
      `${place.latitude || ""}-${place.longitude || ""}`
    );

    const claimKey = "vadlesoClaimedDiscoveryRewards";

    let claimed = [];

    try {
      claimed = JSON.parse(localStorage.getItem(claimKey) || "[]");

      if (!Array.isArray(claimed)) claimed = [];
    } catch (error) {
      claimed = [];
    }

    if (claimed.includes(placeId)) {
      return "Ezen a helyen a jutalmat már megszerezted.";
    }

    if (
      !window.VadlesoInventory ||
      typeof window.VadlesoInventory.load !== "function"
    ) {
      return "A felfedezés sikerült. Jutalom most nem érhető el.";
    }

    try {
      const loaded = await window.VadlesoInventory.load();

      if (!loaded) {
        return "A felfedezés sikerült. A jutalom most nem tölthető be.";
      }

      const foods = window.VadlesoInventory.catalog.filter(item =>
        item.type === "food" &&
        (!item.species || item.species.includes(speciesId))
      );

      if (!foods.length) {
        return "A felfedezés sikerült. Ehhez a fajhoz nincs elérhető ételjutalom.";
      }

      const reward = foods[
        Math.floor(Math.random() * foods.length)
      ];

      const result = window.VadlesoInventory.add(reward.id, 1);

      if (!result || !result.success) {
        return "A felfedezés sikerült, de a jutalmat nem sikerült hozzáadni.";
      }

      claimed.push(placeId);

      localStorage.setItem(
        claimKey,
        JSON.stringify(claimed)
      );

      // A felfedezés XP-je már a saveDiscoveredAnimal-ben megtörtént
      // (2026-12-09, B4) — itt már nem duplázunk. Ez a függvény csak
      // az ételjutalmat adja.
      return `Jutalmad: ${reward.icon || "🎁"} ${reward.name}`;
    } catch (error) {
      console.error("Jutalom kiosztási hiba:", error);
      return "A felfedezés sikerült, de a jutalom most nem érhető el.";
    }
  },

  showNearby(place) {
    const panel = this.getPanel();
    panel.replaceChildren();

    const speciesId = place.speciesId || null;
    const species = this.species[speciesId];

    const title = document.createElement("p");

    title.textContent =
      "🌿 Felfedezőhely a közelben: " +
      (place.name || "Természetközeli hely") +
      (Number.isFinite(place.distance)
        ? " – " + Math.round(place.distance) + " méter"
        : "");

    panel.appendChild(title);

    if (!species) {
      const warning = document.createElement("p");
      warning.textContent =
        "Ezen a helyen még nincs megfelelően beállítva az állatfaj. A felfedezést később próbáld újra.";
      panel.appendChild(warning);
      console.warn("Nincs fajadat ehhez a felfedezőhelyhez:", place);
      return;
    }

    if (
      !window.VadlesoJourney ||
      typeof window.VadlesoJourney.getStartError !== "function"
    ) {
      const warning = document.createElement("p");
      warning.textContent =
        "A kalandrendszer még nem érhető el. Frissítsd az oldalt, és próbáld újra.";
      panel.appendChild(warning);
      return;
    }

    const startError = window.VadlesoJourney.getStartError(place);

    if (startError) {
      const warning = document.createElement("p");
      warning.textContent = "⚠️ " + startError;
      panel.appendChild(warning);
      return;
    }

    const description = document.createElement("p");
    description.textContent =
      species.icon + " Valami mozog a közelben. Talán egy " +
      species.name.toLowerCase() + "?";
    panel.appendChild(description);

    const button = document.createElement("button");
    button.textContent = "🧭 Felfedezés indítása";

    button.style.cssText = `
      display: block;
      width: 100%;
      margin-top: 14px;
      padding: 15px;
      border: 2px solid #e8d9a8;
      border-radius: 13px;
      background: #f3d99e;
      color: #29452d;
      font-size: 17px;
      font-weight: bold;
    `;

    button.addEventListener("click", () => {
      if (!window.VadlesoJourney) {
        button.disabled = false;
        button.textContent = "A nyomkövető még nem érhető el.";
        return;
      }

      button.disabled = true;
      button.textContent = "🧭 Nyomok előkészítése...";
      window.VadlesoJourney.start(place);
    });

    panel.appendChild(button);
    return;
  }
};

console.log("Vadleső fajhelyes felfedezési modul betöltve.");
