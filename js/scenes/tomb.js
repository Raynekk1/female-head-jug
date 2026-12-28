// Tomb: a woman sets the jug down among other things in a tomb chamber. She and the chamber are imagined.
import { jugDrawing } from "./jug.js";
import { arm, body, cup, ease, flask, hold, mix, placeJug } from "./figure.js";

const DOWN = { upper: 62, fore: 35.5 }, SHIFT = -66;
export const tomb = {
  seconds: 12,
  still: 6.2,
  svg: `
  <g class="place" stroke-width="2">
    <path d="M22 176L336 60H384L698 176V640M22 176V640M40 184L340 74H380L680 184V640M40 184V640M10 640H710M340 74V60M380 74V60"/>
    <path d="M40 184H680M120 155V184M200 126V184M280 97V184M440 97V184M520 126V184M600 155V184"/>
    <path d="M470 270H610V500M470 270V500M484 284H596V500M484 284V500"/>
  </g>
  <path class="clay" d="M272 450H446V466H436V624H446V640H272V624H282V466H272Z"/>
  <path class="ink" stroke-width="2" d="M282 466H436M282 624H436M294 480H424V610H294Z"/>
  ${flask(394, 450, 0.8)}${flask(424, 450, 0.6)}
  <path class="clay" d="M470 520H676V536H668V640H644V566H502V640H478V536H470Z"/>
  <path class="ink" stroke-width="2" d="M478 536H668M502 566H644"/>
  <path class="clay edge" stroke-width="2" d="M612 520C610 500 622 490 644 490C664 490 674 500 672 520Z"/><path class="ink" stroke-width="1.7" d="M624 494C620 502 620 512 622 519M660 493C664 502 664 512 662 519"/>
  <path class="clay edge" stroke-width="2" d="M484 520C500 506 580 504 604 516L606 566L590 584L578 562L560 586L546 562L528 584L514 560L494 576Z"/><path class="ink" stroke-width="1.7" d="M500 516C506 536 502 556 496 572M528 512C532 536 530 560 528 582M560 511C562 536 562 560 560 584M588 512C592 536 592 560 590 582"/>
  ${cup(552, 510, 0.7)}
  ${body("woman", "woman").replace("<g ", `<g transform="translate(${SHIFT} 0)" `)}<g class="jug">${jugDrawing}</g><g transform="translate(${SHIFT} 0)">${arm("woman", "woman")}</g>`,
  frame(root, t) {
    const down = ease(t, 1.8, 4.6), away = ease(t, 6.4, 8.4), bow = ease(t, 2, 4.4) - 0.35 * ease(t, 10, 11.6);
    const p = { nod: 13 * bow, upper: mix(mix(48, DOWN.upper, down), 74, away), fore: mix(mix(-14, DOWN.fore, down), 44, away) };
    const hand = hold(root, "woman", p), set = hold(null, "", DOWN), at = t > 5 ? set : hand;
    placeJug(root.querySelector(".jug"), [at[0] + SHIFT, at[1]]);
  },
};
