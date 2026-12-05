window.VadlesoJourney = {
  active: null,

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

  start(place) {
    const speciesId = place.speciesId;
    const tasks = this.tasks[speciesId];

    if (!tasks) {
      this.show("Ehhez az állathoz még nincs elkészítve a nyomfeladat.");
      return;
    }

    const stages = Array.isArray(place.stages)
      ? place.stages
      : [];

    if (
      stages.length < 2 ||
      !stages[0] ||
      !stages[1] ||
      !Number.isFinite(Number(stages[0].latitude)) ||
      !Number.isFinite(Number(stages[0].longitude)) ||
      !Number.isFinite(Number(stages[1].latitude)) ||
      !Number.isFinite(Number(stages[1].longitude))
    ) {
      this.show(
        "⚠️ Ehhez a felfedezőhelyhez még nincs beállítva a két valódi GPS-nyomállomás. A játék nem fog kitalált helyre irányítani."
      );
      return;
    }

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

    if (journey.stage === 1) {
      const current = window.VadlesoCurrentPosition;

      if (!current) {
        this.show("Várjuk a GPS-helyzetedet. Indítsd el a sétát!");
        return;
      }

      const meters = window.VadlesoDiscovery.distanceMeters(
        current.latitude,
        current.longitude,
        Number(stage.latitude),
        Number(stage.longitude)
      );

      if (meters > 35) {
        distance.textContent =
          "🧭 A következő nyom " + Math.round(meters) +
          " méterre van. Sétálj tovább a GPS-pont felé!";
        return;
      }

      journey.stageUnlocked = true;
    }

    const question = document.createElement("p");
    question.textContent = task.question;
    panel.appendChild(question);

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
      });

      panel.appendChild(button);
    });

    const feedback = document.createElement("p");
    feedback.setAttribute("aria-live", "polite");
    panel.appendChild(feedback);
  },

  updatePosition(position) {
    const journey = this.active;

    if (!journey || journey.stage !== 1 || journey.stageUnlocked) {
      return;
    }

    const target = journey.stages[1];

    const distance = window.VadlesoDiscovery.distanceMeters(
      position.latitude,
      position.longitude,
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

    const videoUrl = journey.place.videoUrl;

    if (videoUrl) {
      const video = document.createElement("video");
      video.controls = true;
      video.playsInline = true;
      video.preload = "metadata";
      video.src = videoUrl;
      video.style.cssText = "width:100%;border-radius:12px;";
      panel.appendChild(video);
    } else {
      const note = document.createElement("p");
      note.textContent =
        "A faj bemutatóvideójának felvétele még nincs hozzárendelve ehhez a felfedezőhelyhez.";
      panel.appendChild(note);
    }

    const continueButton = document.createElement("button");
    continueButton.textContent = "Tovább a megfigyelési kvízhez";
    continueButton.style.cssText =
      "width:100%;padding:14px;margin-top:12px;" +
      "border:0;border-radius:10px;background:#f3d99e;" +
      "color:#29452d;font-weight:bold;";

    continueButton.addEventListener("click", () => {
      this.showFinalQuiz();
    });

    panel.appendChild(continueButton);
  },

  showFinalQuiz() {
    const journey = this.active;
    if (!journey) return;

    const panel = this.getPanel();
    panel.replaceChildren();

    const questions = {
      "red-fox": {
        question: "Milyen életmódú állat a vörös róka?",
        answers: ["Mindenevő", "Kizárólag növényevő", "Kizárólag halevő"],
        correct: 0
      },
      "roe-deer": {
        question: "Mivel táplálkozik az őz?",
        answers: ["Növényekkel", "Kizárólag rovarokkal", "Hússal"],
        correct: 0
      },
      "red-squirrel": {
        question: "Melyik jellemző a mókusra?",
        answers: ["Ügyesen mászik a fákon", "Csak föld alatt él", "Vízben tölti az életét"],
        correct: 0
      },
      "rana-dalmatina": {
        question: "Melyik csoportba tartozik az erdei béka?",
        answers: ["Kétéltűek", "Emlősök", "Madarak"],
        correct: 0
      }
    };

    const quiz = questions[journey.speciesId];

    const title = document.createElement("h3");
    title.textContent = "🔎 Megfigyelési kvíz";
    panel.appendChild(title);

    const question = document.createElement("p");
    question.textContent = quiz.question;
    panel.appendChild(question);

    const feedback = document.createElement("p");
    panel.appendChild(feedback);

    quiz.answers.forEach((answer, index) => {
      const button = document.createElement("button");
      button.textContent = answer;
      button.style.cssText =
        "display:block;width:100%;padding:13px;margin:8px 0;" +
        "border:0;border-radius:10px;background:#f3d99e;" +
        "color:#29452d;font-weight:bold;";

      button.addEventListener("click", async () => {
        if (index !== quiz.correct) {
          feedback.textContent = "Nem jó válasz. Próbáld újra!";
          return;
        }

        button.disabled = true;
        feedback.textContent = "✨ Helyes válasz! Mentés...";

        const saved = await window.VadlesoNotice.saveDiscoveredAnimal(
          journey.speciesId,
          journey.place
        );

        if (!saved.success) {
          feedback.textContent = saved.message;
          button.disabled = false;
          return;
        }

        const reward = await window.VadlesoNotice.giveReward(
          journey.place,
          journey.speciesId
        );

        feedback.textContent =
          "🎉 " + saved.message + " " + reward;

        this.active = null;
      });

      panel.appendChild(button);
    });
  }
};

console.log("Vadleső kétállomásos GPS-nyomkövető betöltve.");
