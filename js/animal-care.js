window.VadlesoCare = {
  storageKey: "vadlesoAnimalCare",

  getAnimals() {
    try {
      return JSON.parse(localStorage.getItem("vadlesoAnimals")) || [];
    } catch {
      return [];
    }
  },

  getAllProgress() {
    try {
      return JSON.parse(localStorage.getItem(this.storageKey)) || {};
    } catch {
      return {};
    }
  },

  saveAllProgress(progress) {
    localStorage.setItem(this.storageKey, JSON.stringify(progress));
  },

  getProfile(animalId) {
    const animals = this.getAnimals();
    const animal = animals.find(item => item.id === animalId);

    if (!animal) return null;

    const progress = this.getAllProgress();

    if (!progress[animalId]) {
      progress[animalId] = {
        trust: 0,
        level: 1,
        experience: 0,
        activitiesCompleted: 0
      };

      this.saveAllProgress(progress);
    }

    return {
      animal,
      care: progress[animalId],
      canCare: animal.favorite === true
    };
  },

  addTrust(animalId, amount) {
    const profile = this.getProfile(animalId);

    if (!profile || !profile.canCare) {
      return {
        success: false,
        message: "Csak kedvenc állatoddal építhetsz kapcsolatot."
      };
    }

    const progress = this.getAllProgress();
    const care = progress[animalId];

    const now = new Date();
    const today =
      `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-${String(now.getDate()).padStart(2, "0")}`;

    if (care.dailyTrustDate !== today) {
      care.dailyTrustDate = today;
      care.dailyTrustEarned = 0;
    }

    const dailyLimit = 5;
    const remainingToday = Math.max(
      0,
      dailyLimit - (Number(care.dailyTrustEarned) || 0)
    );

    const requested = Math.max(0, Number(amount) || 0);
    const trustAdded = Math.min(
      requested,
      remainingToday,
      100 - care.trust
    );

    if (trustAdded <= 0) {
      return {
        success: false,
        message: "😴 Kedvenced elfáradt és lepihent. Gyere vissza holnap, akkor újra játszhattok és gondoskodhatsz róla!"
      };
    }

    care.trust += trustAdded;
    care.dailyTrustEarned =
      (Number(care.dailyTrustEarned) || 0) + trustAdded;
    care.experience += trustAdded;
    care.activitiesCompleted += 1;

    const levels = [
      { level: 1, trustRequired: 0 },
      { level: 2, trustRequired: 20 },
      { level: 3, trustRequired: 40 },
      { level: 4, trustRequired: 60 },
      { level: 5, trustRequired: 80 }
    ];

    const unlocked = levels
      .filter(level => care.trust >= level.trustRequired)
      .pop();

    const previousLevel = care.level || 1;
    care.level = unlocked.level;
    const leveledUp = care.level > previousLevel;

    this.saveAllProgress(progress);

    return {
      success: true,
      trust: care.trust,
      trustAdded,
      dailyTrustRemaining: Math.max(0, dailyLimit - care.dailyTrustEarned),
      level: care.level,
      previousLevel,
      leveledUp
    };
  }
};

console.log("Vadleső állatnevelési rendszer betöltve.");

/* VADLESŐ – kedvenc állatok profilfelülete */

window.VadlesoCare.renderProfiles = function () {
  const list = document.getElementById("care-animal-list");
  const profilePanel = document.getElementById("care-animal-profile");

  if (!list || !profilePanel) return;

  const favorites = this.getAnimals().filter(animal => animal.favorite === true);

  list.replaceChildren();
  profilePanel.replaceChildren();
  profilePanel.classList.add("hidden");

  if (favorites.length === 0) {
    const empty = document.createElement("div");
    empty.className = "feature-panel";
    empty.innerHTML = `
      <div class="large-icon">🌿</div>
      <h2>Még nincs gondozható állatod</h2>
      <p>Fedezz fel állatokat, majd jelöld őket kedvencnek a gyűjteményedben!</p>
    `;
    list.appendChild(empty);
    return;
  }

  const heading = document.createElement("h2");
  heading.textContent = "❤️ Kedvenceid";
  list.appendChild(heading);

  favorites.forEach(animal => {
    const card = document.createElement("button");
    card.type = "button";
    card.className = "care-animal-card";

    const name = animal.name || animal.species || "Ismeretlen állat";
    card.textContent = `${animal.icon || "🐾"} ${name} · ${animal.rarity || "Felfedezett"}`;

    card.addEventListener("click", async () => await this.showProfile(animal.id));
    list.appendChild(card);
  });
};

