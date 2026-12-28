// Pouring. The controls stand beside the jug in the main view; the first touch turns the jug to its side.
// Ways to pour: tilting the phone, or the slider, dragging and arrow keys instead.
import { POUR_TEXT as T } from "../data/content.js";
import { POUR } from "../data/pour.js";

const rad = Math.PI / 180, clamp = (x, a, b) => Math.min(b, Math.max(a, x));

// How far the right edge of the screen points down, in degrees. Works for a phone held upright or lying flat.
export function lean({ beta, gamma }, turn = 0) {
  const x = Math.cos(beta * rad) * Math.sin(gamma * rad), y = -Math.sin(beta * rad), a = turn * rad;
  return Math.asin(clamp(x * Math.cos(a) - y * Math.sin(a), -1, 1)) / rad;
}

export function createPour({ viewer, canvas, root, begin, onDone }) {
  const $ = (s) => root.querySelector(s);
  const start = $(".start"), manual = $(".manual"), slider = $("input"), hint = $(".hint"), swap = $(".swap"), press = $(".press"), says = $("[role=status]");
  const phone = matchMedia("(pointer: coarse)").matches && "DeviceOrientationEvent" in window;
  let active = false, mode = "", rest = null, heard = false, timer = 0, flowing = false, angle = 0, poured = 0, since = 0, watch = 0;
  const join = () => { if (!active) begin(); };

  slider.max = POUR.max;
  slider.setAttribute("aria-label", T.slider);
  $(".track").style.setProperty("--from", POUR.start / POUR.max);
  start.textContent = T.start;

  function set(deg) {
    angle = clamp(deg, 0, POUR.max);
    viewer.tilt(angle);
    slider.value = Math.round(angle);
    slider.setAttribute("aria-valuetext", `${Math.round(angle)} degrees`);
    press.textContent = angle > POUR.start ? T.upright : T.pour;
  }
  // mode: ask (phone, before Start) | motion | slider
  function use(next, note) {
    mode = next;
    start.hidden = next !== "ask";
    manual.hidden = next !== "slider";
    swap.hidden = next === "slider" && !phone;
    swap.textContent = next === "slider" ? T.useMotion : T.useSlider;
    hint.textContent = note ?? { ask: T.ask, motion: T.motion, slider: !active ? T.cue : phone ? T.hintTouch : T.hint }[next];
    if (next !== "motion") stopListening();
  }

  // --- the phone. The readings are used here and nowhere else; nothing is stored or sent. ---
  function onMotion(e) {
    if (e.beta === null || e.gamma === null) return;
    heard = true;
    const now = lean(e, screen.orientation?.angle ?? window.orientation ?? 0);
    rest ??= clamp(now, -15, 15);                    // the way the phone is held at the start counts as level
    set((now - rest - POUR.phoneRest) * POUR.phoneGain);
  }
  function stopListening() { removeEventListener("deviceorientation", onMotion); clearTimeout(timer); }
  async function listen() {
    try {
      const ask = window.DeviceOrientationEvent?.requestPermission;      // iPhone: only allowed right after a tap
      if (ask && (await ask.call(DeviceOrientationEvent)) !== "granted") return fallBack(T.refused);
    } catch { return fallBack(T.refused); }
    if (!active) return;
    rest = null; heard = false;
    use("motion");
    addEventListener("deviceorientation", onMotion);
    timer = setTimeout(() => { if (!heard) fallBack(T.noMotion); }, 1500);
  }
  function fallBack(note) {
    if (!active) return;
    use("slider", note);
    slider.focus({ preventScroll: true });
  }
  start.addEventListener("click", () => { join(); listen(); });
  swap.addEventListener("click", () => {
    if (mode === "slider") listen();
    else { use("slider"); slider.focus({ preventScroll: true }); }
  });

  // --- slider, button, arrow keys, dragging the jug ---
  slider.addEventListener("input", () => { const to = +slider.value; cancelAnimationFrame(gliding); join(); set(to); });
  press.addEventListener("click", () => { join(); glide(angle > POUR.start ? 0 : POUR.full + 4); });
  let gliding = 0;
  function glide(to) {
    cancelAnimationFrame(gliding);
    if (matchMedia("(prefers-reduced-motion: reduce)").matches) return set(to);
    const from = angle, t0 = performance.now();
    const go = (now) => {
      const t = clamp((now - t0) / 1400, 0, 1);
      set(from + (to - from) * t * t * (3 - 2 * t));
      if (t < 1 && active) gliding = requestAnimationFrame(go);
    };
    gliding = requestAnimationFrame(go);
  }
  addEventListener("keydown", (e) => {
    if (!active || mode === "motion" || e.metaKey || e.ctrlKey || e.altKey || e.target === slider || document.querySelector("dialog[open]")) return;
    const by = { ArrowRight: 4, ArrowUp: 4, ArrowLeft: -4, ArrowDown: -4 }[e.key];
    if (!by) return;
    e.preventDefault();
    cancelAnimationFrame(gliding);
    if (mode === "ask") use("slider");
    set(angle + by);
  });
  let hand = null;
  canvas.addEventListener("pointerdown", (e) => {
    if (!active || hand || e.button) return;
    cancelAnimationFrame(gliding);
    if (mode !== "slider") use("slider");
    hand = { id: e.pointerId, x: e.clientX, y: e.clientY };
    canvas.setPointerCapture(e.pointerId);
  });
  canvas.addEventListener("pointermove", (e) => {
    if (!hand || e.pointerId !== hand.id) return;
    const c = viewer.pivot(), dx = e.clientX - hand.x, dy = e.clientY - hand.y;
    let rx = hand.x - c.x, ry = hand.y - c.y;
    if (Math.hypot(rx, ry) < 60) { rx = 0; ry = -90; }           // near the middle: a sideways drag tips the jug
    set(angle + (rx * dy - ry * dx) / Math.max(rx * rx + ry * ry, 6400) / rad);
    hand.x = e.clientX; hand.y = e.clientY;
  });
  for (const n of ["pointerup", "pointercancel"]) addEventListener(n, (e) => { if (e.pointerId === hand?.id) hand = null; });

  viewer.onPour((_, flow) => {
    if (flow > 0 === flowing) return;
    flowing = flow > 0;
    root.toggleAttribute("data-flowing", flowing);
    if (!active) return;
    says.textContent = flowing ? T.flowing : T.stopped;
    clearInterval(watch);
    since = performance.now();
    if (flowing) watch = setInterval(count, 100);
  });

  // once enough light has left the jug, the pour is finished
  function count() {
    const now = performance.now();
    poured += Math.min(250, now - since); since = now;
    if (poured < POUR.seconds * 1000) return;
    clearInterval(watch);
    if (!active || !flowing) return;
    hint.textContent = says.textContent = T.done;
    onDone();
  }

  let step = "";
  return {
    show(next) {
      if (next === step) return;
      step = next;
      active = next === "pour";
      clearInterval(watch);
      poured = 0;
      cancelAnimationFrame(gliding);
      hand = null;
      says.textContent = "";
      set(0);
      use(phone ? "ask" : "slider");
    },
  };
}
