let vadlesoMap = null;
let playerMarker = null;
let accuracyCircle = null;
let walkPolyline = null;
let discoveryMarkers = null;

window.VadlesoWalk = {
  watchId: null,
  active: false,
  totalDistance: 0,
  lastPosition: null,
  route: [],
  lastNotifiedPlaceId: null,

  start() {
    if (this.active) {
      this.updateMessage("A GPS-es séta már folyamatban van.");
      return;
    }

    if (!navigator.geolocation) {
      this.updateMessage("Ez a böngésző nem támogatja a GPS-helymeghatározást.");
      return;
    }

    if (!window.isSecureContext) {
      this.updateMessage("A GPS-hez biztonságos HTTPS-kapcsolat szükséges.");
      return;
    }

    if (!vadlesoMap) {
      window.initVadlesoMap();
    }

    this.active = true;
    this.lastPosition = null;
    this.route = [];
    this.totalDistance = 0;
    this.lastNotifiedPlaceId = null;

    if (walkPolyline) {
      vadlesoMap.removeLayer(walkPolyline);
      walkPolyline = null;
    }

    this.updateButton();
    this.updateMessage("🧭 GPS-kapcsolat létrehozása. Indulhat a séta!");

    this.watchId = navigator.geolocation.watchPosition(
      position => this.onPosition(position),
      error => this.onError(error),
      {
        enableHighAccuracy: true,
        maximumAge: 0,
        timeout: 30000
      }
    );
  },

  stop() {
    if (this.watchId !== null) {
      navigator.geolocation.clearWatch(this.watchId);
    }

    this.watchId = null;
    this.active = false;
    this.updateButton();

    this.updateMessage(
      "Séta befejezve. Megtett távolság: " +
      this.formatDistance(this.totalDistance) +
      ". Az útvonal a térképen látható."
    );
  },

  onPosition(position) {
    const lat = position.coords.latitude;
    const lon = position.coords.longitude;
    const accuracy = position.coords.accuracy;

    const current = {
      latitude: lat,
      longitude: lon,
      accuracy: accuracy,
      timestamp: position.timestamp
    };

    window.VadlesoCurrentPosition = current;

    if (
      window.VadlesoJourney &&
      typeof window.VadlesoJourney.updatePosition === "function"
    ) {
      window.VadlesoJourney.updatePosition(current);
    }


    const saveButton = document.getElementById("save-test-spot-button");
    if (saveButton) saveButton.disabled = false;

    if (this.lastPosition && accuracy <= 100 &&
        this.lastPosition.accuracy <= 100) {

      const distance = window.VadlesoDiscovery.distanceMeters(
        this.lastPosition.latitude,
        this.lastPosition.longitude,
        lat,
        lon
      );

      // A GPS apró ingadozásait nem számítjuk valódi mozgásnak.
      // A nagy ugrásokat sem számítjuk bele.
      if (distance >= 3 && distance <= 150) {
        this.totalDistance += distance;
        this.route.push([lat, lon]);

        if (this.route.length > 2000) {
          this.route.shift();
        }

        this.drawRoute();
      }
    } else if (!this.lastPosition) {
      this.route.push([lat, lon]);
    }

    this.lastPosition = current;

    this.updateMarker(lat, lon, accuracy);

    this.updateMessage(
      "🧭 Séta folyamatban · " +
      this.formatDistance(this.totalDistance) +
      " · GPS-pontosság: kb. " +
      Math.round(accuracy) +
      " méter"
    );

    this.checkDiscoveries(lat, lon);
  },

  updateMarker(lat, lon, accuracy) {
    if (!vadlesoMap) return;

    if (!playerMarker) {
      playerMarker = L.marker([lat, lon], {
        icon: L.divIcon({
          className: "vadleso-player-icon",
          html: '<div class="player-location-pin">🧭</div>',
          iconSize: [46, 46],
          iconAnchor: [23, 23]
        })
      }).addTo(vadlesoMap).bindPopup("🌿 Itt vagy most, felfedező!");
    } else {
      playerMarker.setLatLng([lat, lon]);
    }

    if (accuracyCircle) {
      vadlesoMap.removeLayer(accuracyCircle);
    }

    accuracyCircle = L.circle([lat, lon], {
      radius: accuracy,
      color: "#2b8a3e",
      fillOpacity: 0.08
    }).addTo(vadlesoMap);

    vadlesoMap.panTo([lat, lon], {
      animate: true,
      duration: 0.5
    });
  },

  drawRoute() {
    if (!vadlesoMap || this.route.length < 2) return;

    if (!walkPolyline) {
      walkPolyline = L.polyline(this.route, {
        color: "#e5bd53",
        weight: 5,
        opacity: 0.9,
        lineCap: "round"
      }).addTo(vadlesoMap);
    } else {
      walkPolyline.setLatLngs(this.route);
    }
  },

  async checkDiscoveries(lat, lon) {
    if (!window.VadlesoSpots || !window.VadlesoNotice) return;

    try {
      const nearby = await window.VadlesoSpots.checkNearby(lat, lon);

      if (nearby.length > 0) {
        const place = nearby[0];
        const placeId = String(
          place.id || place.name ||
          place.latitude + "-" + place.longitude
        );

        if (this.lastNotifiedPlaceId !== placeId) {
          this.lastNotifiedPlaceId = placeId;
          window.VadlesoNotice.showNearby(place);
        }
      } else {
        this.lastNotifiedPlaceId = null;
      }
    } catch (error) {
      console.error("Felfedezőhely-ellenőrzési hiba:", error);
    }
  },

  onError(error) {
    const messages = {
      1: "A helymeghatározási engedélyt nem adtad meg.",
      2: "A telefon helyzete jelenleg nem határozható meg.",
      3: "A GPS-helymeghatározás túllépte az időkorlátot."
    };

    // JAVÍTÁS (H9): hiba után a séta eddig "futó" állapotban ragadt
    // (active igaz maradt, a watch tovább futott, a gomb pedig
    // "befejezés" állapotot mutatott). Most a séta tisztán leáll,
    // és újraindítható a "Kalandra fel!" gombbal.
    if (this.watchId !== null) {
      navigator.geolocation.clearWatch(this.watchId);
    }
    this.watchId = null;
    this.active = false;
    this.updateButton();

    this.updateMessage(
      "GPS-hiba: " + (messages[error.code] || error.message)
    );
  },

  formatDistance(meters) {
    if (meters < 1000) {
      return Math.round(meters) + " méter";
    }

    return (meters / 1000).toFixed(2) + " km";
  },

  updateMessage(message) {
    const element = document.getElementById("location-message");
    if (element) element.textContent = message;
  },

  updateButton() {
    const button = document.getElementById("walk-toggle-button");
    if (!button) return;

    button.textContent = this.active
      ? "🏁 Kaland befejezése"
      : "🧭 Kalandra fel!";
  }
};


