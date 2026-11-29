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
    if (!await this.load()) return;

    const available = this.questions.filter(
      question => !speciesId || question.speciesId === speciesId
    );

    if (!available.length) {
      console.warn("Ehhez az állathoz még nincs kvízkérdés.");
      return;
    }

    const question = available[
      Math.floor(Math.random() * available.length)
    ];

    window.VadlesoMinigames.start(question, (success, task) => {
      if (success && task.explanation) {
        const panel = document.getElementById("minigame-panel");
        const explanation = document.createElement("p");
        explanation.textContent = "📖 Tudtad? " + task.explanation;
        explanation.style.cssText = "margin-top:16px;line-height:1.5;";
        panel?.appendChild(explanation);
      }

      if (onComplete) onComplete(success, task);
    });
  }
};

console.log("Vadleső kvízrendszer betöltve.");
