// Ritual: a woman in a sanctuary pours liquid onto the ground.
// Flat clay figures with dark lines on black, after Attic red-figure pottery. Clothes, gesture and building are imagined.
import { jugDrawing } from "./jug.js";
import { COLUMN, GROUND, arm, body, ease, hold, lipAt, mix, placeJug, pouring } from "./figure.js";

const FROM = 3.75, TO = 8.55, FALL = 760, PUSH = 34;
function pose(t) {
  const raise = ease(t, 1.4, 3) - ease(t, 9, 10.8);
  return { nod: 9 * raise, upper: mix(64, 34, raise), fore: mix(-4, -8, raise), tip: 74 * (ease(t, 2.6, 4.4) - ease(t, 8, 9.6)) };
}
const lip = (t) => { const p = pose(t); return lipAt(hold(null, "", p), p.tip); };
const landing = (t) => { const p = lip(t), a = Math.sqrt((2 * (GROUND - p[1])) / FALL); return { a, x: p[0] + PUSH * a }; };
const stream = pouring({ from: FROM, to: TO, floor: GROUND, lip });

export const ritual = {
  seconds: 12,
  still: 6.4,          // the moment shown when nothing moves
  svg: `
  <g class="place" stroke-width="2">
    ${COLUMN(76)}${COLUMN(652)}
    <path d="M22 84H706M22 66H706M22 58H706M22 58V84M706 58V84"/>
    <path d="M10 640H710"/>
  </g>
  <g class="altar">
    <path class="clay" d="M552 562H630V574H622V622H634V640H548V622H560V574H552Z"/>
    <path class="ink" stroke-width="2" d="M560 574H622M560 622H622M568 584H614V612H568Z"/>
  </g>
  <g class="wet"><path class="spill"/><path class="soak" stroke-width="1.6"/></g>
  ${body("woman", "woman")}<g class="jug">${jugDrawing}</g>${arm("woman", "woman")}`,

  frame(root, t) {
    const $ = (s) => root.querySelector(s), set = (s, k, v) => $(s).setAttribute(k, v), p = pose(t);
    placeJug($(".jug"), hold(root, "woman", p), p.tip);
    // the liquid, and how it spreads and sinks into the ground
    const at = landing(Math.min(Math.max(t, FROM + 0.6), 7.6)), hit = FROM + at.a;
    let d = stream(t);
    const wide = 70 * (1 - Math.exp(-Math.max(0, t - hit) * 0.42)) , x = at.x;
    if (wide > 0.5) d += `M${x - wide} 640C${x - wide * 0.5} 635 ${x + wide * 0.5} 635 ${x + wide} 640C${x + wide * 0.5} 642 ${x - wide * 0.5} 642 ${x - wide} 640Z`;
    set(".spill", "d", d);
    let sink = "";
    for (let i = -4; i <= 4; i++) {
      const len = (46 - Math.abs(i) * 7 + (i % 2) * 6) * ease(t, hit + 0.5 + Math.abs(i) * 0.45, hit + 4.2 + Math.abs(i) * 0.4);
      if (len > 0.5) sink += `M${(x + i * 13).toFixed(1)} 646V${(646 + len).toFixed(1)}`;
    }
    set(".soak", "d", sink);
  },
};
