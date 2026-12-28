import { SITE, USES, JOURNEY_END } from "../data/content.js";
import { MODEL } from "../data/model.js";
import { evidence, howToReadButton, fillLegend } from "./evidence.js";
import { showStatic } from "./static.js";
import { createHotspots } from "./hotspots.js";
import { createDetail } from "./detail.js";
import { createPour } from "./pour.js";
import { createUses, smallJug } from "./scene.js";
import { createJourney } from "./journey.js";
import { openSources } from "./sheets.js";
import { flood } from "./flood.js";

const $ = (s, root = document) => root.querySelector(s);
const canvas = $("#view");
let viewer = null, spots = null, pour = null, current = null;

// --- text -----------------------------------------------------------------
document.title = SITE.name;
SITE.title.forEach((word, i) => { $("#title").children[i].textContent = word; });
$(".subtitle").textContent = SITE.subtitle;
$("#intro .evidence").replaceWith(evidence(SITE.subtitleEvidence));
$("#intro .evidence").append(howToReadButton());
$("#start").textContent = SITE.startButton;
$("#explore .hint").textContent = SITE.exploreHint;
$("footer p").textContent = SITE.footer;
$("footer button").addEventListener("click", openSources);
$("#journey .see").textContent = JOURNEY_END;
$("#pour .cue svg").innerHTML = `<path class="drip" d="M50 20V60"/><g class="tipping">${smallJug(26, 54, 0.062)}</g>`;
fillLegend($("#how dl"));

// --- views -----------------------------------------------------------------
// The jug is the main view. Settings and pouring happen around it; the journey follows from the pour.
const scenes = USES.map((u) => u.id), VIEWS = ["intro", "explore", "pour", "journey", ...scenes];
// pushState, because changing location.hash would take the focus away from the slider
const go = (id) => { if (location.hash.slice(1) !== id) history.pushState(null, "", `#${id}`); show(id); };

function show(id, { wait = false } = {}) {
  if (id === current) return;
  const first = current === null, step = scenes.includes(id) ? "uses" : id;
  const before = document.body.dataset.step;
  current = id;
  document.body.dataset.step = step;
  // the pouring controls already stand beside the jug in the main view
  for (const s of document.querySelectorAll("main > section")) s.hidden = s.id !== step && !(step === "explore" && s.id === "pour");
  $("#settings").hidden = step !== "explore" && step !== "uses";
  $("#back").hidden = step === "intro";
  $("#back").setAttribute("aria-label", step === "explore" ? "Back to the start" : "Back to the jug");
  const interactive = step === "explore";
  canvas.tabIndex = interactive ? 0 : -1;
  canvas.setAttribute("role", interactive ? "application" : "img");
  canvas.setAttribute("aria-label", SITE.imageAlt);
  if (first || step !== before) viewer?.enter($(`#${step} [data-stage]`), { interactive, pour: step === "pour" });
  spots?.show(interactive);
  pour?.show(step);
  uses.show(id);
  journey.show(step === "journey", wait);
  const at = document.activeElement;
  if (!first && !(at?.offsetParent && at.closest("#pour, #settings"))) $(`#${step} :is(h1, h2)`).focus({ preventScroll: true });
}
const fromHash = () => (VIEWS.includes(location.hash.slice(1)) ? location.hash.slice(1) : location.hash === "#uses" ? "explore" : "intro");
addEventListener("hashchange", () => show(fromHash()));
$("#back").addEventListener("click", () => go(current === "explore" ? "intro" : "explore"));
$("#title").tabIndex = -1;
$("#start").addEventListener("click", () => go("explore"));

const uses = createUses({ root: $("#uses"), settings: $("#settings"), go });
const journey = createJourney({ root: $("#journey"), onEnd() { viewer?.enter($("#journey [data-stage]"), { interactive: false }); $("#journey .home").focus({ preventScroll: true }); } });
$("#journey .home").addEventListener("click", () => go("explore"));
$("#journey .once").addEventListener("click", () => { journey.again(); $("#journey h2").focus({ preventScroll: true }); });

