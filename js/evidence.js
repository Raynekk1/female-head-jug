import { LABELS, SOURCES } from "../data/content.js";

// One shape per label, so the meaning never depends on colour.
const SHAPES = {
  recorded: '<circle cx="8" cy="8" r="5" fill="currentColor"/>',
  comparable: '<circle cx="8" cy="8" r="5"/><path d="M8 3a5 5 0 0 0 0 10z" fill="currentColor" stroke="none"/>',
  interpretation: '<circle cx="8" cy="8" r="5"/>',
  unknown: '<path d="M5.2 5.8a2.8 2.8 0 1 1 4.3 2.4c-.9.6-1.5 1.1-1.5 2.1"/><path d="M8 13.2v.1" stroke-width="2" stroke-linecap="round"/>',
  "to-check": '<path d="M3 3h10v10H3z"/>',
};

export function tag(label) {
  const el = document.createElement("span");
  el.className = "tag";
  el.dataset.label = label;
  el.innerHTML = `<svg viewBox="0 0 16 16" aria-hidden="true">${SHAPES[label]}</svg><b></b>`;
  el.querySelector("b").textContent = LABELS[label].name;
  return el;
}

const norm = (s) => (typeof s === "string" ? { id: s } : s);

export function sourceLine(sources) {
  if (!sources.length) return "Source to be added";
  return "Source: " + sources.map(norm).map((s) =>
    s.id === "own" ? "author’s own interpretation" : s.page ? `${s.id}, ${s.page}` : s.id).join("; ");
}

const needsCheck = (sources) => sources.map(norm).some((s) => SOURCES[s.id]?.status === "to-check");

// The label row shown under every claim about the jug.
export function evidence({ label, sources }) {
  const row = document.createElement("div");
  row.className = "evidence";
  row.append(tag(label));
  if (needsCheck(sources)) row.append(tag("to-check"));
  const src = document.createElement("span");
  src.textContent = sourceLine(sources);
  row.append(src);
  return row;
}

// The labels alone, for places where the source is one press away.
export const tags = ({ label, sources }) => [tag(label), ...(needsCheck(sources) ? [tag("to-check")] : [])];

// Short form for the bubble: the label, and one button for the source.
export const sourceRefs = (sources) => sources.map(norm);
export function claimRow({ label, sources }, onToggle) {
  const row = document.createElement("div");
  row.className = "row";
  const name = tag(label);
  row.append(name);
  if (!sources.length) { row.append("Source to be added"); return row; }
  const b = document.createElement("button");
  b.type = "button";
  b.className = "link";
  const how = howToReadButton();
  let open = false;
  const draw = () => {
    row.firstChild.replaceWith(open ? how : name);
    b.setAttribute("aria-expanded", open);
    b.replaceChildren(open ? "Back to text" : needsCheck(sources) ? tag("to-check") : "Source");
  };
  b.addEventListener("click", () => { open = !open; draw(); onToggle(open); });
  draw();
  row.append(b);
  return row;
}

export function howToReadButton() {
  const b = document.createElement("button");
  b.type = "button";
  b.className = "link";
  b.textContent = "How to read this";
  b.addEventListener("click", () => document.getElementById("how").showModal());
  return b;
}

export function fillLegend(dl) {
  for (const key of Object.keys(LABELS)) {
    const dt = document.createElement("dt");
    dt.append(tag(key));
    const dd = document.createElement("dd");
    dd.textContent = LABELS[key].meaning;
    dl.append(dt, dd);
  }
}