// OpenAerialMap: GPS-helyzethez illo valodi legifelvetelek keresese.
window.VadlesoAerial = {
  layer: null,
  statusElement: null,
  searching: false,
  lastSearch: null,
  lastSearchAt: 0,

  init(map) {
    if (!this.statusElement) {
      const control = L.control({ position: "bottomleft" });

      control.onAdd = () => {
        const div = L.DomUtil.create("div", "vadleso-aerial-status");
        div.textContent = "🛰️ Légifelvétel GPS-re vár";
        div.style.background = "rgba(255,255,255,0.9)";
        div.style.padding = "7px 10px";
        div.style.borderRadius = "8px";
        div.style.fontSize = "12px";
        div.style.color = "#263b25";
        div.style.boxShadow = "0 1px 5px rgba(0,0,0,0.25)";
        this.statusElement = div;
        L.DomEvent.disableClickPropagation(div);
        return div;
      };

      control.addTo(map);
    }

    map.on("moveend", () => {
      const position = window.VadlesoCurrentPosition;

      if (position) {
        this.update(position.latitude, position.longitude);
      }
    });
  },

  setStatus(message) {
    if (this.statusElement) {
      this.statusElement.textContent = message;
    }
  },

  distanceMeters(lat1, lon1, lat2, lon2) {
    const rad = value => value * Math.PI / 180;
    const dLat = rad(lat2 - lat1);
    const dLon = rad(lon2 - lon1);
    const a =
      Math.sin(dLat / 2) ** 2 +
      Math.cos(rad(lat1)) * Math.cos(rad(lat2)) *
      Math.sin(dLon / 2) ** 2;

    return 6371000 * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  },

  async update(lat, lon) {
    const now = Date.now();

    if (this.lastSearch) {
      const distance = this.distanceMeters(
        this.lastSearch.lat,
        this.lastSearch.lon,
        lat,
        lon
      );

      if (distance < 350 && now - this.lastSearchAt < 120000) {
        return;
      }
    }

    if (this.searching) return;

    this.searching = true;
    this.lastSearch = { lat, lon };
    this.lastSearchAt = now;
    this.setStatus("🛰️ Légifelvételek keresése...");

    try {
      const radius = 0.15;
      const bbox = [
        lon - radius,
        lat - radius,
        lon + radius,
        lat + radius
      ].join(",");

      const url =
        "https://api.imagery.hotosm.org/stac/search" +
        "?collections=openaerialmap" +
        "&bbox=" + encodeURIComponent(bbox) +
        "&limit=50";

      const response = await fetch(url);

      if (!response.ok) {
        throw new Error("Katalógus HTTP-hiba: " + response.status);
      }

      const data = await response.json();
      const features = Array.isArray(data.features) ? data.features : [];

      const candidates = features
        .filter(item => {
          const b = item.bbox;

          return Array.isArray(b) &&
            b.length >= 4 &&
            item.id &&
            item.assets &&
            item.assets.visual;
        })
        .map(item => {
          const b = item.bbox;

          const nearestLon = Math.min(Math.max(lon, b[0]), b[2]);
          const nearestLat = Math.min(Math.max(lat, b[1]), b[3]);

          const distance = this.distanceMeters(
            lat,
            lon,
            nearestLat,
            nearestLon
          );

          const date = Date.parse(
            item.properties?.datetime ||
            item.properties?.start_datetime ||
            ""
          ) || 0;

          return { item, distance, date };
        });

      candidates.sort((a, b) => {
        if (a.distance !== b.distance) {
          return a.distance - b.distance;
        }

        return b.date - a.date;
      });

      if (candidates.length === 0) {
        if (this.layer) {
          vadlesoMap.removeLayer(this.layer);
          this.layer = null;
        }

        this.setStatus("🌍 A keresési területen nincs katalógusban elérhető légifelvétel");
        return;
      }

      const nearest = candidates[0];
      const item = nearest.item;
      const distance = nearest.distance;
      const b = item.bbox;

      const tileUrl =
        "https://tiles.imagery.hotosm.org/raster/collections/openaerialmap/items/" +
        encodeURIComponent(item.id) +
        "/tiles/WebMercatorQuad/{z}/{x}/{y}?assets=visual";

      const newLayer = L.tileLayer(tileUrl, {
        attribution: "Imagery &copy; OpenAerialMap contributors",
        minZoom: 14,
        maxZoom: 22,
        opacity: 0.96,
        bounds: [
          [b[1], b[0]],
          [b[3], b[2]]
        ],
        keepBuffer: 2
      });

      if (this.layer) {
        vadlesoMap.removeLayer(this.layer);
      }

      this.layer = newLayer.addTo(vadlesoMap);

      const imageName = item.properties?.title || item.id;

      if (distance < 1) {
        this.setStatus("🛰️ Légifelvétel a GPS-helyen: " + imageName);
      } else {
        this.setStatus(
          "🛰️ Közeli légifelvétel (" +
          (distance / 1000).toFixed(1) +
          " km): " + imageName
        );
      }

    } catch (error) {
      console.error("OpenAerialMap betöltési hiba:", error);
      this.setStatus("⚠️ A légifelvétel keresése most nem sikerült");
    } finally {
      this.searching = false;
    }
  }
};


