// Only loaded with ?edit=1. Click the jug to get coordinates for data/hotspots.js.
export function startEditing({ viewer, canvas, spots, onOpen }) {
  spots.editing = true;
  const panel = document.createElement("form");
  panel.id = "edit";
  panel.innerHTML = `
    <h2>Edit mode</h2>
    <label>Hotspot <select></select></label>
    <p>Turn the jug until the detail faces you, then click it. The hotspot moves there and remembers this side as its best view.</p>
    <output aria-live="polite">Nothing changed yet.</output>
    <div><button type="button" data-a="open">Open window</button><button type="button" data-a="copy">Copy for data/hotspots.js</button></div>
    <textarea readonly rows="9" spellcheck="false" aria-label="Contents for data/hotspots.js"></textarea>`;
  document.body.append(panel);
  const pickList = panel.querySelector("select"), out = panel.querySelector("output"), area = panel.querySelector("textarea");
  for (const s of spots.list) pickList.add(new Option(s.label.textContent, s.id));
  const chosen = () => spots.list.find((s) => s.id === pickList.value);

  const write = () => {
    const pad = Math.max(...spots.list.map((s) => s.id.length)) + 1;
    area.value = "export const SPOTS = {\n" + spots.list.map(({ id, data: d }) =>
      `  ${(id + ":").padEnd(pad)} { position: [${d.position.join(", ")}], yaw: ${d.yaw}, tilt: ${d.tilt}, image: ${JSON.stringify(d.image ?? "")} },`).join("\n") + "\n};\n";
  };
  const mark = () => { for (const s of spots.list) s.el.classList.toggle("over", s === chosen()); };
  pickList.addEventListener("change", () => { mark(); viewer.turnTo(chosen().data); });

  let from = null;
  canvas.addEventListener("pointerdown", (e) => { from = [e.clientX, e.clientY]; });
  canvas.addEventListener("pointerup", (e) => {
    if (!from || Math.hypot(e.clientX - from[0], e.clientY - from[1]) > 5) return;
    const point = viewer.pick(e.clientX, e.clientY);
    if (!point) { out.textContent = "That click missed the jug."; return; }
    const { yaw, tilt } = viewer.state(), s = chosen();
    Object.assign(s.data, { position: point.map((n) => +n.toFixed(3)), yaw: Math.round(yaw), tilt: Math.round(tilt) });
    out.textContent = `${s.id}: [${s.data.position.join(", ")}], yaw ${s.data.yaw}, tilt ${s.data.tilt}`;
    write(); spots.draw();
  });
  panel.addEventListener("click", async (e) => {
    const a = e.target.dataset?.a;
    if (a === "open") onOpen(chosen());
    if (a === "copy") {
      area.select();
      try { await navigator.clipboard.writeText(area.value); out.textContent = "Copied. Paste it over the SPOTS block in data/hotspots.js."; }
      catch { out.textContent = "Select the text below and copy it."; }
    }
  });
  write(); mark();
}