// the poured light fills the screen and gathers again as the first point of the journey
function toJourney() {
  flood({
    from: viewer.landing(), to: () => journey.lightAt(),
    cover() { if (current !== "pour") return false; history.pushState(null, "", "#journey"); show("journey", { wait: true }); },
    done: () => journey.play(),
  });
}

// --- turning and zooming without dragging ------------------------------------
const ACTIONS = {
  left: () => viewer.nudge({ yaw: 20 }), right: () => viewer.nudge({ yaw: -20 }),
  in: () => viewer.nudge({ zoom: 0.8 }), out: () => viewer.nudge({ zoom: 1.25 }),
  reset: () => viewer.reset(),
};
for (const b of document.querySelectorAll("[data-do]")) b.addEventListener("click", () => ACTIONS[b.dataset.do]());
canvas.addEventListener("keydown", (e) => {
  if (current !== "explore" || e.metaKey || e.ctrlKey || e.altKey) return;
  const along = e.shiftKey;
  const map = {
    ArrowLeft: ACTIONS.left, ArrowRight: ACTIONS.right,
    ArrowUp: () => viewer.nudge(along ? { along: 0.25 } : { tilt: -10 }),
    ArrowDown: () => viewer.nudge(along ? { along: -0.25 } : { tilt: 10 }),
    "+": ACTIONS.in, "=": ACTIONS.in, "-": ACTIONS.out, 0: ACTIONS.reset, Home: ACTIONS.reset,
  };
  if (map[e.key]) { e.preventDefault(); map[e.key](); }
});

// --- hotspots and the round window ---------------------------------------------
function setUpHotspots() {
  const box = $("#detail");
  let open = null;
  const detail = createDetail({
    dialog: box,
    target: () => open && viewer.locate(open.data),
    onClose() {
      viewer.release();
      spots.mark(null);
      open?.el.focus({ preventScroll: true });
      open = null;
    },
  });
  const onOpen = (spot) => {
    open = spot;
    detail.open(spot.id, spot.data.image, { x: spot.x, y: spot.y });
    spots.mark(spot.id);
    viewer.hold(spot.data, $(".hold"));
  };
  spots = createHotspots({ viewer, canvas, layer: $("#spots"), stage: $("#explore .stage"), onOpen });
  spots.show(current === "explore");
  if (new URLSearchParams(location.search).has("edit")) {
    import("./edit.js").then((m) => m.startEditing({ viewer, canvas, spots, onOpen }));
    go("explore");
  }
}

// --- start -------------------------------------------------------------------
function fallback(reason) {
  console.warn("Showing the static version:", reason);
  showStatic($("#static"));
}
function has3D() {
  if (new URLSearchParams(location.search).has("static")) return false;
  return !!document.createElement("canvas").getContext("webgl2");
}

show(fromHash());
if (!has3D()) fallback("no 3D support");
else {
  const box = $("#loading"), text = $("p", box), bar = $("i", box);
  text.textContent = SITE.loading;
  try {
    const { createViewer } = await import("./viewer.js");
    viewer = createViewer(canvas);
    await viewer.load((p) => {
      text.textContent = `${SITE.loading} ${Math.round(p * 100)}%`;
      bar.style.transform = `scaleX(${p})`;
    });
    await document.fonts.ready;
    const step = document.body.dataset.step;
    viewer.enter($(`#${step} [data-stage]`), { interactive: step === "explore", pour: step === "pour" });
    setUpHotspots();
    pour = createPour({ viewer, canvas, root: $("#pour"), begin: () => go("pour"), onDone: toJourney });
    pour.show(step);
    if (current === "intro") viewer.introTurn();
    box.hidden = true;
    canvas.classList.add("ready");
    $("#placeholder").hidden = !MODEL.placeholder;
    window.pouringLight = viewer;
    Object.assign(viewer, { uses, journey });
  } catch (e) { fallback(e); }
}
