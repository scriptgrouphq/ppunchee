// محرّك الحركة: زنبرك واحد يقود البطاقات وعجلة النصوص ومنتقي الألوان
export const calm = matchMedia('(prefers-reduced-motion:reduce)').matches;
export const clamp = (v, a, b) => Math.min(b, Math.max(a, v)), mix = (a, b, t) => a + (b - a) * t;
export const wait = t => new Promise(r => setTimeout(r, t));
export class Reel {
  // n العدد، step بكسل لكل عنصر، axis محور السحب، sign اتجاهه، loop دوران لا نهائي
  constructor(o) { Object.assign(this, { n: 1, step: 100, axis: 'x', sign: 1, loop: false, start: 0, from: null, k: 130, c: 21 }, o); this.p = this.from ?? this.start; this.t = this.start; this.v = 0; this.on = false; this.dragging = false; this.i = this.start; if (this.el) this.bind(); this.draw(); if (this.p != this.t) this.go(this.t); }
  bind() {
    const e = this.el, ac = this.ac = new AbortController(), o = { signal: ac.signal }; let d = null;
    e.addEventListener('pointerdown', v => { if (v.button || v.target.closest('.add,select,input')) return; d = { x: v[this.axis == 'x' ? 'clientX' : 'clientY'], p: this.p, l: 0, t: v.timeStamp, id: v.pointerId, s: 0 }; }, o);
    e.addEventListener('pointermove', v => { if (!d || v.pointerId != d.id) return; const x = v[this.axis == 'x' ? 'clientX' : 'clientY'], dx = x - d.x; if (!this.dragging) { if (Math.abs(dx) < 7) return; this.dragging = true; d.x = x; d.p = this.p; try { e.setPointerCapture(d.id); } catch {} e.classList.add('drag'); return; }
      const np = d.p + this.sign * dx / this.step, dt = Math.max(1, v.timeStamp - d.t); d.s = mix(d.s, (np - this.p) / dt * 1000, .5); d.t = v.timeStamp; this.p = this.loop ? np : np < 0 ? np * .35 : np > this.n - 1 ? this.n - 1 + (np - this.n + 1) * .35 : np; this.v = d.s; this.draw(); }, o);
    const up = v => { if (!d || v.pointerId != d.id) return; const was = this.dragging; if (was) { e.classList.remove('drag'); const kill = c => { c.stopPropagation(); c.preventDefault(); }; e.addEventListener('click', kill, { capture: true, once: true }); setTimeout(() => { this.dragging = false; e.removeEventListener('click', kill, true); }, 30); const s = v.timeStamp - d.t > 90 ? 0 : d.s; this.dragging = false; this.go(Math.round(this.p + clamp(s * .16, -3, 3))); } d = null; };
    e.addEventListener('pointerup', up, o); e.addEventListener('pointercancel', up, o);
  }
  go(t, hush) { this.t = this.loop ? t : clamp(t, 0, this.n - 1); const i = ((this.t % this.n) + this.n) % this.n; if (i != this.i) { this.i = i; if (!hush) this.change?.(i); } if (calm) { this.p = this.t; this.v = 0; this.draw(); return; } if (!this.on) { this.on = true; this.last = performance.now(); requestAnimationFrame(n => this.tick(n)); } }
  near(i) { const c = Math.round(this.p), b = c + ((i - c) % this.n + this.n) % this.n; return b - c > this.n / 2 ? b - this.n : b; }
  tick(now) { if (this.dead || this.dragging) { this.on = false; return; } let dt = Math.min(.05, (now - this.last) / 1000); this.last = now; while (dt > 0) { const h = Math.min(dt, 1 / 120); this.v += (-this.k * (this.p - this.t) - this.c * this.v) * h; this.p += this.v * h; dt -= h; } if (Math.abs(this.p - this.t) < .0015 && Math.abs(this.v) < .01) { this.p = this.t; this.v = 0; this.on = false; this.draw(); return; } this.draw(); requestAnimationFrame(n => this.tick(n)); }
  draw() { this.frame(this.p, this.v); }
  end() { this.dead = true; this.ac?.abort(); }
}
// الدمبل يطير إلى السلة على قوس
export async function fly(from, to) {
  if (calm) return; const a = from.getBoundingClientRect(), b = to.getBoundingClientRect(), e = document.createElement('i'); e.className = 'mk dumb flyer'; (document.querySelector('dialog[open]') || document.body).append(e);
  const x0 = a.left + a.width / 2 - 24, y0 = a.top + a.height / 2 - 24, x1 = b.left + b.width / 2 - 24, y1 = b.top + b.height / 2 - 24, K = []; for (let i = 0; i <= 14; i++) { const u = i / 14, y = mix(y0, y1, u) - Math.sin(u * Math.PI) * Math.min(150, 60 + Math.abs(x1 - x0) * .15); K.push({ transform: `translate(${mix(x0, x1, u)}px,${y}px) rotate(${45 + u * 540}deg) scale(${1.15 - u * .65})` }); }
  await e.animate(K, { duration: 620, easing: 'cubic-bezier(.45,.05,.55,1)' }).finished.catch(() => {}); e.remove();
}
export const kick = (e, c) => { e.classList.remove(c); void e.offsetWidth; e.classList.add(c); };
