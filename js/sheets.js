// The white windows: "What supports this?" and "Sources".
import { SITE, SOURCES, USES, JOURNEY, HOTSPOTS } from "../data/content.js";
import { howToReadButton, sourceRefs, tag, tags } from "./evidence.js";
import { sourceEntry } from "./detail.js";

const el = (name, text, cls) => { const e = document.createElement(name); if (text) e.textContent = text; if (cls) e.className = cls; return e; };
const labels = (...list) => { const d = el("div", "", "tags"); d.append(...list); return d; };

export function openSupport({ claims, missing, drawing }) {
  const box = document.getElementById("support"), body = box.querySelector(".why");
  body.replaceChildren();
  for (const c of claims) {
    const src = el("div", "", "src");
    src.append(...(c.sources.length ? sourceRefs(c.sources).map(sourceEntry) : [el("p", "Source to be added")]));
    body.append(el("p", c.text, "fact"), labels(...tags(c)), src);
  }
  if (missing) body.append(el("h3", "Still to explore"), el("p", missing), labels(tag("unknown")));
  if (drawing) body.append(el("h3", "The drawing"), el("p", drawing), labels(tag("interpretation")));
  body.append(howToReadButton());
  box.showModal();
  box.scrollTop = 0;
}

export function openSources() {
  const box = document.getElementById("sources"), body = box.querySelector(".why");
  if (!body.children.length) {
    const group = (title, status) => {
      const ids = Object.keys(SOURCES).filter((id) => (SOURCES[id].status === "to-check") === status);
      if (!ids.length) return;
      body.append(el("h3", title));
      for (const id of ids) { const d = el("div", "", "src"); d.append(sourceEntry({ id })); body.append(d); }
    };
    group("Read", false);
    group("Source to check", true);
    const open = [...HOTSPOTS.flatMap((h) => h.claims), ...USES.flatMap((u) => u.claims), ...JOURNEY].filter((c) => !c.sources.length);
    if (open.length) { body.append(el("h3", "Source to be added")); for (const c of open) body.append(el("p", c.text, "open")); }
    body.append(howToReadButton(), el("p", SITE.notice, "notice"));
  }
  box.showModal();
  box.scrollTop = 0;
}
