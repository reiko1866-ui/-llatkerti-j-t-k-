/**
 * Vadleső — főmenü + Felfedezés menü (2026-12-08)
 *
 * Csak a főmenü és a Felfedezés-nézet menüjét érinti. A GPS-mag
 * (window.VadlesoWalk), a kalandlánc (discovery-journey.js), a térkép,
 * a mentések és a többi nézet érintetlen marad.
 *
 * Amit beköt:
 *  - Súgó panel a főmenüben (nincs külön súgó nézet a játékban).
 *  - Felfedezés menü 4 kártyája:
 *      Közeli állatok  -> a már futó iNaturalist fajkereső
 *                          (#local-wildlife-results) részéhez görget.
 *      Nyomfelismerés  -> a meglévő VadlesoAnimalGames "tracks"
 *                          feladata (eurázsiai hód, +25 XP).
 *      Hangfelismerés  -> NINCS ilyen funkció a játékban: "Hamarosan"
 *                          panelt nyit, nem talál ki működést.
 *      Mai küldetés    -> a meglévő Küldetések nézet.
 *  - Felfedező napló: a meglévő VadlesoProgression profiljából
 *    (XP, szint, cím, felfedezések, kvízek, minijátékok, jelvények).
 *    Érmrendszer nincs a játékban, ezért az érménél ezt írja ki,
 *    nem talál ki egyenleget.
 */
