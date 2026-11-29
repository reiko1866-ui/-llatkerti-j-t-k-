window.VadlesoAnimalDatabase = {
  cache: new Map(),

  async lookup(scientificName) {
    if (this.cache.has(scientificName)) {
      return this.cache.get(scientificName);
    }

    try {
      // GBIF: fajadatok
      const matchResponse = await fetch(
        "https://api.gbif.org/v1/species/match?name=" +
        encodeURIComponent(scientificName) +
        "&strict=true"
      );

      if (!matchResponse.ok) throw new Error("GBIF lekérdezési hiba.");

      const match = await matchResponse.json();

      if (!match.usageKey) {
        throw new Error("A faj nem található a GBIF adatbázisában.");
      }

      // GBIF: köznevek
      const namesResponse = await fetch(
        `https://api.gbif.org/v1/species/${match.usageKey}/vernacularNames`
      );

      const namesData = namesResponse.ok
        ? await namesResponse.json()
        : { results: [] };

      const hungarianName = (namesData.results || []).find(
        item => item.language === "hun"
      );

      // iNaturalist: fajazonosítás
      const taxaResponse = await fetch(
        "https://api.inaturalist.org/v1/taxa/autocomplete?q=" +
        encodeURIComponent(scientificName)
      );

      if (!taxaResponse.ok) throw new Error("iNaturalist lekérdezési hiba.");

      const taxaData = await taxaResponse.json();

      const taxon = (taxaData.results || []).find(
        item => item.name.toLowerCase() === scientificName.toLowerCase()
      );

      if (!taxon) throw new Error("A fajhoz nem található iNaturalist-adat.");

      // iNaturalist: fényképek
      const observationsResponse = await fetch(
        `https://api.inaturalist.org/v1/observations?taxon_id=${taxon.id}&photos=true&quality_grade=research&per_page=50`
      );

      if (!observationsResponse.ok) {
        throw new Error("A fényképek nem tölthetők be.");
      }

      const observations = await observationsResponse.json();
      const photos = [];

      for (const observation of observations.results || []) {
        for (const photo of observation.photos || []) {
          if (
            ["cc-by", "cc0"].includes(photo.license_code) &&
            photo.attribution
          ) {
            photos.push({
              url: photo.url,
              attribution: photo.attribution,
              license: photo.license_code,
              observationUrl:
                `https://www.inaturalist.org/observations/${observation.id}`
            });
          }
        }
      }

      const result = {
        scientificName: match.scientificName,
        commonName: hungarianName?.vernacularName || scientificName,
        gbifId: match.usageKey,
        taxonomicClass: match.class || "Ismeretlen",
        inaturalistId: taxon.id,
        photos: photos.slice(0, 8)
      };

      this.cache.set(scientificName, result);
      return result;

    } catch (error) {
      console.error("Állatadatbázis-hiba:", error);
      return {
        success: false,
        message: error.message
      };
    }
  }
};

console.log("Vadleső online állatadatbázis betöltve.");
