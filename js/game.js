const startScreen = document.getElementById("start-screen");
const gameScreen = document.getElementById("game-screen");
const startButton = document.getElementById("start-button");
const backButton = document.getElementById("back-button");

const views = document.querySelectorAll(".view");

function showView(viewName) {
  views.forEach(view => view.classList.add("hidden"));

  const selectedView = document.getElementById(viewName + "-view");

  if (selectedView) {
    selectedView.classList.remove("hidden");
  }

  backButton.classList.toggle("hidden", viewName === "home");

  if (viewName === "explore" && window.initVadlesoMap) {
    window.initVadlesoMap();
  }
}

function startGame() {
  startScreen.classList.add("hidden");
  gameScreen.classList.remove("hidden");
  showView("home");
}

startButton.addEventListener("click", startGame);

document.querySelectorAll(".menu-card").forEach(button => {
  button.addEventListener("click", () => {
    showView(button.dataset.view);
  });
});

backButton.addEventListener("click", () => {
  showView("home");
});