// Csak a sikeresen elmentett megfigyelések helyszíneit jelöljük.
window.VadlesoRefreshDiscoveryMarkers = function () {
  if (!vadlesoMap || typeof L === "undefined") return;

  if (!discoveryMarkers) {
    discoveryMarkers = L.layerGroup().addTo(vadlesoMap);
  }

  discoveryMarkers.clearLayers();

  let observations = [];

  try {
    observations = JSON.parse(
      localStorage.getItem("vadlesoObservations") || "[]"
    );
  } catch (error) {
    console.error("A felfedezési helyszínek nem olvashatók:", error);
    return;
  }

  if (!Array.isArray(observations)) return;

  const places = new Map();

  observations.forEach(observation => {
    if (!observation || typeof observation !== "object") return;

    const lat = Number(observation.latitude);
    const lon = Number(observation.longitude);

    if (
      !Number.isFinite(lat) || !Number.isFinite(lon) ||
      lat < -90 || lat > 90 || lon < -180 || lon > 180
    ) return;

    const placeId = String(
      observation.placeId || observation.place || `${lat}-${lon}`
    );

    if (!places.has(placeId)) {
      places.set(placeId, {
        name: observation.place || "Felfedezett helyszín",
        latitude: lat,
        longitude: lon,
        species: new Set()
      });
    }

    const place = places.get(placeId);
    place.species.add(
      observation.species || observation.speciesId || "Ismeretlen állat"
    );
  });

  // JAVÍTÁS (2026-12-09, B8): a jelölőn mostantól FELIRAT is van
  // (a hely neve + a felfedezett állat), nem csak egy mancs-ikon —
  // és a térkép ránagyít a felfedezett helyek környékére, nem az
  // egész Magyarországot mutatja messziről.
  const bounds = [];
  places.forEach(place => {
    const marker = L.marker([
      place.latitude,
      place.longitude
    ], {
      icon: L.divIcon({
        className: "vadleso-discovery-marker",
        html: '<div style="font-size:27px;text-align:center;">🐾</div>',
        iconSize: [36, 36],
        iconAnchor: [18, 18]
      })
    });

    const label = place.name + " — " + Array.from(place.species).join(", ");
    marker.bindTooltip(label, {
      permanent: true,
      direction: "top",
      offset: [0, -18],
      className: "vadleso-discovery-label"
    });

    const popup = document.createElement("div");
    const title = document.createElement("strong");
    title.textContent = "🌿 " + place.name;
    popup.appendChild(title);

    const animalList = document.createElement("p");
    animalList.textContent =
      "Felfedezett állatok: " +
      Array.from(place.species).join(", ");
    popup.appendChild(animalList);

    marker.bindPopup(popup);
    discoveryMarkers.addLayer(marker);
    bounds.push([place.latitude, place.longitude]);
  });

  // Ránagyítás a felfedezett helyekre (max. 13-as nagyítás,
  // hogy a környék is látszódjon). Ha még nincs felfedezett hely,
  // a térkép az országos nézetben marad.
  if (bounds.length && vadlesoMap) {
    try {
      if (bounds.length === 1) {
        // Egyetlen felfedezett hely: ránagyítunk rá (13-as nagyítás),
        // hogy a településnevek és az utcák is olvashatók legyenek.
        vadlesoMap.setView(bounds[0], 13);
      } else {
        vadlesoMap.fitBounds(bounds, { padding: [40, 40], maxZoom: 13 });
      }
    } catch (e) { /* a nagyítás hiánya nem blokkol */ }
  }
};

