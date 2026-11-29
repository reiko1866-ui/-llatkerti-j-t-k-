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
