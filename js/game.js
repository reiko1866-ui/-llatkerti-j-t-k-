const startScreen = document.getElementById("start-screen");
const gameScreen = document.getElementById("game-screen");
const startButton = document.getElementById("start-button");
const backButton = document.getElementById("back-button");

const views = document.querySelectorAll(".view");

function showView(viewName) {
  if (viewName === "explore" && window.VadlesoDiscoveryWiring) {
    // JAVÍTÁS (H2–H5): a Felfedezés-nézet megnyitásakor élednek fel a
    // helyszínkereső, fajkereső, állomásrögzítő és próbakaland modulok.
    // Idempotens: csak az első megnyitáskor hozza létre a gombokat.
    try {
      window.VadlesoDiscoveryWiring.init();
    } catch (error) {
      console.warn("Felfedezés-bekötés hiba:", error);
    }
  }
  if (viewName === "encyclopedia" && window.VadlesoEncyclopedia) {
    window.VadlesoEncyclopedia.init();
  }
  if (viewName === "missions" && window.VadlesoMissions) {
    window.VadlesoMissions.render();
  }

  if (viewName === "inventory" && window.VadlesoInventory) {
    window.VadlesoInventory.render();
  }

  // NAGY BŐVÍTÉS (2026-12-09): a profil- és a családi nézet a
  // megnyitáskor rajzolódjon újra — különben a számlálók / a
  // szülői követés a betöltéskori (elavult) értékeket mutatná.
  if (viewName === "player-profile" && window.VadlesoPlayerProfile) {
    window.VadlesoPlayerProfile.render();
  }

  if (viewName === "family" && window.VadlesoFamily) {
    window.VadlesoFamily.render();
  }

  if (viewName === "animal-care" && window.VadlesoCare) {
    window.VadlesoCare.renderProfiles();
  }

  if (window.VadlesoAudio) {
    if (viewName === "explore") {
      window.VadlesoAudio.explore();
    } else {
      window.VadlesoAudio.home();
    }
  }
  document.querySelectorAll(".view").forEach(view => view.classList.add("hidden"));

  const selectedView = document.getElementById(viewName + "-view");

  if (selectedView) {
    selectedView.classList.remove("hidden");
  }

  backButton.classList.toggle("hidden", viewName === "home");

  // A térkép és a GPS csak a térkép megnyitásakor,
  // illetve a Kalandra fel! gomb megnyomásakor indul.

  if (viewName === "map" && window.VadlesoShowMapScreen) {
    window.VadlesoShowMapScreen();
  }

  if (viewName === "collection") {
    renderCollection();
  }
}

window.VadlesoShowView = showView;

function startGame() {
  if (window.VadlesoAudio) window.VadlesoAudio.start();
  startScreen.classList.add("hidden");
  gameScreen.classList.remove("hidden");
  showView("home");
}

startButton.addEventListener("click", startGame);

document.querySelectorAll(".menu-card").forEach(button => {
  // JAVÍTÁS (2026-12-09): a lexikon "Keresés" gombja is .menu-card
  // osztályú, de nincs data-view attribútuma — a régi kód ezért
  // showView(undefined)-et hívott rá, ami az ÖSSZES nézetet elrejtette,
  // és csak a "Vissza a főmenübe" gomb maradt. A data-view nélküli
  // gombokat a nézetváltó nem kezelheti.
  if (!button.dataset.view) return;
  button.addEventListener("click", () => {
    showView(button.dataset.view);
  });
});

backButton.addEventListener("click", () => {
  showView("home");
});

function getAnimals() {
  try {
    return JSON.parse(localStorage.getItem("vadlesoAnimals")) || [];
  } catch (error) {
    return [];
  }
}

