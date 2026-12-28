// The bubble: first the close-up and its name, then one sentence at a time.
import { HOTSPOTS, SOURCES } from "../data/content.js";
import { claimRow, sourceRefs } from "./evidence.js";

const still = matchMedia("(prefers-reduced-motion: reduce)");

export function closeUp(title, image) {
  const fig = document.createElement("figure");
  const empty = () => { fig.className = "empty"; fig.textContent = "Image to be added"; };
  if (!image) empty();
  else {
    const img = document.createElement("img");
    img.alt = `Close-up of the 3D model: ${title}`;
    img.decoding = "async";
    img.addEventListener("error", empty);
    img.src = image;
    fig.append(img);
  }
  return fig;
}

export function sourceEntry({ id, page }) {
  const s = SOURCES[id], p = document.createElement("p");
  if (!s) { p.textContent = "The author’s own interpretation."; return p; }
  p.append(`${s.text} `);
  if (page) p.append(`Cited here: ${page}. `);
  if (s.status === "to-check") p.append(`${s.note} `);
  if (s.url) {
    const a = document.createElement("a");
    a.href = s.url; a.target = "_blank"; a.rel = "noopener noreferrer";
    a.textContent = "Open source";
    p.append(a);
  }
  return p;
}

// One sentence, its evidence label, and a button that swaps the sentence for its source.
function page(claim) {
  const el = document.createElement("section");
  el.className = "page";
  const say = document.createElement("p");
  say.className = "claim";
  say.textContent = claim.text;
  const src = document.createElement("div");
  src.className = "sources";
  src.hidden = true;
  src.append(...sourceRefs(claim.sources).map(sourceEntry));
  el.append(say, src, claimRow(claim, (open) => { src.hidden = !open; say.hidden = open; }));
  return el;
}

export function createDetail({ dialog, onClose, target }) {
  const lens = dialog.querySelector(".lens"), body = dialog.querySelector(".scroll");
  const pic = dialog.querySelector(".pic"), next = dialog.querySelector(".next");
  let leaving = false;

  const atEnd = () => body.scrollTop + body.clientHeight > body.scrollHeight - 8;
  function read() {
    lens.style.setProperty("--read", Math.min(1, body.scrollTop / (body.clientHeight * 0.75 || 1)).toFixed(3));
    const end = atEnd();
    next.toggleAttribute("data-end", end);
    next.setAttribute("aria-label", end ? "Back to the picture" : "Read on");
  }
  body.addEventListener("scroll", read, { passive: true });
  new ResizeObserver(read).observe(body);
  next.addEventListener("click", () => {
    const top = atEnd() ? 0 : body.scrollTop + body.clientHeight;
    body.scrollTo({ top, behavior: still.matches ? "auto" : "smooth" });
  });

  // where the point of light is, measured from the middle of the bubble
  function offset(at) {
    const b = dialog.getBoundingClientRect();
    return [at.x - b.left - b.width / 2, at.y - b.top - b.height / 2];
  }
  function pop(at) {
    if (still.matches) return;
    const [x, y] = offset(at), out = "cubic-bezier(.25,.6,.45,1)", soft = "ease-in-out";
    const f = (k, sx, sy) => `translate(${x * k}px, ${y * k}px) scale(${sx}, ${sy})`;
    dialog.animate([
      { transform: f(1, 0.03, 0.03), opacity: 0, easing: out },
      { opacity: 1, offset: 0.08 },
      { transform: f(0, 1.075, 1.045), offset: 0.46, easing: soft },
      { transform: f(0, 0.972, 0.992), offset: 0.67, easing: soft },
      { transform: f(0, 1.012, 1.003), offset: 0.84, easing: soft },
      { transform: f(0, 1, 1), opacity: 1 },
    ], { duration: 720 });
    pic.animate([{ transform: "scale(.72)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 460, delay: 90, easing: out, fill: "backwards" });
    body.animate([{ transform: "translateY(14px)", opacity: 0 }, { transform: "none", opacity: 1 }], { duration: 380, delay: 260, easing: out, fill: "backwards" });
  }
  async function leave() {
    if (leaving || !dialog.open) return;
    leaving = true;
    const at = target();
    if (!still.matches && at) {
      const [x, y] = offset(at);
      const a = dialog.animate([
        { transform: "none", easing: "ease-out" },
        { transform: "scale(1.035)", opacity: 1, offset: 0.24, easing: "cubic-bezier(.6,0,.9,.5)" },
        { transform: `translate(${x}px, ${y}px) scale(.03)`, opacity: 0.4 },
      ], { duration: 320, fill: "forwards" });
      await Promise.race([a.finished.catch(() => {}), new Promise((r) => setTimeout(r, 500))]);
      dialog.close();
      a.cancel();
    } else dialog.close();
  }
  dialog.addEventListener("cancel", (e) => { e.preventDefault(); leave(); });
  dialog.addEventListener("click", (e) => { if (e.target === dialog) leave(); });
  dialog.querySelector(".close").addEventListener("click", leave);
  dialog.addEventListener("close", () => { leaving = false; onClose(); });

  return {
    open(id, image, from) {
      const h = HOTSPOTS.find((x) => x.id === id);
      const cover = document.createElement("section");
      cover.className = "page cover";
      const title = document.createElement("h2");
      title.id = "detail-title";
      title.textContent = h.title;
      cover.append(title);
      pic.replaceChildren(closeUp(h.title, image));
      body.replaceChildren(cover, ...h.claims.map(page));
      dialog.showModal();
      body.scrollTop = 0;
      body.focus({ preventScroll: true });
      read();
      pop(from);
    },
  };
}
