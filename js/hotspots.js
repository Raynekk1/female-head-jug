// The seven points of light on the jug and their name labels.
import { HOTSPOTS } from "../data/content.js";
import { SPOTS } from "../data/hotspots.js";

const GAP = 30;        // smallest distance between two labels, in px
const REACH = 26;      // how close a tap must be to a point, in px

export function createHotspots({ viewer, canvas, layer, stage, onOpen }) {
  const list = HOTSPOTS.filter((h) => SPOTS[h.id]).map((h) => {
    const el = document.createElement("button");
    el.type = "button";
    el.className = "spot";
    el.innerHTML = "<i></i><span></span>";
    const label = el.lastChild;
    label.textContent = h.title;
    layer.append(el);
    const item = { id: h.id, data: { ...SPOTS[h.id] }, el, label, side: 1, x: 0, y: 0, shown: false };
    // Keyboard and screen reader: a point on the far side turns into view when it gets focus.
    el.addEventListener("focus", () => { if (!item.shown && !layer.dataset.open) viewer.turnTo(item.data); });
    el.addEventListener("click", () => onOpen(item));
    return item;
  });

  let active = false;
  function draw() {
    if (!active) return;
    const box = stage.getBoundingClientRect(), centre = box.left + box.width / 2;
    for (const s of list) {
      const at = viewer.locate(s.data);
      s.x = at.x; s.y = at.y;
      const inside = at.x > box.left + 8 && at.x < box.right - 8 && at.y > box.top + 4 && at.y < box.bottom - 4;
      s.shown = layer.dataset.open ? layer.dataset.open === s.id && at.visible : at.visible && inside;
      // the label goes to the outer side; near the middle it stays where it was
      const off = at.x - centre;
      if (Math.abs(off) > 10) s.side = Math.sign(off);
      s.width ||= s.label.offsetWidth;
      if (s.side > 0 && s.x + 14 + s.width > box.right - 4) s.side = -1;
      else if (s.side < 0 && s.x - 14 - s.width < box.left + 4) s.side = 1;
      s.shift = 0;
    }
    // push labels on the same side apart
    for (const side of [-1, 1]) {
      const col = list.filter((s) => s.shown && s.side === side).sort((a, b) => a.y - b.y);
      for (let round = 0; round < 4; round++) for (let i = 1; i < col.length; i++) {
        const a = col[i - 1], b = col[i], near = Math.abs(a.x - b.x) < Math.max(a.width, b.width) + 20;
        const lack = GAP - (b.y + b.shift - a.y - a.shift);
        if (near && lack > 0) { a.shift -= lack / 2; b.shift += lack / 2; }
      }
    }
    for (const s of list) {
      s.el.classList.toggle("shown", s.shown);
      s.el.classList.toggle("left", s.side < 0);
      s.el.style.transform = `translate(${s.x.toFixed(1)}px, ${s.y.toFixed(1)}px)`;
      s.label.style.transform = `translateY(calc(-50% + ${s.shift.toFixed(1)}px))`;
    }
  }
  viewer.onFrame(draw);
  document.fonts.ready.then(() => { for (const s of list) s.width = 0; draw(); });

  // Taps are read from the canvas, so a drag may also start on top of a label.
  function hit(x, y) {
    let best = null, near = REACH;
    for (const s of list) if (s.shown) {
      const r = Math.hypot(x - s.x, y - s.y);
      if (r < near) { near = r; best = s; }
    }
    if (best) return best;
    return list.find((s) => {
      if (!s.shown) return false;
      const b = s.label.getBoundingClientRect(), pad = Math.max(0, (44 - b.height) / 2);
      return x >= b.left - 6 && x <= b.right + 6 && y >= b.top - pad && y <= b.bottom + pad;
    }) ?? null;
  }
  let down = null;
  canvas.addEventListener("pointerdown", (e) => { down = down ? { ...down, many: true } : { x: e.clientX, y: e.clientY }; });
  addEventListener("pointercancel", () => { down = null; });
  addEventListener("pointerup", (e) => {
    const from = down;
    down = null;
    if (!active || api.editing || !from || from.many || Math.hypot(e.clientX - from.x, e.clientY - from.y) > 6) return;
    const s = hit(e.clientX, e.clientY);
    if (s) onOpen(s);
  });
  canvas.addEventListener("pointermove", (e) => {
    if (e.pointerType !== "mouse" || e.buttons || !active || api.editing) return;
    const s = hit(e.clientX, e.clientY);
    canvas.toggleAttribute("data-over", !!s);
    for (const o of list) o.el.classList.toggle("over", o === s);
  });

  const api = {
    list, editing: false, draw, hit,
    show(on) { active = on; if (on) draw(); },
    mark(id) { if (id) layer.dataset.open = id; else delete layer.dataset.open; draw(); },
  };
  return api;
}
