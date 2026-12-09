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

      // NAGY BŐVÍTÉS (2026-12-09): HANGOS LEXIKON — a gyerek
      // rákoppint, és meghallja az állat nevét. Nincs hozzá szabad
      // hangfájl, ezért a böngésző beépített felolvasóját
      // (speechSynthesis) használjuk — ezt ŐSZINTÉN ki is írjuk:
      // gépi hang, nem valódi állathang. Magyar hangot keresünk,
      // ha nincs, az alapértelmezett hangon olvas fel.
      const voiceButton = document.createElement("button");
      voiceButton.type = "button";
      voiceButton.textContent = "🔊 Hallgasd meg a nevét";
      voiceButton.style.cssText =
        "display:block;width:100%;max-width:520px;margin:10px auto;padding:13px;" +
        "border:0;border-radius:12px;background:#f4d8a0;color:#263d2d;" +
        "font-size:16px;font-weight:bold;";
      const voiceNote = document.createElement("p");
      voiceNote.textContent = "Gépi hang olvassa fel a nevet — nem az állat valódi hangja.";
      voiceNote.style.cssText = "font-size:12px;text-align:center;opacity:.85;margin:2px 0 10px;";
      voiceButton.addEventListener("click", () => {
        const nameHu = animal.names?.hu || species.name.hu || "";
        const nameSci = animal.names?.scientific || species.name.scientific || "";
        const text = nameHu + ". " + nameSci;
        if (!("speechSynthesis" in window) || typeof window.speechSynthesis?.speak !== "function") {
          voiceNote.textContent = "Ez a böngésző nem támogatja a felolvasást.";
          return;
        }
        try {
          window.speechSynthesis.cancel();
          const utter = new SpeechSynthesisUtterance(text);
          utter.lang = "hu-HU";
          utter.rate = 0.9;
          const voices = window.speechSynthesis.getVoices() || [];
          const hu = voices.find(v => (v.lang || "").toLowerCase().startsWith("hu"));
          if (hu) utter.voice = hu;
          else voiceNote.textContent = "Gépi hang (magyar hang nem elérhető ezen az eszközön) — a nevet az alapértelmezett hangon olvassa fel.";
          window.speechSynthesis.speak(utter);
        } catch (e) {
          voiceNote.textContent = "A felolvasás most nem sikerült.";
        }
      });
      card.appendChild(voiceButton);
      card.appendChild(voiceNote);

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

      // JAVÍTÁS (2026-12-09, lexikon-videó): a faj-JSON "videos"
      // mezőjét eddig senki nem olvasta ki — ezért nem látszott videó
      // a vaddisznó és a földigiliszta adatlapján sem, pedig az
      // adatban ott van. Most megjelenik: lejátszható videó
      // (preload="metadata", hogy ne töltse le előre a nagy fájlt),
      // alatta a szerző + licenc. Csak lejátszás, nem canvas-fotózás,
      // ezért itt nem kell crossOrigin.
      if (animal.videos?.length) {
        const videoSection = document.createElement("section");
        videoSection.className = "feature-panel";
        this.addText(videoSection, "h3", "🎬 Videó");
        animal.videos.forEach(videoData => {
          if (!videoData.url) return;
          const video = document.createElement("video");
          video.src = videoData.url;
          video.controls = true;
          video.playsInline = true;
          video.preload = "metadata";
          video.style.cssText =
            "display:block;width:100%;max-width:520px;height:auto;margin:14px auto;border-radius:14px;background:#000;";
          videoSection.appendChild(video);
          const credit = [videoData.title, videoData.author, videoData.license]
            .filter(Boolean).join(" · ");
          if (credit) this.addText(videoSection, "p", credit);
        });
        card.appendChild(videoSection);
      }

      if (animal.sounds?.length) {
        const soundSection = document.createElement("section");
        soundSection.className = "feature-panel";
        this.addText(soundSection, "h3", "🔊 Hallgasd meg a hangját");
        animal.sounds.forEach(soundData => {
          if (!soundData.url) return;
          const audio = document.createElement("audio");
          audio.src = soundData.url;
          audio.controls = true;
          audio.preload = "none";
          audio.style.cssText =
            "display:block;width:100%;max-width:520px;margin:14px auto;";
          soundSection.appendChild(audio);
          const credit = [soundData.title, soundData.author, soundData.license]
            .filter(Boolean).join(" · ");
          if (credit) this.addText(soundSection, "p", credit);
        });
        card.appendChild(soundSection);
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

      if (this.returnToCollection) {
        const backButton = document.createElement("button");
        backButton.textContent = "← Vissza a gyűjteményhez";
        backButton.style.cssText =
          "display:block;width:100%;padding:14px;margin:18px 0;border:0;border-radius:12px;background:#dce8c9;color:#263d2d;font-size:16px;font-weight:bold;";
        backButton.addEventListener("click", () => {
          this.returnToCollection = false;
          if (window.VadlesoShowView) {
            window.VadlesoShowView("collection");
          }
        });
        card.appendChild(backButton);
        this.returnToCollection = false;
      }

      result.replaceChildren(card);
    } catch (error) {
      console.error("Helyi lexikonhiba:", error);
      result.textContent = "Az adatlap betöltése nem sikerült. Próbáld újra később!";
    }
  },

  async showSpeciesById(speciesId, scientificName, commonName) {
    const result = document.getElementById("encyclopedia-results");

    try {
      const species = await this.loadIndex();
      const matches = species || [];

      const normalize = value => this.normalize(value || "");

      const found =
        matches.find(item => item.id === speciesId) ||
        matches.find(item =>
          scientificName &&
          normalize(item.name?.scientific) === normalize(scientificName)
        ) ||
        matches.find(item =>
          commonName &&
          normalize(item.name?.hu) === normalize(commonName)
        );

      if (!found) {
        this.returnToCollection = false;
        if (result) {
          result.textContent =
            "Ehhez az állathoz még nem található lexikonadatlap. A gyűjteményedben továbbra is megmarad.";
        }
        return;
      }

      this.returnToCollection = true;
      await this.showProfile(found);
    } catch (error) {
      console.error("Fajadatlap megnyitási hiba:", error);
      if (result) result.textContent = "Az adatlap most nem tölthető be.";
    }
  },

  renderObservationLog() {
    const container = document.getElementById("observation-log");
    if (!container) return;

    container.replaceChildren();

    const heading = document.createElement("h2");
    heading.textContent = "🔎 Saját megfigyelési naplóm";
    container.appendChild(heading);

    let observations = [];
    try {
      observations = JSON.parse(
        localStorage.getItem("vadlesoObservations") || "[]"
      );
      if (!Array.isArray(observations)) observations = [];
    } catch (error) {
      console.error("Megfigyelési napló olvasási hiba:", error);
    }

    const count = document.createElement("p");
    count.textContent = "Mentett megfigyelések: " + observations.length;
    container.appendChild(count);

    if (!observations.length) {
      const empty = document.createElement("p");
      empty.textContent =
        "Még nincs mentett megfigyelésed. Az új találkozásaid automatikusan bekerülnek ide.";
      container.appendChild(empty);
      return;
    }

    observations.slice().sort((x, y) =>
      String(y.observedAt || "").localeCompare(String(x.observedAt || ""))
    ).slice(0, 30).forEach(item => {
      const card = document.createElement("article");
      card.className = "feature-panel";
      card.style.margin = "10px 0";

      const name = document.createElement("h3");
      name.textContent = "🐾 " + (item.species || "Ismeretlen faj");
      card.appendChild(name);

      const date = document.createElement("p");
      const parsed = new Date(item.observedAt);
      date.textContent = "📅 " + (
        Number.isNaN(parsed.getTime())
          ? "Ismeretlen dátum"
          : parsed.toLocaleString("hu-HU")
      );
      card.appendChild(date);

      const place = document.createElement("p");
      place.textContent = "📍 " + (item.place || "Ismeretlen hely");
      card.appendChild(place);

      if (Number.isFinite(item.latitude) &&
          Number.isFinite(item.longitude)) {
        const coordinates = document.createElement("p");
        coordinates.textContent =
          "Koordináták: " + item.latitude.toFixed(5) +
          ", " + item.longitude.toFixed(5);
        card.appendChild(coordinates);
      }

      container.appendChild(card);
    });

    if (observations.length > 30) {
      const note = document.createElement("p");
      note.textContent = "A napló a legutóbbi 30 megfigyelést mutatja.";
      container.appendChild(note);
    }
  },

  async search() {
    const input = document.getElementById("encyclopedia-search");
    const result = document.getElementById("encyclopedia-results");
    const query = this.normalize(input?.value);

    if (!result) return;

    const groupFilter = document.getElementById("encyclopedia-group")?.value || "";
    const habitatFilter = document.getElementById("encyclopedia-habitat")?.value || "";

    result.textContent = "A lexikon betöltése...";

    try {
      const species = await this.loadIndex();

      if (!query && !groupFilter && !habitatFilter) {
        result.replaceChildren();

        this.addText(result, "h3", "Böngészés állatcsoport szerint");
        const groupBox = document.createElement("div");
        groupBox.style.cssText = "display:flex;flex-wrap:wrap;gap:8px;margin:12px 0;";

        const groups = [...new Set(species.map(item => item.group).filter(Boolean))].sort();

        groups.forEach(group => {
          const count = species.filter(item => item.group === group).length;
          const button = document.createElement("button");
          button.className = "menu-card";
          button.textContent = group + " (" + count + ")";
          button.addEventListener("click", () => {
            document.getElementById("encyclopedia-search").value = "";
            document.getElementById("encyclopedia-group").value = group;
            document.getElementById("encyclopedia-habitat").value = "";
            this.search();
          });
          groupBox.appendChild(button);
        });

        result.appendChild(groupBox);

        this.addText(result, "h3", "Böngészés élőhely szerint");
        const habitatBox = document.createElement("div");
        habitatBox.style.cssText = "display:flex;flex-wrap:wrap;gap:8px;margin:12px 0;";

        const habitats = [
          ["forest", "🌳 Erdő és erdőszél"],
          ["field", "🌾 Mező, rét és gyep"],
          ["wetland", "🪷 Mocsár és vizes élőhely"],
          ["water", "💧 Folyó, tó és vízpart"],
          ["mountain", "⛰️ Hegyvidék és sziklás terület"],
          ["urban", "🏡 Település, park és kert"]
        ];

        habitats.forEach(([key, label]) => {
          const count = species.filter(item =>
            (item.habitatCategories || []).includes(key)
          ).length;

          const button = document.createElement("button");
          button.className = "menu-card";
          button.textContent = label + " (" + count + ")";
          button.addEventListener("click", () => {
            document.getElementById("encyclopedia-search").value = "";
            document.getElementById("encyclopedia-group").value = "";
            document.getElementById("encyclopedia-habitat").value = key;
            this.search();
          });
          habitatBox.appendChild(button);
        });

        result.appendChild(habitatBox);
        this.addText(result, "p", "Válassz egy kategóriát, vagy keress rá egy faj magyar vagy tudományos nevére.");
        return;
      }

      result.textContent = "Keresés a helyi fajadatbázisban...";

      const matches = species.filter(item => {
        const names = [
          item.name?.hu,
          item.name?.scientific,
          item.name?.en
        ];

        const nameMatches = !query ||
          names.some(name => this.normalize(name).includes(query));

        const groupMatches = !groupFilter || item.group === groupFilter;

        const habitatMatches = !habitatFilter ||
          (item.habitatCategories || []).includes(habitatFilter);

        return nameMatches && groupMatches && habitatMatches;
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
    this.renderObservationLog();
    const button = document.getElementById("encyclopedia-search-button");
    const input = document.getElementById("encyclopedia-search");

    if (!button || !input || button.dataset.initialized) return;

    button.dataset.initialized = "true";
    button.addEventListener("click", () => this.search());

    input.addEventListener("keydown", event => {
      if (event.key === "Enter") this.search();
    });

    const group = document.getElementById("encyclopedia-group");
    const habitat = document.getElementById("encyclopedia-habitat");

    group?.addEventListener("change", () => this.search());
    habitat?.addEventListener("change", () => this.search());

    this.search();
  }
};

console.log("Vadleső helyi állatlexikon betöltve.");
