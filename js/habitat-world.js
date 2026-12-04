
(() => {
  "use strict";

  const habitats = [
    {
      id: "forest", name: "Lombos erdő", icon: "🌳",
      description: "Az erdő mélyén emlősök, madarak és rejtőzködő állatok nyomába eredhetsz.",
      species: [
        "vulpes-vulpes", "capreolus-capreolus", "cervus-elaphus",
        "sus-scrofa", "erinaceus-roumanicus", "sciurus-vulgaris",
        "meles-meles", "strix-aluco", "dendrocopos-major",
        "rana-dalmatina", "salamandra-salamandra"
      ],
      tracks: [
        "A puha talajon apró patanyomok vezetnek a sűrűbe.",
        "Egy fatörzs kérgén friss kaparásnyomok láthatók.",
        "A lehullott levelek között apró, szabálytalan ösvény húzódik."
      ]
    },
    {
      id: "meadow", name: "Virágos rét", icon: "🌼",
      description: "A magas fűben és a virágok között számos állat rejtőzik.",
      species: [
        "lepus-europaeus", "capreolus-capreolus", "vulpes-vulpes",
        "falco-tinnunculus", "vanellus-vanellus", "papilio-machaon",
        "aglais-io", "aglais-urticae", "lacerta-agilis",
        "bufotes-viridis", "carduelis-carduelis"
      ],
      tracks: [
        "A fűben keskeny csapás mutatja egy kisemlős útját.",
        "Egy virágon friss rovarlátogatás nyomai láthatók.",
        "A földön apró kaparások és szétszórt magvak hevernek."
      ]
    },
    {
      id: "lake", name: "Tópart", icon: "🏞️",
      description: "A víz felszínén, a parton és a nádas szélén is érdemes figyelni.",
      species: [
        "anas-platyrhynchos", "cygnus-olor", "ardea-cinerea",
        "lutra-lutra", "esox-lucius", "cyprinus-carpio",
        "tinca-tinca", "emys-orbicularis", "pelophylax-esculentus",
        "alcedo-atthis"
      ],
      tracks: [
        "A parti iszapban vízimadár lábnyomai rajzolódnak ki.",
        "A nádas szélén megmozdultak a vízinövények.",
        "A vízfelszínen apró hullámok jelzik egy állat mozgását."
      ]
    },
    {
      id: "river", name: "Folyópart", icon: "🌊",
      description: "A folyó sodrása mellett halak, vízimadarak és vízhez kötődő emlősök élnek.",
      species: [
        "castor-fiber", "lutra-lutra", "alcedo-atthis",
        "haliaeetus-albicilla", "barbus-barbus", "salmo-trutta",
        "squalius-cephalus", "natrix-tessellata",
        "natrix-natrix", "motacilla-alba"
      ],
      tracks: [
        "A parton rágásnyomok látszanak egy fa törzsén.",
        "A nedves homokban keskeny, kanyargó nyom vezet a vízhez.",
        "A víz fölött egy madár gyorsan átsuhanó árnyéka látszik."
      ]
    },
    {
      id: "wetland", name: "Mocsár és nádas", icon: "🪷",
      description: "A sekély víz és a sűrű növényzet különleges élővilágnak ad otthont.",
      species: [
        "bombina-bombina", "bombina-variegata", "bufo-bufo",
        "hyla-arborea", "pelobates-fuscus", "pelophylax-ridibundus",
        "lissotriton-vulgaris", "triturus-cristatus",
        "cygnus-olor", "ardea-cinerea", "natrix-natrix"
      ],
      tracks: [
        "A sárban apró kétéltűek nyomai láthatók.",
        "A nádszálak között valami megmozdította a növényzetet.",
        "A sekély víz felszínén apró buborékok jelennek meg."
      ]
    }
  ];

  const rare = new Set([
    "lynx-lynx", "aquila-heliaca", "haliaeetus-albicilla",
    "vipera-ursinii-rakosiensis", "cerambyx-cerdo",
    "emys-orbicularis", "castor-fiber"
  ]);

  const $ = (id) => document.getElementById(id);
  const read = (key, fallback) => {
    try {
      const value = JSON.parse(localStorage.getItem(key));
      return value == null ? fallback : value;
    } catch (_) {
      return fallback;
    }
  };
  const write = (key, value) =>
    localStorage.setItem(key, JSON.stringify(value));

  function safe(value) {
    return String(value ?? "").replace(/[&<>"']/g, c => ({
      "&": "&amp;", "<": "&lt;", ">": "&gt;",
      '"': "&quot;", "'": "&#39;"
    })[c]);
  }

  function shuffle(list) {
    return [...list].sort(() => Math.random() - 0.5);
  }


  function getEnvironment() {
    const now = new Date();
    const month = now.getMonth();
    const hour = now.getHours();

    let season = "Tél";
    if (month >= 2 && month <= 4) season = "Tavasz";
    else if (month >= 5 && month <= 7) season = "Nyár";
    else if (month >= 8 && month <= 10) season = "Ősz";

    let time = "Éjszaka";
    let icon = "🌙";
    if (hour >= 5 && hour < 10) {
      time = "Hajnal és reggel"; icon = "🌅";
    } else if (hour >= 10 && hour < 17) {
      time = "Nappal"; icon = "☀️";
    } else if (hour >= 17 && hour < 20) {
      time = "Alkonyat"; icon = "🌇";
    }

    const seasonTips = {
      "Tavasz": "Tavasszal a madárdal és a szaporodó kétéltűek megfigyelése lehet érdekes.",
      "Nyár": "Nyáron a hűvös reggelek és az esti órák különösen alkalmasak a csendes megfigyelésre.",
      "Ősz": "Ősszel a táplálékot gyűjtő állatok és az avarban rejtőző élőlények kerülnek előtérbe.",
      "Tél": "Télen a nyomok és a táplálkozás jelei segíthetnek az állatok jelenlétének felismerésében."
    };

    const timeTips = {
      "Hajnal és reggel": "A reggeli órákban sok madár aktív.",
      "Nappal": "Figyeld a rétek, vízpartok és erdőszélek mozgását.",
      "Alkonyat": "Alkonyatkor több rejtőzködő emlős is aktívabbá válhat.",
      "Éjszaka": "Éjszaka különösen fontos a csendes, zavarásmentes megfigyelés."
    };

    return {
      season, time, icon,
      tip: seasonTips[season] + " " + timeTips[time]
    };
  }

  function renderEnvironment() {
    const host = $("hw-environment");
    if (!host) return;
    const env = getEnvironment();

    host.innerHTML = `
      <h3>🌦️ A természet most</h3>
      <div class="hw-environment-grid">
        <div class="hw-environment-item">
          <strong>${env.icon} ${env.time}</strong>
          <div class="hw-muted">Helyi idő szerint</div>
        </div>
        <div class="hw-environment-item">
          <strong>🍂 ${env.season}</strong>
          <div class="hw-muted">Évszak Magyarországon</div>
        </div>
      </div>
      <p>${env.tip}</p>
    `;
  }


  function startTrackChallenge(habitat) {
    const area = $("hw-area");
    if (!area) return;

    const challenges = [
      {
        question: "Friss állatnyomokat találsz a sáros ösvényen. Mit teszel?",
        answers: [
          ["Csendben megfigyelem, és nem zavarom az állatot.", true],
          ["Követni kezdem az állatot.", false],
          ["Hangosan próbálom előcsalogatni.", false]
        ]
      },
      {
        question: "Egy bokor mögül állatmozgást hallasz. Mi a helyes?",
        answers: [
          ["Közelebb rohanok, hogy lássam.", false],
          ["Megállok, csendben maradok, és távolról figyelek.", true],
          ["Megpróbálom megérinteni az állatot.", false]
        ]
      },
      {
        question: "Egy fa törzsén rágásnyomokat találsz. Hogyan dokumentálod?",
        answers: [
          ["Megfigyelem a nyomot, és feljegyzem a helyét.", true],
          ["Letöröm a kérget, hogy közelebbről megnézzem.", false],
          ["Elmozdítom a környező növényeket.", false]
        ]
      },
      {
        question: "Egy madár fészkét veszed észre az ágak között. Mit teszel?",
        answers: [
          ["Közel megyek és megérintem a fészket.", false],
          ["Távolról, röviden megfigyelem, majd továbbmegyek.", true],
          ["Zajt csapok, hogy előjöjjön a madár.", false]
        ]
      },
      {
        question: "Nem vagy biztos benne, melyik állat hagyta a nyomot. Mi a jó döntés?",
        answers: [
          ["Vakon kijelentem, hogy tudom a választ.", false],
          ["Megvizsgálom a nyom alakját, méretét és környezetét.", true],
          ["Megpróbálom befogni az állatot.", false]
        ]
      }
    ];

    const task = challenges[Math.floor(Math.random() * challenges.length)];

    const challenge = document.createElement("div");
    challenge.className = "hw-challenge";
    challenge.innerHTML = `
      <h3>🧩 Terepi megfigyelési kihívás</h3>
      <p>${safe(task.question)}</p>
      <div id="hw-track-answers"></div>
      <p id="hw-track-result" aria-live="polite"></p>
    `;

    area.appendChild(challenge);

    const host = challenge.querySelector("#hw-track-answers");
    shuffle(task.answers).forEach(([text, correct]) => {
      const button = document.createElement("button");
      button.className = "hw-answer";
      button.textContent = text;

      button.addEventListener("click", () => {
        host.querySelectorAll("button").forEach(b => b.disabled = true);
        const result = challenge.querySelector("#hw-track-result");

        if (correct) {
          const key = "vadlesoTrackChallenges";
          const completed = read(key, []);
          const today = new Date().toISOString().slice(0, 10);
          const token = habitat.id + "-" + today;

          if (!completed.includes(token)) {
            completed.push(token);
            write(key, completed);

            if (window.VadlesoProgression?.awardXP) {
              window.VadlesoProgression.awardXP(
                "Sikeres terepi megfigyelés", 10, "observations"
              );
            }

            result.textContent = "🌟 Helyes válasz! +10 XP. A mai kihívást teljesítetted ezen az élőhelyen.";
          } else {
            result.textContent = "🌟 Helyes válasz! A mai jutalmat ezen az élőhelyen már megszerezted.";
          }
        } else {
          result.textContent = "Ez most nem a legjobb választás. A természetet mindig zavarás nélkül figyeljük meg.";
        }
      });

      host.appendChild(button);
    });
  }

  function ensureInterface() {
    const view = $("explore-view");
    if (!view || $("habitat-world")) return;

    const section = document.createElement("section");
    section.id = "habitat-world";
    section.innerHTML = `
      <div class="hw-heading">
        <h2>🌿 Fedezd fel a természetet!</h2>
        <p>Válassz élőhelyet, figyeld meg az állatokat, és vezess természetnaplót!</p>
      </div>
      <div id="hw-environment" class="hw-area"></div>
      <div id="hw-habitats" class="hw-habitats"></div>
      <div id="hw-area" class="hw-area">
        <h3>Válassz egy élőhelyet!</h3>
        <p>Minden helyszínen más állatokkal találkozhatsz.</p>
      </div>
      <div id="hw-journal" class="hw-journal"></div>
    `;

    const map = $("map");
    if (map) view.insertBefore(section, map);
    else view.appendChild(section);

    const style = document.createElement("style");
    style.textContent = `
      #habitat-world { margin: 18px 0; color: inherit; }
      .hw-heading { margin-bottom: 14px; }
      .hw-heading h2 { margin-bottom: 6px; }
      .hw-habitats {
        display:grid; grid-template-columns:repeat(auto-fit,minmax(135px,1fr));
        gap:10px; margin:14px 0;
      }
      .hw-habitat {
        padding:14px 10px; border:1px solid #75947d;
        border-radius:14px; background:#e9f1e7; color:#183b29;
        text-align:left; cursor:pointer; font:inherit;
      }
      .hw-habitat strong { display:block; margin-top:5px; }
      .hw-habitat.active { outline:3px solid #52865e; }
      .hw-habitat span { font-size:26px; }
      .hw-area, .hw-journal {
        padding:14px; margin:14px 0; border-radius:14px;
        background:rgba(110,145,112,.13);
      }
      .hw-animal-grid {
        display:grid; grid-template-columns:repeat(auto-fit,minmax(190px,1fr));
        gap:12px; margin-top:12px;
      }
      .hw-animal {
        overflow:hidden; border:1px solid #9aaf9c;
        border-radius:12px; background:rgba(255,255,255,.82);
        color:#183b29;
      }
      .hw-animal img { width:100%; height:145px; object-fit:cover; display:block; }
      .hw-animal-content { padding:12px; }
      .hw-animal button, .hw-action {
        border:0; border-radius:9px; padding:10px 12px;
        background:#315f40; color:white; cursor:pointer;
        font:inherit; margin-top:8px;
      }
      .hw-tag { font-size:12px; font-weight:bold; color:#426b4c; }
      .hw-encounter {
        padding:14px; margin:14px 0; border-radius:14px;
        background:rgba(110,145,112,.13);
      }
      .hw-encounter .hw-animal { margin-top:12px; max-width:520px; }
      .hw-track {
        padding:12px; margin:8px 0; border-radius:10px;
        background:rgba(150,130,80,.15);
      }
      .hw-muted { opacity:.8; font-size:13px; }
      .hw-environment-grid {
        display:grid; grid-template-columns:repeat(2,minmax(0,1fr));
        gap:10px;
      }
      .hw-environment-item {
        padding:10px; border-radius:10px;
        background:rgba(110,145,112,.16);
      }
      .hw-challenge {
        margin-top:12px; padding:13px; border-radius:12px;
        border:1px solid #9aaf9c;
        background:rgba(255,255,255,.7); color:#183b29;
      }
      .hw-answer {
        display:block; width:100%; text-align:left;
        margin:7px 0; padding:10px; border:1px solid #75947d;
        border-radius:9px; background:#edf3e9; color:#183b29;
        cursor:pointer; font:inherit;
      }
      .hw-answer:disabled { opacity:.7; cursor:default; }
      .hw-journal-list { padding-left:20px; }
      @media (max-width:420px) {
        .hw-habitats { grid-template-columns:repeat(2,minmax(0,1fr)); }
      }
    `;
    document.head.appendChild(style);

    renderHabitatButtons();
    renderJournal();
  }

  function renderHabitatButtons() {
    const host = $("hw-habitats");
    if (!host) return;

    host.innerHTML = habitats.map(h => `
      <button class="hw-habitat" data-habitat="${h.id}">
        <span>${h.icon}</span>
        <strong>${safe(h.name)}</strong>
        <small>${h.species.length} lehetséges faj</small>
      </button>
    `).join("");

    host.querySelectorAll("button").forEach(button => {
      button.addEventListener("click", () => openHabitat(button.dataset.habitat));
    });
  }


  function chooseSeasonalSpecies(ids) {
    const env = getEnvironment();

    const nightActive = new Set([
      "vulpes-vulpes", "erinaceus-roumanicus", "strix-aluco",
      "lutra-lutra", "meles-meles", "pipistrellus-pipistrellus",
      "mustela-nivalis", "mustela-putorius"
    ]);

    const dayActive = new Set([
      "sciurus-vulgaris", "carduelis-carduelis", "anas-platyrhynchos",
      "ardea-cinerea", "falco-tinnunculus", "papilio-machaon",
      "lacerta-agilis"
    ]);

    const springSummer = new Set([
      "rana-dalmatina", "hyla-arborea", "bombina-bombina",
      "bombina-variegata", "salamandra-salamandra",
      "papilio-machaon", "aglais-io", "aglais-urticae",
      "pipistrellus-pipistrellus"
    ]);

    const autumnWinter = new Set([
      "cervus-elaphus", "sus-scrofa", "capreolus-capreolus",
      "vulpes-vulpes", "strix-aluco", "corvus-corax"
    ]);

    const isNight = env.time === "Éjszaka";
    const isDawn = env.time === "Hajnal és reggel";
    const isDusk = env.time === "Alkonyat";
    const warmSeason = ["Tavasz", "Nyár"].includes(env.season);

    const ranked = ids.map(id => {
      let score = 1 + Math.random();

      if ((isNight || isDusk) && nightActive.has(id)) score += 4;
      if ((isDawn || env.time === "Nappal") && dayActive.has(id)) score += 3;
      if (warmSeason && springSummer.has(id)) score += 2;
      if (!warmSeason && autumnWinter.has(id)) score += 2;

      return { id, score };
    });

    ranked.sort((a, b) => b.score - a.score);
    return ranked.slice(0, Math.min(5, ranked.length)).map(item => item.id);
  }

  async function loadAnimal(id) {
    try {
      const response = await fetch("data/animals/" + encodeURIComponent(id) + ".json");
      if (!response.ok) return null;
      return await response.json();
    } catch (_) {
      return null;
    }
  }

  async function openHabitat(id) {
    const habitat = habitats.find(h => h.id === id);
    const area = $("hw-area");
    if (!habitat || !area) return;

    document.querySelectorAll(".hw-habitat").forEach(b =>
      b.classList.toggle("active", b.dataset.habitat === id)
    );

    const track = shuffle(habitat.tracks)[0];
    area.innerHTML = `
      <h3>${habitat.icon} ${safe(habitat.name)}</h3>
      <p>${safe(habitat.description)}</p>
      <div class="hw-track">
        <strong>🐾 Terepi nyom</strong>
        <p>${safe(track)}</p>
        <small class="hw-muted">A nyom megfigyelése segít megismerni az élőhelyet.</small>
        <button class="hw-action" id="hw-track-start">🧩 Nyomfelismerő kihívás</button>
      </div>
      <div class="hw-encounter" id="hw-encounter">
        <h3>🥾 Induljon a séta!</h3>
        <p>Haladj csendben ezen az élőhelyen. Találkozáskor egyetlen véletlenszerű állat bukkan fel.</p>
        <p id="hw-encounter-message" aria-live="polite">Még nem találkoztál állattal ezen a sétán.</p>
        <button class="hw-action" id="hw-walk-start">🌿 Séta indítása</button>
      </div>
    `;

    const trackButton = $("hw-track-start");
    if (trackButton) {
      trackButton.addEventListener("click", () => startTrackChallenge(habitat));
    }

    const walkButton = $("hw-walk-start");
    if (walkButton) {
      walkButton.addEventListener("click", () => startWalk(habitat));
    }
  }

  async function startWalk(habitat) {
    const host = $("hw-encounter");
    const walkButton = $("hw-walk-start");
    if (!host || !walkButton || walkButton.disabled) return;

    walkButton.disabled = true;
    walkButton.textContent = "👣 Csendben haladsz...";
    const message = $("hw-encounter-message");
    if (message) message.textContent =
      "🍃 Zizegést hallasz a közelben. Figyelmesen körülnézel...";

    const loaded = (await Promise.all(
      habitat.species.map(loadAnimal)
    )).filter(Boolean);

    const collection = read("vadlesoAnimals", []);
    const alreadySeen = new Set(collection.map(animal => animal.id));
    const unseen = loaded.filter(animal => !alreadySeen.has(animal.id));

    if (!unseen.length) {
      if (message) message.textContent = loaded.length
        ? "🌿 Ezen az élőhelyen már minden elérhető fajt felfedezted. Válassz másik élőhelyet egy új találkozáshoz!"
        : "Most nem sikerült állatadatlapot betölteni. Ellenőrizd, hogy fut-e a helyi webszerver.";
      walkButton.disabled = false;
      walkButton.textContent = "🔄 Újabb séta";
      return;
    }

    const seasonalIds = chooseSeasonalSpecies(unseen.map(animal => animal.id));
    const seasonalPool = unseen.filter(animal => seasonalIds.includes(animal.id));
    const animal = shuffle(seasonalPool.length ? seasonalPool : unseen)[0];

    const isRare = rare.has(animal.id);
    const name = animal.names?.hu || animal.id;
    const scientific = animal.names?.scientific || "";
    const photo = animal.photos?.[0];
    const icon = animal.taxonomy?.class?.includes("Madarak") ? "🐦" :
      animal.taxonomy?.class?.includes("Emlősök") ? "🐾" :
      animal.taxonomy?.class?.includes("Halak") ? "🐟" : "🌿";

    if (message) message.textContent = isRare
      ? "✨ Ritka mozgást veszel észre a közelben! Maradj nyugodt, és figyelj távolról."
      : "👀 Mozgást hallasz a közelben… Egy állat óvatosan előbukkan!";

    const card = document.createElement("article");
    card.className = "hw-animal";
    card.innerHTML = `
      ${photo?.url
        ? `<img src="${safe(photo.url)}" alt="${safe(name)}" loading="lazy">`
        : `<div style="height:90px;display:grid;place-items:center;font-size:42px">${icon}</div>`}
      <div class="hw-animal-content">
        <div class="hw-tag">${isRare ? "✨ Ritka találkozás" : "🔎 Véletlen találkozás"}</div>
        <h4>${safe(name)}</h4>
        <i>${safe(scientific)}</i>
        <p class="hw-muted">${safe(animal.ecology?.description || "Figyeld meg csendben, természetes élőhelyén, megfelelő távolságból!")}</p>
        <button data-observe="${safe(animal.id)}">👁️ Csendes megfigyelés</button>
      </div>`;

    host.appendChild(card);

    const observeButton = card.querySelector("[data-observe]");
    observeButton.addEventListener("click", async () => {
      observeButton.disabled = true;
      observeButton.textContent = "⏳ Megfigyelés rögzítése...";
      await observeAnimal(animal.id, habitat);
      observeButton.textContent = "✓ Megfigyelés rögzítve";
      walkButton.disabled = false;
      walkButton.textContent = "🥾 Folytatom a sétát";
    });

    walkButton.disabled = false;
    walkButton.textContent = "🥾 Folytatom a sétát";
  }

  async function observeAnimal(id, habitat) {
    const animal = await loadAnimal(id);
    if (!animal) return;

    const collection = read("vadlesoAnimals", []);
    const journal = read("vadlesoNatureJournal", []);
    const already = collection.some(a => a.id === id);

    if (already) {
      alert("Ezt az állatot már megfigyelted! Most újabb részleteket tanulhatsz róla.");
      return;
    }

    const photo = animal.photos?.[0] || null;
    const entry = {
      id,
      name: animal.names?.hu || id,
      species: animal.names?.hu || id,
      scientificName: animal.names?.scientific || "",
      photo,
      icon: "🐾",
      favorite: false,
      rarity: rare.has(id) ? "rare" : "common",
      discoveredAt: new Date().toISOString(),
      habitat: habitat.name
    };

    collection.push(entry);
    journal.unshift({
      id,
      name: entry.name,
      scientificName: entry.scientificName,
      habitat: habitat.name,
      date: entry.discoveredAt,
      description: animal.ecology?.description || ""
    });

    write("vadlesoAnimals", collection);
    write("vadlesoNatureJournal", journal);

    if (window.VadlesoMissions?.recordProgress) {
      await window.VadlesoMissions.recordProgress("discovery");
    } else if (window.VadlesoProgression?.awardXP) {
      window.VadlesoProgression.awardXP("Új állat megfigyelése", 40, "discoveries");
    }

    renderJournal();

    const area = $("hw-area");
    const notice = document.createElement("p");
    notice.innerHTML = `✅ <strong>Új megfigyelés!</strong> ${safe(entry.name)} bekerült a természetnaplódba.`;
    area.prepend(notice);

    const button = area.querySelector(`[data-observe="${CSS.escape(id)}"]`);
    if (button) {
      button.textContent = "✓ Már megfigyelted";
      button.disabled = true;
    }
  }

  function renderJournal() {
    const host = $("hw-journal");
    if (!host) return;
    const journal = read("vadlesoNatureJournal", []);

    host.innerHTML = `
      <h3>📖 Saját természetnapló</h3>
      <p>Megfigyelt állatok: <strong>${journal.length}</strong></p>
      ${journal.length ? `
        <ul class="hw-journal-list">
          ${journal.slice(0, 12).map(item => `
            <li><strong>${safe(item.name)}</strong> – ${safe(item.habitat)}
              <span class="hw-muted">(${new Date(item.date).toLocaleDateString("hu-HU")})</span>
            </li>`).join("")}
        </ul>
      ` : "<p>Még nincs bejegyzésed. Figyelj meg egy állatot valamelyik élőhelyen!</p>"}
    `;
  }

  function init() {
    ensureInterface();
    renderEnvironment();
    renderJournal();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }

  window.VadlesoHabitats = { habitats, openHabitat, renderJournal };
})();
