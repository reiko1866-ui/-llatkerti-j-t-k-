window.VadlesoSpots = {
  data: null,

  async load() {
    try {
      const response = await fetch("data/discovery-spots.json");
      if (!response.ok) throw new Error("A helyszínlista nem tölthető be.");

      this.data = await response.json();
      return this.data;
    } catch (error) {
      console.error("Felfedezőhelyek betöltési hiba:", error);
      return null;
    }
  },

  async checkNearby(lat, lon) {
    if (!this.data && !(await this.load())) return [];

    const radius = this.data.discoveryRadiusMeters || 250;

    let customSpots = [];
    try {
      customSpots = JSON.parse(
        localStorage.getItem("vadlesoCustomDiscoverySpots") || "[]"
      );
    } catch (error) {
      customSpots = [];
    }

    const allSpots = [...this.data.locations, ...customSpots];

    return allSpots
      .filter(place =>
        Number.isFinite(place.latitude) &&
        Number.isFinite(place.longitude)
      )
      .map(place => ({
        ...place,
        distance: window.VadlesoDiscovery.distanceMeters(
          lat, lon, place.latitude, place.longitude
        )
      }))
      .filter(place =>
        window.VadlesoDiscovery.isNearby(place.distance, radius)
      )
      .sort((a, b) => a.distance - b.distance);
  }
};

console.log("Vadleső felfedezőhely-ellenőrző betöltve.");