window.initVadlesoMap = function () {
  const mapElement = document.getElementById("map");
  const message = document.getElementById("location-message");

  if (!mapElement || typeof L === "undefined") {
    if (message) {
      message.textContent = "HIBA: A térkép vagy a Leaflet nem töltődött be.";
    }
    return;
  }

  if (!vadlesoMap) {
    // NAGY BŐVÍTÉS (2026-12-09): a térkép eddig max. 10-es nagyításig
    // ment (a helyi csempék csak z6–z10-ig vannak meg), ezért a "Zoom
    // in" gomb 10-nél letiltottnak látszott, és a településnevek nem
    // voltak olvashatók. Most: 6–16-os nagyítás; 10-ig a helyi
    // domborzati csempék, 11-től az OpenStreetMap (nyílt adat, ODbL)
    // csempéi — a réteget a nagyítás váltja, nem fedik egymást.
    vadlesoMap = L.map("map", { minZoom: 6, maxZoom: 16 })
      .setView([47.1625, 19.5033], 7);

    const localTiles = L.tileLayer("./map-tiles/{z}/{x}/{y}.png", {
      attribution: "Domborzat: Copernicus DEM | Felszínadatok: &copy; OpenStreetMap közreműködők",
      minZoom: 6,
      maxZoom: 10,
      maxNativeZoom: 10,
      tileSize: 256
    });
    const osmTiles = L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap közreműködők",
      minZoom: 11,
      maxZoom: 16,
      maxNativeZoom: 19,
      tileSize: 256
    });
    let currentTiles = null;
    const switchTiles = () => {
      const zoom = vadlesoMap.getZoom();
      const wanted = zoom > 10 ? osmTiles : localTiles;
      if (wanted === currentTiles) return;
      if (currentTiles) vadlesoMap.removeLayer(currentTiles);
      wanted.addTo(vadlesoMap);
      currentTiles = wanted;
    };
    switchTiles();
    vadlesoMap.on("zoomend", switchTiles);
    window.VadlesoMapTiles = { localTiles, osmTiles, switchTiles };
  }

  window.VadlesoRefreshDiscoveryMarkers();

  setTimeout(() => vadlesoMap.invalidateSize(), 300);
};


// A térkép egyetlen Leaflet-példányát mozgatjuk a két nézet között.
window.VadlesoMoveMapTo = function (targetId) {
  const workspace = document.getElementById("map-workspace");
  const target = document.getElementById(targetId);

  if (!workspace || !target) return;

  target.appendChild(workspace);

  if (vadlesoMap) {
    setTimeout(() => vadlesoMap.invalidateSize(), 350);
  }
};

