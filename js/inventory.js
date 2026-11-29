window.VadlesoInventory = {
  storageKey: "vadlesoInventory",
  catalog: [],

  async load() {
    try {
      const response = await fetch("data/rewards/inventory.json");
      if (!response.ok) throw new Error("A készletlista nem tölthető be.");
      const data = await response.json();
      this.catalog = data.items || [];
      return true;
    } catch (error) {
      console.error("Készletbetöltési hiba:", error);
      return false;
    }
  },

  getAll() {
    try {
      return JSON.parse(localStorage.getItem(this.storageKey)) || {};
    } catch {
      return {};
    }
  },

  getQuantity(itemId) {
    return Math.max(0, Number(this.getAll()[itemId]) || 0);
  },

  add(itemId, amount = 1) {
    const item = this.catalog.find(entry => entry.id === itemId);
    amount = Math.floor(Number(amount));

    if (!item || !Number.isFinite(amount) || amount <= 0) {
      return { success: false, message: "Érvénytelen jutalom." };
    }

    const inventory = this.getAll();
    inventory[itemId] = (Number(inventory[itemId]) || 0) + amount;
    localStorage.setItem(this.storageKey, JSON.stringify(inventory));

    return {
      success: true,
      message: item.name + " bekerült a készletbe.",
      quantity: inventory[itemId]
    };
  },

  use(itemId, amount = 1) {
    const item = this.catalog.find(entry => entry.id === itemId);
    amount = Math.floor(Number(amount));

    if (!item || !Number.isFinite(amount) || amount <= 0) {
      return { success: false, message: "Érvénytelen tárgy." };
    }

    const inventory = this.getAll();
    const quantity = Number(inventory[itemId]) || 0;

    if (quantity < amount) {
      return { success: false, message: "Nincs elegendő ebből a tárgyból." };
    }

    inventory[itemId] = quantity - amount;
    localStorage.setItem(this.storageKey, JSON.stringify(inventory));

    return { success: true, quantity: inventory[itemId] };
  },

  async claimMissionReward(missionId) {
    try {
      const response = await fetch("data/rewards/mission-rewards.json");
      if (!response.ok) throw new Error("A küldetésjutalmak nem tölthetők be.");

      const data = await response.json();
      const mission = data.rewards.find(item => item.id === missionId);

      if (!mission) {
        return { success: false, message: "Ismeretlen küldetés." };
      }

      const key = "vadlesoClaimedMissionRewards";
      const claimed = JSON.parse(localStorage.getItem(key) || "[]");

      if (claimed.includes(missionId)) {
        return { success: false, alreadyClaimed: true, message: "Ezt a jutalmat már átvetted." };
      }

      if (!await this.load()) {
        return { success: false, message: "A készlet nem tölthető be." };
      }

      for (const reward of mission.items) {
        const result = this.add(reward.itemId, reward.quantity);
        if (!result.success) {
          return { success: false, message: result.message };
        }
      }

      claimed.push(missionId);
      localStorage.setItem(key, JSON.stringify(claimed));

      return {
        success: true,
        message: "Küldetésjutalom átvéve: " + mission.name,
        items: mission.items
      };
    } catch (error) {
      console.error("Küldetésjutalom-hiba:", error);
      return { success: false, message: "Nem sikerült átvenni a jutalmat." };
    }
  },

  async render() {
    const container = document.getElementById("inventory-list");
    if (!container) return;

    container.replaceChildren();

    if (!await this.load()) {
      container.textContent = "A készlet jelenleg nem tölthető be.";
      return;
    }

    const groups = [
      { type: "food", title: "🫐 Élelmek" },
      { type: "careItem", title: "📓 Gondozási eszközök" },
      { type: "specialItem", title: "🏅 Különleges jutalmak" }
    ];

    let foundItems = 0;

    groups.forEach(group => {
      const items = this.getItems(group.type)
        .filter(item => item.quantity > 0);

      if (!items.length) return;

      const section = document.createElement("section");
      section.className = "feature-panel";

      const heading = document.createElement("h2");
      heading.textContent = group.title;
      section.appendChild(heading);

      items.forEach(item => {
        const card = document.createElement("div");
        card.className = "care-animal-card";
        card.style.margin = "8px 0";
        card.style.cursor = "default";
        card.textContent =
          `${item.icon || "🎒"} ${item.name} – ${item.quantity} db`;
        section.appendChild(card);
        foundItems++;
      });

      container.appendChild(section);
    });

    if (foundItems === 0) {
      const empty = document.createElement("div");
      empty.className = "feature-panel";
      empty.innerHTML = "<div class='large-icon'>🎒</div>";
      const message = document.createElement("p");
      message.textContent = "A készleted még üres. Fedezz fel állatokat, teljesíts küldetéseket, és gyűjts jutalmakat!";
      empty.appendChild(message);
      container.appendChild(empty);
    }
  },

  getItems(type = null) {
    return this.catalog
      .filter(item => !type || item.type === type)
      .map(item => ({
        ...item,
        quantity: this.getQuantity(item.id)
      }));
  }
};

console.log("Vadleső készletrendszer betöltve.");
