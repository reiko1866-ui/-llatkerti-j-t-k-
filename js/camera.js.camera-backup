let cameraStream = null;
window.foxPhotoReady = false;

const cameraPanel = document.getElementById("camera-panel");
const takePhotoButton = document.getElementById("take-photo-button");
const closeCameraButton = document.getElementById("close-camera-button");
const discoverFoxButton = document.getElementById("discover-fox-button");
const cameraVideo = document.getElementById("camera-video");
const photoCanvas = document.getElementById("photo-canvas");
const photoPreview = document.getElementById("photo-preview");
const cameraMessage = document.getElementById("camera-message");

window.startFoxEncounter = async function () {
  window.foxPhotoReady = false;
  cameraPanel.classList.remove("hidden");
  cameraPanel.scrollIntoView({ behavior: "smooth", block: "start" });

    if (window.startFox3D) {
      window.startFox3D();
    }

  photoPreview.classList.add("hidden");
  photoPreview.removeAttribute("src");
  takePhotoButton.classList.add("hidden");
  discoverFoxButton.classList.add("hidden");

  try {
    if (!navigator.mediaDevices || !navigator.mediaDevices.getUserMedia) {
      throw new Error("A böngésző nem támogatja a kamerát. Használd a localhost címet.");
    }

    cameraMessage.textContent = "Kamera indítása...";

    cameraStream = await navigator.mediaDevices.getUserMedia({
      audio: false,
      video: { facingMode: { ideal: "environment" } }
    });

    cameraVideo.srcObject = cameraStream;
    await cameraVideo.play();

    takePhotoButton.classList.remove("hidden");
    cameraMessage.textContent = "A kamera működik! Készíts fényképet a rókáról!";
  } catch (error) {
    cameraMessage.textContent = "KAMERA HIBA: " + error.name + " – " + error.message;
  }
};

takePhotoButton.addEventListener("click", () => {
  try {
    if (!cameraVideo.videoWidth || !cameraStream) {
      cameraMessage.textContent = "A kamera még nem kész!";
      return;
    }

    photoCanvas.width = cameraVideo.videoWidth;
    photoCanvas.height = cameraVideo.videoHeight;

    const context = photoCanvas.getContext("2d");
    context.drawImage(cameraVideo, 0, 0);

    const stage = document.getElementById("fox-3d-stage");
    const rendererCanvas = stage?.querySelector("canvas");

    if (rendererCanvas) {
      try {
        const videoRect = cameraVideo.getBoundingClientRect();
        const stageRect = stage.getBoundingClientRect();

        context.drawImage(
          rendererCanvas,
          (stageRect.left - videoRect.left) * photoCanvas.width / videoRect.width,
          (stageRect.top - videoRect.top) * photoCanvas.height / videoRect.height,
          stageRect.width * photoCanvas.width / videoRect.width,
          stageRect.height * photoCanvas.height / videoRect.height
        );
      } catch (error) {
        console.warn("A 3D róka ráillesztése nem sikerült:", error);
      }
    }

    photoPreview.src = photoCanvas.toDataURL("image/jpeg", 0.92);
    photoPreview.classList.remove("hidden");
    photoPreview.style.display = "block";

    window.foxPhotoReady = true;
    discoverFoxButton.classList.remove("hidden");
    cameraMessage.textContent = "Elkészült a fénykép! Nézd meg az előnézetet.";

  } catch (error) {
    console.error("Fényképezési hiba:", error);
    cameraMessage.textContent = "Fényképezési hiba: " + error.message;
  }
});

discoverFoxButton.addEventListener("click", () => {
  if (!window.foxPhotoReady) {
    cameraMessage.textContent = "Előbb készíts fényképet!";
    return;
  }
  window.discoverFox();
});

closeCameraButton.addEventListener("click", () => {
  if (cameraStream) {
    cameraStream.getTracks().forEach(track => track.stop());
    cameraStream = null;
  }

  cameraVideo.srcObject = null;
  photoPreview.removeAttribute("src");
  photoPreview.classList.add("hidden");
  takePhotoButton.classList.add("hidden");
  discoverFoxButton.classList.add("hidden");
  cameraPanel.classList.add("hidden");
  window.foxPhotoReady = false;
  cameraMessage.textContent = "A kamerás találkozás bezárva.";
});
