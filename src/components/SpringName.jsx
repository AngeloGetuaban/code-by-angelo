import { useEffect, useRef } from 'react';

// Letters widen and thicken as the pointer approaches, each on its own spring.
// Styles are written straight to the DOM inside one rAF loop that sleeps when
// everything has settled, so React never re-renders during the effect.
const BASE = { w: 82, g: 640 };
const PEAK = { w: 125, g: 900 };
const RADIUS = 210; // px of influence around the pointer
const STIFFNESS = 0.085;
const DAMPING = 0.78;

export default function SpringName({ lines, className = '' }) {
  const rootRef = useRef(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (reduced) return;

    const letters = [...root.querySelectorAll('[data-l]')].map((el) => ({
      el,
      w: BASE.w,
      g: BASE.g,
      vw: 0,
      vg: 0,
      cx: 0,
      cy: 0,
    }));

    const pointer = { x: -9999, y: -9999, active: false };
    let raf = 0;
    let running = false;
    let intro = null;

    const measure = () => {
      for (const l of letters) {
        const r = l.el.getBoundingClientRect();
        l.cx = r.left + r.width / 2;
        l.cy = r.top + r.height / 2;
      }
    };

    const tick = (now) => {
      if (intro) {
        const t = Math.min(1, (now - intro.start) / intro.duration);
        const eased = t < 0.5 ? 2 * t * t : 1 - (-2 * t + 2) ** 2 / 2;
        pointer.x = intro.from + (intro.to - intro.from) * eased;
        pointer.y = intro.y;
        if (t >= 1) {
          intro = null;
          pointer.x = -9999;
        }
      }

      let energy = 0;
      for (const l of letters) {
        const dx = pointer.x - l.cx;
        const dy = (pointer.y - l.cy) * 1.4;
        const d = Math.sqrt(dx * dx + dy * dy);
        const f = Math.exp(-((d / RADIUS) ** 2));
        const tw = BASE.w + (PEAK.w - BASE.w) * f;
        const tg = BASE.g + (PEAK.g - BASE.g) * f;

        l.vw = (l.vw + (tw - l.w) * STIFFNESS) * DAMPING;
        l.vg = (l.vg + (tg - l.g) * STIFFNESS) * DAMPING;
        l.w += l.vw;
        l.g += l.vg;
        energy += Math.abs(l.vw) + Math.abs(tw - l.w) + Math.abs(l.vg) / 10;

        l.el.style.fontStretch = `${l.w.toFixed(1)}%`;
        l.el.style.fontWeight = Math.round(l.g);
      }

      if (energy < 0.05 && !intro) {
        running = false;
        return;
      }
      raf = requestAnimationFrame(tick);
    };

    const wake = () => {
      if (running) return;
      running = true;
      raf = requestAnimationFrame(tick);
    };

    // Re-measuring every frame would thrash layout; letter centres drift a
    // little as widths change, which only adds to the liquid feel.
    const onMove = (e) => {
      const p = e.touches ? e.touches[0] : e;
      if (!p) return;
      pointer.x = p.clientX;
      pointer.y = p.clientY;
      intro = null;
      measure();
      wake();
    };
    const onLeave = () => {
      pointer.x = -9999;
      wake();
    };

    const section = root.closest('section') || root;
    section.addEventListener('pointermove', onMove, { passive: true });
    section.addEventListener('touchmove', onMove, { passive: true });
    section.addEventListener('pointerleave', onLeave);
    section.addEventListener('touchend', onLeave);
    window.addEventListener('resize', measure);
    window.addEventListener('scroll', measure, { passive: true });

    // One orchestrated entrance: a virtual pointer sweeps across the name.
    const startIntro = () => {
      measure();
      const r = root.getBoundingClientRect();
      intro = {
        start: performance.now(),
        duration: 1500,
        from: r.left - RADIUS,
        to: r.right + RADIUS,
        y: r.top + r.height / 2,
      };
      wake();
    };
    const fontsReady = document.fonts?.ready ?? Promise.resolve();
    let cancelled = false;
    fontsReady.then(() => {
      if (!cancelled) setTimeout(startIntro, 250);
    });

    return () => {
      cancelled = true;
      cancelAnimationFrame(raf);
      section.removeEventListener('pointermove', onMove);
      section.removeEventListener('touchmove', onMove);
      section.removeEventListener('pointerleave', onLeave);
      section.removeEventListener('touchend', onLeave);
      window.removeEventListener('resize', measure);
      window.removeEventListener('scroll', measure);
    };
  }, []);

  return (
    <h1 ref={rootRef} className={`spring-name ${className}`} aria-label={lines.join(' ')}>
      {lines.map((line) => (
        <span key={line} aria-hidden="true" className="block">
          {[...line].map((ch, i) => (
            <span key={i} data-l>
              {ch}
            </span>
          ))}
        </span>
      ))}
    </h1>
  );
}