window.VadlesoShowMapScreen = function () {
  const drawer = document.getElementById("map-drawer");
  const backdrop = document.getElementById("map-drawer-backdrop");

  if (drawer) {
    drawer.classList.remove("map-drawer-open");
    drawer.setAttribute("aria-hidden", "true");
  }

  if (backdrop) backdrop.classList.remove("map-drawer-backdrop-visible");

  window.VadlesoMoveMapTo("map-screen-host");
  window.initVadlesoMap();

  if (window.VadlesoWalk) {
    window.VadlesoWalk.start();
  }
};

window.locateVadlesoPlayer = function () {
  window.VadlesoWalk.start();
};

// Egyetlen, állapotváltó kalandgomb a térkép alatt.
const stopButton = document.createElement("button");
stopButton.id = "walk-toggle-button";
stopButton.className = "action-button";
stopButton.textContent = "🧭 Kalandra fel!";
stopButton.style.display = "block";
stopButton.style.width = "100%";
stopButton.style.marginTop = "8px";

const mapElement = document.getElementById("map");
if (mapElement) {
  mapElement.insertAdjacentElement("afterend", stopButton);
}

stopButton.addEventListener("click", () => {
  if (window.VadlesoWalk.active) {
    window.VadlesoWalk.stop();
  } else {
    window.VadlesoWalk.start();
  }
});


// Régi patakparti teszthely eltávolítása.
try {
  const saved = JSON.parse(
    localStorage.getItem("vadlesoCustomDiscoverySpots") || "[]"
  );
  if (Array.isArray(saved)) {
    localStorage.setItem(
      "vadlesoCustomDiscoverySpots",
      JSON.stringify(saved.filter(
        spot => spot.id !== "also-tapio-frog-test"
      ))
    );
  }
} catch (error) {
  console.warn("Teszthely-takarítás:", error);
}

console.log("Vadleső folyamatos GPS-es séta modul betöltve.");


// VADLESO MAP DRAWER – becsúszó térképpanel
(function () {
  const drawer = document.getElementById("map-drawer");
  const backdrop = document.getElementById("map-drawer-backdrop");
  const openButton = document.getElementById("map-toggle-button");
  const closeButton = document.getElementById("map-close-button");
  const handleButton = document.getElementById("map-drawer-handle");

  if (!drawer || !backdrop || !openButton || !closeButton) return;

  function openMapDrawer() {
    if (window.VadlesoMoveMapTo) {
      window.VadlesoMoveMapTo("map-drawer");
    }

    drawer.classList.add("map-drawer-open");
    backdrop.classList.add("map-drawer-backdrop-visible");
    drawer.setAttribute("aria-hidden", "false");
    openButton.setAttribute("aria-expanded", "true");

    if (window.initVadlesoMap) {
      window.initVadlesoMap();
    }
  }

  function closeMapDrawer() {
    drawer.classList.remove("map-drawer-open");
    backdrop.classList.remove("map-drawer-backdrop-visible");
    drawer.setAttribute("aria-hidden", "true");
    openButton.setAttribute("aria-expanded", "false");
  }

  openButton.addEventListener("click", openMapDrawer);
  closeButton.addEventListener("click", closeMapDrawer);
  if (handleButton) handleButton.addEventListener("click", closeMapDrawer);
  backdrop.addEventListener("click", closeMapDrawer);

  // Jobbra húzással is bezárható a térképpanel telefonon.
  let touchStartX = 0;
  let touchStartY = 0;

  drawer.addEventListener("touchstart", function (event) {
    if (!drawer.classList.contains("map-drawer-open")) return;
    if (event.touches.length !== 1) return;

    touchStartX = event.touches[0].clientX;
    touchStartY = event.touches[0].clientY;
  }, { passive: true });

  drawer.addEventListener("touchend", function (event) {
    if (!drawer.classList.contains("map-drawer-open")) return;
    if (event.changedTouches.length !== 1) return;

    const touch = event.changedTouches[0];
    const deltaX = touch.clientX - touchStartX;
    const deltaY = touch.clientY - touchStartY;

    if (deltaX > 80 && deltaX > Math.abs(deltaY) * 1.3) {
      closeMapDrawer();
    }

    touchStartX = 0;
    touchStartY = 0;
  }, { passive: true });

  document.addEventListener("keydown", function (event) {
    if (event.key === "Escape") closeMapDrawer();
  });
})();
