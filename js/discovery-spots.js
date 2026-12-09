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

  // ÁLLATVÁLASZTÁS (2026-12-09, Gyömrő-javítás): egy helyhez eddig
  // pontosan 1 állat (speciesId) tartozott, ezért a tóparti helyek
  // mindig csak békát adtak. Most minden helyhez több állat is
  // tartozhat: ha a helynek van speciesOptions listája (súlyozott),
  // abból sorsolunk; ha nincs, a hely típusa adja a súlyokat.
  // Csak a 4 kalandállat sorsolható (róka, őz, mókus, béka), mert
  // csak hozzájuk van feladat, kvíz, kirakófotó és videó.
  // A sorsolás NAPONTA rögzített: ugyanaz a hely ugyanazon a napon
  // mindig ugyanazt az állatot adja, így a történet fotója, a
  // feladatok és a mentés sosem csúszik szét — de napról napra és
  // helyről helyre változik, nem ugyanazt dobja fel mindig.
  adventureSpecies: ["red-fox", "roe-deer", "red-squirrel", "rana-dalmatina"],

  speciesOptionsByType: {
    lake: [["rana-dalmatina", 5], ["roe-deer", 2], ["red-fox", 2], ["red-squirrel", 1]],
    waterfall: [["rana-dalmatina", 4], ["red-fox", 2], ["roe-deer", 2], ["red-squirrel", 2]],
    bridge: [["rana-dalmatina", 4], ["red-fox", 3], ["roe-deer", 2], ["red-squirrel", 1]],
    meadow: [["roe-deer", 4], ["red-fox", 3], ["red-squirrel", 2], ["rana-dalmatina", 1]],
    forest_hide: [["red-squirrel", 4], ["roe-deer", 3], ["red-fox", 2], ["rana-dalmatina", 1]],
    park: [["red-squirrel", 5], ["red-fox", 2], ["roe-deer", 2], ["rana-dalmatina", 1]],
    nature_trail: [["roe-deer", 3], ["red-squirrel", 3], ["red-fox", 3], ["rana-dalmatina", 1]],
    lookout: [["red-fox", 3], ["roe-deer", 3], ["red-squirrel", 3], ["rana-dalmatina", 1]],
    mountain: [["red-fox", 4], ["roe-deer", 3], ["red-squirrel", 2], ["rana-dalmatina", 1]],
    castle: [["red-squirrel", 4], ["red-fox", 3], ["roe-deer", 2], ["rana-dalmatina", 1]],
    historic_site: [["red-squirrel", 4], ["roe-deer", 3], ["red-fox", 2], ["rana-dalmatina", 1]]
  },

  speciesOptionsFor(place) {
    if (!place) return [];
    var self = this;
    var valid = function (list) {
      return (list || [])
        .map(function (o) {
          return Array.isArray(o)
            ? { id: o[0], weight: Number(o[1]) || 0 }
            : { id: o.id, weight: Number(o.weight) || 0 };
        })
        .filter(function (o) {
          return self.adventureSpecies.indexOf(o.id) !== -1 && o.weight > 0;
        });
    };
    if (Array.isArray(place.speciesOptions)) {
      var explicit = valid(place.speciesOptions);
      if (explicit.length) return explicit;
    }
    var byType = valid(this.speciesOptionsByType[place.type]);
    if (byType.length) return byType;
    if (this.adventureSpecies.indexOf(place.speciesId) !== -1) {
      return [{ id: place.speciesId, weight: 1 }];
    }
    return [];
  },

  hasMultipleSpecies(place) {
    return this.speciesOptionsFor(place).length > 1;
  },

  _hashString(str) {
    var h = 5381;
    for (var i = 0; i < str.length; i++) {
      h = ((h << 5) + h + str.charCodeAt(i)) >>> 0;
    }
    return h;
  },

  pickSpecies(place, when) {
    var options = this.speciesOptionsFor(place);
    if (!options.length) return place ? place.speciesId : null;
    if (options.length === 1) return options[0].id;
    var d = when && typeof when.getFullYear === "function" ? when : new Date();
    var key = (place.id || "") + "|" +
      d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate();
    var total = 0;
    options.forEach(function (o) { total += o.weight; });
    var roll = this._hashString(key) % total;
    for (var i = 0; i < options.length; i++) {
      roll -= options[i].weight;
      if (roll < 0) return options[i].id;
    }
    return options[0].id;
  },

  // TÓPARTI TÁRSAK (2026-12-09): vízi állatok a lexikonból
  // (fotó: Wikimedia Commons). Nem kalandállatok — nincs hozzájuk
  // videó —, hanem a tóparti kalandban megfigyelhető társak.
  // A tóparton így a béka mellett réce, halak és vízimadarak is
  // felbukkannak.
  waterNeighboursList: [
    { id: "anas-platyrhynchos", name: "Tőkés réce", photo: "https://commons.wikimedia.org/wiki/Special:FilePath/Anas%20platyrhynchos%20%28mixed%20pair%29%20%2832428014687%29.jpg", fact: "A hím feje zöld, a tojó barna — a tóban úszva keresgél." },
    { id: "cyprinus-carpio", name: "Ponty", photo: "https://commons.wikimedia.org/wiki/Special:FilePath/Cyprinus%20carpio.jpeg", fact: "A tó vizében él, az iszapban turkálva keresi az eleséget." },
    { id: "abramis-brama", name: "Dévérkeszeg", photo: "https://commons.wikimedia.org/wiki/Special:FilePath/Braxen%2C%20Iduns%20kokbok.jpg", fact: "Rajokban úszik a tó mélyebb részén." },
    { id: "ardea-cinerea", name: "Szürke gém", photo: "https://commons.wikimedia.org/wiki/Special:FilePath/Ardea%20cinerea%20EM1A2714%20%2827349354381%29.jpg", fact: "Mozdulatlanul áll a part szélén, és halra les." },
    { id: "fulica-atra", name: "Szárcsa", photo: "https://commons.wikimedia.org/wiki/Special:FilePath/Eurasian%20Coot.jpg", fact: "Fekete tollú, fehér homlokpajzsos vízimadár." },
    { id: "alcedo-atthis", name: "Jégmadár", photo: "https://commons.wikimedia.org/wiki/Special:FilePath/Alcedo%20Atthis.jpg", fact: "Kék villanás a víz fölött — halra vadászik." }
  ],

  waterNeighbours(place, when) {
    if (!place || ["lake", "waterfall", "bridge"].indexOf(place.type) === -1) return [];
    var list = this.waterNeighboursList;
    var d = when && typeof when.getFullYear === "function" ? when : new Date();
    var key = (place.id || "") + "|" +
      d.getFullYear() + "-" + (d.getMonth() + 1) + "-" + d.getDate();
    var start = this._hashString(key) % list.length;
    var out = [];
    for (var i = 0; i < 3; i++) out.push(list[(start + i) % list.length]);
    return out;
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
      // JAVÍTÁS (H12): csak a kalandra kész hely jöhet szóba — a hiányos
      // (speciesId vagy 2 GPS-állomás nélküli) hely nem adhat hamis
      // "felfedezőhely a közelben" értesítést.
      .filter(place => place.journeyReady)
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
