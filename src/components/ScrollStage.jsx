import { useEffect, useRef } from 'react';

/**
 * A pinned scene: the section is `screens` viewports tall and its stage sticks to the screen
 * while you scroll through it. Native scroll is never hijacked; the stage just reads it.
 *
 * - Writes `--p` (0..1) and `data-step` straight to the DOM, so scrolling causes no React renders.
 * - Caches the section's offset and scroll range (ResizeObserver), so frames read only scrollY.
 * - Sleeps completely while offscreen (IntersectionObserver).
 * - Damps wheel notches exponentially so they glide instead of jumping.
 * - Under reduced motion or below 1024px the section is a normal block and `--p` stays 0.
 */
export default function ScrollStage({
  children,
  className = '',
  stageClassName = '',
  id,
  labelledBy,
  screens,
  steps = 1,
  damping = 14,
  onStep,
}) {
  const ref = useRef(null);
  const onStepRef = useRef(onStep);
  onStepRef.current = onStep;

  useEffect(() => {
    const section = ref.current;
    if (!section) return;

    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    // Stages pin only on wide screens (see .scroll-stage in index.css); elsewhere they stay put.
    const wide = window.matchMedia('(min-width: 1024px)');
    let frame = 0;
    let lastTime = 0;
    let top = 0;
    let range = 0;
    let current = 0;
    let lastWritten = -1;
    let lastStep = -1;
    let inView = true;

    const measure = () => {
      const box = section.getBoundingClientRect();
      top = box.top + window.scrollY;
      range = Math.max(0, box.height - window.innerHeight);
    };

    const target = () => {
      if (reduced.matches || !wide.matches || range <= 0) return 0;
      return Math.min(1, Math.max(0, (window.scrollY - top) / range));
    };

    const apply = (value) => {
      if (Math.abs(value - lastWritten) > 0.00005) {
        lastWritten = value;
        section.style.setProperty('--p', value.toFixed(5));
      }
      const step = Math.min(steps - 1, Math.floor(value * steps));
      if (step !== lastStep) {
        lastStep = step;
        section.dataset.step = String(step);
        onStepRef.current?.(step);
      }
    };

    const tick = (now) => {
      frame = 0;
      const dt = lastTime ? Math.min(0.05, (now - lastTime) / 1000) : 1 / 60;
      lastTime = now;
      const goal = target();
      const diff = goal - current;
      if (reduced.matches || Math.abs(diff) < 0.00012) {
        current = goal;
        apply(current);
        lastTime = 0;
        return;
      }
      current += diff * (1 - Math.exp(-damping * dt));
      apply(current);
      if (inView) frame = requestAnimationFrame(tick);
      else lastTime = 0;
    };

    const wake = () => {
      if (!inView || frame) return;
      lastTime = 0;
      frame = requestAnimationFrame(tick);
    };

    const snap = () => {
      measure();
      current = target();
      apply(current);
    };

    const resizeObserver = new ResizeObserver(() => {
      measure();
      wake();
    });
    resizeObserver.observe(section);
    resizeObserver.observe(document.documentElement);

    const io = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        if (inView) {
          measure();
          wake();
        } else if (frame) {
          cancelAnimationFrame(frame);
          frame = 0;
          lastTime = 0;
        }
      },
      { rootMargin: '320px 0px' }
    );
    io.observe(section);

    snap();
    window.addEventListener('scroll', wake, { passive: true });
    window.addEventListener('resize', snap, { passive: true });
    reduced.addEventListener('change', snap);
    wide.addEventListener('change', snap);
    return () => {
      wide.removeEventListener('change', snap);
      cancelAnimationFrame(frame);
      resizeObserver.disconnect();
      io.disconnect();
      window.removeEventListener('scroll', wake);
      window.removeEventListener('resize', snap);
      reduced.removeEventListener('change', snap);
    };
  }, [steps, damping]);

  return (
    <section
      ref={ref}
      id={id}
      aria-labelledby={labelledBy}
      data-step="0"
      className={`scroll-stage ${className}`}
      style={{ '--screens': screens, '--p': 0 }}
    >
      <div className={`scroll-stage-pin ${stageClassName}`}>{children}</div>
    </section>
  );
}
