let vadlesoMap = null;
let playerMarker = null;
let foxMarker = null;
let accuracyCircle = null;

window.initVadlesoMap = function () {
  const mapElement = document.getElementById("map");
  const message = document.getElementById("location-message");

  if (!mapElement || typeof L === "undefined") {
    message.textContent = "HIBA: A térkép vagy a Leaflet nem töltődött be.";
    return;
  }

  if (!vadlesoMap) {
    vadlesoMap = L.map("map").setView([47.1625, 19.5033], 7);

    L.tileLayer("https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png", {
      attribution: '&copy; OpenStreetMap',
      maxZoom: 19
    }).addTo(vadlesoMap);
  }

  setTimeout(() => vadlesoMap.invalidateSize(), 300);
};

function addFoxTestMarker(lat, lon) {
  if (foxMarker) {
    vadlesoMap.removeLayer(foxMarker);
  }

  const foxIcon = L.divIcon({
    className: "vadleso-animal-icon",
    html: '<div style="font-size:32px;text-align:center;">🦊</div>',
    iconSize: [40, 40],
    iconAnchor: [20, 20]
  });

  foxMarker = L.marker([lat + 0.0015, lon + 0.0015], {
    icon: foxIcon
  }).addTo(vadlesoMap);

  foxMarker.bindPopup(`
    <div style="min-width:190px;">
      <h3>🦊 Vörös róka</h3>
      <p><strong>Ritkaság:</strong> Gyakori</p>
      <p>A vörös róka ügyes, alkalmazkodó ragadozó. Főként alkonyatkor és éjszaka aktív.</p>
      <p><em>Ez egy próba-jelölő, nem valódi állatészlelés.</em></p>
    </div>
  `);
}

document.getElementById("locate-button").addEventListener("click", async function () {
  const message = document.getElementById("location-message");

  message.textContent = "1/5 – A GPS-rendszer ellenőrzése...";

  if (!window.isSecureContext) {
    message.textContent = "HIBA: A weboldal nem biztonságos környezetben fut. Használd a telefonon a localhost címet!";
    return;
  }

  if (!("geolocation" in navigator)) {
    message.textContent = "HIBA: A böngésző nem biztosít helymeghatározási funkciót.";
    return;
  }

  if (!vadlesoMap) {
    window.initVadlesoMap();
  }

  if (navigator.permissions && navigator.permissions.query) {
    try {
      const permission = await navigator.permissions.query({
        name: "geolocation"
      });

      message.textContent = "2/5 – Böngészőengedély állapota: " + permission.state;
    } catch (error) {
      message.textContent = "2/5 – Az engedélyállapot nem kérdezhető le. GPS-kérés indul...";
    }
  } else {
    message.textContent = "2/5 – Engedélyállapot ellenőrzése nem támogatott. GPS-kérés indul...";
  }

  message.textContent += " Helyzet lekérése...";

  let finished = false;

  const watchdog = setTimeout(() => {
    if (!finished) {
      message.textContent =
        "3/5 – A böngésző még nem válaszolt. A GPS-kérés folyamatban lehet.";
    }
  }, 10000);

  navigator.geolocation.getCurrentPosition(
    function (position) {
      finished = true;
      clearTimeout(watchdog);

      const lat = position.coords.latitude;
      const lon = position.coords.longitude;
      const accuracy = Math.round(position.coords.accuracy);

      if (playerMarker) {
        vadlesoMap.removeLayer(playerMarker);
      }

      playerMarker = L.marker([lat, lon])
        .addTo(vadlesoMap)
        .bindPopup("📍 Itt vagy most!")
        .openPopup();

      if (accuracyCircle) {
        vadlesoMap.removeLayer(accuracyCircle);
      }

      accuracyCircle = L.circle([lat, lon], {
        radius: accuracy,
        color: "#2b8a3e"
      }).addTo(vadlesoMap);

      vadlesoMap.setView([lat, lon], 16);

      addFoxTestMarker(lat, lon);

      message.textContent =
        "SIKER! A telefon helyzete megérkezett. Pontosság: körülbelül " +
        accuracy + " méter. A róka próba-jelölője is megjelent!";
    },

    function (error) {
      finished = true;
      clearTimeout(watchdog);

      message.textContent =
        "GPS-HIBA – Kód: " + error.code + " – " + error.message;
    },

    {
      enableHighAccuracy: true,
      timeout: 60000,
      maximumAge: 0
    }
  );
});
