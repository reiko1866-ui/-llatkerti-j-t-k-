window.VadlesoSpots = {
  data: null,

  types: {
    castle: { name: "Vár és várrom", icon: "🏰" },
    lookout: { name: "Kilátó", icon: "🗼" },
    nature_trail: { name: "Tanösvény", icon: "🥾" },
    park: { name: "Park és arborétum", icon: "🌳" },
    historic_site: { name: "Történelmi nevezetesség", icon: "🏛️" },
    bridge: { name: "Híd és folyópart", icon: "🌉" },
    forest_hide: { name: "Erdei megfigyelőles", icon: "🛖" },
    lake: { name: "Tópart", icon: "🏞️" },
    waterfall: { name: "Vízesés", icon: "💧" },
    meadow: { name: "Erdei tisztás", icon: "🌼" },
    mountain: { name: "Hegyi megfigyelőpont", icon: "⛰️" }
  },

  async load() {
    try {
      const response = await fetch("data/discovery-spots.json");

      if (!response.ok) {
        throw new Error("A helyszínlista nem tölthető be.");
      }

      const data = await response.json();

      if (!Array.isArray(data.locations)) {
        data.locations = [];
      }

      this.data = data;
      return this.data;
    } catch (error) {
      console.error("Felfedezőhelyek betöltési hiba:", error);
      return null;
    }
  },

  getType(place) {
    return this.types[place.type] || {
      name: "Természetközeli megfigyelőpont",
      icon: "🌿"
    };
  },

  normalizePlace(place) {
    if (!place || typeof place !== "object") return null;

    const latitude = Number(place.latitude);
    const longitude = Number(place.longitude);

    if (
      !Number.isFinite(latitude) ||
      !Number.isFinite(longitude) ||
      latitude < -90 || latitude > 90 ||
      longitude < -180 || longitude > 180
    ) {
      return null;
    }

    const type = this.getType(place);
    const stages = Array.isArray(place.stages)
      ? place.stages.map(stage => {
          if (!stage) return null;

          const lat = Number(stage.latitude);
          const lon = Number(stage.longitude);

          if (
            !Number.isFinite(lat) ||
            !Number.isFinite(lon) ||
            lat < -90 || lat > 90 ||
            lon < -180 || lon > 180
          ) {
            return null;
          }

          return {
            ...stage,
            latitude: lat,
            longitude: lon
          };
        })
      : [];

    const ready =
      Boolean(place.speciesId) &&
      stages.length >= 2 &&
      stages[0] !== null &&
      stages[1] !== null;

    return {
      ...place,
      latitude,
      longitude,
      stages,
      typeName: type.name,
      typeIcon: type.icon,
      journeyReady: ready
    };
  },

  async checkNearby(lat, lon) {
    if (!this.data && !(await this.load())) return [];

    const radius = Number(this.data.discoveryRadiusMeters) || 250;

    let customSpots = [];

    try {
      customSpots = JSON.parse(
        localStorage.getItem("vadlesoCustomDiscoverySpots") || "[]"
      );

      if (!Array.isArray(customSpots)) customSpots = [];
    } catch (error) {
      customSpots = [];
    }

    const officialSpots = Array.isArray(this.data.locations)
      ? this.data.locations
      : [];

    const allSpots = [...officialSpots, ...customSpots];

    return allSpots
      .map(place => this.normalizePlace(place))
      .filter(Boolean)
      .map(place => ({
        ...place,
        distance: window.VadlesoDiscovery.distanceMeters(
          lat,
          lon,
          place.latitude,
          place.longitude
        )
      }))
      .filter(place =>
        window.VadlesoDiscovery.isNearby(place.distance, radius)
      )
      .sort((a, b) => a.distance - b.distance);
  }
};

console.log("Vadleső nevezetesség- és GPS-helyszínkezelő betöltve.");
