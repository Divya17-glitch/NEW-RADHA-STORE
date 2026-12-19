import * as T from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import type { ProductView } from "@/lib/product-views";
import { makeProductModel } from "./puja-models";

function chime(audio: AudioContext) {
  const now = audio.currentTime;
  for (const [frequency, amplitude, decay] of [[731, 0.078, 2.6], [1251, 0.035, 1.6], [1998, 0.02, 1.1], [3077, 0.012, 0.4]]) {
    const tone = audio.createOscillator();
    const level = audio.createGain();
    tone.frequency.value = frequency;
    level.gain.setValueAtTime(0, now);
    level.gain.linearRampToValueAtTime(amplitude, now + 0.008);
    level.gain.exponentialRampToValueAtTime(0.0001, now + decay);
    tone.connect(level).connect(audio.destination);
    tone.start(now);
    tone.stop(now + decay + 0.05);
  }
}

// Loaded on demand only while a selected product's optional 3D view is open.
export function openStage(canvas: HTMLCanvasElement, photo: HTMLImageElement, kind: ProductView["kind"], onSpin: (spinning: boolean) => void) {
  const context = canvas.getContext("webgl2", { antialias: true, alpha: true, powerPreference: "low-power" });
  if (!context) throw new Error("3D rendering is unavailable");
  const renderer = new T.WebGLRenderer({ canvas, context, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.toneMapping = T.ACESFilmicToneMapping;
  renderer.toneMappingExposure = kind === "thali" ? 0.78 : 0.96;
  const scene = new T.Scene();
  const camera = new T.PerspectiveCamera(32, 1, 0.1, 70);
  const pmrem = new T.PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const env = pmrem.fromScene(room, 0.02, 0.1, 50, { size: 128 });
  scene.environment = env.texture;
  scene.environmentIntensity = 0.87;
  room.dispose();
  pmrem.dispose();
  const main = new T.DirectionalLight(0xffe9c1, 1.95);
  main.position.set(-2,4,3);
  const rim = new T.DirectionalLight(0xffdb8d, 2.6);
  rim.position.set(3, 3, -4);
  const model = makeProductModel(kind, photo);
  scene.add(main, rim, new T.HemisphereLight(0xfff2cf,0xba7e46,0.55),model.body);

  const shadow = new T.Mesh(new T.PlaneGeometry(1,1),new T.ShaderMaterial({
    transparent:true, depthWrite:false,
    vertexShader: 'varying vec2 p; void main(){p=uv-0.5;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
    fragmentShader: 'varying vec2 p; void main(){gl_FragColor=vec4(0.0,0.0,0.0,0.72*(1.0-smoothstep(0.12,0.5,length(p))));}',
  }));
  shadow.scale.setScalar(kind === "thali" ? 4.9 : 3.7);
  shadow.rotation.x = -Math.PI/2;
  shadow.position.y = model.floor;
  scene.add(shadow);

  const orbit = new OrbitControls(camera, canvas);
  const distance = model.radius / Math.sin(T.MathUtils.degToRad(camera.fov / 2));
  camera.position.setFromSphericalCoords(distance, Math.PI/2 - model.elevation, 0);
  orbit.enablePan = false;
  orbit.minDistance = distance * 0.52;
  orbit.maxDistance = distance * 1.35;
  orbit.minPolarAngle = 0.025;
  orbit.maxPolarAngle = kind === "bell" ? 2.68 : 1.77;
  orbit.rotateSpeed = 0.69;
  orbit.autoRotateSpeed = 0.78;
  orbit.update();
  orbit.saveState();

  const reduced = matchMedia("(prefers-reduced-motion: reduce)");
  let animation = 0, last = 0, hitAt = -5000, lit = true, idle = false, dirty = true;
  let audio: AudioContext | undefined;
  function render(time: number) {
    animation = 0;
    if (document.hidden || idle) return;
    const playing = orbit.autoRotate || (!reduced.matches && ((kind === "lamp" && lit) || time-hitAt < 2100));
    if (dirty || time - last >= 31) {
      const delta = Math.min((time-last)*0.001,0.06);
      last = time;
      orbit.update(delta);
      model.animate?.(reduced.matches ? 0 : time/1000, reduced.matches ? 10 : (time-hitAt)/1000, lit);
      renderer.render(scene,camera);
      dirty = false;
    }
    if (playing && !animation) animation = requestAnimationFrame(render);
  }
  function redraw() {
    dirty = true;
    if (!animation && !idle) animation = requestAnimationFrame(render);
  }
  function spin(value: boolean) {
    orbit.autoRotate = value;
    onSpin(value);
    redraw();
  }
  function resize() {
    const width = Math.max(1,canvas.clientWidth), height = Math.max(1,canvas.clientHeight);
    camera.aspect = width/height;
    camera.zoom = Math.min(1,camera.aspect);
    camera.updateProjectionMatrix();
    renderer.setSize(width,height,false);
    redraw();
  }
  function zoom(factor: number) {
    camera.position.setLength(T.MathUtils.clamp(camera.position.length()*factor, orbit.minDistance, orbit.maxDistance));
    orbit.update();
    redraw();
  }
  function turn(azimuth: number, elevation: number) {
    spin(false);
    const position = new T.Spherical().setFromVector3(camera.position);
    position.theta += azimuth;
    position.phi += elevation;
    camera.position.setFromSpherical(position);
    orbit.update();
    redraw();
  }
  function keydown(e: KeyboardEvent) {
    switch (e.key) {
      case "ArrowRight": turn(0.23,0); break;
      case "ArrowLeft": turn(-0.23,0); break;
      case "ArrowDown": turn(0,0.13); break;
      case "ArrowUp": turn(0,-0.13); break;
      case "+": case "=": zoom(0.84); break;
      case "-": zoom(1.18); break;
      case "Home": reset(); break;
      default: return;
    }
    e.preventDefault();
  }
  function reset() {
    orbit.reset();
    lit = true;
    hitAt = -5000;
    resize();
  }
  function interact(enabled: boolean) {
    if (kind === "lamp") lit = !enabled;
    if (kind === "thali") {
      spin(false);
      camera.position.setFromSphericalCoords(camera.position.length(), enabled ? 0.035 : Math.PI/2 - model.elevation, 0);
      orbit.update();
    }
    if (kind === "bell") {
      hitAt = performance.now();
      if (window.AudioContext) {
        try {
          audio ??= new AudioContext();
          void audio.resume().catch(() => undefined);
          chime(audio);
        } catch { /* Visual interaction remains available with audio blocked. */ }
      }
    }
    redraw();
  }
  function pause() { spin(false); }
  function motionChanged() { spin(!reduced.matches); }
  const watcher = new ResizeObserver(resize);
  watcher.observe(canvas);
  canvas.addEventListener("keydown", keydown);
  orbit.addEventListener("start", pause);
  orbit.addEventListener("change", redraw);
  document.addEventListener("visibilitychange",redraw);
  reduced.addEventListener("change", motionChanged);
  resize();
  motionChanged();
  return {
    zoom, spin, reset, interact,
    dispose() {
      idle = true;
      cancelAnimationFrame(animation);
      watcher.disconnect();
      canvas.removeEventListener("keydown",keydown);
      document.removeEventListener("visibilitychange",redraw);
      reduced.removeEventListener("change", motionChanged);
      orbit.removeEventListener("start",pause);
      orbit.removeEventListener("change",redraw);
      orbit.dispose();
      if (audio) void audio.close().catch(() => undefined);
      const materials = new Set<T.Material>();
      const geometries = new Set<T.BufferGeometry>();
      scene.traverse(object => {
        if (object instanceof T.InstancedMesh) object.dispose();
        if (object instanceof T.Mesh || object instanceof T.Sprite) {
          if (object instanceof T.Mesh) geometries.add(object.geometry);
          materials.add(object.material);
        }
      });
      const textures = new Set<T.Texture>();
      for (const material of materials) {
        if ("map" in material && material.map instanceof T.Texture) textures.add(material.map);
        material.dispose();
      }
      for (const texture of textures) texture.dispose();
      for (const geometry of geometries) geometry.dispose();
      env.dispose();
      renderer.dispose();
    },
  };
}
