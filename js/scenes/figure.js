// The people in the drawings. All face right and stand on y = 640; clothes and gestures are imagined.
import { JUG } from "./jug.js";

export const GROUND = 640, SHOULDER = [240, 252], ARM = 90, FORE = 88, SIZE = 0.155, rad = Math.PI / 180;
export const clamp = (x) => Math.min(1, Math.max(0, x)), mix = (a, b, k) => a + (b - a) * k;
export const ease = (t, a, b) => { const k = clamp((t - a) / (b - a)); return k * k * (3 - 2 * k); };

const MANTLE = `
    <!-- mantle -->
    <path class="clay edge" stroke-width="2.4" d="M186 262C198 290 240 330 306 346C312 384 330 430 331 482C330 520 314 552 310 584C270 602 210 610 150 602C158 572 164 540 164 508C164 480 158 456 161 430C165 398 184 376 187 344C190 316 182 290 186 262Z"/>
    <g class="ink" stroke-width="1.8">
      <path d="M186 280C202 306 242 342 306 358M188 298C204 322 242 354 308 370"/>
      <path d="M304 378C262 378 222 362 189 338M306 390C262 402 214 394 176 378M308 402C268 430 212 434 164 416M310 418C276 462 214 480 161 464M314 438C288 494 222 524 165 514M320 460C304 520 238 564 160 558M327 480C314 536 272 576 226 595M328 506C318 548 300 572 284 586"/>
    </g>
    <path class="ink thin" stroke-width="1.4" d="M152 592C210 600 268 592 311 575M154 586C210 594 268 586 313 569"/>
    <!-- the end of the mantle over the far arm -->
    <path class="clay edge" stroke-width="2.2" d="M298 338C312 332 330 334 342 342C346 380 346 420 352 470L342 462L340 492L328 476L324 512L312 490L306 520L300 496C304 440 300 390 298 338Z"/>
    <path class="ink" stroke-width="1.7" d="M308 344C314 390 312 440 312 490M320 342C328 390 326 430 328 476M332 342C338 380 338 420 342 462"/>
`;
const WOMAN = `
    <path class="clay" d="M212 628C228 624 246 628 258 634C262 638 258 641 250 641H206ZM286 626C304 624 322 630 334 635C338 639 334 641 326 641H280Z"/>
    <path class="ink" stroke-width="1.6" d="M322 631L320 637M327 633L325 638M248 630L246 636"/>
    <path class="clay" d="M226 212C206 222 190 234 185 254C180 290 190 316 187 344C182 376 164 400 162 440C162 480 166 510 162 540C159 576 152 604 146 630C154 636 160 630 168 634C178 640 186 632 196 635C206 640 216 632 226 635C238 640 248 632 258 634C270 639 280 631 290 633C300 636 308 630 310 630C308 600 316 560 324 520C330 480 318 430 308 390C300 352 313 318 312 296C310 270 298 236 264 216C252 222 238 220 226 212Z"/>
    <g class="ink" stroke-width="1.5">
      <path d="M232 218C226 236 214 250 204 262M240 221C238 240 228 256 216 270M250 221C252 240 250 256 246 270M260 219C268 236 272 250 272 268M268 221C284 240 292 258 294 278M290 292C296 298 304 300 310 296M286 304C290 318 290 330 288 342M298 306C300 320 300 334 298 346"/>
      <path d="M160 604C160 614 156 624 154 632M174 606C174 616 172 626 170 634M188 607C189 618 187 626 186 635M202 608C203 618 202 628 201 636M216 607C218 618 217 628 217 635M230 605C233 616 232 626 232 636M244 602C248 614 247 626 247 635M258 599C262 612 262 624 262 635M271 596C276 610 276 622 276 635M284 593C289 608 289 622 289 633M298 590C302 606 302 618 302 632"/>
    </g>
`;
const MAN = `
    <path class="clay" d="M196 590L200 626C200 634 196 641 204 641H256C258 636 246 630 236 627C230 615 234 600 238 590ZM262 578L272 622C272 630 268 641 276 641H330C332 635 318 630 306 626C298 612 300 595 302 572Z"/>
    <path class="ink" stroke-width="1.6" d="M244 630L241 636M250 632L247 638M318 630L315 636M324 633L321 638"/>
    <path class="clay" d="M226 212C206 222 190 234 185 254C180 290 190 316 187 344L308 392C300 352 313 318 312 296C310 270 298 236 264 216Z"/>
    <path class="ink" stroke-width="1.5" d="M262 226C274 232 284 238 292 246M288 288C296 294 304 296 310 292M284 300C290 316 292 330 290 344"/>`;
