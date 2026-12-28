// The golden light: a stream made of small steps that leave the lip and fall, and the glow where it lands.
import * as THREE from "three";
import { POUR } from "../data/pour.js";

const STEP = 1 / 60, MAX = 110, LEAD = 10;   // seconds between two steps, most steps, rows inside the spout
const GRAVITY = 7;                            // slower than water, so the eye can follow it
const SPREAD = 5;                             // the ribbon is wider than the stream, to hold its glow

const NOISE = `
  float hash(vec2 p){ return fract(sin(dot(p, vec2(41.3, 289.1))) * 43758.5453); }
  float noise(vec2 p){ vec2 i = floor(p), f = fract(p); f = f*f*(3.0-2.0*f);
    return mix(mix(hash(i), hash(i+vec2(1,0)), f.x), mix(hash(i+vec2(0,1)), hash(i+vec2(1,1)), f.x), f.y); }`;
// light is added to what is behind it
const glow = (o) => new THREE.ShaderMaterial({
  transparent: true, depthWrite: false, side: THREE.DoubleSide, toneMapped: false,
  blending: THREE.CustomBlending, blendSrc: THREE.OneFactor, blendDst: THREE.OneFactor, ...o,
});

export function createLight(scene, still) {
  const css = getComputedStyle(document.documentElement).getPropertyValue("--gold").trim() || "#d6a437";
  const gold = new THREE.Color().setStyle(css, THREE.LinearSRGBColorSpace);   // used as it is on screen
  const lamp = new THREE.Color(css);

  // --- the stream -----------------------------------------------------------
  const rows = MAX + LEAD, geo = new THREE.BufferGeometry();
  const at = new Float32Array(rows * 6), dir = new Float32Array(rows * 6), info = new Float32Array(rows * 8);
  const index = [];
  for (let i = 0; i < rows; i++) {
    info[i * 8] = -1; info[i * 8 + 4] = 1;                    // side
    if (i < rows - 1) index.push(i * 2, i * 2 + 1, i * 2 + 2, i * 2 + 1, i * 2 + 3, i * 2 + 2);
  }
  geo.setAttribute("position", new THREE.BufferAttribute(at, 3).setUsage(THREE.DynamicDrawUsage));
  geo.setAttribute("along", new THREE.BufferAttribute(dir, 3).setUsage(THREE.DynamicDrawUsage));
  geo.setAttribute("info", new THREE.BufferAttribute(info, 4).setUsage(THREE.DynamicDrawUsage)); // side, width, strength, born
  geo.setIndex(index);
  const stream = new THREE.Mesh(geo, glow({
    uniforms: { gold: { value: gold }, ground: { value: POUR.ground } },
    vertexShader: `
      attribute vec3 along; attribute vec4 info;
      varying float side, strength, born, height;
      void main(){
        vec4 c = viewMatrix * vec4(position, 1.0);
        vec3 t = mat3(viewMatrix) * along, n = cross(t, normalize(c.xyz));
        n = normalize(n + vec3(1e-5, 0.0, 0.0));
        c.xyz += n * info.x * info.y * ${SPREAD.toFixed(1)};
        side = info.x * ${SPREAD.toFixed(1)}; strength = info.z; born = info.w; height = position.y;
        gl_Position = projectionMatrix * c;
      }`,
    fragmentShader: `
      uniform vec3 gold; uniform float ground;
      varying float side, strength, born, height; ${NOISE}
      void main(){
        float threads = 0.62 + 0.55 * noise(vec2(side * 2.6 + 7.0, born * 5.0)) * noise(vec2(side * 1.1, born * 11.0 + 3.0)) * 2.0;
        float core = exp(-side * side * 1.9) * threads, edge = smoothstep(${SPREAD.toFixed(1)}, 1.0, abs(side));
        float halo = exp(-abs(side) * 1.15) * 0.34 * edge;
        float a = strength * smoothstep(ground - 0.02, ground + 0.05, height);
        vec3 c = (mix(gold, vec3(1.0, 0.95, 0.80), core * core * 0.55) * core + gold * halo) * a;
        gl_FragColor = vec4(c, min(1.0, max(c.r, c.g)));
      }`,
  }));
  stream.frustumCulled = false;
  stream.renderOrder = 2;

  // --- where it lands ---------------------------------------------------------
  const pool = new THREE.Mesh(new THREE.PlaneGeometry(2, 2).rotateX(-Math.PI / 2), glow({
    uniforms: { gold: { value: gold }, level: { value: 0 } },
    vertexShader: `varying vec2 p; void main(){ p = position.xz; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }`,
    fragmentShader: `uniform vec3 gold; uniform float level; varying vec2 p;
      void main(){ float r = length(p), edge = smoothstep(1.0, 0.55, r);
        float a = (exp(-r * r * 34.0) * 0.9 + exp(-r * 3.6) * 0.5) * edge * level;
        gl_FragColor = vec4(mix(gold, vec3(1.0, 0.95, 0.8), a * 0.35) * a, min(1.0, a)); }`,
  }));
  pool.renderOrder = 1;

  // two small lamps let the light fall on the jug itself
  const inside = new THREE.PointLight(lamp, 0, 1.1, 1.6), below = new THREE.PointLight(lamp, 0, 4.5, 1.6);
  scene.add(stream, pool, inside, below);
  stream.visible = pool.visible = false;

  const was = { p: new THREE.Vector3(), d: new THREE.Vector3(), flow: 0, known: false };   // the lip in the frame before
  let steps = [], clock = 0, spare = 0, level = 0, landing = null;
  const v = new THREE.Vector3(), out = new THREE.Vector3();
  const fall = (s, age, to) => to.set(s.p.x + s.v.x * age, s.p.y + s.v.y * age - GRAVITY * age * age / 2, s.p.z + s.v.z * age);
  const landsAfter = (s) => (s.v.y + Math.sqrt(Math.max(0, s.v.y * s.v.y + 2 * GRAVITY * (s.p.y - POUR.ground)))) / GRAVITY;

  function row(i, p, d, width, strength, born) {
    for (let k = 0; k < 2; k++) {
      p.toArray(at, i * 6 + k * 3); d.toArray(dir, i * 6 + k * 3);
      const j = i * 8 + k * 4; info[j + 1] = width; info[j + 2] = strength; info[j + 3] = born;
    }
  }

  // flow 0..1; way = points through the spout, the last one is the lip, in the space of the room
  function update(dt, flow, way) {
    const lip = way.at(-1);
    out.copy(lip).sub(way.at(-2)).normalize();
    if (!was.known || still()) Object.assign(was, { p: lip.clone(), d: out.clone(), flow, known: true });
    // k = 0: the lip as it was one frame ago, k = 1: now. Without this the stream gets corners when the jug moves.
    const leave = (k = 1) => {
      const f = was.flow + (flow - was.flow) * k;
      return { p: was.p.clone().lerp(lip, k), v: was.d.clone().lerp(out, k).normalize().multiplyScalar(0.55 + 0.35 * f), born: clock, strength: f };
    };
    if (still()) {                                 // reduced motion: one steady stream, nothing travels
      clock = 0; steps = [];
      if (flow > 0) { const s = leave(), n = Math.ceil(landsAfter(s) / STEP) + 2; for (let i = 0; i < Math.min(n, MAX); i++) steps.push({ ...s, born: -i * STEP }); }
    } else {
      clock += dt; spare += dt;
      while (spare >= STEP) { spare -= STEP; const s = leave(dt ? 1 - Math.min(1, spare / dt) : 1); s.born = clock - spare; steps.unshift(s); }
      while (steps.length && (steps.length > MAX || clock - steps.at(-1).born > landsAfter(steps.at(-1)) + STEP * 2)) steps.pop();
    }
    was.p.copy(lip); was.d.copy(out); was.flow = flow;
    // inside the spout
    const seg = way.length - 1;
    for (let i = 0; i < LEAD; i++) {
      const t = (i / LEAD) * seg, k = Math.min(Math.floor(t), seg - 1), f = t - k;
      v.lerpVectors(way[k], way[k + 1], f);
      out.copy(way[k + 1]).sub(way[k]);
      row(i, v, out, POUR.width, flow * THREE.MathUtils.smoothstep(i / LEAD, 0, 0.8), clock + (LEAD - i) * STEP);
    }
    const d = new THREE.Vector3();
    steps.forEach((s, i) => {
      const age = clock - s.born;
      fall(s, age, v); d.set(s.v.x, s.v.y - GRAVITY * age, s.v.z);
      row(LEAD + i, v, d, POUR.width * (0.45 + 0.55 * Math.sqrt(s.strength)) / (1 + 0.9 * age), s.strength, s.born);
    });
    geo.setDrawRange(0, Math.max(0, LEAD + steps.length - 1) * 6);
    for (const n of ["position", "along", "info"]) geo.attributes[n].needsUpdate = true;

    // the glow grows where the light arrives, and fades when nothing arrives
    const last = steps.at(-1), hit = last && clock - last.born >= landsAfter(last) - STEP * 2 ? last.strength : 0;
    if (hit > 0) { fall(last, landsAfter(last), v); landing = still() || !landing || level < 0.02 ? v.clone() : landing.lerp(v, 1 - Math.exp(-dt * 8)); }
    level = still() ? hit : level + (hit - level) * (1 - Math.exp(-dt * (hit > level ? 2.2 : 1.3)));
    if (level < 0.004 && !hit) level = 0;
    if (landing) { pool.position.set(landing.x, POUR.ground, landing.z); below.position.set(landing.x, POUR.ground + 0.35, landing.z); }
    pool.material.uniforms.level.value = level;
    pool.scale.setScalar(0.45 + 0.75 * level);
    inside.position.copy(way[0]); inside.intensity = flow * 1.1;
    below.intensity = level * 6.5;
    const alive = steps.some((s) => s.strength > 0);
    stream.visible = alive || flow > 0;
    pool.visible = level > 0;
    if (!alive && !flow) steps = [];
    return !still() && (alive || flow > 0 || level > 0);        // keep drawing while anything still moves
  }
  return { update, state: () => ({ steps: steps.length, level, landing: landing?.toArray() }) };
}
