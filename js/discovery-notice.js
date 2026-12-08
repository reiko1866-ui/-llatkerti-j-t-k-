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

    if (
      window.VadlesoMissions &&
      typeof window.VadlesoMissions.recordProgress === "function"
    ) {
      try {
        await window.VadlesoMissions.recordProgress("observe");
      } catch (error) {
        console.warn("Megfigyelési XP vagy küldetés frissítési hiba:", error);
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

      if (isNewDiscovery && window.VadlesoMissions) {
        try {
          await window.VadlesoMissions.recordProgress("discovery");
        } catch (error) {
          console.warn("Küldetésfrissítési hiba:", error);
        }
      }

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

    button.addEventListener("click", async () => {
      button.disabled = true;
      button.textContent = "A kihívás betöltése...";

      if (!window.VadlesoQuiz) {
        button.disabled = false;
        button.textContent = "A kvízrendszer nem érhető el.";
        return;
      }

      try {
        await window.VadlesoQuiz.start(
          speciesId,
          async success => {
            if (!success) {
              button.disabled = false;
              button.textContent = "Újrapróbálom";
              return;
            }

            button.textContent = "✨ Sikeres megfigyelés!";

            const saved = await this.saveDiscoveredAnimal(
              speciesId,
              place
            );

            if (!saved.success) {
              button.disabled = false;
              button.textContent = "Mentési hiba – újrapróbálom";
              this.show(saved.message);
              return;
            }

            const rewardMessage = await this.giveReward(
              place,
              speciesId
            );

            const result = document.createElement("p");
            result.textContent = saved.alreadyOwned
              ? "🌿 " + saved.message
              : "🎉 " + saved.message;

            panel.appendChild(result);

            const reward = document.createElement("p");
            reward.textContent = rewardMessage;
            panel.appendChild(reward);

            button.textContent = saved.alreadyOwned
              ? "Már felfedezett faj"
              : "Sikeres felfedezés!";

            button.disabled = true;
          }
        );
      } catch (error) {
        console.error("Felfedezési hiba:", error);
        button.disabled = false;
        button.textContent = "Hiba történt – újrapróbálom";
      }
    });

    panel.appendChild(button);
  }
};

console.log("Vadleső fajhelyes felfedezési modul betöltve.");