const FACE = `<path class="clay" d="M270 122C277 126 281 133 283 141L291 160C292 164 288 166 283 166C287 169 288 172 284 174C287 177 286 181 281 181C284 187 281 194 273 196C266 197 259 194 254 190C253 200 256 210 270 220C262 236 232 236 220 218C230 204 230 192 226 178C214 150 232 118 270 122Z"/><g class="ink" stroke-width="1.7"><path d="M264 150C269 145 276 145 280 149M265 152C270 155 276 154 279 151M260 142C267 137 275 138 281 141M281 174C278 174 276 173 274 173M283 164C280 162 278 163 277 165"/><circle cx="273.500" cy="149.500" r="1.7" fill="var(--black)"/></g>`;
export const HEADS = {
  woman: `    
      <path class="clay" d="M270 122C277 126 281 133 283 141L291 160C292 164 288 166 283 166C287 169 288 172 284 174C287 177 286 181 281 181C284 187 281 194 273 196C266 197 259 194 254 190C253 200 256 210 270 220C262 236 232 236 220 218C230 204 230 192 226 178C214 150 232 118 270 122Z"/>
      <g class="ink" stroke-width="1.7"><path d="M264 150C269 145 276 145 280 149M265 152C270 155 276 154 279 151M260 142C267 137 275 138 281 141M281 174C278 174 276 173 274 173M283 164C280 162 278 163 277 165"/><circle cx="273.500" cy="149.500" r="1.7" fill="var(--black)"/></g>
      <path class="hair" stroke-width="2" d="M274 128C270 104 236 98 220 116C214 122 210 130 210 136C196 132 184 142 186 156C188 170 204 174 214 166C218 174 226 182 236 180C246 178 250 170 250 162C254 150 262 140 274 128Z"/>
      <path class="hairline" stroke-width="1.3" d="M266 118C250 114 230 120 220 138M268 126C250 124 232 134 224 154M262 136C248 138 236 148 232 166M252 150C246 156 242 164 242 172M196 142C192 150 194 160 202 164M204 140C202 148 204 156 210 160"/>
      <path class="fillet" stroke-width="4.500" d="M272 124C252 122 228 130 212 150"/>
      <circle class="clay edge" stroke-width="1.5" cx="247" cy="184" r="3.600"/>
      <path class="ink" stroke-width="1.6" d="M233 206C244 212 254 212 262 209"/>`,
  youth: `${FACE}<path class="hair" stroke-width="2" d="M274 128C270 104 236 98 220 116C209 127 207 146 213 162C217 173 226 180 235 177C245 174 250 168 250 160C254 150 262 140 274 128Z"/>
      <path class="hairline" stroke-width="1.3" d="M264 118C248 114 230 120 219 138M266 127C250 124 232 134 220 156M260 137C248 138 234 150 228 170M250 150C244 156 240 164 238 174"/><path class="fillet" stroke-width="3.500" d="M271 125C250 122 226 130 212 150"/>`,
};
HEADS.man = HEADS.youth + `<path class="hair" stroke-width="2" d="M250 160C254 172 260 177 270 175C273 180 279 183 283 180C287 194 280 209 268 212C254 208 245 190 246 172Z"/><path class="hairline" stroke-width="1.3" d="M254 176C256 188 262 198 268 204M262 180C264 190 268 196 273 200M271 180C273 187 276 191 279 193"/>`;

const SLEEVED = `
  
    <g class="fore"><path class="clay edge" stroke-width="2.2" d="M-9 -12C16 -14 50 -9 78 -7C86 -9 96 -8 99 -3C102 3 99 11 92 13C86 14 80 11 76 8C48 12 16 13 -9 12Z"/>
      <path class="ink" stroke-width="1.5" d="M99 -2C94 -3 89 -2 86 0M100 4C95 3 90 4 87 5M97 9C93 8 90 9 88 10M66 -6C67 -2 67 4 66 8M69 -6C70 -2 70 4 69 8"/></g>
    <g class="upper"><path class="clay edge" stroke-width="2.2" d="M-8 -17C10 -21 40 -15 92 -12C101 -8 101 8 92 12C60 16 24 18 0 17C-10 10 -12 -8 -8 -17Z"/>
      <path class="clay edge sleeve" stroke-width="2" d="M-14 -16C6 -24 34 -20 56 -18C62 -8 63 14 58 28C36 24 6 24 -12 14C-18 4 -18 -8 -14 -16Z"/>
      <path class="ink" stroke-width="1.4" d="M-6 -8C14 -12 34 -8 58 -4M-8 2C14 0 36 4 60 8M-6 10C16 10 36 14 60 19"/>
      <g class="ink" stroke-width="1.3"><circle cx="8" cy="-16" r="2.2"/><circle cx="24" cy="-16" r="2.2"/><circle cx="40" cy="-15" r="2.2"/></g></g>`;
const BARE = `
  
    <g class="fore"><path class="clay edge" stroke-width="2.2" d="M-9 -12C16 -14 50 -9 78 -7C86 -9 96 -8 99 -3C102 3 99 11 92 13C86 14 80 11 76 8C48 12 16 13 -9 12Z"/>
      <path class="ink" stroke-width="1.5" d="M99 -2C94 -3 89 -2 86 0M100 4C95 3 90 4 87 5M97 9C93 8 90 9 88 10M66 -6C67 -2 67 4 66 8M69 -6C70 -2 70 4 69 8"/></g>
    <g class="upper"><path class="clay edge" stroke-width="2.2" d="M-8 -17C10 -21 40 -15 92 -12C101 -8 101 8 92 12C60 16 24 18 0 17C-10 10 -12 -8 -8 -17Z"/>
    </g>`;