window.VadlesoCare.showProfile = async function (animalId) {
  const result = this.getProfile(animalId);
  const panel = document.getElementById("care-animal-profile");

  if (!result || !panel || !result.canCare) return;

  const animal = result.animal;
  const care = result.care;
  const name = animal.name || animal.species || "Ismeretlen állat";

  panel.replaceChildren();
  panel.classList.remove("hidden");

  const title = document.createElement("h2");
  title.textContent = `${animal.icon || "🐾"} ${name}`;
  panel.appendChild(title);

  if (animal.photo?.url) {
    const photo = document.createElement("img");
    photo.src = animal.photo.url;
    photo.alt = animal.species || "Felfedezett állat";
    photo.loading = "lazy";
    photo.style.cssText =
      "display:block;width:100%;max-width:420px;max-height:260px;object-fit:cover;margin:14px auto;border-radius:16px;";
    panel.appendChild(photo);

    if (animal.photo.attribution) {
      const credit = document.createElement("p");
      credit.textContent =
        animal.photo.attribution + " · " +
        (animal.photo.license || "").toUpperCase();
      credit.style.cssText = "font-size:11px;text-align:center;";
      panel.appendChild(credit);
    }
  }

  if (animal.scientificName) {
    const scientific = document.createElement("p");
    scientific.textContent = "Tudományos név: " + animal.scientificName;
    scientific.style.fontStyle = "italic";
    panel.appendChild(scientific);
  }

  const species = document.createElement("p");
  species.textContent = `Faj: ${animal.species || "Ismeretlen"} · Ritkaság: ${animal.rarity || "Ismeretlen"}`;
  panel.appendChild(species);

  const habitat = document.createElement("div");
  habitat.className = "care-habitat";

  const habitats = {
    "rana-dalmatina": {
      icon: "🐸",
      name: "Patakparti erdei zug",
      description: "Nedves avar, páfrányok és árnyas patakpart"
    },
    "red-fox": {
      icon: "🦊",
      name: "Erdei tisztás",
      description: "Bokrok, magas fű és csendes erdei ösvény"
    },
    "hedgehog": {
      icon: "🦔",
      name: "Avarral borított erdőtalaj",
      description: "Levelek, gyökerek és védett rejtekhelyek"
    },
    "otter": {
      icon: "🦦",
      name: "Természetes vízpart",
      description: "Tiszta víz, nádas és parti növényzet"
    }
  };

  const home = habitats[animal.speciesId || animal.id] || {
    icon: "🌿",
    name: "Saját természetes élőhely",
    description: "Biztonságos, fajhoz illő természetes környezet"
  };

  habitat.innerHTML = "";
  const habitatIcon = document.createElement("div");
  habitatIcon.textContent = home.icon;
  habitatIcon.style.fontSize = "54px";

  const habitatName = document.createElement("strong");
  habitatName.textContent = home.name;

  const habitatDescription = document.createElement("p");
  habitatDescription.textContent = home.description;

  habitat.append(habitatIcon, habitatName, habitatDescription);
  panel.appendChild(habitat);

  const trustTitle = document.createElement("p");
  trustTitle.textContent = `Bizalom: ${care.trust} / 100`;
  panel.appendChild(trustTitle);

  const progress = document.createElement("progress");
  progress.max = 100;
  progress.value = care.trust;
  progress.className = "care-trust-bar";
  panel.appendChild(progress);

  const level = document.createElement("p");
  const levelNames = [
    "Ismerkedés",
    "Kezdődő bizalom",
    "Barátság",
    "Erős kötődés",
    "Különleges kapcsolat"
  ];
  level.textContent = `Fejlődési szint: ${care.level} – ${levelNames[care.level - 1] || "Ismerkedés"}`;
  panel.appendChild(level);

  try {
    const response = await fetch("data/care/level-unlocks.json");
    if (!response.ok) throw new Error("A szintfeloldások nem tölthetők be.");

    const data = await response.json();
    const levels = data.levels || [];
    const currentLevel = levels.find(item => item.level === care.level);
    const nextLevel = levels.find(item => item.level === care.level + 1);

    const unlockTitle = document.createElement("h3");
    unlockTitle.textContent = "🔓 Kapcsolatotok lehetőségei";
    panel.appendChild(unlockTitle);

    const unlockedList = document.createElement("ul");
    levels
      .filter(item => item.level <= care.level)
      .flatMap(item => item.unlocks || [])
      .forEach(item => {
        const entry = document.createElement("li");
        entry.textContent = item;
        unlockedList.appendChild(entry);
      });

    if (unlockedList.children.length) {
      panel.appendChild(unlockedList);
    }

    const nextInfo = document.createElement("p");
    nextInfo.className = "coming-soon";

    if (nextLevel) {
      nextInfo.textContent =
        `🌱 Következő szint: ${nextLevel.name} – még ${Math.max(0, nextLevel.trustRequired - care.trust)} bizalom szükséges.`;
    } else {
      nextInfo.textContent =
        "🌟 Elérted a legmagasabb kapcsolat-szintet! Különleges kapcsolat alakult ki köztetek.";
    }

    panel.appendChild(nextInfo);
  } catch (error) {
    console.error("Szintfeloldás betöltési hiba:", error);
  }

  const activities = document.createElement("p");
  activities.textContent = `Közös tevékenységek: ${care.activitiesCompleted}`;
  panel.appendChild(activities);

  const feedButton = document.createElement("button");
  feedButton.type = "button";
  feedButton.className = "care-animal-card";
  feedButton.textContent = "🍽️ Virtuális etetés";
  feedButton.addEventListener("click", async () => {
    feedButton.disabled = true;
    feedButton.textContent = "Ételek betöltése...";

    try {
      const response = await fetch("data/care/foods.json");
      if (!response.ok) throw new Error("Az étellista nem tölthető be.");

      const data = await response.json();

      if (!window.VadlesoInventory || !await window.VadlesoInventory.load()) {
        throw new Error("A játékos élelmiszerkészlete nem érhető el.");
      }

      const speciesId = animal.speciesId || animal.id;
      const foods = (data.foods || []).filter(food =>
        Array.isArray(food.species) && food.species.includes(speciesId)
      );

      const oldChoices = panel.querySelector(".care-food-choices");
      oldChoices?.remove();

      const choices = document.createElement("div");
      choices.className = "care-food-choices";

      if (!foods.length) {
        choices.textContent = "Ehhez a fajhoz még készülnek a virtuális táplálékok.";
      } else {
        const heading = document.createElement("h3");
        heading.textContent = "Válassz táplálékot!";
        choices.appendChild(heading);

        foods.forEach(food => {
          const foodButton = document.createElement("button");
          foodButton.type = "button";
          foodButton.className = "care-animal-card";

          const quantity = window.VadlesoInventory.getQuantity(food.id);
          foodButton.textContent = `${food.icon} ${food.name} – készlet: ${quantity}`;
          foodButton.disabled = quantity < 1;

          foodButton.addEventListener("click", async () => {
            const used = window.VadlesoInventory.use(food.id, 1);

            if (!used.success) {
              foodButton.disabled = true;
              foodButton.textContent = `${food.icon} ${food.name} – nincs készleten`;
              return;
            }

            const result = this.addTrust(animalId, 5);

            if (!result.success) {
              window.VadlesoInventory.add(food.id, 1);
              return;
            }

            if (window.VadlesoMissions) {
              await window.VadlesoMissions.recordProgress("care");
            }

            await this.showProfile(animalId);

            const feedback = document.createElement("p");
            feedback.className = "coming-soon";
            const speciesId = animal.speciesId || animal.id;

            const reactions = {
              "red-fox": {
                reaction: "🦊 A róka kíváncsian megszagolja, majd elfogadja a felkínált táplálékot.",
                fact: "A vörös róka mindenevő: étrendjében kisemlősök, rovarok és gyümölcsök is szerepelhetnek."
              },
              "hedgehog": {
                reaction: "🦔 A sün óvatosan körbeszimatolja a táplálékot.",
                fact: "A sünök főként gerinctelen állatokat, például rovarokat és férgeket fogyasztanak."
              },
              "otter": {
                reaction: "🦦 A vidra játékosan vizsgálja meg a virtuális táplálékot.",
                fact: "A vidrák kiváló úszók, és sok fajuk étrendjében fontos szerepet játszanak a halak."
              },
              "rana-dalmatina": {
                reaction: "🐸 Az erdei béka gyors mozdulattal kapja el a virtuális rovart.",
                fact: "Az erdei béka hosszú, erős hátsó lábaival nagyokat tud ugrani."
              }
            };

            const animalReaction = reactions[speciesId] || {
              reaction: "🌿 Az állat kíváncsian megvizsgálja a virtuális táplálékot.",
              fact: "Minden állatnak megvannak a saját táplálkozási szokásai."
            };

            feedback.textContent =
              `${animalReaction.reaction} ${name} virtuális táplálékot kapott. +${result.trustAdded} bizalom`;

            const fact = document.createElement("p");
            fact.textContent = `📖 Tudtad? ${animalReaction.fact}`;
            feedback.appendChild(fact);

            if (result.leveledUp) {
              const levelMessage = document.createElement("h3");
              const levelNames = [
                "Ismerkedés",
                "Kezdődő bizalom",
                "Barátság",
                "Erős kötődés",
                "Különleges kapcsolat"
              ];
              levelMessage.textContent =
                `🎉 Új szint! ${name} elérte a ${result.level}. szintet: ${levelNames[result.level - 1]}!`;
              feedback.appendChild(levelMessage);
            }

            document.getElementById("care-animal-profile")?.appendChild(feedback);
          });

          choices.appendChild(foodButton);
        });
      }

      panel.insertBefore(choices, activityTitle);
      feedButton.textContent = "🍽️ Virtuális etetés";
      feedButton.disabled = false;
    } catch (error) {
      feedButton.textContent = "Nem sikerült betölteni az ételeket. Próbáld újra!";
      feedButton.disabled = false;
      console.error(error);
    }
  });
  panel.appendChild(feedButton);

  const playButton = document.createElement("button");
  playButton.type = "button";
  playButton.className = "care-animal-card";
  playButton.textContent = "🎾 Saját játék indítása";

  playButton.addEventListener("click", async () => {
    try {
      const response = await fetch("data/care/animal-games.json");
      if (!response.ok) throw new Error("A játéklista nem tölthető be.");

      const data = await response.json();
      const speciesId = animal.speciesId || animal.id;
      const game = data.games.find(item => item.species === speciesId)
        || data.games.find(item => item.species === "default");

      const oldGame = panel.querySelector(".care-game-panel");
      oldGame?.remove();

      const gamePanel = document.createElement("div");
      gamePanel.className = "care-game-panel";
      gamePanel.style.cssText = "padding:15px;margin:12px 0;border-radius:15px;background:#dce8c9;color:#29432e;";

      const heading = document.createElement("h3");
      heading.textContent = `${game.icon} ${game.name}`;
      gamePanel.appendChild(heading);

      const description = document.createElement("p");
      description.textContent = game.description;
      gamePanel.appendChild(description);

      const questions = {
        "fox-scent-trail": {
          question: "Melyik érzékszervére támaszkodik különösen a róka a szagnyomok követésekor?",
          answers: ["Szaglására", "Hallására", "Tapintására"],
          correct: 0
        },
        "hedgehog-search": {
          question: "Melyik lehet a sün természetes táplálékának része?",
          answers: ["Rovarok", "Tengeri moszat", "Nagy halak"],
          correct: 0
        },
        "otter-water-play": {
          question: "Melyik állatcsoporthoz tartozik a vidra?",
          answers: ["Rágcsálók", "Menyétfélék", "Macskafélék"],
          correct: 1
        },
        "frog-jump-trail": {
          question: "Mi segíti az erdei békát a nagy ugrásokban?",
          answers: [
            "Hosszú, erős hátsó lábai",
            "A szárnyai",
            "A hosszú farka"
          ],
          correct: 0
        },
        "general-nature-game": {
          question: "Mire figyeljünk természetjárás közben?",
          answers: ["Az élővilág nyugalmára", "Az állatok üldözésére", "A fészkek megzavarására"],
          correct: 0
        }
      };

      const task = questions[game.id] || questions["general-nature-game"];
      const question = document.createElement("p");
      question.textContent = task.question;
      gamePanel.appendChild(question);

      task.answers.forEach((answer, index) => {
        const answerButton = document.createElement("button");
        answerButton.type = "button";
        answerButton.className = "care-animal-card";
        answerButton.textContent = answer;
        answerButton.addEventListener("click", async () => {
          gamePanel.querySelectorAll("button").forEach(button => button.disabled = true);

          const feedback = document.createElement("p");
          if (index === task.correct) {
            const result = this.addTrust(animalId, 8);
            if (result.success && window.VadlesoMissions) {
              await window.VadlesoMissions.recordProgress("care");
            }
            if (result.success) {
              feedback.textContent = `✨ Ügyes! Sikeresen teljesítetted a játékot. +${result.trustAdded} bizalom`;

              if (result.leveledUp) {
                const levelMessage = document.createElement("strong");
                const levelNames = [
                  "Ismerkedés",
                  "Kezdődő bizalom",
                  "Barátság",
                  "Erős kötődés",
                  "Különleges kapcsolat"
                ];
                levelMessage.style.display = "block";
                levelMessage.textContent =
                  `🎉 Új szint! Az állat elérte a ${result.level}. szintet: ${levelNames[result.level - 1]}!`;
                feedback.appendChild(levelMessage);
              }
            } else {
              feedback.textContent = result.message;
            }
          } else {
            feedback.textContent = "🌿 Ez most nem sikerült. Figyeld meg újra a kérdést!";
            const retry = document.createElement("button");
            retry.type = "button";
            retry.textContent = "Újrapróbálom";
            retry.className = "care-animal-card";
            retry.addEventListener("click", async () => {
              await this.showProfile(animalId);
            });
            gamePanel.appendChild(retry);
          }
          gamePanel.appendChild(feedback);
        });
        gamePanel.appendChild(answerButton);
      });

      panel.appendChild(gamePanel);
      gamePanel.scrollIntoView({ behavior: "smooth", block: "nearest" });
    } catch (error) {
      console.error(error);
      playButton.textContent = "A játék nem tölthető be. Próbáld újra!";
    }
  });

  panel.appendChild(playButton);

  const activityTitle = document.createElement("h3");
  activityTitle.textContent = "🌿 Mit szeretnél együtt csinálni?";
  panel.appendChild(activityTitle);

  let activityList = [];

  try {
    const response = await fetch("data/care/activities.json");
    if (!response.ok) throw new Error("A tevékenységek nem tölthetők be.");

    const data = await response.json();
    const speciesId = animal.speciesId || animal.id;
    const allowedIds =
      data.speciesActivities?.[speciesId] ||
      data.speciesActivities?.default ||
      [];

    activityList = (data.activities || [])
      .filter(activity => allowedIds.includes(activity.id))
      .map(activity => ({
        ...activity,
        reward: activity.trustReward,
        message: activity.description,
        name: `${activity.icon || "🌿"} ${activity.name}`
      }));
  } catch (error) {
    console.error("Tevékenységbetöltési hiba:", error);
    const warning = document.createElement("p");
    warning.textContent = "A tevékenységek most nem tölthetők be.";
    panel.appendChild(warning);
  }

  activityList.forEach(activity => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = activity.name;
    button.className = "care-animal-card";
    button.style.margin = "6px 0";

    button.addEventListener("click", async () => {
      const result = this.addTrust(animalId, activity.reward);
      if (!result.success) {
        const currentPanel = document.getElementById("care-animal-profile");
        const notice = document.createElement("p");
        notice.className = "coming-soon";
        notice.textContent = result.message;
        currentPanel?.appendChild(notice);
        return;
      }

      if (window.VadlesoMissions) {
        const eventType = activity.id === "observe" ? "observe" : "care";
        await window.VadlesoMissions.recordProgress(eventType);
      }

      await this.showProfile(animalId);

      const currentPanel = document.getElementById("care-animal-profile");
      const feedback = document.createElement("div");
      feedback.className = "care-game-panel";
      feedback.style.cssText = "padding:15px;margin:12px 0;border-radius:15px;background:#dce8c9;color:#29432e;";

      if (activity.id === "talk") {
        try {
          const response = await fetch("data/care/dialogues.json");
          if (!response.ok) throw new Error("A beszélgetések nem tölthetők be.");

          const data = await response.json();
          const speciesId = animal.speciesId || animal.id;

          const dialogue =
            data[speciesId] ||
            data.dialogues?.find(item => item.species === speciesId) ||
            data.dialogues?.find(item => item.species === "default") ||
            data.default;

          if (!dialogue) {
            throw new Error("Ehhez az állathoz még nincs párbeszéd.");
          }

          const current = this.getProfile(animalId);
          const levels = dialogue.levels || dialogue.dialogues || [];

          const level = [...levels]
            .filter(item => item.trust <= current.care.trust)
            .sort((a, b) => b.trust - a.trust)[0] ||
            levels[0] ||
            { text: "Örülök, hogy együtt fedezzük fel a természetet!" };

          const personality = document.createElement("p");
          personality.textContent = `🌿 Személyiség: ${dialogue.personality || "Kíváncsi természetjáró"}`;
          feedback.appendChild(personality);

          const speech = document.createElement("p");
          speech.textContent = `💬 ${level.text}`;
          feedback.appendChild(speech);

          const facts = dialogue.facts || [];
          if (facts.length) {
            const fact = document.createElement("p");
            const selected = facts[
              Math.floor(Math.random() * facts.length)
            ];
            fact.textContent = `📖 Tudtad? ${selected}`;
            feedback.appendChild(fact);
          }
        } catch (error) {
          console.error(error);
          feedback.textContent = "A beszélgetés most nem tölthető be.";
        }
      } else {
        feedback.textContent = `✨ ${activity.message} +${result.trustAdded} bizalom`;
      }

      if (result.leveledUp) {
        const levelNames = [
          "Ismerkedés",
          "Kezdődő bizalom",
          "Barátság",
          "Erős kötődés",
          "Különleges kapcsolat"
        ];

        const levelMessage = document.createElement("h3");
        levelMessage.textContent =
          `🎉 Új szint! Az állat elérte a ${result.level}. szintet: ${levelNames[result.level - 1]}!`;
        feedback.appendChild(levelMessage);
      }

      currentPanel?.appendChild(feedback);
    });

    panel.appendChild(button);
  });

  const note = document.createElement("p");
  note.className = "coming-soon";
  note.textContent = "A közös élményekkel egyre erősebb kapcsolatot építhettek.";
  panel.appendChild(note);
};

console.log("Vadleső állatprofilok betöltve.");
