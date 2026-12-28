// A short timeline with Pause, Play and Replay, shared by the settings and the journey.
export const calm = matchMedia("(prefers-reduced-motion: reduce)");

export function createPlayer({ play, again, draw, onEnd }) {
  let t = 0, seconds = 1, playing = false, last = 0, ticket = 0;
  function tick(at) {
    if (!playing) return;
    t = Math.min(seconds, t + Math.min(0.1, Math.max(0, at - last) / 1000));
    last = at;
    draw(t);
    if (t >= seconds) { run(false); onEnd?.(); } else ticket = requestAnimationFrame(tick);
  }
  function run(on) {
    playing = on;
    cancelAnimationFrame(ticket);
    play.textContent = on ? "Pause" : "Play";
    if (on) { last = performance.now(); ticket = requestAnimationFrame(tick); }
  }
  const seek = (s) => { t = s; draw(t); };
  const restart = () => { seek(0); run(true); };
  play.addEventListener("click", () => { if (playing) run(false); else if (t >= seconds) restart(); else run(true); });
  again.addEventListener("click", restart);
  document.addEventListener("visibilitychange", () => { if (document.hidden && playing) run(false); });
  return { run, seek, restart, length(s) { seconds = s; }, state: () => ({ t, playing }) };
}
