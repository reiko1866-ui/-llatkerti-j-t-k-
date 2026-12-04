(function () {
  const journeys = [
    {
      id: "vulpes-vulpes",
      name: "Róka",
      icon: "🦊",
      start: "Az erdei magaslesről jelentették, hogy rókát láttak észak felé. Induljunk a nyomában!",
      stages: [
        {
          clue: "A nedves földön apró mancsnyomokat találsz. Melyik állaté lehet?",
          direction: "A nyomok észak felé vezetnek, az erdei tisztás irányába.",
          task: {
            question: "Milyen a róka jellegzetes lábnyoma?",
            answers: ["Öt hosszú ujj", "Négy ujj és karmok nyoma", "Patanyom"],
            correctAnswer: 1,
            explanation: "A róka mancsnyoma általában négy ujjat és karmok nyomát mutatja."
          }
        },
        {
          clue: "A bokrok mellett vörös szőrszálakat találsz. Melyik érzékszervére támaszkodik különösen a róka vadászat közben?",
          direction: "A tisztás szélénél halk neszezést hallasz. Lassan közelíts!",
          task: {
            question: "Melyik érzéke különösen fontos a zsákmány felkutatásához?",
            answers: ["Hallása", "Ízlelése", "Tapintása"],
            correctAnswer: 0,
            explanation: "A róka kiváló hallásával a hó vagy a fű alatt mozgó kisállatokat is észreveheti."
          }
        }
      ]
    },
    {
      id: "capreolus-capreolus",
      name: "Őz",
      icon: "🦌",
      start: "A mező széléről érkezett a hír: egy őzet láttak a bokros részen. Keressük meg a nyomait!",
      stages: [
        {
          clue: "A puha talajban két részre osztott patanyomot találsz. Melyik állatra utal?",
          direction: "A nyomok a mező keleti bokorsávja felé vezetnek.",
          task: {
            question: "Melyik állat hagy ilyen páros patanyomot?",
            answers: ["Őz", "Róka", "Mókus"],
            correctAnswer: 0,
            explanation: "Az őz párosujjú patás, ezért jellegzetes hasított patanyomot hagy."
          }
        },
        {
          clue: "Friss rágásnyomokat találsz egy fiatal bokron. Mit fogyaszt szívesen az őz?",
          direction: "A bokros rész után a tisztás peremén érdemes figyelni.",
          task: {
            question: "Mi tartozik az őz természetes táplálékához?",
            answers: ["Kisebb emlősök", "Hajtások és levelek", "Halak"],
            correctAnswer: 1,
            explanation: "Az őz növényevő, többek között leveleket, hajtásokat és rügyeket fogyaszt."
          }
        }
      ]
    },
    {
      id: "sciurus-vulgaris",
      name: "Mókus",
      icon: "🐿️",
      start: "Az erdei megfigyelőpontnál mozgást láttak a fák koronájában. Egy mókus lehet a közelben!",
      stages: [
        {
          clue: "Egy tobozon apró rágásnyomokat találsz. Ki hagyhatta?",
          direction: "A nyomok a magasabb, öreg fák felé vezetnek.",
          task: {
            question: "Melyik állat bontogatja gyakran a tobozokat?",
            answers: ["Mókus", "Őz", "Béka"],
            correctAnswer: 0,
            explanation: "A mókus ügyesen bontja fel a tobozokat, hogy hozzáférjen a magokhoz."
          }
        },
        {
          clue: "A fa törzsén karmolásnyomokat látsz. Hogyan közlekedik a mókus?",
          direction: "Nézz fel a közeli ágakra, ott lehet a következő nyom.",
          task: {
            question: "Mi segíti a mókust a fákon való mozgásban?",
            answers: ["Úszóhártyás láb", "Éles karmok és erős végtagok", "Szárnyak"],
            correctAnswer: 1,
            explanation: "Éles karmai és erős hátsó lábai segítik a mászásban és az ugrásban."
          }
        }
      ]
    },
    {
      id: "rana-dalmatina",
      name: "Erdei béka",
      icon: "🐸",
      start: "A patakparti megfigyelőhelyen békaugrást észleltek. Figyeljük meg, milyen béka élhet itt!",
      stages: [
        {
          clue: "A nedves avarban egy békát ábrázoló nyomjelzést találsz. Milyen környezet kedvez az erdei békának?",
          direction: "A nyomok a párás, növényzettel borított erdőszél felé mutatnak.",
          task: {
            question: "Hol találkozhatunk gyakran erdei békával?",
            answers: ["Száraz homokdűnén", "Nedves erdőkben és tisztásokon", "Nyílt tengeren"],
            correctAnswer: 1,
            explanation: "Az erdei béka nedves erdei élőhelyeken és azok környékén fordul elő."
          }
        },
        {
          clue: "A víz közeléből halk brekegést hallasz. Miért fontos a békák számára a nedvesség?",
          direction: "A hang irányában, a vízpart növényzete mellett keresd a békát.",
          task: {
            question: "Miért fontos a nedves környezet a kétéltűeknek?",
            answers: ["Bőrükön keresztül is lélegeznek", "Soha nem isznak vizet", "Csak a napfényre van szükségük"],
            correctAnswer: 0,
            explanation: "A kétéltűek érzékeny bőre a megfelelő nedvességet igényli, és a bőrlégzésben is szerepet játszik."
          }
        }
      ]
    }
  ];

  let current = null;
  let stageIndex = 0;
  let panel = null;

  function makeButton(label, action) {
    const button = document.createElement("button");
    button.textContent = label;
    button.style.cssText =
      "display:block;width:100%;margin:10px 0;padding:14px;" +
      "border:2px solid #d5c69c;border-radius:12px;" +
      "background:#f3d99e;color:#29452d;font-size:16px;font-weight:bold;";
    button.addEventListener("click", action);
    return button;
  }

  function getPanel() {
    if (panel) return panel;

    const explore = document.getElementById("explore-view");
    if (!explore) return null;

    panel = document.createElement("section");
    panel.id = "trail-test-panel";
    panel.style.cssText =
      "margin:18px 0;padding:18px;border:2px solid #b9c98d;" +
      "border-radius:18px;background:#244832;color:#fff4d5;" +
      "text-align:center;";

    explore.insertBefore(panel, explore.firstChild);
    return panel;
  }

  function heading(text) {
    const h = document.createElement("h2");
    h.textContent = text;
    panel.appendChild(h);
  }

  function paragraph(text) {
    const p = document.createElement("p");
    p.textContent = text;
    p.style.cssText = "line-height:1.6;margin:14px 0;";
    panel.appendChild(p);
  }

  function showMenu() {
    const p = getPanel();
    if (!p) return;

    p.replaceChildren();
    heading("🧭 GPS nélküli próbakalandok");
    paragraph("Válassz egy állatot! A tesztben a GPS-állomásokat gombok helyettesítik. A valódi gyűjteményed nem változik.");

    journeys.forEach(journey => {
      p.appendChild(makeButton(
        journey.icon + " " + journey.name + " kaland indítása",
        () => startJourney(journey)
      ));
    });

    p.appendChild(makeButton("📋 Teljesített tesztkalandok", showCompleted));
  }

  function startJourney(journey) {
    current = journey;
    stageIndex = 0;
    showIntro();
  }

  function showIntro() {
    panel.replaceChildren();
    heading(current.icon + " " + current.name + " nyomában");
    paragraph(current.start);
    paragraph("Ez egy próbakaland. A következő állomásokat most otthonról is végigjárhatod.");
    panel.appendChild(makeButton("🌿 Elindulok a nyomok után", showClue));
    panel.appendChild(makeButton("← Vissza a kalandokhoz", showMenu));
  }

  function showClue() {
    const stage = current.stages[stageIndex];
    panel.replaceChildren();
    heading("🔎 " + current.name + " – " + (stageIndex + 1) + ". állomás");
    paragraph(stage.clue);
    panel.appendChild(makeButton("🧩 Nyom azonosítása és feladat", startTask));
  }

  function startTask() {
    const stage = current.stages[stageIndex];

    if (!window.VadlesoMinigames) {
      paragraph("A meglévő minijáték-motor nem érhető el.");
      return;
    }

    const types = {
      "vulpes-vulpes": ["tracks", "match"],
      "capreolus-capreolus": ["tracks", "habitat"],
      "sciurus-vulgaris": ["memory", "match"],
      "rana-dalmatina": ["habitat", "quiz"]
    };
    const gameType = (types[current.id] || ["quiz", "tracks"])[stageIndex];
    const started = window.VadlesoMinigames.start(
      stage.task,
      success => {
        if (!success) return;
        showDirection();
      },
      panel,
      gameType
    );

    if (!started) paragraph("A feladatot nem sikerült elindítani.");
  }

  function showDirection() {
    const stage = current.stages[stageIndex];
    panel.replaceChildren();
    heading("✨ Sikeres feladat!");
    paragraph(stage.direction);

    if (stageIndex < current.stages.length - 1) {
      panel.appendChild(makeButton("🧭 Tovább a következő nyomhoz", () => {
        stageIndex++;
        showClue();
      }));
    } else {
      paragraph("Már nagyon közel jársz! A következő állomáson megpillanthatod az állatot.");
      panel.appendChild(makeButton("👀 Megérkeztem – megfigyelem az állatot", completeJourney));
    }
  }

  function completeJourney() {
    let completed = [];
    try {
      completed = JSON.parse(
        localStorage.getItem("vadlesoTrailTestDiscoveries") || "[]"
      );
    } catch (error) {
      completed = [];
    }

    if (!completed.some(item => item.id === current.id)) {
      completed.push({
        id: current.id,
        name: current.name,
        icon: current.icon,
        completedAt: new Date().toISOString(),
        testMode: true
      });

      localStorage.setItem(
        "vadlesoTrailTestDiscoveries",
        JSON.stringify(completed)
      );
    }

    panel.replaceChildren();
    heading("🎉 Sikeres megfigyelés!");
    paragraph("Megfigyelted: " + current.icon + " " + current.name);
    paragraph("A próbakaland teljesült. Az eredmény a külön tesztlistába került, nem a valódi állatgyűjteménybe.");
    panel.appendChild(makeButton("Másik kaland kipróbálása", showMenu));
    panel.appendChild(makeButton("Tesztlista megtekintése", showCompleted));
  }

  function showCompleted() {
    let completed = [];
    try {
      completed = JSON.parse(
        localStorage.getItem("vadlesoTrailTestDiscoveries") || "[]"
      );
    } catch (error) {
      completed = [];
    }

    panel.replaceChildren();
    heading("📋 Teljesített próbakalandok");

    if (!completed.length) {
      paragraph("Még egyetlen próbakalandot sem teljesítettél.");
    } else {
      completed.forEach(item => {
        paragraph(item.icon + " " + item.name + " – teljesítve");
      });
    }

    panel.appendChild(makeButton("← Vissza a kalandokhoz", showMenu));
    panel.appendChild(makeButton("Tesztlista törlése", () => {
      if (confirm("Biztosan törlöd a próbakalandok eredményeit?")) {
        localStorage.removeItem("vadlesoTrailTestDiscoveries");
        showCompleted();
      }
    }));
  }

  function init() {
    if (!document.getElementById("explore-view")) return;
    showMenu();
    console.log("Vadleső: négy GPS nélküli próbakaland betöltve.");
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
