window.VadlesoEncyclopedia = {
  index: null,

  async loadIndex() {
    if (this.index) return this.index;

    const response = await fetch("data/animals/species-index.json");
    if (!response.ok) throw new Error("A helyi fajlista nem tölthető be.");

    const data = await response.json();
    this.index = data.species || [];
    return this.index;
  },

  normalize(value) {
    return String(value || "")
      .toLocaleLowerCase("hu")
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "")
      .trim();
  },

  addText(parent, tag, value, className) {
    if (value === null || value === undefined || value === "") return null;

    const element = document.createElement(tag);
    element.textContent = value;
    if (className) element.className = className;
    parent.appendChild(element);
    return element;
  },

  addSection(parent, heading, value) {
    if (!value || (Array.isArray(value) && !value.length)) return;

    const section = document.createElement("section");
    section.className = "feature-panel";
    this.addText(section, "h3", heading);

    if (Array.isArray(value)) {
      const list = document.createElement("ul");
      value.forEach(item => this.addText(list, "li", item));
      section.appendChild(list);
    } else {
      this.addText(section, "p", value);
    }

    parent.appendChild(section);
  },

  async showProfile(species) {
    const result = document.getElementById("encyclopedia-results");
    result.replaceChildren();
    result.textContent = "Adatlap betöltése...";

    try {
      if (!/^[a-z0-9-]+\.json$/i.test(species.profileFile || "")) {
        throw new Error("Érvénytelen adatlapfájlnév.");
      }

      const response = await fetch(
        "data/animals/" + encodeURIComponent(species.profileFile)
      );

      if (!response.ok) {
        result.textContent =
          "Ehhez a fajhoz még készül az adatlap. Később részletes leírással bővül a lexikon.";
        return;
      }

      const animal = await response.json();
      const card = document.createElement("article");
      card.className = "feature-panel";

      this.addText(card, "h2", animal.names?.hu || species.name.hu);
      const scientific = this.addText(
        card, "p", animal.names?.scientific || species.name.scientific
      );
      if (scientific) scientific.style.fontStyle = "italic";

      this.addText(card, "p", "Állatcsoport: " + (species.group || "Ismeretlen"));

      if (animal.photos?.length) {
        animal.photos.forEach(photoData => {
          if (!photoData.url) return;
          const photo = document.createElement("img");
          photo.src = photoData.url;
          photo.alt = animal.names?.hu || "Állatfotó";
          photo.loading = "lazy";
          photo.style.cssText =
            "display:block;width:100%;max-width:520px;height:auto;margin:14px auto;border-radius:14px;";
          card.appendChild(photo);

          if (photoData.attribution || photoData.license) {
            this.addText(
              card,
              "p",
              [photoData.attribution, photoData.license].filter(Boolean).join(" · ")
            );
          }
        });
      } else {
        this.addText(card, "p", "Ehhez a fajhoz még nincs ellenőrzött fénykép rendelve.");
      }

      const taxonomy = animal.taxonomy || {};
      this.addSection(card, "Rendszertani besorolás", [
        taxonomy.class && "Osztály: " + taxonomy.class,
        taxonomy.order && "Rend: " + taxonomy.order,
        taxonomy.family && "Család: " + taxonomy.family
      ].filter(Boolean));

      const distribution = animal.distribution || {};
      this.addSection(card, "Elterjedés", [
        ...(distribution.continents || []).map(x => "Földrész: " + x),
        ...(distribution.countries || []).map(x => "Ország: " + x),
        ...(distribution.hungarianRegions || []).map(x => "Hazai előfordulás: " + x)
      ]);

      this.addSection(card, "Élőhely", distribution.habitat);
      if (distribution.frequency) {
        this.addSection(
          card,
          "Hazai gyakoriság",
          [distribution.frequency.label, distribution.frequency.details]
            .filter(Boolean)
            .join(" – ")
        );
      }

      const ecology = animal.ecology || {};
      this.addSection(card, "Leírás", ecology.description);
      this.addSection(card, "Táplálkozás", ecology.diet);
      this.addSection(card, "Viselkedés és életmód", ecology.behavior);
      this.addSection(card, "Szaporodás", ecology.reproduction);
      this.addSection(card, "Érdekességek", ecology.interestingFacts);

      const conservation = animal.conservation || {};
      this.addSection(card, "Természetvédelmi helyzet", [
        conservation.iucnStatus && "IUCN: " + conservation.iucnStatus,
        conservation.hungarianStatus && "Magyarországi státusz: " + conservation.hungarianStatus,
        conservation.populationTrend && "Állománytrend: " + conservation.populationTrend
      ].filter(Boolean));
      this.addSection(card, "Veszélyeztető tényezők", conservation.threats);

      if (animal.sources?.length) {
        const sourceSection = document.createElement("section");
        sourceSection.className = "feature-panel";
        this.addText(sourceSection, "h3", "Források");

        animal.sources.forEach(sourceData => {
          const line = document.createElement("p");
          const link = document.createElement("a");
          link.href = sourceData.url;
          link.target = "_blank";
          link.rel = "noopener noreferrer";
          link.textContent = sourceData.name || sourceData.url;
          line.appendChild(link);
          sourceSection.appendChild(line);
        });

        card.appendChild(sourceSection);
      }

      result.replaceChildren(card);
    } catch (error) {
      console.error("Helyi lexikonhiba:", error);
      result.textContent = "Az adatlap betöltése nem sikerült. Próbáld újra később!";
    }
  },

  async search() {
    const input = document.getElementById("encyclopedia-search");
    const result = document.getElementById("encyclopedia-results");
    const query = this.normalize(input?.value);

    if (!result) return;

    if (!query) {
      result.textContent = "Írj be egy magyar vagy tudományos fajnevet!";
      return;
    }

    result.textContent = "Keresés a helyi fajadatbázisban...";

    try {
      const species = await this.loadIndex();

      const matches = species.filter(item => {
        const names = [
          item.name?.hu,
          item.name?.scientific,
          item.name?.en
        ];
        return names.some(name => this.normalize(name).includes(query));
      });

      result.replaceChildren();

      if (!matches.length) {
        result.textContent =
          "A helyi fajlistában nem találtunk ilyen állatot. Próbálj másik nevet!";
        return;
      }

      if (matches.length === 1) {
        await this.showProfile(matches[0]);
        return;
      }

      this.addText(result, "h3", "Találatok: " + matches.length);

      matches.forEach(item => {
        const button = document.createElement("button");
        button.className = "menu-card";
        button.style.cssText = "display:block;width:100%;margin:8px 0;text-align:left;";
        button.textContent =
          item.name.hu + " (" + item.name.scientific + ")";
        button.addEventListener("click", () => this.showProfile(item));
        result.appendChild(button);
      });
    } catch (error) {
      console.error("Lexikonkeresési hiba:", error);
      result.textContent =
        "A helyi adatbázis nem tölthető be. Ellenőrizd, hogy fut-e a játék szervere!";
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

console.log("Vadleső helyi állatlexikon betöltve.");
