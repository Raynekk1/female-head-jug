// Six small drawings for the journey. Each stands on y = 400 and is centred on x = 0. All of them are imagined.
import { JUG, jugDrawing } from "./jug.js";
import { arm, body, hold } from "./figure.js";

const jug = (x, y, k, turn = 0) => `<g transform="translate(${x} ${y}) rotate(${turn}) scale(${k}) translate(${-JUG.foot[0]} ${-JUG.foot[1]})">${jugDrawing}</g>`;
const ground = `<path class="place" stroke-width="2" d="M-190 400H190"/>`;
const person = (name, kind, x, flip = 1) => `<g transform="translate(${x} 400) scale(${0.5 * flip} .5) translate(-240 -640)">${body(name, kind)}${arm(name, kind)}</g>`;

export const STATIONS = {
  attica: `${ground}
    <path class="place" stroke-width="2" d="M-168 180H-96M-168 180V186M-96 180V186"/><path class="clay" d="M-160 180C-170 166 -168 152 -156 148V140H-142V148C-130 152 -128 166 -138 180ZM-122 180V160H-104V180Z"/>
    <path class="clay" d="M44 296H140V306H130V390H140V400H44V390H54V306H44Z"/><path class="ink" stroke-width="1.6" d="M54 306H130M54 390H130M64 314H120V382H64Z"/>
    ${jug(94, 296, 0.17)}${person("maker", "man", -62)}<path class="hairline" stroke-width="2.6" d="M10 228L62 214"/>`,
  sea: `<path class="clay" d="M-150 330C-130 346 -110 350 -90 350H96C124 350 146 336 160 300C166 300 172 304 174 310C168 356 140 388 96 388H-92C-130 388 -152 364 -150 330Z"/>
    <path class="ink" stroke-width="2" d="M-146 344C-128 360 -108 362 -90 362H98C128 362 150 346 164 316M-134 366C-120 374 -106 376 -90 376H94"/><circle class="dark" cx="138" cy="352" r="5"/>
    <path class="clay" d="M-3 130H4V350H-3Z"/><path class="clay" d="M-96 152H98C110 200 112 246 100 296C40 282 -40 282 -100 296C-88 246 -86 200 -96 152Z"/>
    <path class="ink" stroke-width="1.8" d="M-60 152C-52 200 -54 244 -62 287M-20 152C-16 200 -16 244 -21 284M22 152C26 200 26 244 21 284M62 152C70 200 70 244 62 287M-91 200H105M-92 246H106"/>
    <path class="place" stroke-width="2" d="M-100 296L-120 344M100 296L130 340M-190 388C-180 398 -168 398 -158 388M132 388C142 398 154 398 164 388C174 398 186 398 194 388M-190 404C-176 414 -164 414 -150 404C-136 414 -122 414 -108 404C-94 414 -80 414 -66 404C-52 414 -38 414 -24 404C-10 414 4 414 18 404C32 414 46 414 60 404C74 414 88 414 102 404C116 414 130 414 144 404C158 414 172 414 186 404"/>`,
  etruria: `${ground}<path class="place" stroke-width="2" d="M-176 400V190L0 116L176 190V400M-196 198L0 114L196 198M-176 190H176"/>
    <path class="clay" d="M20 312H140V322H130V400H120V322H40V400H30V322H20Z"/>${jug(80, 312, 0.15)}
    <g class="ghost">${person("owner", "woman", -70)}</g>`,
  findspot: `<path class="clay" d="M-190 236C-150 226 -120 240 -80 232C-30 222 20 240 70 230C120 222 160 238 190 230V400H-190Z"/>
    <path class="ink" stroke-width="1.8" d="M-190 262C-140 252 -100 270 -60 260M80 258C120 250 160 266 190 256M-190 384C-120 374 -40 392 40 382C100 374 150 388 190 380M-178 300C-160 296 -140 304 -120 300M-170 340C-150 334 -130 344 -112 338M126 300C144 296 160 304 178 298M120 344C140 338 160 348 182 340"/>
    <path class="dark" d="M-98 290C-84 256 -40 250 4 252C56 252 100 266 104 312C106 350 70 370 10 370C-50 372 -110 340 -98 290Z"/>${jug(-66, 330, 0.17, 78)}
    <path class="place" stroke-width="2" d="M-150 230L-156 206M-146 230V200M-142 230L-134 208M140 226L134 204M144 226L148 200M148 226L158 208"/>`,
  london: `${ground}<path class="place" stroke-width="2" d="M-60 116H60V270H-60ZM0 116V270M-60 168H60M-60 219H60M-72 270H72M-84 104C-90 160 -88 220 -78 276M84 104C90 160 88 220 78 276"/>
    <path class="clay" d="M-150 306H150V318H140L132 400H120L116 330H-116L-120 400H-132L-140 318H-150Z"/><path class="ink" stroke-width="1.8" d="M-140 318H140"/>
    ${jug(-84, 306, 0.17)}
    <path class="clay edge" stroke-width="2" d="M-26 304C-10 290 10 290 24 300C38 290 58 290 74 304L70 308C54 298 40 298 24 308C8 298 -6 298 -22 308Z"/>
    <path class="hairline" stroke-width="2.6" d="M62 292L86 258"/><path class="clay" d="M98 306V300H106L103 262H141L138 300H146V306Z"/><path class="ink" stroke-width="3" d="M105 292H139"/>`,
  room20: `${ground}<path class="clay" d="M-74 306H74V318H66V390H78V400H-78V390H-66V318H-74Z"/><path class="ink" stroke-width="1.8" d="M-66 318H66M-66 390H66"/>
    ${jug(-4, 306, 0.215)}<path class="place" stroke-width="2" d="M-70 306V108H70V306M-70 108L-54 98H86L70 108M86 98V298L74 306"/>`,
};
// put the arms of the people where they belong
export function pose(root) {
  hold(root, "maker", { nod: 6, upper: 34, fore: -12 });
  hold(root, "owner", { nod: 4, upper: 52, fore: -10 });
}
