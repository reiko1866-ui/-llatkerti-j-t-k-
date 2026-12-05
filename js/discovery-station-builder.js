(function () {
  "use strict";

  const DRAFT_KEY = "vadlesoStationDraft";
  const CUSTOM_KEY = "vadlesoCustomDiscoverySpots";

  const supportedSpecies = {
    "vulpes vulpes": "red-fox",
    "capreolus capreolus": "roe-deer",
    "sciurus vulgaris": "red-squirrel",
    "rana dalmatina": "rana-dalmatina"
  };

  function readJSON(key, fallback) {
    try {
      return JSON.parse(localStorage.getItem(key) || "null") || fallback;
    } catch (error) {
      return fallback;
    }
  }

  function getPosition() {
    const p = window.VadlesoCurrentPosition;

    if (!p ||
        !Number.isFinite(Number(p.latitude)) ||
        !Number.isFinite(Number(p.longitude))) {
      throw new Error("Nincs GPS-helyzet. Engedélyezd a helymeghatározást!");
    }

    if (!Number.isFinite(Number(p.accuracy)) || Number(p.accuracy) > 35) {
      throw new Error("A GPS pontossága nem megfelelő. Várj pontosabb jelre!");
    }

    if (!p.timestamp || Date.now() - Number(p.timestamp) > 60000) {
      throw new Error("A GPS-adat elavult. Várj egy friss helymeghatározásra!");
    }

    return {
      latitude: Number(p.latitude),
      longitude: Number(p.longitude),
      accuracy: Number(p.accuracy),
      recordedAt: new Date().toISOString()
    };
  }

  function distanceMeters(a, b) {
    const rad = value => value * Math.PI / 180;
    const dLat = rad(b.latitude - a.latitude);
    const dLon = rad(b.longitude - a.longitude);
    const x = Math.sin(dLat / 2) ** 2 +
      Math.cos(rad(a.latitude)) * Math.cos(rad(b.latitude)) *
      Math.sin(dLon / 2) ** 2;

    return 6371000 * 2 * Math.atan2(Math.sqrt(x), Math.sqrt(1 - x));
  }

  function getSelectedSpecies() {
    if (!window.VadlesoLocalWildlife) return null;

    const selected = window.VadlesoLocalWildlife.getSelectedSpecies();
    if (!selected) return null;

    const id = supportedSpecies[
      String(selected.scientificName || "").trim().toLowerCase()
    ];

    if (!id) return null;

    return {
      id: id,
      name: selected.commonName,
      scientificName: selected.scientificName
    };
  }

  function getDraft() {
    return readJSON(DRAFT_KEY, {
      place: null,
      stages: []
    });
  }

  function saveDraft(draft) {
    localStorage.setItem(DRAFT_KEY, JSON.stringify(draft));
  }

  function createUI() {
    const explore = document.getElementById("explore-view");
    if (!explore || document.getElementById("discovery-station-builder")) return;

    const panel = document.createElement("section");
    panel.id = "discovery-station-builder";

    const heading = document.createElement("h3");
    heading.textContent = "🧭 Saját felfedezőút rögzítése";

    const info = document.createElement("p");
    info.id = "station-builder-info";
    info.textContent =
      "Válassz egy közeli térképes helyszínt, majd rögzíts két külön GPS-pontot.";

    const firstButton = document.createElement("button");
    firstButton.type = "button";
    firstButton.textContent = "📍 Első nyomállomás rögzítése";

    const secondButton = document.createElement("button");
    secondButton.type = "button";
    secondButton.textContent = "📍 Második nyomállomás rögzítése";

    const finishButton = document.createElement("button");
    finishButton.type = "button";
    finishButton.textContent = "✓ Felfedezőhely mentése";

    const resetButton = document.createElement("button");
    resetButton.type = "button";
    resetButton.textContent = "Rögzítés törlése";

    panel.append(
      heading,
      info,
      firstButton,
      secondButton,
      finishButton,
      resetButton
    );

    const wildlifeResults = document.getElementById("local-wildlife-results");
    const globalResults = document.getElementById("global-discovery-results");
    const anchor = wildlifeResults || globalResults;

    if (anchor && anchor.parentNode === explore) {
      anchor.insertAdjacentElement("afterend", panel);
    } else {
      explore.appendChild(panel);
    }

    function updateInfo(message) {
      info.textContent = message;
    }

    function currentPlace() {
      const place = readJSON("vadlesoSelectedGlobalPlace", null);
      if (!place ||
          !place.id ||
          !place.name ||
          !Number.isFinite(Number(place.latitude)) ||
          !Number.isFinite(Number(place.longitude))) {
        throw new Error("Először válassz egy helyszínt a közeli felfedezőhelyek listájából!");
      }
      return place;
    }

    firstButton.addEventListener("click", () => {
      try {
        const place = currentPlace();
        const position = getPosition();

        const placeCenter = {
          latitude: Number(place.latitude),
          longitude: Number(place.longitude)
        };

        const distanceToPlace = distanceMeters(placeCenter, position);

        if (distanceToPlace > 300) {
          throw new Error(
            "Túl messze vagy a kiválasztott térképes helyszíntől (" +
            Math.round(distanceToPlace) +
            " m). Az első állomást legfeljebb 300 méterre rögzítheted."
          );
        }

        const draft = { place: place, stages: [position] };

        saveDraft(draft);
        updateInfo(
          "Első állomás rögzítve: " + place.name +
          ". Sétálj legalább 50 métert, majd rögzítsd a második pontot."
        );
      } catch (error) {
        updateInfo(error.message);
      }
    });

    secondButton.addEventListener("click", () => {
      try {
        const place = currentPlace();
        const position = getPosition();
        const draft = getDraft();

        if (!draft.place || draft.place.id !== place.id || !draft.stages.length) {
          throw new Error("Először rögzítsd az első nyomállomást!");
        }

        const separation = distanceMeters(draft.stages[0], position);

        if (separation < 50) {
          throw new Error("A két állomás túl közel van egymáshoz. Sétálj legalább 50 métert!");
        }

        if (separation > 2000) {
          throw new Error("A két állomás több mint 2 km-re van egymástól. Válassz közelebbi pontot!");
        }

        draft.stages = [draft.stages[0], position];
        saveDraft(draft);

        updateInfo(
          "Mindkét állomás rögzítve! Távolságuk: " +
          Math.round(separation) + " méter. Válassz egy támogatott állatfajt, majd mentsd a helyszínt."
        );
      } catch (error) {
        updateInfo(error.message);
      }
    });

    finishButton.addEventListener("click", () => {
      try {
        const draft = getDraft();
        const place = currentPlace();
        const species = getSelectedSpecies();

        if (!draft.place || draft.place.id !== place.id || draft.stages.length !== 2) {
          throw new Error("Előbb rögzítsd mindkét GPS-állomást!");
        }

        if (!species) {
          throw new Error("Előbb válassz egy támogatott állatfajt a környék fajlistájából!");
        }

        const spots = readJSON(CUSTOM_KEY, []);
        if (!Array.isArray(spots)) {
          throw new Error("A korábbi helyszínlista nem olvasható.");
        }

        const id = "player-" + String(place.id).replace(/[^a-zA-Z0-9_-]/g, "-");

        const spot = {
          id: id,
          name: place.name,
          type: "nature_trail",
          description: "Játékos által rögzített GPS-es felfedezőhely. Térképadat: OpenStreetMap.",
          speciesId: species.id,
          latitude: draft.stages[0].latitude,
          longitude: draft.stages[0].longitude,
          videoUrl: "",
          stages: [
            {
              name: "Első nyomállomás",
              latitude: draft.stages[0].latitude,
              longitude: draft.stages[0].longitude
            },
            {
              name: "Második nyomállomás",
              latitude: draft.stages[1].latitude,
              longitude: draft.stages[1].longitude
            }
          ],
          source: "OpenStreetMap + játékos GPS-rögzítés",
          createdAt: new Date().toISOString()
        };

        const existingIndex = spots.findIndex(item => item.id === id);
        if (existingIndex >= 0) {
          spots[existingIndex] = spot;
        } else {
          spots.push(spot);
        }

        localStorage.setItem(CUSTOM_KEY, JSON.stringify(spots));
        localStorage.removeItem(DRAFT_KEY);

        updateInfo(
          "✓ Felfedezőhely mentve: " + place.name +
          ". Faj: " + species.name +
          ". A helyszín ezen az eszközön elérhető."
        );
      } catch (error) {
        updateInfo(error.message);
      }
    });

    resetButton.addEventListener("click", () => {
      localStorage.removeItem(DRAFT_KEY);
      updateInfo("A folyamatban lévő állomásrögzítést töröltük. Újrakezdheted.");
    });

    const draft = getDraft();
    if (draft.stages.length) {
      updateInfo(
        "Mentett rögzítés: " + draft.stages.length +
        " állomás. Folytathatod a második ponttal vagy a mentéssel."
      );
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", createUI);
  } else {
    createUI();
  }
})();
