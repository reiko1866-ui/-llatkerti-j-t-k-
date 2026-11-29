window.VadlesoQuiz = {
  questions: [],

  async load() {
    try {
      const response = await fetch("data/minigame-questions.json");
      if (!response.ok) throw new Error("A kérdések nem tölthetők be.");

      const data = await response.json();
      this.questions = data.questions || [];
      return true;
    } catch (error) {
      console.error("Kvízbetöltési hiba:", error);
      return false;
    }
  },

  async start(speciesId, onComplete) {
    const fail = message => {
      console.error(message);
      if (onComplete) onComplete(false, { error: message });
    };

    if (!await this.load()) {
      fail("Nem sikerült betölteni a kvízkérdéseket.");
      return false;
    }

    const available = this.questions.filter(
      question => !speciesId || question.speciesId === speciesId
    );

    if (!available.length) {
      fail("Ehhez az állathoz még nincs elérhető kihívás.");
      return false;
    }

    if (!window.VadlesoMinigames) {
      fail("A minijáték-motor nem töltődött be.");
      return false;
    }

    const question = available[
      Math.floor(Math.random() * available.length)
    ];

    try {
      const started = window.VadlesoMinigames.start(
        question,
        (success, task) => {
          if (success && task.explanation) {
            const panel = document.getElementById("minigame-panel");
            const explanation = document.createElement("p");
            explanation.textContent = "📖 Tudtad? " + task.explanation;
            explanation.style.cssText = "margin-top:16px;line-height:1.5;";
            panel?.appendChild(explanation);
          }

          if (onComplete) onComplete(success, task);
        }
      );

      if (started !== true) {
        fail("A kihívást nem sikerült elindítani.");
        return false;
      }

      return true;
    } catch (error) {
      fail("Hiba történt a kihívás indításakor: " + error.message);
      return false;
    }
  }
};

console.log("Vadleső kvízrendszer betöltve.");
