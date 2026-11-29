window.VadlesoMinigames = {
  currentTask: null,
  onComplete: null,

  start(task, onComplete) {
    if (!task || !task.question || !Array.isArray(task.answers)) {
      console.error("Hibás minijáték-feladat.");
      return false;
    }

    this.currentTask = task;
    this.onComplete = onComplete || null;
    this.render();
    return true;
  },

  render() {
    let panel = document.getElementById("minigame-panel");

    if (!panel) {
      panel = document.createElement("section");
      panel.id = "minigame-panel";
      panel.style.cssText = `
        position: relative;
        margin: 20px auto;
        padding: 22px;
        max-width: 520px;
        border: 3px solid #a9bd83;
        border-radius: 22px;
        background: linear-gradient(145deg, #315c3c, #1d392b);
        color: #fff4d5;
        box-shadow: 0 8px 24px rgba(0,0,0,.3);
        text-align: center;
      `;

      document.getElementById("explore-view")?.appendChild(panel);
    }

    const task = this.currentTask;
    panel.replaceChildren();

    const title = document.createElement("h2");
    title.textContent = "🌿 Állatfelismerő kihívás";
    panel.appendChild(title);

    const question = document.createElement("p");
    question.textContent = task.question;
    question.style.cssText = "font-size:19px;font-weight:bold;margin:20px 0;";
    panel.appendChild(question);

    const feedback = document.createElement("p");
    feedback.id = "minigame-feedback";
    panel.appendChild(feedback);

    task.answers.forEach((answer, index) => {
      const button = document.createElement("button");
      button.textContent = answer;
      button.style.cssText = `
        display:block;
        width:100%;
        margin:10px 0;
        padding:14px;
        border:2px solid #c4d2a4;
        border-radius:13px;
        background:#f3edda;
        color:#29452d;
        font-size:16px;
        font-weight:bold;
      `;

      button.addEventListener("click", () => {
        const buttons = panel.querySelectorAll("button");
        buttons.forEach(item => item.disabled = true);

        if (index === task.correctAnswer) {
          feedback.textContent = "✨ Helyes válasz! Ügyes megfigyelő vagy!";
          feedback.style.color = "#c8f2a9";

          if (this.onComplete) this.onComplete(true, task);
        } else {
          feedback.textContent = "Még nem ez a helyes válasz. Próbálkozz újra!";
          feedback.style.color = "#ffd0a8";

          const retry = document.createElement("button");
          retry.textContent = "Újrapróbálom";
          retry.addEventListener("click", () => this.render());
          panel.appendChild(retry);
        }
      });

      panel.appendChild(button);
    });
  }
};

console.log("Vadleső minijáték-motor betöltve.");
