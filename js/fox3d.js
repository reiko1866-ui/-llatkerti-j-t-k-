import * as THREE from "https://cdn.jsdelivr.net/npm/three@0.170.0/build/three.module.js";
import { GLTFLoader } from "https://cdn.jsdelivr.net/npm/three@0.170.0/examples/jsm/loaders/GLTFLoader.js";

let started = false;
let mixer = null;
let renderer = null;
let animationFrame = null;
const clock = new THREE.Clock();

window.startFox3D = function () {
  if (started) return;

  const stage = document.getElementById("fox-3d-stage");
  const fallback = document.getElementById("fox-overlay");
  const message = document.getElementById("camera-message");

  function report(text) {
    if (message) message.textContent = text;
    console.log("[VADLESŐ 3D]", text);
  }

  if (!stage) {
    report("HIBA: Nem található a 3D-s megjelenítési hely.");
    return;
  }

  report("Az új, animált róka betöltése...");

  const scene = new THREE.Scene();

  const camera = new THREE.PerspectiveCamera(35, 1, 0.1, 100);
  camera.position.set(0, 0, 5);
  camera.lookAt(0, 0, 0);

  renderer = new THREE.WebGLRenderer({
    alpha: true,
    antialias: true
  });

  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 1.2;
  renderer.setClearColor(0x000000, 0);
  renderer.setSize(stage.clientWidth, stage.clientHeight);

  renderer.domElement.style.cssText =
    "position:absolute;inset:0;width:100%;height:100%;pointer-events:none;";

  stage.appendChild(renderer.domElement);

  scene.add(new THREE.HemisphereLight(0xffe6c5, 0x45513b, 2));

  const sunlight = new THREE.DirectionalLight(0xffd5a0, 3);
  sunlight.position.set(3, 5, 5);
  scene.add(sunlight);

  const fillLight = new THREE.DirectionalLight(0xffffff, 1.4);
  fillLight.position.set(-4, 2, 3);
  scene.add(fillLight);

  const loader = new GLTFLoader();

  loader.load(
    "assets/animals/fox/fox-new.glb",
    (gltf) => {
      const fox = gltf.scene;

      fox.traverse((object) => {
        if (object.isMesh) {
          object.castShadow = true;
          object.receiveShadow = true;

          if (object.material) {
            object.material.needsUpdate = true;
          }
        }
      });

      const bounds = new THREE.Box3().setFromObject(fox);
      const size = bounds.getSize(new THREE.Vector3());
      const center = bounds.getCenter(new THREE.Vector3());

      const scale = 1.25 / Math.max(size.y, 0.001);

      fox.scale.setScalar(scale);
      fox.position.set(
        -center.x * scale,
        -center.y * scale,
        -center.z * scale
      );

      scene.add(fox);

      mixer = new THREE.AnimationMixer(fox);

      const lookAnimation = gltf.animations.find(
        clip => clip.name.toLowerCase().includes("look")
      );

      const tailAnimation = gltf.animations.find(
        clip => clip.name.toLowerCase().includes("tail")
      );

      if (lookAnimation) {
        mixer.clipAction(lookAnimation).play();
      }

      if (tailAnimation) {
        mixer.clipAction(tailAnimation).play();
      }

      if (fallback) {
        fallback.style.display = "none";
      }

      started = true;

      report(
        "SIKER! Az új 3D-s róka megérkezett. Körülnézés és farokcsóválás aktív!"
      );

      function resize() {
        const width = stage.clientWidth;
        const height = stage.clientHeight;

        if (!width || !height) return;

        camera.aspect = width / height;
        camera.updateProjectionMatrix();
        renderer.setSize(width, height);
      }

      window.addEventListener("resize", resize);
      resize();

      function animate() {
        animationFrame = requestAnimationFrame(animate);

        const delta = Math.min(clock.getDelta(), 0.05);

        if (mixer) {
          mixer.update(delta);
        }

        renderer.render(scene, camera);
      }

      animate();

      console.log("Új róka betöltve:", gltf.animations.map(a => a.name));
    },
    undefined,
    (error) => {
      report("3D BETÖLTÉSI HIBA: " + (error.message || error));
      console.error(error);
    }
  );
};

window.stopFox3D = function () {
  if (animationFrame) {
    cancelAnimationFrame(animationFrame);
    animationFrame = null;
  }

  if (renderer) {
    renderer.dispose();
    renderer.domElement.remove();
    renderer = null;
  }

  mixer = null;
  started = false;
};
