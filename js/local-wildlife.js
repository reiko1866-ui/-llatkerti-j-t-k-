(function () {
  "use strict";

  const CACHE_KEY = "vadlesoLocalWildlifeCache";
  const CACHE_MINUTES = 30;
  const RADIUS_KM = 10;

  function getPosition() {
    const p = window.VadlesoCurrentPosition;

    if (!p ||
        !Number.isFinite(Number(p.latitude)) ||
        !Number.isFinite(Number(p.longitude))) {
      throw new Error("Nincs érvényes GPS-helyzet. Először engedélyezd a helymeghatározást!");
    }

    if (!Number.isFinite(Number(p.accuracy)) || Number(p.accuracy) > 100) {
      throw new Error("A GPS-jel még nem elég pontos. Várj, amíg pontosodik!");
    }

    return {
      latitude: Number(p.latitude),
      longitude: Number(p.longitude)
    };
  }

  function cacheKey(position) {
    return position.latitude.toFixed(2) + ":" +
      position.longitude.toFixed(2);
  }

  function readCache(position) {
    try {
      const all = JSON.parse(localStorage.getItem(CACHE_KEY) || "{}");
      const item = all[cacheKey(position)];

      if (!item || !Array.isArray(item.results)) return null;
      if (Date.now() - item.savedAt > CACHE_MINUTES * 60000) return null;

      return item.results;
    } catch (error) {
      return null;
    }
  }

  function saveCache(position, results) {
    try {
      const all = JSON.parse(localStorage.getItem(CACHE_KEY) || "{}");
      all[cacheKey(position)] = {
        savedAt: Date.now(),
        results: results
      };
      localStorage.setItem(CACHE_KEY, JSON.stringify(all));
    } catch (error) {
      console.warn("A fajlista gyorsítótárazása nem sikerült:", error);
    }
  }

  async function fetchSpecies(position) {
    const params = new URLSearchParams({
      lat: String(position.latitude),
      lng: String(position.longitude),
      radius: String(RADIUS_KM),
      taxon_id: "1",
      rank: "species",
      quality_grade: "research",
      per_page: "50",
      locale: "hu"
    });

    const controller = new AbortController();
    const timeout = setTimeout(() => controller.abort(), 20000);

    try {
      const response = await fetch(
        "https://api.inaturalist.org/v1/observations/species_counts?" + params,
        { signal: controller.signal }
      );

      if (!response.ok) {
        throw new Error("A természetmegfigyelési adatbázis válasza: " + response.status);
      }

      const data = await response.json();

      return (data.results || [])
        .filter(item => item.taxon && item.taxon.rank === "species")
        .map(item => ({
          id: item.taxon.id,
          scientificName: item.taxon.name || "Ismeretlen faj",
          commonName:
            item.taxon.preferred_common_name ||
            item.taxon.name ||
            "Nincs magyar név",
          count: Number(item.count) || 0,
          taxonUrl: "https://www.inaturalist.org/taxa/" + item.taxon.id
        }))
        .sort((a, b) => b.count - a.count);
    } finally {
      clearTimeout(timeout);
    }
  }

  function render(container, species) {
    container.replaceChildren();

    const heading = document.createElement("h3");
    heading.textContent = "🐾 A környék megfigyelt állatfajai";
    container.appendChild(heading);

    if (!species.length) {
      const empty = document.createElement("p");
      empty.textContent =
        "Ebben a körzetben most nem találtunk megfelelő fajmegfigyelési adatot. Ez nem jelenti azt, hogy itt nincsenek állatok.";
      container.appendChild(empty);
      addSource(container);
      return;
    }

    const selectedInfo = document.createElement("p");
    selectedInfo.id = "local-wildlife-selection-info";
    selectedInfo.textContent = "Válassz egy fajt, amelyből később felfedezőfeladat készülhet.";
    container.appendChild(selectedInfo);

    const list = document.createElement("ul");

    species.forEach(item => {
      const li = document.createElement("li");
      const link = document.createElement("a");
      const scientific = document.createElement("em");
      const count = document.createElement("span");
      const selectButton = document.createElement("button");

      link.href = item.taxonUrl;
      link.target = "_blank";
      link.rel = "noopener noreferrer";
      link.textContent = item.commonName;

      scientific.textContent = " (" + item.scientificName + ")";
      count.textContent = " — " + item.count + " megfigyelés";

      selectButton.type = "button";
      selectButton.textContent = "Ezt a fajt választom";
      selectButton.addEventListener("click", () => {
        const selected = {
          id: String(item.id),
          scientificName: item.scientificName,
          commonName: item.commonName,
          observationCount: item.count,
          taxonUrl: item.taxonUrl,
          source: "iNaturalist",
          selectedAt: new Date().toISOString()
        };

        try {
          localStorage.setItem(
            "vadlesoSelectedLocalSpecies",
            JSON.stringify(selected)
          );

          selectedInfo.textContent =
            "✓ Kiválasztva: " + selected.commonName +
            " (" + selected.scientificName + "). A faj előkészítve a felfedezőfeladathoz.";

          container.querySelectorAll("button[data-species-id]").forEach(button => {
            button.textContent = "Ezt a fajt választom";
            button.disabled = false;
          });

          selectButton.textContent = "✓ Kiválasztva";
          selectButton.disabled = true;
        } catch (error) {
          selectedInfo.textContent =
            "A kiválasztást nem sikerült elmenteni ezen az eszközön.";
        }
      });

      selectButton.dataset.speciesId = String(item.id);
      li.append(link, scientific, count, document.createTextNode(" "), selectButton);
      list.appendChild(li);
    });

    container.appendChild(list);

    const note = document.createElement("p");
    note.textContent =
      "A lista korábbi, kutatói minősítésű közösségi megfigyeléseken alapul a jelenlegi GPS-helyzet 10 km-es körzetében. Nem bizonyítja, hogy a faj most is jelen van.";
    container.appendChild(note);

    addSource(container);
  }

  function addSource(container) {
    const p = document.createElement("p");
    const link = document.createElement("a");

    link.href = "https://www.inaturalist.org/";
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = "Adatforrás: iNaturalist";

    p.appendChild(link);
    container.appendChild(p);
  }

  function initialize() {
    const explore = document.getElementById("explore-view");
    if (!explore || document.getElementById("local-wildlife-button")) return;

    const button = document.createElement("button");
    button.id = "local-wildlife-button";
    button.type = "button";
    button.textContent = "🐾 Környék állatfajainak keresése";

    const results = document.createElement("section");
    results.id = "local-wildlife-results";
    results.setAttribute("aria-live", "polite");

    const globalResults = document.getElementById("global-discovery-results");
    if (globalResults && globalResults.parentNode === explore) {
      globalResults.insertAdjacentElement("afterend", button);
      button.insertAdjacentElement("afterend", results);
    } else {
      explore.append(button, results);
    }

    button.addEventListener("click", async () => {
      button.disabled = true;
      button.textContent = "🔎 Állatfajok keresése...";
      results.textContent = "";

      try {
        const position = getPosition();
        let species = readCache(position);

        if (!species) {
          const message = document.createElement("p");
          message.textContent = "A jelenlegi GPS-helyzeted körül keressük a megfigyeléseket...";
          results.appendChild(message);

          species = await fetchSpecies(position);
          saveCache(position, species);
        }

        render(results, species);
      } catch (error) {
        const message = document.createElement("p");
        message.textContent = error.message ||
          "Az állatfajok keresése most nem sikerült. Ellenőrizd az internetkapcsolatot!";
        results.replaceChildren(message);
      } finally {
        button.disabled = false;
        button.textContent = "🐾 Környék állatfajainak keresése";
      }
    });
  }

  window.VadlesoLocalWildlife = {
    searchNearby: async function () {
      const position = getPosition();
      const cached = readCache(position);
      const species = cached || await fetchSpecies(position);
      if (!cached) saveCache(position, species);
      return species;
    },

    getSelectedSpecies: function () {
      try {
        return JSON.parse(
          localStorage.getItem("vadlesoSelectedLocalSpecies") || "null"
        );
      } catch (error) {
        return null;
      }
    },

    clearSelectedSpecies: function () {
      localStorage.removeItem("vadlesoSelectedLocalSpecies");
    }
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initialize);
  } else {
    initialize();
  }
})();
