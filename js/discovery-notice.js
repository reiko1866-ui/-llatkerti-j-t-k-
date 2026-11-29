window.VadlesoNotice = {
  show(message) {
    const panel = this.getPanel();
    panel.replaceChildren();
    panel.textContent = message;
  },

  getPanel() {
    let panel = document.getElementById("discovery-notice");

    if (!panel) {
      panel = document.createElement("section");
      panel.id = "discovery-notice";
      panel.setAttribute("role", "status");
      panel.style.cssText = `
        margin: 14px 0;
        padding: 18px;
        border: 2px solid #b9c98d;
        border-radius: 16px;
        background: linear-gradient(145deg,#315c3c,#1d3d2c);
        color: #fff4d5;
        text-align: center;
        font-weight: bold;
        box-shadow: 0 5px 16px rgba(0,0,0,.22);
      `;

      const map = document.getElementById("map");
      if (map) map.insertAdjacentElement("afterend", panel);
    }

    return panel;
  },

  showNearby(place) {
    const panel = this.getPanel();
    panel.replaceChildren();

    const title = document.createElement("p");
    title.textContent =
      "🌿 Felfedezőhely a közelben: " +
      (place.name || "Természetközeli hely") +
      " – " + Math.round(place.distance) + " méter";
    panel.appendChild(title);

    const button = document.createElement("button");
    button.textContent = "🧭 Felfedezés indítása";
    button.style.cssText = `
      display:block;
      width:100%;
      margin-top:14px;
      padding:15px;
      border:2px solid #e8d9a8;
      border-radius:13px;
      background:#f3d99e;
      color:#29452d;
      font-size:17px;
      font-weight:bold;
    `;

    button.addEventListener("click", async () => {
      button.disabled = true;
      button.textContent = "A kihívás betöltése...";

      if (!window.VadlesoQuiz) {
        button.textContent = "A kvízrendszer nem érhető el.";
        return;
      }

      await window.VadlesoQuiz.start(
        place.speciesId || null,
        async (success) => {
          if (success) {
            button.textContent = "✨ Sikeres kihívás!";

            const speciesId = place.speciesId || null;

            // Sikeres felfedezés: az állat mentése a gyűjteménybe
            if (speciesId) {
              let animals = [];
              try {
                animals = JSON.parse(
                  localStorage.getItem("vadlesoAnimals") || "[]"
                );
              } catch (error) {
                animals = [];
              }

              if (!animals.some(animal => animal.id === speciesId)) {
                let animalData = null;

                if (
                  speciesId === "rana-dalmatina" &&
                  window.VadlesoAnimalDatabase
                ) {
                  animalData = await window.VadlesoAnimalDatabase.lookup(
                    "Rana dalmatina"
                  );
                }

                const discoveredAnimal = {
                  id: speciesId,
                  icon: speciesId === "rana-dalmatina" ? "🐸" : "🐾",
                  species: animalData?.success === false
                    ? "Erdei béka"
                    : animalData?.commonName || "Erdei béka",
                  scientificName:
                    animalData?.scientificName || "Rana dalmatina",
                  gbifId: animalData?.gbifId || null,
                  inaturalistId: animalData?.inaturalistId || null,
                  photo: animalData?.photos?.[0] || null,
                  name: "",
                  favorite: false,
                  rarity: "Nem gyakori",
                  discoveredAt: new Date().toISOString()
                };

                animals.push(discoveredAnimal);
                localStorage.setItem(
                  "vadlesoAnimals",
                  JSON.stringify(animals)
                );

                if (typeof renderCollection === "function") {
                  renderCollection();
                }
              }
            }
            const placeId = String(
              place.id || place.name ||
              `${place.latitude || ""}-${place.longitude || ""}`
            );
            const claimKey = "vadlesoClaimedDiscoveryRewards";
            const claimed = JSON.parse(
              localStorage.getItem(claimKey) || "[]"
            );

            if (claimed.includes(placeId)) {
              button.textContent = "✨ Sikeres kihívás! Ezt a jutalmat már megszerezted.";
              return;
            }

            if (
              window.VadlesoInventory &&
              await window.VadlesoInventory.load()
            ) {
              const foods = window.VadlesoInventory.catalog.filter(item =>
                item.type === "food" &&
                (!speciesId || item.species?.includes(speciesId))
              );

              if (foods.length) {
                const reward = foods[Math.floor(Math.random() * foods.length)];
                const result = window.VadlesoInventory.add(reward.id, 1);

                if (result.success) {
                  claimed.push(placeId);
                  localStorage.setItem(claimKey, JSON.stringify(claimed));

                  if (window.VadlesoMissions) {
                    await window.VadlesoMissions.recordProgress("discovery");
                  }

                  button.textContent =
                    `✨ Sikeres kihívás! Jutalmad: ${reward.icon} ${reward.name}`;
                }
              }
            }
          } else {
            button.disabled = false;
            button.textContent = "Újrapróbálom";
          }
        }
      );
    });

    panel.appendChild(button);
  }
};

console.log("Vadleső felfedezési indítógomb betöltve.");
