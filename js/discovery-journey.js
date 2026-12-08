window.VadlesoJourney = {
  active: null,

  media: {
    "red-fox": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Red_fox_hunting.webm",
      title: "Red fox hunting",
      author: "Scarabinol",
      source: "https://commons.wikimedia.org/wiki/File:Red_fox_hunting.webm",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/"
    },
    "roe-deer": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Roe_deer_in_Birmenstorf.webm",
      title: "Roe deer in Birmenstorf",
      author: "Scarabinol",
      source: "https://commons.wikimedia.org/wiki/File:Roe_deer_in_Birmenstorf.webm",
      license: "CC BY-SA 4.0",
      licenseUrl: "https://creativecommons.org/licenses/by-sa/4.0/"
    },
    "red-squirrel": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Red_Squirrel_%28Sciurus_vulgaris%29.webm",
      title: "Red Squirrel (Sciurus vulgaris)",
      author: "Gailhampshire",
      source: "https://commons.wikimedia.org/wiki/File:Red_Squirrel_(Sciurus_vulgaris).webm",
      license: "CC BY 2.0",
      licenseUrl: "https://creativecommons.org/licenses/by/2.0/"
    },
    "rana-dalmatina": {
      url: "https://commons.wikimedia.org/wiki/Special:FilePath/Agile_frog_%28Rana_dalmatina%29_in_Romania.webm",
      title: "Agile frog in Romania",
      author: "Horia Varlan",
      source: "https://commons.wikimedia.org/wiki/File:Agile_frog_(Rana_dalmatina)_in_Romania.webm",
      license: "CC BY 2.0",
      licenseUrl: "https://creativecommons.org/licenses/by/2.0/"
    }
  },

  tasks: {
    "red-fox": [
      {
        title: "🦊 Első nyom – Lábnyomok",
        question: "Melyik nyom utal leginkább a rókára?",
        answers: [
          "Négy lábujj és karmok nyoma",
          "Patanyom",
          "Madarak háromujjú lábnyoma"
        ],
        correct: 0,
        explanation: "A róka mancsnyoma négy ujjat és karmok nyomát mutatja."
      },
      {
        title: "🦊 Második nyom – Táplálék",
        question: "Mivel táplálkozik a vörös róka?",
        answers: [
          "Kisebb emlősökkel, rovarokkal és gyümölcsökkel is",
          "Kizárólag fűvel",
          "Csak halakkal"
        ],
        correct: 0,
        explanation: "A róka mindenevő, változatos táplálékot fogyaszt."
      }
    ],

    "roe-deer": [
      {
        title: "🦌 Első nyom – Patanyom",
        question: "Milyen nyomot hagy az őz?",
        answers: [
          "Hasított patanyomot",
          "Mancsnyomot",
          "Háromujjú madárnyomot"
        ],
        correct: 0,
        explanation: "Az őz páros, hasított patanyomot hagy."
      },
      {
        title: "🦌 Második nyom – Táplálék",
        question: "Mit fogyaszt szívesen az őz?",
        answers: [
          "Lombot, hajtásokat és lágyszárú növényeket",
          "Kizárólag halakat",
          "Kizárólag rovarokat"
        ],
        correct: 0,
        explanation: "Az őz növényevő, tápláléka évszakonként változik."
      }
    ],

    "red-squirrel": [
      {
        title: "🐿️ Első nyom – Rágásnyom",
        question: "Melyik lehet a mókus jelenlétének jele?",
        answers: [
          "Megrágott toboz",
          "Nagy patanyom",
          "Sártól tiszta toll"
        ],
        correct: 0,
        explanation: "A mókus gyakran hagy rágásnyomokat a tobozokon."
      },
      {
        title: "🐿️ Második nyom – Élőhely",
        question: "Hol találkozhatunk gyakran mókussal?",
        answers: [
          "Fás, erdős területeken",
          "Nyílt tengeren",
          "Homoksivatagban"
        ],
        correct: 0,
        explanation: "A mókus fákhoz kötődő, ügyes mászó."
      }
    ],

    "rana-dalmatina": [
      {
        title: "🐸 Első nyom – Élőhely",
        question: "Milyen környezet kedvez az erdei békának?",
        answers: [
          "Nedves erdők és szaporodóhelyek közelében",
          "Száraz sivatagban",
          "Nyílt tengeren"
        ],
        correct: 0,
        explanation: "Az erdei béka nedves élőhelyekhez és szaporodóvizekhez kötődik."
      },
      {
        title: "🐸 Második nyom – Hang",
        question: "Miért fontos a békák hangja a szaporodási időszakban?",
        answers: [
          "A hímek így hívják a nőstényeket",
          "A táplálékukat keresik vele",
          "A fák növekedését segítik"
        ],
        correct: 0,
        explanation: "A békák hangja fontos szerepet játszik a párkeresésben."
      }
    ]
  },

  getPanel() {
    let panel = document.getElementById("discovery-notice");

    if (!panel) {
      panel = document.createElement("section");
      panel.id = "discovery-notice";

      const map = document.getElementById("map");
      if (map) map.insertAdjacentElement("afterend", panel);
    }

    panel.style.cssText =
      "margin:14px 0;padding:18px;border:2px solid #b9c98d;" +
      "border-radius:16px;background:#244a32;color:#fff4d5;" +
      "text-align:center;";

    return panel;
  },

  show(text) {
    const panel = this.getPanel();
    panel.replaceChildren();

    const message = document.createElement("p");
    message.textContent = text;
    panel.appendChild(message);
  },

  getStartError(place) {
    if (!place || typeof place !== "object") {
      return "Nem sikerült betölteni a felfedezőhely adatait. Próbáld újra.";
    }

    const speciesId = place.speciesId;
    const tasks = this.tasks[speciesId];

    if (!tasks || tasks.length < 2) {
      return "Ehhez az állathoz még nincs elkészítve mindkét nyomfeladat.";
    }

    const stages = Array.isArray(place.stages)
      ? place.stages
      : [];

    if (stages.length < 2) {
      return "Ehhez a felfedezőhelyhez még nincs rögzítve mindkét GPS-nyomállomás.";
    }

    for (let i = 0; i < 2; i++) {
      const stage = stages[i];

      if (!stage) {
        return "Hiányzik a(z) " + (i + 1) + ". GPS-nyomállomás.";
      }

      const latitude = Number(stage.latitude);
      const longitude = Number(stage.longitude);

      if (
        stage.latitude === null ||
        stage.latitude === "" ||
        stage.longitude === null ||
        stage.longitude === "" ||
        !Number.isFinite(latitude) ||
        !Number.isFinite(longitude) ||
        latitude < -90 ||
        latitude > 90 ||
        longitude < -180 ||
        longitude > 180
      ) {
        return "A(z) " + (i + 1) + ". GPS-nyomállomás koordinátái hibásak. Ezt a felfedezést most nem indíthatjuk el.";
      }
    }

    return null;
  },

  start(place) {
    const error = this.getStartError(place);

    if (error) {
      this.active = null;
      this.show("⚠️ " + error);
      return false;
    }

    const speciesId = place.speciesId;
    const tasks = this.tasks[speciesId];
    const stages = place.stages;

    this.active = {
      place,
      speciesId,
      tasks,
      stages,
      stage: 0,
      stageUnlocked: false,
      solved: [false, false],
      lastPosition: null
    };

    this.showStage();
    return true;
  },

  showStage() {
    if (!this.active) return;

    const journey = this.active;
    const stage = journey.stages[journey.stage];
    const task = journey.tasks[journey.stage];

    const panel = this.getPanel();
    panel.replaceChildren();

    const title = document.createElement("h3");
    title.textContent = task.title;
    panel.appendChild(title);

    const distance = document.createElement("p");
    distance.textContent =
      journey.stage === 0
        ? "Első nyom – oldd meg a feladatot!"
        : "Második nyom – keresd meg a következő GPS-pontot!";
    panel.appendChild(distance);

    const current = window.VadlesoCurrentPosition;
    const positionIsUsable = current &&
      Number.isFinite(Number(current.latitude)) &&
      Number.isFinite(Number(current.longitude)) &&
      Number.isFinite(Number(current.accuracy)) &&
      Number(current.accuracy) <= 35 &&
      Number.isFinite(Number(current.timestamp)) &&
      Date.now() - Number(current.timestamp) >= 0 &&
      Date.now() - Number(current.timestamp) <= 60000;

    if (!positionIsUsable) {
      this.show("📍 Pontos, friss GPS-helyzetre várunk. Indítsd el a sétát, és várj a pontos helymeghatározásra!");
      return;
    }

    const meters = window.VadlesoDiscovery.distanceMeters(
      Number(current.latitude),
      Number(current.longitude),
      Number(stage.latitude),
      Number(stage.longitude)
    );

    if (meters > 35) {
      distance.textContent = journey.stage === 0
        ? "🧭 Az első nyomállomás " + Math.round(meters) + " méterre van. Sétálj oda a feladat megnyitásához!"
        : "🧭 A következő nyom " + Math.round(meters) + " méterre van. Sétálj tovább a GPS-pont felé!";
      return;
    }

    journey.stageUnlocked = true;

    const question = document.createElement("p");
    question.textContent = task.question;
    panel.appendChild(question);

    const feedback = document.createElement("p");
    feedback.setAttribute("aria-live", "polite");
    panel.appendChild(feedback);

    const finishTask = () => {
      if (journey.solved[journey.stage]) return;

      journey.solved[journey.stage] = true;
      feedback.textContent = task.explanation;

      const next = document.createElement("button");
      next.textContent =
        journey.stage === 0
          ? "🧭 Következő nyom keresése"
          : "🎬 Tovább az állatbemutatóhoz";

      next.style.cssText =
        "width:100%;padding:14px;margin-top:12px;" +
        "border:0;border-radius:10px;background:#dce8c9;" +
        "color:#263d2d;font-weight:bold;";

      next.addEventListener("click", () => {
        if (journey.stage === 0) {
          journey.stage = 1;
          journey.stageUnlocked = false;
          this.showStage();
        } else {
          this.showVideoStep();
        }
      });

      panel.appendChild(next);
      panel.querySelectorAll("button").forEach(button => {
        if (button !== next) button.disabled = true;
      });
    };

    if (journey.stage === 0) {
      const mode = document.createElement("p");
      mode.textContent = "🔎 NYOMNYOMOZÓ – válaszd ki a helyes megfejtést!";
      panel.appendChild(mode);

      task.answers.forEach((answer, index) => {
        const button = document.createElement("button");
        button.textContent = answer;
        button.style.cssText =
          "display:block;width:100%;padding:13px;margin:8px 0;" +
          "border:0;border-radius:10px;background:#f3d99e;" +
          "color:#29452d;font-weight:bold;";

        button.addEventListener("click", () => {
          if (index !== task.correct) {
            feedback.textContent =
              "Nem egészen. Próbáld újra, nem vesztetted el a haladást.";
            return;
          }
          finishTask();
        });

        panel.appendChild(button);
      });

    } else {
      const mode = document.createElement("p");
      mode.textContent =
        "🧠 MEMÓRIAPRÓBA – jegyezd meg a válaszokat! 4 másodperc múlva eltűnnek.";
      panel.appendChild(mode);

      const gameArea = document.createElement("div");
      gameArea.style.cssText =
        "display:grid;grid-template-columns:1fr 1fr;gap:10px;";
      panel.appendChild(gameArea);

      const shuffled = task.answers.map((answer, index) => ({
        answer,
        index
      }));

      for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
      }

      let memorizing = true;

      shuffled.forEach(item => {
        const card = document.createElement("button");
        card.textContent = item.answer;
        card.style.cssText =
          "min-height:75px;padding:12px;border:2px solid #8b9b75;" +
          "border-radius:12px;background:#e4edda;color:#29452d;" +
          "font-weight:bold;";

        card.addEventListener("click", () => {
          if (memorizing || journey.solved[journey.stage]) return;

          if (item.index === task.correct) {
            finishTask();
          } else {
            feedback.textContent =
              "Nem ez volt a helyes válasz. Új memóriakör indul!";

            memorizing = true;
            mode.textContent =
              "🧠 Jegyezd meg újra a válaszokat! 4 másodperced van.";

            gameArea.querySelectorAll("button").forEach((card, index) => {
              card.textContent = shuffled[index].answer;
            });

            setTimeout(() => {
              if (
                this.active !== journey ||
                !panel.isConnected ||
                journey.solved[journey.stage]
              ) return;

              memorizing = false;

              gameArea.querySelectorAll("button").forEach(card => {
                card.textContent = "❓";
              });

              mode.textContent =
                "🧠 Válaszd ki emlékezetből a helyes választ!";
            }, 4000);
          }
        });

        gameArea.appendChild(card);
      });

      setTimeout(() => {
        if (this.active !== journey || !panel.isConnected) return;

        memorizing = false;

        gameArea.querySelectorAll("button").forEach(card => {
          card.textContent = "❓";
        });

        mode.textContent =
          "🧠 Válaszd ki emlékezetből a helyes választ!";
      }, 4000);
    }

  },

  updatePosition(position) {
    const journey = this.active;

    if (!journey || journey.stageUnlocked || !position) {
      return;
    }

    const timestamp = Number(position.timestamp);
    const age = Date.now() - timestamp;

    if (
      !Number.isFinite(Number(position.latitude)) ||
      !Number.isFinite(Number(position.longitude)) ||
      !Number.isFinite(Number(position.accuracy)) ||
      Number(position.accuracy) > 35 ||
      !Number.isFinite(timestamp) ||
      age < 0 ||
      age > 60000
    ) {
      return;
    }

    const target = journey.stages[journey.stage];
    const distance = window.VadlesoDiscovery.distanceMeters(
      Number(position.latitude),
      Number(position.longitude),
      Number(target.latitude),
      Number(target.longitude)
    );

    if (distance <= 35) {
      journey.stageUnlocked = true;
      this.showStage();
    }
  },

  showVideoStep() {
    const journey = this.active;
    if (!journey) return;

    const panel = this.getPanel();
    panel.replaceChildren();

    const title = document.createElement("h3");
    title.textContent = "🎬 Állatbemutató";
    panel.appendChild(title);

    const media = this.media[journey.speciesId];
    const customUrl = journey.place.videoUrl;
    const videoUrl = customUrl || (media && media.url);

    if (!videoUrl) {
      this.show("Ehhez a fajhoz még nincs hozzárendelve bemutatóvideó.");
      return;
    }

    const video = document.createElement("video");
    video.controls = true;
    video.playsInline = true;
    video.preload = "metadata";
    video.src = videoUrl;
    video.style.cssText = "width:100%;border-radius:12px;background:#000;";
    panel.appendChild(video);

    if (media && !customUrl) {
      const credit = document.createElement("p");
      credit.style.cssText = "font-size:12px;opacity:.85;margin-top:10px;";
      credit.textContent =
        "Felvétel: " + media.title +
        " · Készítő: " + media.author +
        " · " + media.license + " · Wikimedia Commons";
      panel.appendChild(credit);

      const source = document.createElement("a");
      source.href = media.source;
      source.target = "_blank";
      source.rel = "noopener noreferrer";
      source.textContent = "Eredeti felvétel és forrás";
      source.style.cssText = "color:#f3d99e;display:inline-block;margin:5px;";
      panel.appendChild(source);

      const license = document.createElement("a");
      license.href = media.licenseUrl;
      license.target = "_blank";
      license.rel = "noopener noreferrer";
      license.textContent = "Licenc feltételei";
      license.style.cssText = "color:#f3d99e;display:inline-block;margin:5px;";
      panel.appendChild(license);
    }

    const feedback = document.createElement("p");
    feedback.setAttribute("aria-live", "polite");
    feedback.textContent = "Nézd végig a videót a kvíz megnyitásához.";
    panel.appendChild(feedback);

    const continueButton = document.createElement("button");
    continueButton.textContent = "Tovább a megfigyelési kvízhez";
    continueButton.disabled = true;
    continueButton.style.cssText =
      "width:100%;padding:14px;margin-top:12px;" +
      "border:0;border-radius:10px;background:#dce8c9;" +
      "color:#263d2d;font-weight:bold;";
    continueButton.addEventListener("click", () => {
      if (!continueButton.disabled) this.showFinalQuiz();
    });
    panel.appendChild(continueButton);

    video.addEventListener("ended", () => {
      feedback.textContent = "✅ Végignézted a bemutatót! Jöhet a kvíz.";
      continueButton.disabled = false;
    });

    video.addEventListener("error", () => {
      if (panel.querySelector("[data-video-fallback]")) return;

      feedback.textContent =
        "A videó nem indult el a beépített lejátszóban. Nyisd meg az eredeti felvételt, majd jelezd, ha megnézted.";

      const openLink = document.createElement("a");
      openLink.href = media && !customUrl ? media.source : videoUrl;
      openLink.target = "_blank";
      openLink.rel = "noopener noreferrer";
      openLink.textContent = "Videó megnyitása külön";
      openLink.dataset.videoFallback = "true";
      openLink.style.cssText = "display:block;color:#f3d99e;margin:12px;";
      panel.insertBefore(openLink, continueButton);

      const acknowledge = document.createElement("button");
      acknowledge.textContent = "Megnéztem a videót";
      acknowledge.style.cssText =
        "width:100%;padding:12px;border:0;border-radius:10px;" +
        "background:#dce8c9;color:#263d2d;font-weight:bold;";
      acknowledge.addEventListener("click", () => {
        feedback.textContent = "Köszönjük! Folytathatod a kvízzel.";
        continueButton.disabled = false;
        acknowledge.disabled = true;
      });
      panel.insertBefore(acknowledge, continueButton);
    });
  },

  showFinalQuiz() {
    const journey = this.active;
    if (!journey) return;

    const panel = this.getPanel();
    panel.replaceChildren();

    const questions = {
      "red-fox": {
        question: "Mit keresett a róka a felvételen?",
        answers: ["Rágcsálókat", "Vízinövényeket", "Rovarokat a fatörzsön"],
        correct: "Rágcsálókat"
      },
      "roe-deer": {
        question: "Mit csináltak az őzek a felvételen?",
        answers: ["Legeltek", "Fészket építettek", "A vízben úsztak"],
        correct: "Legeltek"
      },
      "red-squirrel": {
        question: "Milyen állat látható a Newborough-erdőben készült felvételen?",
        answers: ["Vörös mókus", "Róka", "Őz"],
        correct: "Vörös mókus"
      },
      "rana-dalmatina": {
        question: "Milyen virágok mellett pihent az erdei béka a felvételen?",
        answers: ["Ibolyák", "Napraforgók", "Pipacsok"],
        correct: "Ibolyák"
      }
    };

    const quiz = questions[journey.speciesId];

    if (!quiz) {
      this.show("Ehhez a fajhoz még nincs elkészítve a videóhoz kapcsolódó kvíz.");
      return;
    }

    const title = document.createElement("h3");
    title.textContent = "🔎 Videómegfigyelési kvíz";
    panel.appendChild(title);

    const question = document.createElement("p");
    question.textContent = quiz.question;
    panel.appendChild(question);

    const feedback = document.createElement("p");
    feedback.setAttribute("aria-live", "polite");
    panel.appendChild(feedback);

    const answers = quiz.answers.slice();

    for (let i = answers.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [answers[i], answers[j]] = [answers[j], answers[i]];
    }

    answers.forEach(answer => {
      const button = document.createElement("button");
      button.textContent = answer;
      button.style.cssText =
        "display:block;width:100%;padding:13px;margin:8px 0;" +
        "border:0;border-radius:10px;background:#f3d99e;" +
        "color:#29452d;font-weight:bold;";

      button.addEventListener("click", async () => {
        if (answer !== quiz.correct) {
          feedback.textContent = "Nem jó válasz. Figyeld meg újra a videót, és próbáld meg ismét!";
          return;
        }

        panel.querySelectorAll("button").forEach(item => {
          item.disabled = true;
        });
        feedback.textContent = "✨ Helyes válasz! Mentés...";

        try {
          const saved = await window.VadlesoNotice.saveDiscoveredAnimal(
            journey.speciesId,
            journey.place
          );

          if (!saved.success) {
            feedback.textContent = saved.message;
            panel.querySelectorAll("button").forEach(item => {
              item.disabled = false;
            });
            return;
          }

          const reward = await window.VadlesoNotice.giveReward(
            journey.place,
            journey.speciesId,
            !saved.alreadyOwned
          );

          feedback.textContent = "🎉 " + saved.message + " " + reward;
          this.active = null;
        } catch (error) {
          console.error("Felfedezés mentési hiba:", error);
          feedback.textContent = "A mentés nem sikerült. Próbáld újra!";
          panel.querySelectorAll("button").forEach(item => {
            item.disabled = false;
          });
        }
      });

      panel.appendChild(button);
    });
  }
};

console.log("Vadleső kétállomásos GPS-nyomkövető betöltve.");