export const body = (name, kind) => `<g class="${name}">${kind === "woman" ? WOMAN : MAN}${MANTLE}<g class="head">${HEADS[kind]}</g></g>`;
export const arm = (name, kind) => `<g class="${name}-arm">${kind === "woman" ? SLEEVED : BARE}</g>`;

// Set head and arm of one person (angles in degrees). Returns the place of the hand.
export function hold(root, name, { nod = 0, upper, fore }) {
  const f = (n) => n.toFixed(2), $ = (s) => root.querySelector(s);
  const elbow = [SHOULDER[0] + ARM * Math.cos(upper * rad), SHOULDER[1] + ARM * Math.sin(upper * rad)];
  if (root) {
    $(`.${name} .head`).setAttribute("transform", `rotate(${f(nod)} 240 206)`);
    $(`.${name}-arm .upper`).setAttribute("transform", `translate(${SHOULDER}) rotate(${f(upper)})`);
    $(`.${name}-arm .fore`).setAttribute("transform", `translate(${elbow.map(f)}) rotate(${f(fore)})`);
  }
  return [elbow[0] + FORE * Math.cos(fore * rad), elbow[1] + FORE * Math.sin(fore * rad)];
}
export const placeJug = (el, [x, y], tip = 0, size = SIZE) =>
  el.setAttribute("transform", `translate(${x.toFixed(2)} ${y.toFixed(2)}) rotate(${tip.toFixed(2)}) scale(${size}) translate(${-JUG.grip[0]} ${-JUG.grip[1]})`);
export function lipAt([hx, hy], tip) {
  const x = (JUG.lip[0] - JUG.grip[0]) * SIZE, y = (JUG.lip[1] - JUG.grip[1]) * SIZE, c = Math.cos(tip * rad), s = Math.sin(tip * rad);
  return [hx + x * c - y * s, hy + x * s + y * c];
}

// Poured liquid. Every drop left the lip a little earlier, so its place follows from the time alone.
export function pouring({ from, to, floor, lip, fall = 760, push = 34 }) {
  return (t) => {
    const left = [], right = [];
    for (let a = Math.max(0, t - to); a <= t - from; a += 0.02) {
      const p = lip(t - a), y = p[1] + (fall * a * a) / 2, x = p[0] + push * a;
      const w = 3.6 * clamp(0.3 + a * 7) * clamp((t - a - from) / 0.4) * clamp((to - t + a) / 0.4) / (1 + 0.9 * a), end = y > floor;
      left.push([x - w, Math.min(y, floor)]); right.push([x + w, Math.min(y, floor)]);
      if (end) break;
    }
    return left.length > 1 ? "M" + [...left, ...right.reverse()].map((q) => q.map((n) => n.toFixed(1)).join(" ")).join("L") + "Z" : "";
  };
}
// simple vessels for shelves and tables; x is the middle, y the foot
export const cup = (x, y, k = 1) => `<path class="clay edge" stroke-width="2" d="M${x - 34 * k} ${y - 42 * k}C${x - 30 * k} ${y - 22 * k} ${x - 14 * k} ${y - 16 * k} ${x - 4 * k} ${y - 15 * k}V${y - 4 * k}H${x - 16 * k}V${y}H${x + 16 * k}V${y - 4 * k}H${x + 4 * k}V${y - 15 * k}C${x + 14 * k} ${y - 16 * k} ${x + 30 * k} ${y - 22 * k} ${x + 34 * k} ${y - 42 * k}Z"/>`;
export const flask = (x, y, k = 1) => `<path class="clay" d="M${x - 9 * k} ${y - 92 * k}H${x + 9 * k}L${x + 5 * k} ${y - 82 * k}V${y - 64 * k}C${x + 18 * k} ${y - 58 * k} ${x + 17 * k} ${y - 30 * k} ${x + 7 * k} ${y - 9 * k}L${x + 12 * k} ${y}H${x - 12 * k}L${x - 7 * k} ${y - 9 * k}C${x - 17 * k} ${y - 30 * k} ${x - 18 * k} ${y - 58 * k} ${x - 5 * k} ${y - 64 * k}V${y - 82 * k}Z"/><path class="ink" stroke-width="1.6" d="M${x - 14 * k} ${y - 46 * k}H${x + 14 * k}M${x - 14 * k} ${y - 40 * k}H${x + 14 * k}"/>`;
export const COLUMN = (x) => `<path d="M${x - 15} 108L${x - 19} 612M${x + 15} 108L${x + 19} 612M${x - 26} 108H${x + 26}M${x - 30} 96H${x + 30}V84H${x - 30}ZM${x - 26} 108C${x - 24} 100 ${x - 28} 98 ${x - 30} 96M${x + 26} 108C${x + 24} 100 ${x + 28} 98 ${x + 30} 96M${x - 28} 612H${x + 28}V624H${x - 28}ZM${x - 32} 624H${x + 32}V640H${x - 32}Z"/>`;
