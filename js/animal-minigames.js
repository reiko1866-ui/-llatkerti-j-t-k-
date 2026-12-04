(function () {
  const $ = (tag, cls, text) => {
    const el = document.createElement(tag);
    if (cls) el.className = cls;
    if (text !== undefined) el.textContent = text;
    return el;
  };

  function getGroup(animal) {
    const value = String(animal.taxonomy?.class || "").toLowerCase();
    if (value.includes("madár")) return "bird";
    if (value.includes("hal")) return "fish";
    if (value.includes("kétéltű")) return "amphibian";
    if (value.includes("hüllő")) return "reptile";
    if (value.includes("rovar")) return "insect";
    return "mammal";
  }

  function hash(value) {
    let h = 0;
    for (const c of value) h = (h * 31 + c.charCodeAt(0)) >>> 0;
    return h;
  }

  const groups = {
    bird: {
      habitat: "Fák, bokrok, nyílt területek vagy vizes élőhelyek",
      clue: "Tollak és madárhangok",
      action: "Távolról, csendben figyelem a madarat",
      wrong: "Megközelítem és megzavarom a fészket"
    },
    fish: {
      habitat: "Folyó, tó vagy más vízi élőhely",
      clue: "Pikkelyek és vízben hagyott mozgásnyomok",
      action: "A partról, a víz élővilágát nem zavarva figyelek",
      wrong: "Megpróbálom kifogni az állatot"
    },
    amphibian: {
      habitat: "Vizes élőhely és annak nedves környezete",
      clue: "Nedves bőr és vízparti jelenlét",
      action: "Nedves élőhelyén, érintés nélkül figyelem",
      wrong: "Megfogom és elviszem az állatot"
    },
    reptile: {
      habitat: "Napfényes, búvóhelyekben gazdag szárazföldi terület",
      clue: "Kúszásnyomok és napozóhelyek",
      action: "Biztonságos távolságból figyelem",
      wrong: "Megpróbálom kézbe venni"
    },
    insect: {
      habitat: "Virágos rét és növényekben gazdag terület",
      clue: "Szárnyak, apró lábnyomok és növényi nyomok",
      action: "Nem taposom le a növényeket, és távolról figyelek",
      wrong: "Megfogom vagy megsértem az állatot"
    },
    mammal: {
      habitat: "Erdő, mező vagy megfelelő búvóhelyet kínáló terület",
      clue: "Lábnyomok, szőr vagy táplálkozási nyomok",
      action: "Csendben megfigyelem a nyomokat",
      wrong: "Üldözni kezdem az állatot"
    }
  };

  const types = ["habitat", "memory", "tracks", "behavior", "route"];

  function makeTask(animal, type) {
    const name = animal.names?.hu || animal.name || animal.species || animal.id;
    const group = getGroup(animal);
    const info = groups[group];

    if (type === "habitat") {
      return {
        title: "🏞️ Élőhelykereső",
        question: `Milyen környezetben érdemes megfigyelni a következő állatot: ${name}?`,
        answers: [
          { text: info.habitat, correct: true },
          { text: "Forgalmas, zajos városi úttest", correct: false },
          { text: "Az állat természetes élőhelyétől távoli, mesterséges hely", correct: false }
        ]
      };
    }

    if (type === "tracks") {
      return {
        title: "🔎 Nyomfelismerő",
        question: `Milyen jelek segíthetnek a ${name} jelenlétének felismerésében?`,
        answers: [
          { text: info.clue, correct: true },
          { text: "Műanyag hulladék és emberi lábnyomok", correct: false },
          { text: "Kizárólag letört faágak", correct: false }
        ]
      };
    }

    if (type === "behavior") {
      return {
        title: "🌿 Természetőr",
        question: `Hogyan figyeld meg helyesen a(z) ${name} egyedét?`,
        answers: [
          { text: info.action, correct: true },
          { text: info.wrong, correct: false },
          { text: "Hangos zajjal próbálom előcsalogatni", correct: false }
        ]
      };
    }

    if (type === "route") {
      return {
        title: "🧭 Élőhelyi útvonal",
        question: `Melyik útvonal vezet a(z) ${name} megfelelő megfigyelési helyéhez?`,
        answers: [
          { text: "Az élőhely természetes szélén, csendesen haladok", correct: true },
          { text: "Átvágok a növényzeten és a búvóhelyeken", correct: false },
          { text: "Zajosan közelítek az állat feltételezett rejtekhelyéhez", correct: false }
        ]
      };
    }

    const patterns = [
      ["🍃", "🐾", "🌳"],
      ["💧", "🌿", "🪶"],
      ["🌼", "🦋", "🍀"]
    ];
    const pattern = patterns[hash(animal.id || name) % patterns.length];
    const wrong1 = [pattern[1], pattern[0], pattern[2]];
    const wrong2 = [pattern[2], pattern[1], pattern[0]];

    return {
      title: "🧠 Természeti memória",
      question: `Jegyezd meg a ${name} megfigyelési jeleinek sorrendjét!`,
      memory: pattern,
      answers: [
        { text: pattern.join("  "), correct: true },
        { text: wrong1.join("  "), correct: false },
        { text: wrong2.join("  "), correct: false }
      ]
    };
  }

  function start(animal, panel, onSuccess) {
    const old = panel.querySelector(".care-game-panel");
    old?.remove();

    const id = animal.speciesId || animal.id;
    const name = animal.names?.hu || animal.name || id;
    const type = types[hash(id) % types.length];
    const task = makeTask(animal, type);

    const box = $("div", "care-game-panel");
    box.style.cssText = "padding:16px;margin:12px 0;border-radius:15px;background:#dce8c9;color:#29432e;";
    box.appendChild($("h3", "", `${task.title} – ${name}`));

    const description = $("p", "", task.question);
    box.appendChild(description);

    if (task.memory) {
      const display = $("div", "", task.memory.join("   "));
      display.style.cssText = "font-size:30px;text-align:center;padding:18px;background:#fff;border-radius:12px;";
      box.appendChild(display);
      const instruction = $("p", "", "Jegyezd meg a sorrendet! A jelek hamarosan eltűnnek.");
      box.appendChild(instruction);

      const buttons = $("div");
      box.appendChild(buttons);
      const answerArea = $("div");
      box.appendChild(answerArea);

      setTimeout(() => {
        display.textContent = "❔   ❔   ❔";
        instruction.textContent = "Most válaszd ki a helyes sorrendet!";
        task.answers.forEach(answer => {
          const button = $("button", "care-animal-card", answer.text);
          button.type = "button";
          button.addEventListener("click", () => finish(answer.correct));
          answerArea.appendChild(button);
        });
      }, 1800);
    } else {
      const answers = [...task.answers].sort((a, b) => {
        return hash(id + a.text) - hash(id + b.text);
      });

      answers.forEach(answer => {
        const button = $("button", "care-animal-card", answer.text);
        button.type = "button";
        button.style.cssText = "display:block;width:100%;margin:8px 0;white-space:normal;";
        button.addEventListener("click", () => finish(answer.correct));
        box.appendChild(button);
      });
    }

    const feedback = $("p");
    feedback.setAttribute("aria-live", "polite");
    box.appendChild(feedback);
    panel.appendChild(box);
    box.scrollIntoView({ behavior: "smooth", block: "nearest" });

    let completed = false;

    function finish(correct) {
      if (completed) return;
      if (!correct) {
        feedback.textContent = "🌱 Nem egészen! Próbáld újra, és figyeld meg a részleteket.";
        return;
      }

      completed = true;
      box.querySelectorAll("button").forEach(button => button.disabled = true);
      feedback.textContent = "🌟 Sikeres megfigyelési kihívás!";

      Promise.resolve(onSuccess()).then(result => {
        if (result && result.success) {
          feedback.textContent = `🌟 Ügyes! +${result.trustAdded} bizalom és +25 XP.`;
          if (result.leveledUp) {
            feedback.textContent += ` Új bizalmi szint: ${result.level}!`;
          }
        } else if (result) {
          feedback.textContent = result.message || "A jutalom most nem adható hozzá.";
        }
      }).catch(error => {
        console.error("Mini-játék jutalmazási hiba:", error);
        feedback.textContent = "A játék sikerült, de a jutalmazás nem fejeződött be.";
      });
    }
  }

  window.VadlesoAnimalGames = { start };
})();
