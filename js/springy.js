/* ---- Springy hover (see springy.css) ------------------------------------- */
(function () {
  const find = (el) => el?.closest?.('.springy');
  const playing = new WeakMap();               // element -> timers
  let x = 0, y = 0, time = 0;

  const setting = (el, name) => parseFloat(getComputedStyle(el).getPropertyValue(name));
  const vary = (amount) => 1 + (Math.random() * 2 - 1) * amount;

  function twist(el, p, ms) {                  // a little turn that springs back
    el.style.setProperty('--vary-turn', (Math.random() < 0.5 ? -1 : 1) * vary(setting(el, '--random') * 2));
    el.classList.add('is-turning');
    clearTimeout(p.turning); p.turning = setTimeout(() => el.classList.remove('is-turning'), ms);
  }
  function pluck(el) {
    const p = playing.get(el) || {}; playing.set(el, p);
    clearTimeout(p.timer);
    if (el.classList.contains('is-springy')) return;
    const random = setting(el, '--random'), time = vary(random);
    el.style.setProperty('--vary-size', vary(random)); el.style.setProperty('--vary-time', time);
    p.top = setting(el, '--bump') * 1000 * 0.3 * time; p.start = performance.now();
    el.classList.add('is-springy'); twist(el, p, p.top);
  }
  function letGo(el) {                         // not before the bump has reached its top
    const p = playing.get(el); if (!p) return;
    const wait = p.start + p.top - performance.now();
    clearTimeout(p.timer);
    p.timer = setTimeout(() => { el.classList.remove('is-springy'); if (wait <= 0) twist(el, p, p.top * 0.7); }, Math.max(0, wait));
  }

  document.addEventListener('pointerover', (e) => { const el = find(e.target); if (el && e.pointerType === 'mouse') pluck(el); });
  document.addEventListener('pointerout', (e) => { const el = find(e.target); if (el && !el.contains(e.relatedTarget)) letGo(el); });

  // A fast mouse jumps over things: also pluck everything between the last two positions
  document.addEventListener('pointermove', (e) => {
    if (e.pointerType !== 'mouse') return;
    const dx = e.clientX - x, dy = e.clientY - y, steps = Math.min(80, Math.ceil(Math.hypot(dx, dy) / 10));
    if (steps > 1 && !e.buttons && e.timeStamp - time < 100) {
      const here = find(e.target), passed = new Set();
      for (let i = 1; i < steps; i++) passed.add(find(document.elementFromPoint(x + dx * i / steps, y + dy * i / steps)));
      passed.forEach((el) => { if (el && el !== here && !el.classList.contains('is-springy')) { pluck(el); letGo(el); } });
    }
    x = e.clientX; y = e.clientY; time = e.timeStamp;
  }, { passive: true });

  /* ---- Hit on click ---- */
  document.addEventListener('click', (e) => {
    const el = e.target.closest?.('.hittable'); if (!el) return;
    el.classList.remove('is-hit'); void el.offsetWidth;                // start over when clicked again
    el.classList.add('is-hit');
  });
  document.addEventListener('animationend', (e) => { if (e.animationName === 'hit') e.target.classList.remove('is-hit'); });
})();
