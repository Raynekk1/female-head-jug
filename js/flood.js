// The poured light spreads from where it lands until it fills the screen, then gathers into one point of the next view.
import { calm } from "./player.js";

export function flood({ from, to, cover, done }) {
  if (calm.matches) { cover(); done(); return; }
  const canvas = document.createElement("canvas"), g = canvas.getContext("2d"), k = Math.min(devicePixelRatio, 1.5);
  canvas.className = "flood";
  canvas.setAttribute("aria-hidden", "true");
  canvas.width = innerWidth * k; canvas.height = innerHeight * k;
  g.scale(k, k);
  document.body.append(canvas);
  const gold = getComputedStyle(document.documentElement).getPropertyValue("--gold").trim();
  const far = (p) => Math.hypot(Math.max(p.x, innerWidth - p.x), Math.max(p.y, innerHeight - p.y)) * 1.15;
  const soft = (u) => u * u * (3 - 2 * u);
  function pool(p, r, time) {
    g.clearRect(0, 0, innerWidth, innerHeight);
    const wave = Math.min(0.09, 14 / Math.max(r, 1) + 0.035);        // a liquid edge
    g.beginPath();
    for (let i = 0; i <= 120; i++) {
      const a = (i / 120) * 2 * Math.PI, q = r * (1 + wave * (0.5 * Math.sin(3 * a + time * 2.1) + 0.3 * Math.sin(5 * a - time * 2.9) + 0.2 * Math.sin(8 * a + time * 1.7)));
      g.lineTo(p.x + q * Math.cos(a), p.y + q * Math.sin(a));
    }
    const c = g.createRadialGradient(p.x, p.y, 0, p.x, p.y, r * 1.1);
    c.addColorStop(0, `color-mix(in srgb, ${gold} 55%, #fff2cc)`); c.addColorStop(0.55, gold); c.addColorStop(1, `color-mix(in srgb, ${gold} 82%, #000)`);
    g.fillStyle = c; g.shadowColor = gold; g.shadowBlur = 40;
    g.fill();
  }
  const OUT = 1300, HOLD = 160, BACK = 1200;
  let t0 = 0, target = null, late = false;
  requestAnimationFrame(function step(now) {
    t0 ||= now;
    let t = now - t0;
    if (t < OUT) pool(from, 8 + far(from) * soft(t / OUT) ** 1.4, t / 1000);
    else {
      if (!target) { if (cover() === false) { canvas.remove(); return; } target = to(); t0 = now - OUT; t = OUT; late = true; }
      else if (late) { late = false; t0 = now - OUT; t = OUT; }      // drawing the next view may take a moment; do not count it
      const u = Math.min(1, Math.max(0, (t - OUT - HOLD) / BACK));
      pool(target, 7 + far(target) * (1 - soft(u)) ** 1.6, t / 1000);
      if (u === 1) { canvas.remove(); done(); return; }
    }
    requestAnimationFrame(step);
  });
}
