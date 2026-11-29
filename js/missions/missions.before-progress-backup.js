window.VadlesoMissions = {
  storageKey: "vadlesoMissionProgress",
  missions: [],

  async load() {
    try {
      const response = await fetch("data/rewards/mission-rewards.json");
      if (!response.ok) throw new Error("A küldetések nem tölthetők be.");

      const data = await response.json();
      this.missions = data.rewards || [];
      return true;
    } catch (error) {
      console.error("Küldetésbetöltési hiba:", error);
      return false;
    }
  },

  getProgress() {
    try {
      return JSON.parse(localStorage.getItem(this.storageKey)) || {};
    } catch {
      return {};
    }
  },

  saveProgress(progress) {
    localStorage.setItem(this.storageKey, JSON.stringify(progress));
  },

  async recordProgress(eventType, amount = 1) {
    if (!this.missions.length && !await this.load()) return [];

    const progress = this.getProgress();
    const completedMissions = [];

    for (const mission of this.missions) {
      if (mission.event !== eventType || !mission.target) continue;

      const current = progress[mission.id] || {
        count: 0,
        completed: false
      };

      if (current.completed) continue;

      current.count = Math.min(
        mission.target,
        (Number(current.count) || 0) + amount
      );

      progress[mission.id] = current;
    }

    this.saveProgress(progress);

    for (const mission of this.missions) {
      if (mission.event !== eventType || !mission.target) continue;

      const current = progress[mission.id];
      if (!current || current.completed || current.count < mission.target) {
        continue;
      }

      const reward = await window.VadlesoInventory.claimMissionReward(mission.id);

      if (reward.success || reward.alreadyClaimed) {
        current.completed = true;
        current.completedAt = new Date().toISOString();
        completedMissions.push(mission.name);
        this.saveProgress(progress);
      }
    }

    if (document.getElementById("mission-list")) {
      this.render();
    }

    return completedMissions;
  },

  async complete(missionId) {
    if (!this.missions.length && !await this.load()) {
      return { success: false, message: "A küldetések nem tölthetők be." };
    }

    const mission = this.missions.find(item => item.id === missionId);
    if (!mission) {
      return { success: false, message: "Ismeretlen küldetés." };
    }

    const progress = this.getProgress();
    const current = progress[missionId];

    if (!current || current.count < mission.target) {
      return { success: false, message: "Még nem teljesítetted a feltételeket." };
    }

    if (current.completed) {
      return { success: false, message: "Ezt a küldetést már teljesítetted." };
    }

    const reward = await window.VadlesoInventory.claimMissionReward(missionId);
    if (!reward.success && !reward.alreadyClaimed) return reward;

    current.completed = true;
    current.completedAt = new Date().toISOString();
    this.saveProgress(progress);

    return {
      success: true,
      message: mission.name + " – " + (reward.message || "Jutalom átvéve.")
    };
  },

  async render() {
    const container = document.getElementById("mission-list");
    if (!container) return;

    container.replaceChildren();

    if (!await this.load()) {
      container.textContent = "A küldetések most nem tölthetők be.";
      return;
    }

    if (window.VadlesoInventory) {
      await window.VadlesoInventory.load();
    }

    const catalog = window.VadlesoInventory?.catalog || [];
    const progress = this.getProgress();

    this.missions.forEach(mission => {
      const card = document.createElement("article");
      card.className = "feature-panel";

      const title = document.createElement("h2");
      title.textContent = mission.name;
      card.appendChild(title);

      const description = document.createElement("p");
      description.textContent = mission.description;
      card.appendChild(description);

      const rewardTitle = document.createElement("strong");
      rewardTitle.textContent = "Jutalom:";
      card.appendChild(rewardTitle);

      const rewardList = document.createElement("p");
      rewardList.textContent = mission.items.map(reward => {
        const item = catalog.find(entry => entry.id === reward.itemId);
        return (item ? item.icon + " " + item.name : reward.itemId) +
          " × " + reward.quantity;
      }).join(" · ");
      card.appendChild(rewardList);

      const current = progress[mission.id] || { count: 0, completed: false };
      const status = document.createElement("p");
      status.className = "coming-soon";

      if (current.completed) {
        status.textContent = "✅ Teljesítve";
      } else if (mission.event === "world-expedition") {
        status.textContent = "🌍 A világexpedíciók hamarosan érkeznek.";
      } else {
        status.textContent =
          `🌿 Haladás: ${current.count || 0} / ${mission.target}`;
      }

      card.appendChild(status);
      container.appendChild(card);
    });
  },

  getStatus(missionId) {
    const progress = this.getProgress();
    return progress[missionId]?.completed ? "completed" : "available";
  }
};

console.log("Vadleső küldetéskezelő betöltve.");
