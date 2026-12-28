// Banquet: an attendant pours wine for a guest on a couch. The people and the furniture are imagined.
import { jugDrawing } from "./jug.js";
import { HEADS, arm, body, cup, ease, hold, lipAt, mix, placeJug, pouring } from "./figure.js";

const FROM = 3.9, TO = 7.6, SHIFT = -70, RIM = 385;
function pose(t) {
  const raise = ease(t, 1.4, 3) - ease(t, 8.2, 10);
  return { nod: 7 * raise, upper: mix(64, 20, raise), fore: mix(-4, -8, raise), tip: 72 * (ease(t, 2.7, 4.5) - ease(t, 7.1, 8.6)) };
}
const stream = pouring({ from: FROM, to: TO, floor: RIM, push: 6, lip: (t) => { const p = pose(t); return lipAt(hold(null, "", p), p.tip); } });

export const banquet = {
  seconds: 12,
  still: 5.8,
  svg: `
  <g class="place" stroke-width="2">
    <path d="M22 84H698M22 70H698M10 640H710"/>
    <path d="M40 84C80 130 140 130 180 84C220 130 280 130 320 84C360 130 420 130 460 84C500 130 560 130 600 84C630 118 660 118 684 84"/>
  </g>
  <path class="clay" d="M356 506H712V522H704V640H684V522H388V640H368V522H356Z"/>
  <path class="ink" stroke-width="2" d="M368 522H704M368 560H388M368 572H388M684 560H704M684 572H704M372 514H700"/>
  <path class="clay" d="M430 578H640V588H628L636 640H624L614 588H456L446 640H434L442 588H430Z"/>${cup(500, 578, 0.8)}${cup(580, 578, 0.6)}
  <path class="clay edge" stroke-width="2.2" d="M634 440C664 428 700 442 706 468C710 492 694 506 654 506H632C624 482 624 456 634 440Z"/>
  <path class="ink" stroke-width="1.8" d="M652 438C644 460 646 484 654 504M666 438C658 460 660 484 668 505M690 450C682 466 682 488 688 502"/>
  <path class="clay edge" stroke-width="2.2" d="M394 484C382 478 372 468 366 472C364 486 372 502 386 506H404Z"/>
  <path class="clay" d="M586 338C562 344 548 360 548 386C552 420 556 450 550 484L652 494C658 450 662 398 644 362C634 346 620 342 612 336Z"/>
  <path class="ink" stroke-width="1.6" d="M562 398C572 406 586 406 596 398M598 398C608 406 622 404 630 394M596 412C594 430 592 444 592 456M572 428C582 432 602 432 616 426"/>
  <path class="clay edge" stroke-width="2.4" d="M560 454C530 440 500 424 470 428C440 438 420 468 390 484L384 506H652L656 462C660 430 662 396 648 366C664 380 674 420 672 456C670 480 664 498 652 506H640C640 480 610 470 560 454Z"/>
  <path class="ink" stroke-width="1.8" d="M470 430C462 454 440 480 412 502M486 430C482 460 468 486 446 504M506 436C506 464 498 488 482 504M530 444C534 468 530 490 520 504M556 454C564 474 564 492 558 504M584 462C598 478 602 492 598 504M612 470C624 482 630 494 628 504M400 488C420 484 440 476 452 464"/>
  <path class="clay edge" stroke-width="2.2" d="M634 358C650 366 668 404 682 442C680 456 668 460 656 460C640 462 622 464 612 460C608 452 614 446 626 446C640 446 650 444 654 440C646 418 632 392 626 376Z"/>
  <g transform="translate(600 346) scale(-1 1) translate(-240 -206)"><g class="drinker">${HEADS.man}</g></g>
  <g class="reach">${cup(409, 416, 0.95)}<path class="clay edge" stroke-width="2.2" d="M574 350C542 368 500 390 446 394C438 390 428 392 426 399C426 408 436 411 446 410C500 410 556 402 588 382C594 366 588 350 574 350Z"/><path class="ink" stroke-width="1.5" d="M427 399C432 398 436 399 440 401M429 405C434 404 438 405 441 406"/></g>
  <path class="spill"/>
  <g transform="translate(${SHIFT} 0)">${body("server", "youth")}<g class="jug">${jugDrawing}</g>${arm("server", "youth")}</g>`,
  frame(root, t) {
    const $ = (s) => root.querySelector(s), p = pose(t);
    placeJug($(".jug"), hold(root, "server", p), p.tip);
    $(".spill").setAttribute("d", stream(t));
    $(".spill").setAttribute("transform", `translate(${SHIFT} 0)`);
    const drink = ease(t, 9, 10.8);
    $(".reach").setAttribute("transform", `rotate(${(9 * (1 - ease(t, 1.2, 2.8)) * -1 + 11 * drink).toFixed(2)} 576 364)`);
    $(".drinker").setAttribute("transform", `rotate(${(5 * ease(t, 2, 3.4) + 5 * drink).toFixed(2)} 240 206)`);
  },
};
