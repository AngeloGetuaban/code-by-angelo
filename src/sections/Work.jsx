import { useEffect, useMemo, useRef, useState } from 'react';
import { ArrowUpRight, Play } from 'lucide-react';
import { CATEGORIES, PROJECTS } from '../data/projects';
import ProjectMedia, { thumbOf } from '../components/ProjectMedia';

const FEATURED = [
  { id: 'kipluo', span: 'lg:col-span-7', video: true },
  { id: 'syvanteq-sms', span: 'lg:col-span-5' },
  { id: 'apex-edge', span: 'lg:col-span-5' },
  { id: 'tripkit', span: 'lg:col-span-7' },
].map((f) => ({ ...f, project: PROJECTS.find((p) => p.id === f.id) }));

const host = (url) => url.replace(/^https?:\/\//, '').replace(/\/$/, '');

function FeaturedTile({ project, span, video, onOpen }) {
  return (
    <article className={`group relative ${span}`}>
      <button
        type="button"
        onClick={() => onOpen(project)}
        className="block w-full text-left"
        aria-label={`${project.title}: open details`}
      >
        <div className="relative aspect-[16/10] overflow-hidden rounded-2xl bg-paper-2 ring-1 ring-ink/10 lg:aspect-auto lg:h-[24rem] xl:h-[27rem]">
          <ProjectMedia
            project={project}
            size="full"
            video={video}
            className="transition-transform duration-700 ease-[var(--ease-out-quint)] group-hover:scale-[1.03]"
          />
          {video && (
            <span className="absolute left-3 top-3 inline-flex items-center gap-1.5 rounded-full bg-paper/90 px-3 py-1 text-xs font-semibold backdrop-blur">
              <Play className="h-3 w-3 fill-current" aria-hidden="true" />
              Video
            </span>
          )}
        </div>
        <div className="mt-4 flex items-baseline justify-between gap-4">
          <h3 className="display text-3xl sm:text-4xl">{project.title}</h3>
          <span className="text-sm tabular-nums text-ink-soft">{project.year}</span>
        </div>
        <p className="mt-1 max-w-prose text-ink-soft">{project.tagline}</p>
      </button>
      {project.liveUrl && (
        <a
          href={project.liveUrl}
          target="_blank"
          rel="noopener noreferrer"
          className="mt-3 inline-flex items-center gap-1 text-[0.95rem] font-semibold underline decoration-gold decoration-2 underline-offset-4 transition hover:decoration-ink"
        >
          {host(project.liveUrl)}
          <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
        </a>
      )}
    </article>
  );
}

// A thumbnail that trails the cursor over the index, on a spring.
function useCursorPreview() {
  const elRef = useRef(null);
  const [src, setSrc] = useState(null);
  const [visible, setVisible] = useState(false);
  const enabled = useRef(false);

  useEffect(() => {
    const mq = window.matchMedia('(hover: hover) and (pointer: fine) and (prefers-reduced-motion: no-preference)');
    enabled.current = mq.matches;
    const onChange = () => (enabled.current = mq.matches);
    mq.addEventListener('change', onChange);

    const s = { x: 0, y: 0, tx: 0, ty: 0, vx: 0, vy: 0, raf: 0, running: false };
    const tick = () => {
      s.vx = (s.vx + (s.tx - s.x) * 0.12) * 0.72;
      s.vy = (s.vy + (s.ty - s.y) * 0.12) * 0.72;
      s.x += s.vx;
      s.y += s.vy;
      const tilt = Math.max(-8, Math.min(8, s.vx * 0.6));
      if (elRef.current) {
        elRef.current.style.transform = `translate3d(${s.x}px, ${s.y}px, 0) rotate(${tilt}deg)`;
      }
      if (Math.abs(s.vx) + Math.abs(s.vy) + Math.abs(s.tx - s.x) + Math.abs(s.ty - s.y) < 0.1) {
        s.running = false;
        return;
      }
      s.raf = requestAnimationFrame(tick);
    };
    const onMove = (e) => {
      if (!enabled.current) return;
      s.tx = e.clientX + 24;
      s.ty = e.clientY - 110;
      if (!s.running) {
        if (s.x === 0 && s.y === 0) {
          s.x = s.tx;
          s.y = s.ty;
        }
        s.running = true;
        s.raf = requestAnimationFrame(tick);
      }
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => {
      cancelAnimationFrame(s.raf);
      mq.removeEventListener('change', onChange);
      window.removeEventListener('pointermove', onMove);
    };
  }, []);

  const show = (project) => {
    if (!enabled.current) return;
    if (project.image) setSrc(thumbOf(project.image));
    setVisible(Boolean(project.image));
  };
  const hide = () => setVisible(false);

  const node = (
    <div
      ref={elRef}
      aria-hidden="true"
      className="pointer-events-none fixed left-0 top-0 z-30 hidden [@media(hover:hover)_and_(pointer:fine)]:block"
    >
      <div
        className={`w-72 overflow-hidden rounded-xl bg-paper-2 shadow-[0_30px_60px_-20px_rgb(14_24_48/0.55)] ring-1 ring-ink/10 transition-[opacity,scale] duration-300 ease-[var(--ease-spring)] ${
          visible ? 'scale-100 opacity-100' : 'scale-75 opacity-0'
        }`}
      >
        {src && <img src={src} alt="" className="aspect-[16/10] w-full object-cover object-top" />}
      </div>
    </div>
  );

  return { node, show, hide };
}

export default function Work({ onOpen }) {
  const [category, setCategory] = useState('all');
  const preview = useCursorPreview();

  const counts = useMemo(() => {
    const c = { all: PROJECTS.length };
    for (const p of PROJECTS) c[p.category] = (c[p.category] || 0) + 1;
    return c;
  }, []);

  const list = category === 'all' ? PROJECTS : PROJECTS.filter((p) => p.category === category);

  // Warm the cache for preview thumbnails once the section is near.
  const sectionRef = useRef(null);
  useEffect(() => {
    const el = sectionRef.current;
    const io = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return;
        io.disconnect();
        const idle = window.requestIdleCallback || ((fn) => setTimeout(fn, 600));
        idle(() => PROJECTS.forEach((p) => p.image && (new Image().src = thumbOf(p.image))));
      },
      { rootMargin: '400px' }
    );
    if (el) io.observe(el);
    return () => io.disconnect();
  }, []);

  return (
    <section id="work" ref={sectionRef} className="border-t border-line py-20 sm:py-28">
      <div className="mx-auto max-w-7xl px-4 sm:px-8">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="display text-6xl sm:text-8xl">Selected work</h2>
          <p className="max-w-md text-ink-soft">
            Things I've designed, built and deployed myself, from the database to the server they
            run on.
          </p>
        </div>

        <div className="mt-12 grid gap-x-8 gap-y-14 lg:grid-cols-12">
          {FEATURED.map((f) => (
            <FeaturedTile key={f.id} {...f} onOpen={onOpen} />
          ))}
        </div>

        <div className="mt-24 flex flex-wrap items-end justify-between gap-6">
          <h3 className="display text-4xl sm:text-5xl">Every project</h3>
          <div
            role="group"
            aria-label="Filter projects"
            className="no-scrollbar -mx-4 flex max-w-[calc(100%+2rem)] gap-2 overflow-x-auto px-4 sm:mx-0 sm:max-w-none sm:flex-wrap sm:px-0"
          >
            {CATEGORIES.map((c) => (
              <button
                key={c.id}
                type="button"
                aria-pressed={category === c.id}
                onClick={() => setCategory(c.id)}
                className="shrink-0 rounded-full border border-ink/20 px-4 py-2 text-[0.95rem] font-medium transition hover:border-ink aria-pressed:border-ink aria-pressed:bg-ink aria-pressed:text-paper"
              >
                {c.label} <span className="tabular-nums opacity-60">{counts[c.id] || 0}</span>
              </button>
            ))}
          </div>
        </div>

        <ul key={category} className="mt-8 border-t-2 border-ink" onPointerLeave={preview.hide}>
          {list.map((p, i) => (
            <li
              key={p.id}
              className="animate-[rise_0.5s_var(--ease-out-quint)_both] border-b border-line"
              style={{ animationDelay: `${Math.min(i, 10) * 35}ms` }}
            >
              <button
                type="button"
                onClick={() => onOpen(p)}
                onPointerEnter={() => preview.show(p)}
                onFocus={() => preview.hide()}
                className="row-wipe grid w-full grid-cols-[4.5rem_1fr] items-center gap-4 px-1 py-4 text-left sm:grid-cols-[minmax(0,15rem)_1fr_auto] sm:gap-6 sm:px-3 lg:grid-cols-[minmax(0,17rem)_1fr_14rem_auto]"
              >
                <span className="aspect-[4/3] overflow-hidden rounded-md bg-paper-2 sm:hidden">
                  <ProjectMedia project={p} />
                </span>
                <span className="min-w-0">
                  <span className="display block text-2xl sm:text-3xl">{p.title}</span>
                  <span className="mt-0.5 block text-sm text-ink-soft sm:hidden">{p.tagline}</span>
                </span>
                <span className="hidden text-ink-soft sm:block">{p.tagline}</span>
                <span className="hidden truncate text-sm text-ink-soft lg:block">
                  {p.stack.slice(0, 3).join(', ')}
                </span>
                <span className="flex items-center gap-3 text-sm tabular-nums text-ink-soft max-sm:hidden">
                  {p.liveUrl && (
                    <span className="inline-flex items-center gap-1.5 font-medium text-ink">
                      <span className="h-2 w-2 rounded-full bg-live" aria-hidden="true" />
                      Live
                    </span>
                  )}
                  {p.year}
                </span>
              </button>
            </li>
          ))}
        </ul>
        <p className="mt-4 text-sm text-ink-soft">
          Select a project for screenshots, what it does and links to the live site and source.
        </p>
      </div>
      {preview.node}
    </section>
  );
}
