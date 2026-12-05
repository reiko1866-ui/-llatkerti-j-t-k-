(function () {
  "use strict";

  const RADIUS_METERS = 3000;
  const CACHE_MINUTES = 10;
  const CACHE_KEY = "vadlesoGlobalPlacesCache";

  function distanceMeters(lat1, lon1, lat2, lon2) {
    const rad = value => value * Math.PI / 180;
    const dLat = rad(lat2 - lat1);
    const dLon = rad(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(rad(lat1)) * Math.cos(rad(lat2)) *
      Math.sin(dLon / 2) ** 2;

    return 6371000 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  }

  function getCurrentPosition() {
    const position = window.VadlesoCurrentPosition;

    if (!position ||
        !Number.isFinite(Number(position.latitude)) ||
        !Number.isFinite(Number(position.longitude))) {
      throw new Error("Még nincs GPS-helyzet. Először engedélyezd a helymeghatározást!");
    }

    if (Number(position.accuracy) > 100) {
      throw new Error("A GPS-jel most nem elég pontos. Várj egy kicsit, amíg pontosodik a helyzeted.");
    }

    return {
      latitude: Number(position.latitude),
      longitude: Number(position.longitude)
    };
  }

  function cacheCell(position) {
    return position.latitude.toFixed(2) + ":" +
      position.longitude.toFixed(2);
  }

  function readCache(position) {
    try {
      const cache = JSON.parse(localStorage.getItem(CACHE_KEY) || "{}");
      const entry = cache[cacheCell(position)];

      if (!entry || !Array.isArray(entry.places)) return null;

      const age = Date.now() - entry.savedAt;
      if (age > CACHE_MINUTES * 60 * 1000) return null;

      return entry.places;
    } catch (error) {
      return null;
    }
  }

  function saveCache(position, places) {
    try {
      const cache = JSON.parse(localStorage.getItem(CACHE_KEY) || "{}");
      cache[cacheCell(position)] = {
        savedAt: Date.now(),
        places: places
      };

      localStorage.setItem(CACHE_KEY, JSON.stringify(cache));
    } catch (error) {
      console.warn("A helyszín-gyorsítótár nem menthető:", error);
    }
  }

  function buildQuery(position) {
    const lat = position.latitude;
    const lon = position.longitude;

    return `
[out:json][timeout:18];
(
  nwr(around:${RADIUS_METERS},${lat},${lon})["tourism"~"attraction|viewpoint|information"];
  nwr(around:${RADIUS_METERS},${lat},${lon})["historic"];
  nwr(around:${RADIUS_METERS},${lat},${lon})["leisure"~"park|nature_reserve"];
  nwr(around:${RADIUS_METERS},${lat},${lon})["boundary"="protected_area"];
  nwr(around:${RADIUS_METERS},${lat},${lon})["natural"~"wood|water|wetland|waterfall|peak"];
);
out center tags;
`;
  }

  function getCoordinates(element) {
    if (Number.isFinite(element.lat) && Number.isFinite(element.lon)) {
      return { latitude: element.lat, longitude: element.lon };
    }

    if (element.center &&
        Number.isFinite(element.center.lat) &&
        Number.isFinite(element.center.lon)) {
      return {
        latitude: element.center.lat,
        longitude: element.center.lon
      };
    }

    return null;
  }

  function getPlaceType(tags) {
    if (tags.natural === "waterfall") return "Vízesés";
    if (tags.natural === "wood") return "Erdő";
    if (tags.natural === "wetland") return "Vizes élőhely";
    if (tags.natural === "water") return "Vízpart";
    if (tags.natural === "peak") return "Hegycsúcs";
    if (tags.leisure === "nature_reserve" ||
        tags.boundary === "protected_area") return "Természetvédelmi terület";
    if (tags.leisure === "park") return "Park";
    if (tags.tourism === "viewpoint") return "Kilátó";
    if (tags.historic) return "Történelmi helyszín";
    if (tags.tourism === "attraction") return "Látnivaló";
    if (tags.tourism === "information") return "Információs pont";
    return "Felfedezőhely";
  }

  function normalizeResults(data) {
    const elements = Array.isArray(data.elements) ? data.elements : [];
    const unique = new Map();

    elements.forEach(element => {
      const tags = element.tags || {};
      const name = tags.name || tags["name:en"] || tags["name:local"];
      const coordinates = getCoordinates(element);

      if (!name || !coordinates) return;

      const id = "osm-" + element.type + "-" + element.id;

      unique.set(id, {
        id: id,
        name: name,
        typeName: getPlaceType(tags),
        latitude: coordinates.latitude,
        longitude: coordinates.longitude,
        source: "OpenStreetMap",
        osmType: element.type,
        osmId: element.id
      });
    });

    return Array.from(unique.values());
  }

  async function fetchPlaces(position) {
    const query = buildQuery(position);
    const endpoints = [
      "https://overpass-api.de/api/interpreter",
      "https://overpass.kumi.systems/api/interpreter"
    ];

    let lastError = null;

    for (const endpoint of endpoints) {
      try {
        const controller = new AbortController();
        const timeout = setTimeout(() => controller.abort(), 20000);

        try {
          const response = await fetch(endpoint, {
            method: "POST",
            headers: {
              "Content-Type": "application/x-www-form-urlencoded;charset=UTF-8"
            },
            body: "data=" + encodeURIComponent(query),
            signal: controller.signal
          });

          if (!response.ok) {
            throw new Error("A térképszolgáltatás válasza: " + response.status);
          }

          const data = await response.json();
          return normalizeResults(data);
        } finally {
          clearTimeout(timeout);
        }
      } catch (error) {
        lastError = error;
      }
    }

    throw lastError || new Error("A helyszínkeresés most nem érhető el.");
  }

  function renderPlaces(container, places, position) {
    container.replaceChildren();

    const heading = document.createElement("h3");
    heading.textContent = "🌍 Közeli felfedezőhelyek";
    container.appendChild(heading);

    if (!places.length) {
      const empty = document.createElement("p");
      empty.textContent = "Most nem találtunk névvel ellátott helyszínt a közelben. Próbáld meg később vagy egy másik környéken.";
      container.appendChild(empty);
      addAttribution(container);
      return;
    }

    const sorted = places.map(place => ({
      ...place,
      distance: distanceMeters(
        position.latitude,
        position.longitude,
        place.latitude,
        place.longitude
      )
    })).sort((a, b) => a.distance - b.distance).slice(0, 30);

    const list = document.createElement("ul");

    sorted.forEach(place => {
      const item = document.createElement("li");
      const name = document.createElement("strong");
      const details = document.createElement("span");

      name.textContent = place.name;
      details.textContent =
        " — " + place.typeName + " · " +
        (place.distance < 1000
          ? Math.round(place.distance) + " m"
          : (place.distance / 1000).toFixed(1) + " km");

      const chooseButton = document.createElement("button");
      chooseButton.type = "button";
      chooseButton.textContent = "Küldetés helyszínének választom";
      chooseButton.addEventListener("click", () => {
        const selectedPlace = {
          id: place.id,
          name: place.name,
          typeName: place.typeName,
          latitude: place.latitude,
          longitude: place.longitude,
          source: "OpenStreetMap"
        };

        try {
          localStorage.setItem(
            "vadlesoSelectedGlobalPlace",
            JSON.stringify(selectedPlace)
          );
          chooseButton.textContent = "✓ Helyszín kiválasztva";
          const info = document.getElementById("station-builder-info");
          if (info) {
            info.textContent = "Kiválasztott helyszín: " + place.name +
              ". Most rögzítheted a két GPS-állomást.";
          }
        } catch (error) {
          chooseButton.textContent = "A mentés nem sikerült";
        }
      });

      item.append(name, details, document.createTextNode(" "), chooseButton);
      list.appendChild(item);
    });

    container.appendChild(list);

    const note = document.createElement("p");
    note.textContent =
      "A helyszínek térképadatokból származnak. A találat önmagában nem jelent biztonságos vagy szabadon látogatható útvonalat.";
    container.appendChild(note);

    addAttribution(container);
  }

  function addAttribution(container) {
    const attribution = document.createElement("p");
    const link = document.createElement("a");

    link.href = "https://www.openstreetmap.org/copyright";
    link.target = "_blank";
    link.rel = "noopener noreferrer";
    link.textContent = "© OpenStreetMap közreműködők";

    attribution.appendChild(link);
    container.appendChild(attribution);
  }

  function initialize() {
    const exploreView = document.getElementById("explore-view");
    if (!exploreView || document.getElementById("global-discovery-button")) return;

    const button = document.createElement("button");
    button.id = "global-discovery-button";
    button.type = "button";
    button.textContent = "🌍 Közeli felfedezőhelyek keresése";

    const results = document.createElement("section");
    results.id = "global-discovery-results";
    results.setAttribute("aria-live", "polite");

    const anchor =
      document.getElementById("location-message") ||
      exploreView.lastElementChild;

    if (anchor && anchor.parentNode === exploreView) {
      anchor.insertAdjacentElement("afterend", button);
      button.insertAdjacentElement("afterend", results);
    } else {
      exploreView.append(button, results);
    }

    button.addEventListener("click", async () => {
      button.disabled = true;
      button.textContent = "🔎 Helyszínek keresése...";
      results.textContent = "";

      try {
        const position = getCurrentPosition();
        let places = readCache(position);

        if (!places) {
          const message = document.createElement("p");
          message.textContent = "A jelenlegi GPS-helyzeted körül keresünk...";
          results.appendChild(message);

          places = await fetchPlaces(position);
          saveCache(position, places);
        }

        renderPlaces(results, places, position);
      } catch (error) {
        const message = document.createElement("p");
        message.textContent = error.message ||
          "A helyszínkeresés sikertelen. Ellenőrizd a GPS-t és az internetkapcsolatot.";
        results.replaceChildren(message);
      } finally {
        button.disabled = false;
        button.textContent = "🌍 Közeli felfedezőhelyek keresése";
      }
    });
  }

  window.VadlesoGlobalPlaces = {
    searchNearby: async function () {
      const position = getCurrentPosition();
      const cached = readCache(position);
      const places = cached || await fetchPlaces(position);
      if (!cached) saveCache(position, places);
      return places;
    }
  };

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initialize);
  } else {
    initialize();
  }
})();
