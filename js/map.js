let vadlesoMap = null;
let playerMarker = null;
let accuracyCircle = null;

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
    vadlesoMap = L.map("map").setView([47.1625, 19.5033], 7);

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: "&copy; OpenStreetMap",
      maxZoom: 19
    }).addTo(vadlesoMap);
  }

  setTimeout(() => vadlesoMap.invalidateSize(), 300);
};

window.locateVadlesoPlayer = async function () {
  const message = document.getElementById("location-message");

  if (!message) return;

  message.textContent = "A telefon helyzetének meghatározása...";

  if (!window.isSecureContext) {
    message.textContent = "A helymeghatározáshoz biztonságos kapcsolat szükséges. Használd a localhost címet!";
    return;
  }

  if (!navigator.geolocation) {
    message.textContent = "Ez a böngésző nem támogatja a helymeghatározást.";
    return;
  }

  if (!vadlesoMap) {
    window.initVadlesoMap();
  }

  message.textContent = "Helyengedély kérése, illetve GPS-helyzet lekérése...";

  navigator.geolocation.getCurrentPosition(
    function (position) {
      const lat = position.coords.latitude;
      const lon = position.coords.longitude;
      window.VadlesoCurrentPosition = {
        latitude: lat,
        longitude: lon,
        accuracy: position.coords.accuracy
      };

      const saveSpotButton = document.getElementById("save-test-spot-button");
      if (saveSpotButton) saveSpotButton.disabled = false;
      const accuracy = Math.round(position.coords.accuracy);

      if (playerMarker) vadlesoMap.removeLayer(playerMarker);
      if (accuracyCircle) vadlesoMap.removeLayer(accuracyCircle);

      playerMarker = L.marker([lat, lon], {
        icon: L.divIcon({
          className: "vadleso-player-icon",
          html: '<div class="player-location-pin">🧭</div>',
          iconSize: [46, 46],
          iconAnchor: [23, 23]
        })
      })
        .addTo(vadlesoMap)
        .bindPopup("🌿 Itt vagy most, felfedező!");

      accuracyCircle = L.circle([lat, lon], {
        radius: accuracy,
        color: "#2b8a3e"
      }).addTo(vadlesoMap);

      vadlesoMap.setView([lat, lon], 16);
      playerMarker.openPopup();

      message.textContent =
        "Sikeres helymeghatározás! Pontosság: körülbelül " +
        accuracy + " méter.";

      if (window.VadlesoSpots && window.VadlesoNotice) {
        window.VadlesoSpots.checkNearby(lat, lon).then(nearby => {
          if (nearby.length > 0) {
            window.VadlesoNotice.showNearby(nearby[0]);
          } else {
            window.VadlesoNotice.show(
              "🧭 A környék ellenőrizve. Itt még nincs nyilvántartott felfedezőhely."
            );
          }
        });
      }
    },

    function (error) {
      const messages = {
        1: "A helymeghatározási engedélyt nem adtad meg.",
        2: "A telefon helyzete jelenleg nem határozható meg.",
        3: "A helymeghatározás túllépte az időkorlátot."
      };

      message.textContent =
        "GPS-hiba: " + (messages[error.code] || error.message);
    },

    {
      enableHighAccuracy: true,
      timeout: 60000,
      maximumAge: 0
    }
  );
};

const locateButton = document.getElementById("locate-button");

if (locateButton) {
  locateButton.addEventListener("click", function () {
    window.locateVadlesoPlayer();
  });
}


const saveTestSpotButton = document.getElementById("save-test-spot-button");

if (saveTestSpotButton) {
  saveTestSpotButton.addEventListener("click", function () {
    const position = window.VadlesoCurrentPosition;

    if (!position) {
      alert("Először nyomd meg a Mutasd a helyzetemet gombot!");
      return;
    }

    const confirmed = confirm(
      "Elmented ezt a GPS-pontot Alsó-Tápió – erdei béka megfigyelőhelyként? A koordináták csak ezen a telefonon tárolódnak."
    );

    if (!confirmed) return;

    let spots = [];
    try {
      spots = JSON.parse(
        localStorage.getItem("vadlesoCustomDiscoverySpots") || "[]"
      );
    } catch (error) {
      spots = [];
    }

    spots = spots.filter(spot => spot.id !== "also-tapio-frog-test");

    spots.push({
      id: "also-tapio-frog-test",
      name: "Alsó-Tápió – erdei béka megfigyelőhely",
      type: "stream",
      speciesId: "rana-dalmatina",
      latitude: position.latitude,
      longitude: position.longitude
    });

    localStorage.setItem(
      "vadlesoCustomDiscoverySpots",
      JSON.stringify(spots)
    );

    alert("🐸 A patakparti teszthelyet elmentettük!");
  });
}
