/**
 * Vadleső — főmenü súgó (2026-12-08)
 *
 * A Felfedezés-nézetet már nem ez a fájl vezérli: a kalandot a
 * js/adventure-story.js (VadlesoAdventure) építi fel — nevezetesség,
 * les, iránytű, mini-játékok, kirakó, VR/AR állat, saját történet.
 * Itt csak a főmenü súgó panelje maradt, hogy a régi menükártya-
 * bekötések ne ütközzenek az új kalanddal.
 */
(function () {
  "use strict";

  function $(id) { return document.getElementById(id); }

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
    document.querySelectorAll("#home-view .menu-card").forEach(function (card) {
      card.addEventListener("click", function () {
        panel.classList.add("hidden");
      });
    });
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", wireHelp);
  } else {
    wireHelp();
  }
})();
