(function () {
  "use strict";

  const supportedSpecies = {
    "vulpes vulpes": "red-fox",
    "capreolus capreolus": "roe-deer",
    "sciurus vulgaris": "red-squirrel",
    "rana dalmatina": "rana-dalmatina"
  };

  function hasRealStages(place) {
    return Array.isArray(place.stages) &&
      place.stages.length >= 2 &&
      place.stages.slice(0, 2).every(stage =>
        stage &&
        Number.isFinite(Number(stage.latitude)) &&
        Number.isFinite(Number(stage.longitude)) &&
        Number(stage.latitude) >= -90 &&
        Number(stage.latitude) <= 90 &&
        Number(stage.longitude) >= -180 &&
        Number(stage.longitude) <= 180
      );
  }

  function install() {
    const journey = window.VadlesoJourney;

    if (!journey ||
        typeof journey.start !== "function" ||
        journey._selectedSpeciesIntegration) {
      return;
    }

    const originalStart = journey.start.bind(journey);

    journey.start = function (place) {
      let selected = null;

      if (window.VadlesoLocalWildlife) {
        selected = window.VadlesoLocalWildlife.getSelectedSpecies();
      }

      if (!selected) {
        return originalStart(place);
      }

      const scientificName = String(selected.scientificName || "")
        .trim()
        .toLowerCase();

      const speciesId = supportedSpecies[scientificName];

      if (!speciesId) {
        window.alert(
          "A kiválasztott fajhoz még nincs kész felfedezőfeladat. " +
          "A Vadleső nem indít hozzá kitalált küldetést."
        );
        return;
      }

      if (!hasRealStages(place)) {
        return originalStart(place);
      }

      const missionPlace = Object.assign({}, place, {
        speciesId: speciesId
      });

      return originalStart(missionPlace);
    };

    journey._selectedSpeciesIntegration = true;
    console.log("A kiválasztott faj és a GPS-küldetés összekapcsolva.");
  }

  install();

  document.addEventListener("DOMContentLoaded", install);
})();
