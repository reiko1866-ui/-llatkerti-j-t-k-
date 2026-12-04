window.VadlesoMinigames = {
  currentTask: null,
  onComplete: null,
  container: null,
  gameType: "quiz",
  locked: false,

  start(task, onComplete, container, gameType) {
    if (!task || !task.question || !Array.isArray(task.answers)) {
      console.error("Hibás minijáték-feladat.");
      return false;
    }

    this.currentTask = task;
    this.onComplete = onComplete || null;
    this.container = container || document.getElementById("minigame-panel");
    this.gameType = gameType || "quiz";
    this.locked = false;

    if (!this.container) {
      this.container = document.createElement("section");
      this.container.id = "minigame-panel";
      document.getElementById("explore-view")?.appendChild(this.container);
    }

    this.render();
    return true;
  },

  finish(success) {
    if (this.locked) return;
    this.locked = true;

    const feedback = document.createElement("p");
    feedback.textContent = success
      ? "✨ Ügyes! Megtaláltad a helyes megoldást."
      : "Próbáld újra!";
    feedback.style.cssText = "font-weight:bold;margin:16px 0;";
    this.container.appendChild(feedback);

    if (success && this.onComplete) this.onComplete(true, this.currentTask);

    if (!success) {
      const retry = document.createElement("button");
      retry.textContent = "Újrapróbálom";
      retry.addEventListener("click", () => this.render());
      this.container.appendChild(retry);
    }
  },

  render() {
    const panel = this.container;
    const task = this.currentTask;
    if (!panel || !task) return;

    this.locked = false;
    panel.replaceChildren();
    panel.style.cssText =
      "margin:14px 0;padding:18px;border:2px solid #a9bd83;" +
      "border-radius:18px;background:linear-gradient(145deg,#315c3c,#1d392b);" +
      "color:#fff4d5;text-align:center;";

    const title = document.createElement("h3");
    title.textContent = ({
      tracks: "🐾 Nyomkereső",
      memory: "🧠 Erdei memória",
      habitat: "🌿 Élőhely-felismerés",
      match: "🔎 Párosító megfigyelés",
      quiz: "🌿 Természetismereti kvíz"
    })[this.gameType] || "🌿 Felfedezőfeladat";
    panel.appendChild(title);

    const question = document.createElement("p");
    question.textContent = task.question;
    question.style.cssText = "font-size:18px;font-weight:bold;line-height:1.5;";
    panel.appendChild(question);

    const choices = document.createElement("div");
    choices.style.cssText =
      "display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;";
    panel.appendChild(choices);

    const symbols = {
      tracks: ["🐾", "🦌", "🦊"],
      memory: ["🌰", "🍂", "🌳"],
      habitat: ["🌲", "🌾", "💧"],
      match: ["🐾", "🌿", "🪶"],
      quiz: ["A", "B", "C"]
    }[this.gameType] || ["🔍", "🌿", "🐾"];

    const feedback = document.createElement("p");
    feedback.style.cssText = "font-weight:bold;min-height:24px;";
    panel.appendChild(feedback);

    const makeChoices = () => {
      choices.replaceChildren();
      task.answers.forEach((answer, index) => {
        const button = document.createElement("button");
        button.textContent = symbols[index % symbols.length] + "\n" + answer;
        button.style.cssText =
          "min-height:90px;padding:12px;border:2px solid #c4d2a4;" +
          "border-radius:14px;background:#f3edda;color:#29452d;" +
          "font-size:15px;font-weight:bold;white-space:pre-line;";
        button.addEventListener("click", () => {
          if (this.locked) return;
          if (index === task.correctAnswer) {
            feedback.textContent = "✨ Helyes megoldás!";
            this.finish(true);
          } else {
            feedback.textContent = "Ez most nem az. Figyeld meg újra a jeleket!";
          }
        });
        choices.appendChild(button);
      });
    };

    if (this.gameType === "memory") {
      const preview = document.createElement("p");
      preview.textContent = "Jegyezd meg a jeleket! Néhány másodperc múlva eltűnnek.";
      panel.appendChild(preview);

      const timer = document.createElement("p");
      timer.textContent = task.answers.join("  •  ");
      timer.style.cssText = "font-size:20px;padding:16px;background:#456b45;border-radius:12px;";
      panel.appendChild(timer);

      const start = document.createElement("button");
      start.textContent = "Megjegyeztem!";
      start.style.cssText = "padding:12px;border-radius:12px;margin:10px;";
      panel.appendChild(start);

      start.addEventListener("click", () => {
        timer.textContent = "A jelek eltűntek. Válaszd ki a helyes választ!";
        preview.textContent = "🧠 Mire emlékszel?";
        start.remove();
        makeChoices();
      });
    } else {
      makeChoices();
    }
  }
};

console.log("Vadleső bővített minijáték-motor betöltve.");
