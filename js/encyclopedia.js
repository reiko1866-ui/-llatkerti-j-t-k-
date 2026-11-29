window.VadlesoEncyclopedia = {
  async search() {
    const input = document.getElementById("encyclopedia-search");
    const result = document.getElementById("encyclopedia-results");
    const query = input?.value.trim();

    if (!query || !result) return;

    result.replaceChildren();
    result.textContent = "🔎 Állat keresése az adatbázisokban...";

    try {
      const response = await fetch(
        "https://api.gbif.org/v1/species/search?q=" +
        encodeURIComponent(query) +
        "&rank=SPECIES&status=ACCEPTED&limit=20"
      );

      if (!response.ok) throw new Error("A GBIF nem válaszol.");

      const data = await response.json();
      const matches = data.results || [];

      const selected =
        matches.find(a =>
          a.vernacularName?.toLowerCase() === query.toLowerCase()
        ) || matches[0];

      if (!selected?.scientificName) {
        result.textContent = "Nem találtunk ilyen állatot. Próbálj másik nevet!";
        return;
      }

      const animal = await window.VadlesoAnimalDatabase.lookup(
        selected.scientificName
      );

      if (animal.success === false) throw new Error(animal.message);

      result.replaceChildren();

      const card = document.createElement("article");
      card.className = "feature-panel";

      const title = document.createElement("h2");
      title.textContent = animal.commonName;
      card.appendChild(title);

      const scientific = document.createElement("p");
      scientific.textContent = animal.scientificName;
      card.appendChild(scientific);

      const group = document.createElement("p");
      group.textContent = "Állatcsoport: " + animal.taxonomicClass;
      card.appendChild(group);

      if (animal.photos.length) {
        const photo = document.createElement("img");
        photo.src = animal.photos[0].url;
        photo.alt = animal.commonName;
        photo.style.width = "100%";
        photo.style.maxWidth = "420px";
        photo.style.borderRadius = "16px";
        photo.style.display = "block";
        photo.style.margin = "15px auto";
        card.appendChild(photo);

        const credit = document.createElement("p");
        credit.textContent =
          animal.photos[0].attribution + " · " +
          animal.photos[0].license.toUpperCase();
        card.appendChild(credit);

        const source = document.createElement("a");
        source.href = animal.photos[0].observationUrl;
        source.target = "_blank";
        source.rel = "noopener noreferrer";
        source.textContent = "Eredeti megfigyelés és fénykép";
        card.appendChild(source);
      } else {
        const noPhoto = document.createElement("p");
        noPhoto.textContent = "Ehhez a fajhoz most nem találtunk megfelelő licencű fényképet.";
        card.appendChild(noPhoto);
      }

      const id = document.createElement("p");
      id.textContent = "GBIF azonosító: " + animal.gbifId;
      card.appendChild(id);

      result.appendChild(card);

    } catch (error) {
      console.error("Lexikonhiba:", error);
      result.textContent = "Nem sikerült betölteni az állat adatait. Próbáld újra később!";
    }
  },

  init() {
    const button = document.getElementById("encyclopedia-search-button");
    const input = document.getElementById("encyclopedia-search");

    if (!button || !input || button.dataset.initialized) return;

    button.dataset.initialized = "true";
    button.addEventListener("click", () => this.search());

    input.addEventListener("keydown", event => {
      if (event.key === "Enter") this.search();
    });
  }
};

console.log("Vadleső online állatlexikon betöltve.");
