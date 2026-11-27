let vadlesoMap = null;
let playerMarker = null;

window.initVadlesoMap = function () {
  const mapElement = document.getElementById("map");

  if (!mapElement || typeof L === "undefined") {
    document.getElementById("location-message").textContent =
      "A térkép betöltése nem sikerült. Ellenőrizd az internetkapcsolatot!";
    return;
  }

  if (!vadlesoMap) {
    vadlesoMap = L.map("map").setView([47.1625, 19.5033], 7);

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      maxZoom: 19
    }).addTo(vadlesoMap);
  }

  setTimeout(() => vadlesoMap.invalidateSize(), 200);
};

document.getElementById("locate-button").addEventListener("click", function () {
  const message = document.getElementById("location-message");

  if (!navigator.geolocation) {
    message.textContent = "A böngésző nem támogatja a helymeghatározást.";
    return;
  }

  if (!vadlesoMap) {
    window.initVadlesoMap();
  }

  message.textContent = "A telefon helyzetét kérjük...";

  let answered = false;

  const watchdog = setTimeout(() => {
    if (!answered) {
      message.textContent =
        "25 másodperc után sem érkezett válasz a telefon helymeghatározásától. Ellenőrizzük a kapcsolatot!";
    }
  }, 25000);

  navigator.geolocation.getCurrentPosition(
    function (position) {
      answered = true;
      clearTimeout(watchdog);

      const lat = position.coords.latitude;
      const lon = position.coords.longitude;

      if (playerMarker) vadlesoMap.removeLayer(playerMarker);

      playerMarker = L.marker([lat, lon])
        .addTo(vadlesoMap)
        .bindPopup("📍 Itt vagy most!")
        .openPopup();

      vadlesoMap.setView([lat, lon], 16);

      message.textContent =
        "Sikerült! A telefon helyzete megérkezett a játékba.";
    },

    function (error) {
      answered = true;
      clearTimeout(watchdog);

      if (error.code === 1) {
        message.textContent = "A helymeghatározási engedélyt a böngésző megtagadta.";
      } else if (error.code === 2) {
        message.textContent = "A telefon helyzete jelenleg nem állapítható meg.";
      } else if (error.code === 3) {
        message.textContent = "A helymeghatározás időtúllépés miatt megszakadt.";
      } else {
        message.textContent = "Helymeghatározási hiba: " + error.message;
      }
    },

    {
      enableHighAccuracy: true,
      timeout: 20000,
      maximumAge: 0
    }
  );
});
