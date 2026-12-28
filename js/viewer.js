// The 3D jug: loading, light, framing, turning and zooming. Draws only when something changes.
import * as THREE from "three";
import { OrbitControls } from "three/addons/controls/OrbitControls.js";
import { GLTFLoader } from "three/addons/loaders/GLTFLoader.js";
import { DRACOLoader } from "three/addons/loaders/DRACOLoader.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
import { MODEL, VIEW } from "../data/model.js";
import { POUR } from "../data/pour.js";
import { createLight } from "./light.js";

const rad = THREE.MathUtils.degToRad;
const clamp = THREE.MathUtils.clamp;
const ease = (t) => 1 - Math.pow(1 - t, 3);
const calm = matchMedia("(prefers-reduced-motion: reduce)");

export function createViewer(canvas) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.toneMapping = THREE.NeutralToneMapping;
  renderer.toneMappingExposure = 1.15;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.autoUpdate = false;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.06).texture;
  scene.environmentIntensity = 0.5;
  pmrem.dispose();

  const camera = new THREE.PerspectiveCamera(24, 1, 0.1, 60);

  // Gallery light: one warm key from the upper left, a weak cool edge light from behind.
  const rig = new THREE.Group();
  const key = new THREE.DirectionalLight(0xfff1de, 2.9);
  key.position.set(-3.2, 4.4, 4.6);
  key.castShadow = true;
  key.shadow.mapSize.set(2048, 2048);
  Object.assign(key.shadow.camera, { left: -2, right: 2, top: 2, bottom: -2, near: 1, far: 14 });
  key.shadow.normalBias = 0.012;
  key.shadow.radius = 4;
  const edge = new THREE.DirectionalLight(0xdfe8f5, 1.5);
  edge.position.set(3.6, 3, -4);
  rig.add(key, key.target, edge, edge.target);
  scene.add(rig);

  const turntable = new THREE.Group();
  const tipper = new THREE.Group();        // tips the whole jug forward while pouring
  tipper.add(turntable);
  scene.add(tipper);
  const light = createLight(scene, () => calm.matches);

  const controls = new OrbitControls(camera, canvas);
  controls.enabled = false;
  controls.enableDamping = !calm.matches;
  controls.dampingFactor = 0.08;
  controls.rotateSpeed = 0.75;
  controls.zoomToCursor = true;
  controls.minPolarAngle = rad(VIEW.minTilt);
  controls.maxPolarAngle = rad(VIEW.maxTilt);

  const size = new THREE.Vector3(2, 2.87, 2);
  const middle = new THREE.Vector3(0, 1.435, 0);
  let radius = 1.1, frontHalf = 0.62, stage = null, turning = false, homeDistance = 10, loaded = false;
  let running = [], queued = false, last = 0, afterFrame = null, focus = null, solid = null;
  const frame = { x: 0, y: 0 };            // where the jug sits on screen, as a pixel offset

  // --- tipping and pouring -----------------------------------------------------
  let tip = 0, tipGoal = 0, pouring = false, onTip = null, before = 0;
  const way = [...POUR.channel, POUR.lip].map((p) => ({ from: new THREE.Vector3(...p), now: new THREE.Vector3() }));
  function tipJug(now) {
    const dt = clamp((now - before) / 1000, 0, 0.05), old = tip;
    before = now;
    tip += (tipGoal - tip) * (calm.matches ? 1 : 1 - Math.exp(-dt * 11));
    if (Math.abs(tipGoal - tip) < 0.03) tip = tipGoal;
    tipper.rotation.x = rad(tip);
    tipper.position.set(0, middle.y + POUR.lift * Math.sin(rad(tip)), 0);
    turntable.position.y = -middle.y;
    tipper.updateMatrixWorld(true);
    for (const p of way) turntable.localToWorld(p.now.copy(p.from));
    const flow = pouring ? THREE.MathUtils.smoothstep(tip, POUR.start, POUR.full) * 0.75 + (tip > POUR.start ? 0.25 : 0) : 0;
    const busy = light.update(dt, flow, way.map((p) => p.now));
    if (tip !== old || pouring) onTip?.(tip, flow);
    return busy || tip !== tipGoal;
  }

  // --- drawing -------------------------------------------------------------
  const request = () => { if (!queued) { queued = true; requestAnimationFrame(tick); } };
  function tick(now) {
    queued = false;
    running = running.filter((a) => {
      const t = clamp((now - (a.start ??= now)) / a.ms, 0, 1);
      a.step(ease(t));
      if (t === 1) a.done?.();
      return t < 1;
    });
    if (controls.enabled) controls.update();
    const busy = tipJug(now);
    // the light follows the viewer sideways, so the side being looked at is always lit
    const a = look().yaw;
    if (Math.abs(a - rig.rotation.y) > 1e-4) rig.rotation.y = a;
    // the scanned colours are darker on the back, so the exposure rises a little there
    renderer.toneMappingExposure = 1.15 + 0.4 * (1 - Math.cos(a - turntable.rotation.y)) / 2;
    renderer.shadowMap.needsUpdate = true;
    renderer.render(scene, camera);
    last = now;
    afterFrame?.();
    if (running.length || busy) request();
  }
  const animate = (name, ms, step, done) => {
    running = running.filter((a) => a.name !== name);
    // no time to fill (or reduced motion): go straight to the end
    if (!ms || calm.matches) { step(1); done?.(); } else running.push({ name, ms, step, done });
    request();
  };
  const stop = (...names) => { running = running.filter((a) => !names.includes(a.name)); };

  // --- framing: fit the jug inside the .stage box of the current step --------
  function fit(el = stage) {
    const r = el.getBoundingClientRect();
    const w = innerWidth, h = innerHeight, half = Math.tan(rad(camera.fov / 2));
    const byHeight = (size.y / 2) * (h / Math.max(r.height, 80)) / half;
    const byWidth = (turning ? radius : frontHalf) * (h / Math.max(r.width, 80)) / half;
    return {
      distance: Math.max(byHeight, byWidth) + (turning ? radius * 1.1 : 0.6), // room for the handle when it points at you
      x: r.left + r.width / 2 - w / 2,
      y: r.top + r.height / 2 - h / 2,
    };
  }
  function place() {
    const w = innerWidth, h = innerHeight;
    camera.aspect = w / h;
    camera.setViewOffset(w, h, -frame.x, -frame.y, w, h);
    camera.updateProjectionMatrix();
  }
  const pose = new THREE.Spherical(), v = new THREE.Vector3();
  // where the camera really is, read from its position
  function look() {
    const s = new THREE.Spherical().setFromVector3(v.copy(camera.position).sub(controls.target));
    return { yaw: s.theta, tilt: s.phi, distance: s.radius };
  }
  function setPose(yaw, tilt, distance, target) {
    controls.target.copy(target);
    camera.position.copy(target).add(v.setFromSpherical(pose.set(distance, tilt, yaw)));
    camera.lookAt(target);
  }
  // Move the camera to a pose, and the jug to a place on screen, together.
  function flyTo(to, offset, ms, done) {
    const now = look(), fresh = now.distance < 0.01, from = fresh ? { ...to } : now;
    const t0 = fresh ? to.target.clone() : controls.target.clone(), t = new THREE.Vector3();
    const x = frame.x, y = frame.y, turn = turntable.rotation.y, full = 2 * Math.PI, mix = THREE.MathUtils.lerp;
    const turnTo = Math.round(turn / full) * full;
    const yaw = from.yaw + THREE.MathUtils.euclideanModulo(to.yaw - from.yaw + Math.PI, full) - Math.PI; // shorter way round
    stop("nudge", "intro");
    animate("home", ms, (k) => {
      frame.x = mix(x, offset.x, k); frame.y = mix(y, offset.y, k);
      turntable.rotation.y = mix(turn, turnTo, k);
      place();
      setPose(mix(from.yaw, yaw, k), mix(from.tilt, to.tilt, k), mix(from.distance, to.distance, k), t.lerpVectors(t0, to.target, k));
    }, done);
  }
  // while pouring, the jug is seen from the side, with room to tip and for the light to fall
  function fitPour(el = stage) {
    const r = el.getBoundingClientRect(), half = Math.tan(rad(camera.fov / 2));
    const top = size.y + 0.35, y = (top + POUR.ground - 0.12) / 2;
    return {
      distance: Math.max((top - y) * innerHeight / Math.max(r.height, 80), 1.6 * innerHeight / Math.max(r.width, 80)) / half + 0.7,
      x: r.left + r.width / 2 - innerWidth / 2, y: r.top + r.height / 2 - innerHeight / 2, middle: new THREE.Vector3(0, y, 0),
    };
  }
  function goHome(ms = 0) {
    if (pouring) {
      const f = fitPour();
      homeDistance = f.distance;
      controls.minDistance = 0; controls.maxDistance = Infinity;
      return flyTo({ yaw: rad(POUR.yaw), tilt: rad(POUR.tilt), distance: f.distance, target: f.middle }, f, ms);
    }
    const f = fit();
    homeDistance = f.distance;
    controls.minDistance = VIEW.closest;
    controls.maxDistance = homeDistance * VIEW.farthest;
    flyTo({ yaw: 0, tilt: rad(86), distance: f.distance, target: middle }, f, ms);
  }

  // Keep the jug on screen when the view is moved along it: the closer, the more room.
  function keepNear(t, distance) {
    const slack = clamp(1 - distance / homeDistance, 0, 1), side = radius * slack, up = size.y * 0.5 * slack;
    return t.set(clamp(t.x, -side, side), clamp(t.y, middle.y - up, middle.y + up), clamp(t.z, -side, side));
  }
  controls.addEventListener("change", () => {
    const t = controls.target, before = t.clone();
    keepNear(t, camera.position.distanceTo(t));
    camera.position.add(t).sub(before);
    request();
  });

  // --- points on the surface (hotspots) ----------------------------------------
  // A spot is { position: [x, y, z], yaw, tilt }: where it is on the jug, and from which side it is seen best.
  const facing = (spot, out) => out.setFromSphericalCoords(1, rad(spot.tilt), rad(spot.yaw));
  const p = new THREE.Vector3(), d = new THREE.Vector3(), f = new THREE.Vector3(), eye = new THREE.Vector3();

  // A coarse block copy of the jug, only used to tell whether something stands in front of a spot.
  const CELL = 0.04;
  function buildSolid(jug) {
    const min = new THREE.Box3().setFromObject(jug).min.subScalar(CELL);
    const n = size.clone().divideScalar(CELL).ceil().addScalar(3), filled = new Uint8Array(n.x * n.y * n.z);
    const index = (x, y, z) => {
      const i = Math.floor((x - min.x) / CELL), j = Math.floor((y - min.y) / CELL), k = Math.floor((z - min.z) / CELL);
      return i < 0 || j < 0 || k < 0 || i >= n.x || j >= n.y || k >= n.z ? -1 : i + n.x * (j + n.y * k);
    };
    const a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
    jug.updateMatrixWorld(true);
    jug.traverse((o) => {
      if (!o.isMesh) return;
      const at = o.geometry.attributes.position, idx = o.geometry.index, count = idx ? idx.count : at.count;
      for (let i = 0; i < count; i += 3) {
        [a, b, c].forEach((q, j) => q.fromBufferAttribute(at, idx ? idx.getX(i + j) : i + j).applyMatrix4(o.matrixWorld));
        const steps = Math.ceil((Math.max(a.distanceTo(b), b.distanceTo(c), c.distanceTo(a)) / CELL) * 2);
        for (let u = 0; u <= steps; u++) for (let w = 0; w <= steps - u; w++) {
          const g = u / steps, h = w / steps, e = 1 - g - h;
          const cell = index(a.x * e + b.x * g + c.x * h, a.y * e + b.y * g + c.y * h, a.z * e + b.z * g + c.z * h);
          if (cell >= 0) filled[cell] = 1;
        }
      }
    });
    return (x, y, z) => { const i = index(x, y, z); return i < 0 ? null : filled[i] === 1; };
  }
  // position on screen, and whether the visitor can really see the spot from here
  function locate(spot) {
    p.fromArray(spot.position); facing(spot, f);
    turntable.worldToLocal(eye.copy(camera.position));
    d.copy(eye).sub(p).normalize();
    let visible = d.dot(f) > 0.3;
    if (visible && solid) {
      const q = p.clone().addScaledVector(f, CELL * 1.75), step = CELL / 2;
      d.copy(eye).sub(q); const far = d.length(); d.normalize();
      for (let s = 0, hits = 0; s < far; s += step) {
        const full = solid(q.x + d.x * s, q.y + d.y * s, q.z + d.z * s);
        if (full === null) break;                  // left the jug behind
        hits = full ? hits + 1 : 0;
        if (hits > 1) { visible = false; break; }
      }
    }
    turntable.localToWorld(p).project(camera);
    return { x: ((p.x + 1) / 2) * innerWidth, y: ((1 - p.y) / 2) * innerHeight, visible };
  }
  // the point of the surface under a screen position (used by the edit mode)
  function pick(x, y) {
    const ray = new THREE.Raycaster();
    ray.setFromCamera(new THREE.Vector2((x / innerWidth) * 2 - 1, 1 - (y / innerHeight) * 2), camera);
    const hit = ray.intersectObject(turntable, true)[0];
    return hit ? turntable.worldToLocal(hit.point.clone()).toArray() : null;
  }
  const spotPose = (spot, distance) => ({
    yaw: rad(spot.yaw), tilt: clamp(rad(spot.tilt), controls.minPolarAngle, controls.maxPolarAngle), distance,
    target: keepNear(new THREE.Vector3().fromArray(spot.position), distance),
  });
  // turn to a spot without opening it
  function turnTo(spot, ms = 500) {
    flyTo(spotPose(spot, Math.min(look().distance, homeDistance)), fit(), ms);
  }
  // hold a spot inside a box while it is being read, then go back to where the visitor was
  function hold(spot, box, ms = 800) {
    focus = { spot, box, back: focus?.back ?? { ...look(), target: controls.target.clone() } };
    controls.enabled = false;
    const to = spotPose(spot, homeDistance * 0.7), y = spot.position[1];
    // however small the box is, the spot stays near its middle
    const room = 0.2 * (box.getBoundingClientRect().height / innerHeight) * 2 * Math.tan(rad(camera.fov / 2)) * to.distance;
    to.target.y = clamp(to.target.y, y - room, y + room);
    flyTo(to, fit(box), ms);
  }
  function release(ms = 600) {
    if (!focus) return;
    const { back } = focus;
    focus = null;
    controls.enabled = turning;
    flyTo(back, fit(), ms);
  }

  controls.addEventListener("start", () => stop("home", "nudge"));

  // One press of a button or key. Quick presses add up instead of cancelling each other.
  let goal = null;
  function nudge({ yaw = 0, tilt = 0, zoom = 1, along = 0 }) {
    stop("home");
    const from = look(), t0 = controls.target.clone(), t = t0.clone();
    if (!running.some((a) => a.name === "nudge")) goal = { ...from, y: t0.y };
    goal.yaw += rad(yaw);
    goal.tilt = clamp(goal.tilt + rad(tilt), controls.minPolarAngle, controls.maxPolarAngle);
    goal.distance = clamp(goal.distance * zoom, controls.minDistance, controls.maxDistance);
    const slack = size.y * 0.5 * clamp(1 - goal.distance / homeDistance, 0, 1);
    goal.y = clamp(goal.y + along, middle.y - slack, middle.y + slack);
    const to = { ...goal }, mix = THREE.MathUtils.lerp;
    animate("nudge", 260, (k) => {
      t.set(t0.x, mix(t0.y, to.y, k), t0.z);
      setPose(mix(from.yaw, to.yaw, k), mix(from.tilt, to.tilt, k), mix(from.distance, to.distance, k), t);
    });
  }

  function resize() {
    renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
    renderer.setSize(innerWidth, innerHeight, false);
    if (stage) {
      const open = focus;
      goHome(0);
      if (open) { focus = null; hold(open.spot, open.box, 0); }
    }
    request();
  }
  let size0 = "";
  addEventListener("resize", () => {
    const s = innerWidth + "x" + innerHeight;
    if (s !== size0) { size0 = s; resize(); }
  });

  // --- loading ---------------------------------------------------------------
  async function load(onProgress) {
    const draco = new DRACOLoader().setDecoderPath("vendor/three/addons/libs/draco/");
    const gltf = await new GLTFLoader().setDRACOLoader(draco).loadAsync(MODEL.file, (e) => {
      const total = e.lengthComputable ? e.total : MODEL.bytes;
      if (total) onProgress(Math.min(e.loaded / total, 1));
    });
    draco.dispose();
    const jug = gltf.scene;
    jug.rotation.y = rad(VIEW.turnY);
    const max = renderer.capabilities.getMaxAnisotropy();
    jug.traverse((o) => {
      if (!o.isMesh) return;
      o.castShadow = o.receiveShadow = true;
      for (const map of [o.material.map, o.material.normalMap]) if (map) map.anisotropy = Math.min(8, max);
    });
    const box = new THREE.Box3().setFromObject(jug);
    box.getSize(size);
    middle.set(0, (box.min.y + box.max.y) / 2, 0);
    frontHalf = Math.max(-box.min.x, box.max.x) * 1.04;
    radius = Math.max(-box.min.x, box.max.x, -box.min.z * 0.9, box.max.z * 0.9);
    key.target.position.copy(middle); edge.target.position.copy(middle);
    key.position.y += middle.y; edge.position.y += middle.y;
    solid = buildSolid(jug);
    turntable.add(jug);
    await renderer.compileAsync(scene, camera);
    loaded = true;
  }

  return {
    load, nudge, locate, pick, turnTo, hold, release,
    onFrame(fn) { afterFrame = fn; request(); },
    reset: () => goHome(700),
    // move to a step: which box to fit into, and whether the viewer may turn the jug
    enter(box, { interactive, pour = false, ms = 900 }) {
      const first = !stage;
      pouring = pour;
      tipGoal = 0;
      focus = null;
      stage = box;
      turning = interactive;
      if (first) { size0 = innerWidth + "x" + innerHeight; resize(); } else goHome(ms);
      controls.enabled = interactive;
    },
    // tip the jug forward, in degrees; onPour reports the angle and how strongly the light flows (0..1)
    tilt(deg) { tipGoal = clamp(deg, 0, POUR.max); request(); },
    onPour(fn) { onTip = fn; },
    // the point the jug turns around, on screen
    pivot() { const q = tipper.position.clone().project(camera); return { x: ((q.x + 1) / 2) * innerWidth, y: ((1 - q.y) / 2) * innerHeight }; },
    // where the light lands, on screen
    landing() {
      const q = new THREE.Vector3().fromArray(light.state().landing ?? [0, POUR.ground, 0]).project(camera);
      return { x: ((q.x + 1) / 2) * innerWidth, y: ((1 - q.y) / 2) * innerHeight };
    },
    introTurn() {
      if (calm.matches || !loaded) return request();
      const from = -rad(VIEW.introTurn);
      turntable.rotation.y = from;
      animate("intro", VIEW.introSeconds * 1000, (k) => { turntable.rotation.y = from * (1 - k); });
    },
    // for checks from the browser console
    state: () => ({ tip, light: light.state(), lip: way.at(-1).now.toArray(), yaw: THREE.MathUtils.radToDeg(look().yaw), tilt: THREE.MathUtils.radToDeg(look().tilt), distance: look().distance, home: homeDistance, target: controls.target.toArray(), turn: THREE.MathUtils.radToDeg(turntable.rotation.y), moving: running.map((a) => a.name), last, info: { ...renderer.info.render } }),
  };
}
