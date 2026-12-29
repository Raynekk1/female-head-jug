// Shown when the browser cannot display 3D: a still image and all the text.
import { SITE, HOTSPOTS, USES, JOURNEY, JOURNEY_END, SOURCES } from "../data/content.js";
import { MODEL } from "../data/model.js";
import { SPOTS } from "../data/hotspots.js";
import { evidence, howToReadButton, tag } from "./evidence.js";
import { closeUp } from "./detail.js";
import { SCENES, drawing } from "./scene.js";

export function showStatic(root) {
  const add = (tag, text, parent = root) => {
    const el = document.createElement(tag);
    if (text) el.textContent = text;
    parent.append(el);
    return el;
  };
  document.body.classList.add("no-3d");
  root.hidden = false;
  add("h1", SITE.title.join(" "));
  add("p", SITE.subtitle);
  root.append(evidence(SITE.subtitleEvidence));
  add("p", "This browser cannot show the 3D jug, so here is a still image and all of the text.").className = "notice";
  root.append(howToReadButton());
  const img = add("img");
  img.src = MODEL.fallbackImage;
  img.alt = SITE.imageAlt.replace("3D model", "Still image of a 3D model");

  const claims = (list) => list.forEach((c) => { add("p", c.text); root.append(evidence(c)); });
  add("h2", "The jug");
  HOTSPOTS.forEach((h) => { add("h3", h.title); root.append(closeUp(h.title, SPOTS[h.id]?.image)); claims(h.claims); });
  add("h2", "Uses");
  add("p", "Each of these is a possible setting.").className = "notice";
  USES.forEach((u) => { add("h3", u.title); if (SCENES[u.id]) { root.append(drawing(u.id).svg); add("p", u.drawing); add("div").append(tag("interpretation")); } claims(u.claims); if (u.missing) { add("p", u.missing); add("div").append(tag("unknown")); } });
  add("h2", "Journey");
  JOURNEY.forEach((j) => { add("h3", j.title); claims([j]); });
  add("p", JOURNEY_END);
  add("h2", "Sources");
  const ul = add("ul");
  for (const [id, s] of Object.entries(SOURCES)) {
    const li = add("li", `${id}. ${s.text} `, ul);
    if (s.url) { const a = add("a", s.url, li); a.href = s.url; a.rel = "noreferrer"; }
    if (s.status === "to-check") add("p", `Source to check. ${s.note}`, li);
  }
  add("p", SITE.notice).className = "notice";
}
