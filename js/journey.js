// The journey: the poured light becomes a line that passes six places. Solid = recorded, dashed = unknown.
import { JOURNEY, JOURNEY_TEXT as T } from "../data/content.js";
import { tags } from "./evidence.js";
import { calm, createPlayer } from "./player.js";
import { openSupport } from "./sheets.js";
import { STATIONS, pose } from "./scenes/stations.js";
import { ease } from "./scenes/figure.js";

const STEP = 640, STAY = 5, MOVE = 2.5, LINE = 436, TOP = 84, TALL = 400;   // widths in drawing units, times in seconds
const stops = JOURNEY.length, SECONDS = stops * (STAY + MOVE);              // 45 s
const height = (x) => { const u = (((x % STEP) + STEP) % STEP) / STEP; return LINE + 26 * Math.sin(2 * Math.PI * u) * ease(u, 0.2, 0.4) * (1 - ease(u, 0.6, 0.8)); };
const track = (a, b) => { let d = ""; for (let x = a; x <= b; x += 8) d += `${d ? "L" : "M"}${x} ${height(x).toFixed(1)}`; return d; };

export function createJourney({ root, onEnd }) {
  const $ = (s) => root.querySelector(s);
  const parts = JOURNEY.slice(0, -1).map((j, i) => `<path class="${j.lineToNext}" d="${track(i * STEP, (i + 1) * STEP)}"/>`).join("");
  const svg = document.createElementNS("http://www.w3.org/2000/svg", "svg");
  svg.setAttribute("class", "scene");
  svg.setAttribute("role", "img");
  svg.setAttribute("aria-label", T.drawing);
  svg.innerHTML = `<defs><clipPath id="behind"><rect x="-900" y="0" height="600"/></clipPath><radialGradient id="shine"><stop offset="0" stop-color="var(--gold)" stop-opacity=".75"/><stop offset="1" stop-color="var(--gold)" stop-opacity="0"/></radialGradient></defs>
    ${JOURNEY.map((j, i) => `<g class="stop" transform="translate(${i * STEP} 0)">${STATIONS[j.id]}</g>`).join("")}
    <g class="path ahead">${parts}</g><g class="path lit" clip-path="url(#behind)">${parts}</g>
    <g class="light"><circle r="44" fill="url(#shine)"/><circle r="6.500" fill="var(--gold)"/></g>`;
  pose(svg);
  $(".drawn").append(svg);

  const row = $(".stops");
  JOURNEY.forEach((j, i) => {
    const li = document.createElement("li"), b = document.createElement("button");
    if (j.lineToNext) li.dataset.line = j.lineToNext;
    b.type = "button";
    b.innerHTML = "<i></i><span></span>";
    b.lastChild.textContent = j.title;
    b.addEventListener("click", () => { player.run(false); player.seek(i * (STAY + MOVE) + 0.01); });
    li.append(b); row.append(li);
  });

  const box = $(".drawn"), rect = svg.querySelector("#behind rect"), light = svg.querySelector(".light");
  let shown = -1, x = 0, wide = 700;
  const frameIt = () => svg.setAttribute("viewBox", `${(x - wide / 2).toFixed(1)} ${TOP} ${wide.toFixed(1)} ${TALL}`);
  new ResizeObserver(([e]) => { const r = e.contentRect; if (r.height > 0) { wide = Math.max(400, (TALL * r.width) / r.height); frameIt(); } }).observe(box);
  function draw(t) {
    const i = Math.min(stops - 1, Math.floor(t / (STAY + MOVE))), on = i < stops - 1 ? ease(t - i * (STAY + MOVE), STAY, STAY + MOVE) : 0;
    x = (i + on) * STEP;
    rect.setAttribute("width", 900 + x);
    light.setAttribute("transform", `translate(${x.toFixed(1)} ${height(x).toFixed(1)})`);
    frameIt();
    const now = on > 0.6 ? i + 1 : i;
    if (now === shown) return;
    shown = now;
    const j = JOURNEY[now];
    $("h2").textContent = j.title;
    $(".claim").textContent = j.text;
    $(".tags").replaceChildren(...tags(j));
    [...row.querySelectorAll("button")].forEach((b, k) => { if (k === now) b.setAttribute("aria-current", "step"); else b.removeAttribute("aria-current"); });
    svg.querySelectorAll(".stop").forEach((g, k) => g.classList.toggle("near", k === now));
  }
  const end = (on) => { root.toggleAttribute("data-end", on); document.body.toggleAttribute("data-end", on); if (on) onEnd(); };
  const player = createPlayer({ play: $(".play"), again: $(".again"), draw, onEnd: () => end(true) });
  player.length(SECONDS);
  $(".support").addEventListener("click", () => { player.run(false); openSupport({ claims: [JOURNEY[shown]], drawing: T.imagined }); });
  $(".skip").addEventListener("click", () => { player.run(false); end(true); });

  let active = false;
  return {
    show(on, wait = false) {
      if (on === active) return;
      active = on;
      player.run(false);
      end(false);
      if (!on) return;
      player.seek(0);
      if (!wait && !calm.matches) player.run(true);
    },
    play() { if (active && !calm.matches) player.run(true); },
    again() { end(false); player.restart(); },
    // where the light is on screen
    lightAt() { const r = light.lastElementChild.getBoundingClientRect(); return { x: r.left + r.width / 2, y: r.top + r.height / 2 }; },
    at(s) { player.run(false); player.seek(s); },
    state: () => ({ ...player.state(), stop: JOURNEY[shown]?.id, end: root.hasAttribute("data-end") }),
  };
}