(function () {
  "use strict";

  function $(id) {
    return document.getElementById(id);
  }

  function showView(name) {
    if (typeof window.VadlesoShowView === "function") {
      window.VadlesoShowView(name);
    }
  }

  /* ---------- Súgó panel (főmenü) ---------- */

  function wireHelp() {
    var openButton = $("help-open-button");
    var panel = $("help-panel");
    var closeButton = $("help-close-button");
    if (!openButton || !panel || openButton.dataset.vadlesoWired) return;
    openButton.dataset.vadlesoWired = "true";

    openButton.addEventListener("click", function () {
      panel.classList.remove("hidden");
    });
    if (closeButton) {
      closeButton.addEventListener("click", function () {
        panel.classList.add("hidden");
      });
    }
    // Ha a játékos a súgó megnyitása után egy menükártyára
    // koppint, a panel ne maradjon nyitva a főmenübe visszatérve.
    document.querySelectorAll("#home-view .menu-card").forEach(function (card) {
      card.addEventListener("click", function () {
        panel.classList.add("hidden");
      });
    });
  }

  /* ---------- Felfedezés menü ---------- */

  function scrollToId(id) {
    var el = $(id);
    if (el) el.scrollIntoView({ behavior: "smooth", block: "start" });
    return !!el;
  }

  function openPanel(html) {
    var panel = $("explore-minigame-panel");
    if (!panel) return;
    panel.replaceChildren();
    var box = document.createElement("div");
    box.className = "explore-coming-soon";
    box.innerHTML = html;
    panel.appendChild(box);
    panel.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  function wireExploreCards() {
    var nearby = $("explore-card-nearby");
    if (nearby && !nearby.dataset.vadlesoWired) {
      nearby.dataset.vadlesoWired = "true";
      nearby.addEventListener("click", function () {
        // A fajkereső (local-wildlife.js) a Felfedezés-nézet
        // megnyitásakor már elindul; ide görgetünk hozzá.
        if (!scrollToId("local-wildlife-results")) {
          openPanel(
            "<h3>🐾 Közeli állatok</h3>" +
            "<p>A környék állatfajainak listája most nem érhető el. " +
            "A lista a Felfedezés-nézet megnyitásakor töltődik be " +
            "(iNaturalist adatok alapján).</p>"
          );
        }
      });
    }

    var tracks = $("explore-card-tracks");
    if (tracks && !tracks.dataset.vadlesoWired) {
      tracks.dataset.vadlesoWired = "true";
      tracks.addEventListener("click", function () {
        var panel = $("explore-minigame-panel");
        if (!panel) return;
        panel.replaceChildren();
        if (
          window.VadlesoAnimalGames &&
          typeof window.VadlesoAnimalGames.start === "function"
        ) {
          // A meglévő nyomfelismerő feladat. A játék a feladat
          // típusát az állat azonosítójából számolja ki, ezért
          // eurázsiai hódot használunk: ennél az azonosítónál
          // jön ki a "tracks" (Nyomfelismerő) típus.
          window.VadlesoAnimalGames.start(
            {
              id: "castor-fiber",
              names: { hu: "Eurázsiai hód" },
              taxonomy: { class: "Emlősök" }
            },
            panel,
            function () {
              // Jutalom: +25 XP. Nem adunk vissza értéket, hogy a
              // játék saját "Sikeres megfigyelési kihívás!"
              // visszajelzése megmaradjon.
              if (window.VadlesoProgression) {
                window.VadlesoProgression.awardMiniGame(
                  "nyomfelismeres", 25
                );
              }
            }
          );
          panel.scrollIntoView({ behavior: "smooth", block: "start" });
        } else {
          openPanel(
            "<h3>🔎 Nyomfelismerés</h3>" +
            "<p>A nyomfelismerő játék most nem érhető el. " +
            "Frissítsd az oldalt, és próbáld újra!</p>"
          );
        }
      });
    }

    var sounds = $("explore-card-sounds");
    if (sounds && !sounds.dataset.vadlesoWired) {
      sounds.dataset.vadlesoWired = "true";
      sounds.addEventListener("click", function () {
        openPanel(
          "<h3>🔊 Hangfelismerés</h3>" +
          "<p><strong>Hamarosan!</strong> A hangfelismerő játék még " +
          "nem készült el.</p>" +
          "<p>Így fog működni: meghallgatsz egy állathangot, és " +
          "kitalálod, melyik állat adta ki. Ehhez először állathang-" +
          "felvételekre lesz szükség.</p>"
        );
      });
    }

    var mission = $("explore-card-mission");
    if (mission && !mission.dataset.vadlesoWired) {
      mission.dataset.vadlesoWired = "true";
      mission.addEventListener("click", function () {
        showView("missions");
      });
    }

    document.querySelectorAll(".explore-spot").forEach(function (button) {
      if (button.dataset.vadlesoWired) return;
      button.dataset.vadlesoWired = "true";
      button.addEventListener("click", function () {
        // A helyszín térképen való megmutatása: a meglévő
        // térkép nézetet nyitja meg. A kalandot a helyszínen,
        // a GPS-állomásoknál lehet elindítani.
        showView("map");
      });
    });
  }

  /* ---------- Felfedező napló ---------- */

  function renderDiary() {
    var content = $("explore-diary-content");
    if (!content) return;
    if (!window.VadlesoProgression) {
      content.replaceChildren();
      var p = document.createElement("p");
      p.textContent = "A naplód most nem érhető el.";
      content.appendChild(p);
      return;
    }

    var profile = window.VadlesoProgression.getProfile();
    var stats = profile.stats || {};
    var xpToNext = 100 - (Number(profile.xp) % 100 || 0);

    var lines = [
      "🏅 " + (window.VadlesoProgression.getTitle() || ""),
      "⭐ " + profile.xp + " XP · " + profile.level + ". szint",
      "📈 Következő szinthez: " + xpToNext + " XP",
      "🐾 Felfedezett állatok: " + (stats.discoveries || 0),
      "🔎 Megfigyelések: " + (stats.observations || 0),
      "🧠 Teljesített kvízek: " + (stats.quizzes || 0),
      "🎮 Teljesített minijátékok: " + (stats.minigames || 0),
      "🏆 Jelvények: " + (profile.badges ? profile.badges.length : 0),
      "🪙 Érme: még nincs érmrendszer a játékban."
    ];

    content.replaceChildren();
    lines.forEach(function (line) {
      var row = document.createElement("p");
      row.textContent = line;
      content.appendChild(row);
    });
  }

  function wireDiaryRefresh() {
    var view = $("explore-view");
    if (!view || view.dataset.vadlesoDiaryWired) return;
    view.dataset.vadlesoDiaryWired = "true";
    var observer = new MutationObserver(function () {
      if (!view.classList.contains("hidden")) renderDiary();
    });
    observer.observe(view, { attributes: true, attributeFilter: ["class"] });
  }

  function init() {
    wireHelp();
    wireExploreCards();
    wireDiaryRefresh();
    renderDiary();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", init);
  } else {
    init();
  }
})();
