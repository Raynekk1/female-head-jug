// Display: the owner of a house shows the jug to a guest. The people and the room are imagined.
import { jugDrawing } from "./jug.js";
import { arm, body, cup, ease, flask, hold, mix, placeJug } from "./figure.js";

export const display = {
  seconds: 12,
  still: 6,
  svg: `
  <g class="place" stroke-width="2">
    <path d="M22 84H698M22 70H698M40 84V640M56 84V640M664 84V640M680 84V640M10 640H710"/>
    <path d="M270 236H450V246H270ZM284 246V262M436 246V262"/>
  </g>
  ${flask(300, 236, 0.9)}${cup(360, 236, 0.9)}${flask(420, 236, 0.75)}
  <path class="clay" d="M310 430H410V444H398L392 626H404V640H316V626H328L322 444H310Z"/>
  <path class="ink" stroke-width="2" d="M322 444H398M328 626H392M334 456L338 616M346 456L348 616M360 456V616M374 456L372 616M386 456L382 616"/>
  <g class="jug">${jugDrawing}</g>
  <g transform="translate(-112 0)">${body("host", "man")}${arm("host", "man")}</g>
  <g transform="translate(832 0) scale(-1 1)">${body("guest", "youth")}${arm("guest", "youth")}</g>`,
  frame(root, t) {
    placeJug(root.querySelector(".jug"), [325, 363.4]);
    const show = ease(t, 1.2, 2.8) - ease(t, 8.6, 10.4), wonder = ease(t, 3.4, 5) - ease(t, 9.4, 11), talk = Math.sin(t * 1.9) * show;
    hold(root, "host", { nod: 3 * show + 1.5 * talk, upper: mix(72, 40, show), fore: mix(20, -4 + 5 * talk, show) });
    hold(root, "guest", { nod: 9 * wonder, upper: mix(76, 62, wonder), fore: mix(30, -48, wonder) });
  },
};
