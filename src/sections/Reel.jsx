import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, Play } from 'lucide-react';
import { PROJECTS } from '../data/projects';
import ProjectMedia from '../components/ProjectMedia';
import ScrollStage from '../components/ScrollStage';

const FEATURED = [
  { id: 'kipluo', video: true },
  { id: 'syvanteq-sms' },
  { id: 'apex-edge' },
  { id: 'tripkit' },
  { id: 'redpen' },
  { id: 'music-hub' },
]
  .map((f) => ({ ...f, project: PROJECTS.find((p) => p.id === f.id) }))
  .filter((f) => f.project);

const host = (url) => url.replace(/^https?:\/\//, '').replace(/\/$/, '');
const pad = (n) => String(n).padStart(2, '0');

/**
 * Selected work as a reel: on wide screens the section pins and vertical scrolling slides the
 * projects past horizontally. On phones, tablets and under reduced motion it is a swipeable row.
 */
export default function Reel({ onOpen }) {
  const trackRef = useRef(null);
  const [step, setStep] = useState(0);
  const count = FEATURED.length;

  // How far the track has to travel so the last panel ends flush with the right edge.
  useEffect(() => {
    const track = trackRef.current;
    if (!track) return;
    const measure = () => {
      const viewport = track.parentElement.clientWidth;
      track.style.setProperty('--dist', `${Math.max(0, track.scrollWidth - viewport)}px`);
    };
    const ro = new ResizeObserver(measure);
    ro.observe(track);
    ro.observe(track.parentElement);
    measure();
    return () => ro.disconnect();
  }, []);

  return (
    <ScrollStage
      id="work"
      labelledBy="work-title"
      screens={1 + count * 0.62}
      steps={count}
      onStep={setStep}
      className="reel border-t border-line"
    >
      <div className="mx-auto flex w-full max-w-7xl flex-wrap items-end justify-between gap-x-8 gap-y-4 px-4 pt-20 sm:px-8 lg:pt-24">
        <div>
          <h2 id="work-title" className="display text-6xl sm:text-8xl">
            Selected work
          </h2>
          <p className="mt-3 max-w-md text-ink-soft">
            Things I've designed, built and deployed myself, from the database to the server they
            run on.
          </p>
        </div>
        <div className="reel-meter hidden lg:block" aria-hidden="true">
          <span className="display text-5xl tabular-nums">{pad(step + 1)}</span>
          <span className="text-ink-soft tabular-nums"> / {pad(count)}</span>
          <span className="reel-bar mt-3 block">
            <span />
          </span>
        </div>
      </div>

      <div className="reel-viewport">
        <ol ref={trackRef} className="reel-track no-scrollbar" style={{ '--n': count }}>
          {FEATURED.map(({ id, project, video }, i) => (
            <li key={id} className="reel-panel" style={{ '--t': count > 1 ? i / (count - 1) : 0 }}>
              <button
                type="button"
                onClick={() => onOpen(project)}
                className="group block w-full text-left"
                aria-label={`${project.title}: open details`}
              >
                <div className="reel-media relative overflow-hidden rounded-2xl bg-paper-2 ring-1 ring-ink/10">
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
                  <span className="reel-index display" aria-hidden="true">
                    {pad(i + 1)}
                  </span>
                </div>
                <div className="mt-4 flex items-baseline justify-between gap-4">
                  <h3 className="display text-3xl sm:text-4xl">{project.title}</h3>
                  <span className="text-sm tabular-nums text-ink-soft">{project.year}</span>
                </div>
                <p className="mt-1 max-w-prose text-ink-soft">{project.tagline}</p>
                <ul className="mt-3 flex flex-wrap gap-1.5" aria-label="Built with">
                  {project.stack.slice(0, 4).map((s) => (
                    <li key={s} className="rounded-full border border-ink/15 px-2.5 py-0.5 text-xs font-medium text-ink-soft">
                      {s}
                    </li>
                  ))}
                </ul>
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
            </li>
          ))}
        </ol>
      </div>
      <p className="mx-auto w-full max-w-7xl px-4 pb-8 text-sm text-ink-soft sm:px-8 lg:hidden">Swipe for more projects.</p>
    </ScrollStage>
  );
}
