(() => {
  const menuMusic = new Audio("assets/audio/menu-forest.mp3");
  const exploreMusic = new Audio("assets/audio/exploration-ambient.flac");
  const soundToggle = document.getElementById("sound-toggle");

  const tracks = [menuMusic, exploreMusic];

  menuMusic.loop = true;
  exploreMusic.loop = true;

  let currentTrack = menuMusic;
  let enabled = soundToggle ? soundToggle.checked : true;

  function stopAll() {
    tracks.forEach(audio => {
      audio.pause();
      audio.currentTime = 0;
      audio.volume = 0;
    });
  }

  function playCurrent() {
    if (!enabled) {
      stopAll();
      return;
    }

    tracks.forEach(audio => {
      if (audio !== currentTrack) {
        audio.pause();
        audio.currentTime = 0;
        audio.volume = 0;
      }
    });

    currentTrack.volume = 0.35;

    currentTrack.play().catch(error => {
      console.log("Zeneindítási hiba:", error);
    });
  }

  if (soundToggle) {
    soundToggle.addEventListener("change", () => {
      enabled = soundToggle.checked;

      if (enabled) {
        playCurrent();
      } else {
        stopAll();
      }
    });
  }

  window.VadlesoAudio = {
    start() {
      currentTrack = menuMusic;
      playCurrent();
    },
    explore() {
      currentTrack = exploreMusic;
      playCurrent();
    },
    home() {
      currentTrack = menuMusic;
      playCurrent();
    },
    // KALAND (2026-12-08): a közelben már csak szívdobogás hallatszik —
    // a zene elhallgatásához. A meglévő stopAll() függvényt hívja, mást
    // nem változtat.
    stop() {
      stopAll();
    }
  };
})();
