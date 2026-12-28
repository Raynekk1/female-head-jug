// The four possible settings: the labels beside the jug, and a short drawn animation for each.
import { USES } from "../data/content.js";
import { tags } from "./evidence.js";
import { calm, createPlayer } from "./player.js";
import { openSupport } from "./sheets.js";
import { OUTLINE, JUG } from "./scenes/jug.js";
import { cup } from "./scenes/figure.js";
import { display } from "./scenes/display.js";
import { banquet } from "./scenes/banquet.js";
import { ritual } from "./scenes/ritual.js";
import { tomb } from "./scenes/tomb.js";

export const SCENES = { display, banquet, ritual, tomb };

// one drawing; frame(t) shows it at t seconds
export function drawing(id) {
  const scene = SCENES[id], svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("viewBox", "0 44 720 664");
  svg.setAttribute("class", "scene");
  svg.setAttribute("role", "img");
  svg.setAttribute("aria-label", USES.find((u) => u.id === id).drawing);
  svg.innerHTML = scene.svg;
  scene.frame(svg, scene.still);
  return { svg, scene };
}

// a tiny jug standing at x, y
export const smallJug = (x, y, k, cls = "clay") => `<path class="${cls}" fill-rule="evenodd" transform="translate(${x} ${y}) scale(${k}) translate(${-JUG.foot[0]} ${-JUG.foot[1]})" d="${OUTLINE}"/>`;
// every label has the shape of its place: a niche, a cup, an altar, a tomb with a gable
const SIGNS = {
  display: `<path class="place" stroke-width="2" d="M8 62V26C8 -4 72 -4 72 26V62Z"/>${smallJug(38, 55, 0.056)}<path class="clay" d="M2 56H78V62H2Z"/>`,
  banquet: `<g transform="translate(0 4)">${cup(40, 58, 0.98)}<path class="place" stroke-width="3" d="M9 22C-3 18 -2 34 14 34M71 22C83 18 82 34 66 34"/></g>`,
  ritual: `<path class="clay" d="M12 26H68V34H62V54H70V62H10V54H18V34H12Z"/><path class="ink" stroke-width="2" d="M25 40H55V50H25Z"/><path class="pouring" d="M38 2H42L41.500 26H38.500Z"/>`,
  tomb: `<path class="clay" d="M2 24L40 2L78 24V30H73V62H7V30H2Z"/><path class="dark" d="M25 62V34H55V62Z"/><path class="ink" stroke-width="2" d="M14 24H66"/>${smallJug(39, 61, 0.031)}`,
};

export function createUses({ root, settings, go }) {
  const $ = (s) => root.querySelector(s);
  const line = $(".time i"), stage = $(".drawn");
  let now = null, use = null;
  const player = createPlayer({
    play: $(".play"), again: $(".again"),
    draw(t) { now.scene.frame(now.svg, t); line.style.transform = `scaleX(${t / now.scene.seconds})`; },
  });
  for (const u of USES) {
    const b = document.createElement("button");
    b.type = "button"; b.dataset.use = u.id;
    b.innerHTML = `<svg class="scene" viewBox="-4 -2 88 68" aria-hidden="true">${SIGNS[u.id]}</svg><span></span>`;
    b.lastChild.textContent = u.title;
    b.addEventListener("click", () => go(use?.id === u.id ? "explore" : u.id));   // press again to go back to the jug
    settings.append(b);
  }
  $(".support").addEventListener("click", () => { player.run(false); openSupport(use); });

  return {
    show(id) {
      const next = USES.find((u) => u.id === id) ?? null;
      if (next === use) return;
      use = next;
      for (const b of settings.querySelectorAll("button")) b.setAttribute("aria-pressed", b.dataset.use === id);
      player.run(false);
      if (!use) return;
      now = drawing(id);
      stage.replaceChildren(now.svg);
      $("h2").textContent = use.title;
      $(".claim").textContent = use.claims[0].text;
      $(".tags").replaceChildren(...tags(use.claims[0]));
      player.length(now.scene.seconds);
      if (calm.matches) player.seek(now.scene.still); else player.restart();
    },
    // for checks from the browser console
    at(s) { player.run(false); player.seek(s); },
    state: () => ({ ...player.state(), use: use?.id }),
  };
}