function renderCollection() {
  const panel = document.querySelector("#collection-view .feature-panel");
  if (!panel) return;

  const animals = getAnimals();
  panel.replaceChildren();

  const heading = document.createElement("h2");
  heading.textContent = animals.length
    ? "A felfedezett állataid"
    : "Még nincs felfedezett állatod";
  panel.appendChild(heading);

  const count = document.createElement("p");
  count.className = "collection-count";
  count.textContent = "Felfedezett állatok: " + animals.length;
  panel.appendChild(count);

  const favoriteCount = animals.filter(animal => animal.favorite).length;
  const favorites = document.createElement("p");
  favorites.textContent = "♥ Kedvenceid: " + favoriteCount;
  panel.appendChild(favorites);

  if (animals.length === 0) {
    const message = document.createElement("p");
    message.textContent =
      "A kalandod most kezdődik! Az első megfigyelt állatod itt fog megjelenni.";
    panel.appendChild(message);
    return;
  }

  animals.forEach((animal, index) => {
    const card = document.createElement("div");
    card.className = "animal-card";
    card.style.cssText =
      "background:linear-gradient(145deg,#203b2c,#365b40);color:#fff;padding:20px;margin:16px 0;border-radius:18px;text-align:left;box-shadow:0 6px 18px rgba(0,0,0,.2);border:1px solid #718b67;";

    if (animal.photo?.url) {
      const photo = document.createElement("img");
      photo.src = animal.photo.url;
      photo.alt = animal.species || "Felfedezett állat";
      photo.loading = "lazy";
      photo.style.cssText =
        "display:block;width:100%;max-width:360px;max-height:230px;object-fit:cover;margin:10px auto;border-radius:15px;";
      card.appendChild(photo);

      if (animal.photo.attribution) {
        const credit = document.createElement("p");
        credit.textContent =
          animal.photo.attribution + " · " +
          (animal.photo.license || "").toUpperCase();
        credit.style.cssText =
          "font-size:11px;text-align:center;opacity:.8;";
        card.appendChild(credit);
      }
    } else {
      const animalIcon = document.createElement("div");
      animalIcon.textContent = animal.icon || "🐾";
      animalIcon.style.cssText =
        "font-size:64px;text-align:center;padding:10px;";
      card.appendChild(animalIcon);
    }

    const name = document.createElement("h3");
    name.textContent = animal.name || animal.species || "Ismeretlen állat";
    name.style.cssText =
      "color:#ffe2a8;text-align:center;font-size:23px;margin:8px 0;";
    card.appendChild(name);

    const species = document.createElement("p");
    species.textContent = "Faj: " + (animal.species || "Ismeretlen");
    card.appendChild(species);

    if (animal.scientificName) {
      const scientific = document.createElement("p");
      scientific.textContent = "Tudományos név: " + animal.scientificName;
      scientific.style.cssText = "font-style:italic;opacity:.85;";
      card.appendChild(scientific);
    }

    const encyclopediaButton = document.createElement("button");
    encyclopediaButton.textContent = "📚 Megnyitás a lexikonban";
    encyclopediaButton.style.cssText =
      "width:100%;padding:13px;margin:8px 0;border:0;border-radius:12px;background:#c9e2d0;color:#203b2c;font-size:16px;font-weight:bold;";

    encyclopediaButton.addEventListener("click", async () => {
      const encyclopedia = window.VadlesoEncyclopedia;

      if (!encyclopedia) {
        alert("A lexikon jelenleg nem érhető el.");
        return;
      }

      encyclopediaButton.disabled = true;
      encyclopediaButton.textContent = "Adatlap keresése...";

      try {
        await encyclopedia.loadIndex();

        if (window.VadlesoShowView) {
          window.VadlesoShowView("encyclopedia");
        }

        await encyclopedia.showSpeciesById(
          animal.id,
          animal.scientificName,
          animal.species
        );
      } catch (error) {
        console.error("Lexikon megnyitási hiba:", error);
        alert("Az adatlap megnyitása most nem sikerült.");
      } finally {
        encyclopediaButton.disabled = false;
        encyclopediaButton.textContent = "📚 Megnyitás a lexikonban";
      }
    });

    card.appendChild(encyclopediaButton);

    // JAVÍTÁS (2026-12-09, B5): a ritkaság angolul is bekerülhetett
    // ("common" — habitat-world.js), azt magyarra fordítjuk.
    const rarityLabels = {
      common: "Gyakori",
      uncommon: "Nem gyakori",
      rare: "Ritka",
      "Gyakori": "Gyakori",
      "Nem gyakori": "Nem gyakori",
      "Ritka": "Ritka"
    };
    const rarity = document.createElement("p");
    rarity.textContent = "Ritkaság: " + (rarityLabels[animal.rarity] || animal.rarity || "Gyakori");
    card.appendChild(rarity);

    const favoriteStatus = document.createElement("p");
    favoriteStatus.textContent = animal.favorite
      ? "♥ A kedvenceid között van"
      : "♡ Még nem kedvenc";
    favoriteStatus.style.cssText =
      "color:#ffd2d2;font-weight:bold;margin:14px 0;";
    card.appendChild(favoriteStatus);

    const favoriteButton = document.createElement("button");
    favoriteButton.textContent = animal.favorite
      ? "♥ Eltávolítás a kedvencek közül"
      : "♡ Kedvencem lesz";
    favoriteButton.style.cssText =
      "width:100%;padding:13px;margin:5px 0;border:0;border-radius:12px;background:#f4d8a0;color:#263d2d;font-size:16px;font-weight:bold;";

    favoriteButton.addEventListener("click", () => {
      const currentAnimals = getAnimals();
      const current = currentAnimals[index];
      if (!current) return;

      current.favorite = !current.favorite;
      localStorage.setItem("vadlesoAnimals", JSON.stringify(currentAnimals));
      renderCollection();
    });
    card.appendChild(favoriteButton);

    const nameButton = document.createElement("button");
    nameButton.textContent = animal.name ? "✏️ Név módosítása" : "✏️ Nevet adok neki";
    nameButton.style.cssText =
      "width:100%;padding:13px;margin:5px 0;border:0;border-radius:12px;background:#dce8c9;color:#263d2d;font-size:16px;font-weight:bold;";

    nameButton.addEventListener("click", () => {
      const currentAnimals = getAnimals();
      const current = currentAnimals[index];
      if (!current) return;

      const newName = prompt(
        "Milyen nevet szeretnél adni neki? A névadás nem kötelező.",
        current.name || ""
      );

      if (newName !== null && newName.trim()) {
        current.name = newName.trim();
        localStorage.setItem("vadlesoAnimals", JSON.stringify(currentAnimals));
        renderCollection();
      }
    });
    card.appendChild(nameButton);

    if (animal.favorite) {
      const careInfo = document.createElement("p");
      careInfo.textContent =
        "🌿 Ez az állat kedvenc, ezért nevelhető.";
      careInfo.style.cssText =
        "color:#c8f2a9;font-weight:bold;margin-top:12px;";
      card.appendChild(careInfo);
    }

    panel.appendChild(card);
  });
}

window.discoverFox = function () {
  if (!window.foxPhotoReady) {
    alert("Előbb figyeld meg és fényképezd le a rókát a kamerával!");
    return;
  }

  const animals = getAnimals();

  if (animals.some(animal => animal.id === "red-fox")) {
    alert("Ezt a rókát már felfedezted! Keresd a gyűjteményedben.");
    return;
  }

  animals.push({
    id: "red-fox",
    species: "Vörös róka",
    name: "",
    favorite: false,
    rarity: "Gyakori"
  });

  localStorage.setItem("vadlesoAnimals", JSON.stringify(animals));
  renderCollection();

  alert("Sikeres felfedezés! 🦊 A róka név nélkül bekerült a gyűjteményedbe. Ha kedvencnek jelölöd, nevet is adhatsz neki!");
};
