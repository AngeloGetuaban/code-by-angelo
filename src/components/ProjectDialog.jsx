import { useEffect, useRef, useState } from 'react';
import { ArrowUpRight, ChevronLeft, ChevronRight, Github, Package, X } from 'lucide-react';
import ProjectMedia from './ProjectMedia';
import { PROJECTS } from '../data/projects';

const host = (url) => url.replace(/^https?:\/\//, '').replace(/\/$/, '');

export default function ProjectDialog({ project, onClose, onNavigate }) {
  const ref = useRef(null);
  const [shown, setShown] = useState(project);
  const [media, setMedia] = useState(0);

  // Keep the last project rendered while the dialog animates closed.
  useEffect(() => {
    if (project) {
      setShown(project);
      setMedia(0);
    }
  }, [project]);

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (project && !d.open) {
      d.showModal();
      document.documentElement.style.overflow = 'hidden';
    } else if (!project && d.open) {
      d.close();
    }
  }, [project]);

  useEffect(() => {
    const d = ref.current;
    const onClosed = () => {
      document.documentElement.style.overflow = '';
      onClose();
    };
    d?.addEventListener('close', onClosed);
    return () => d?.removeEventListener('close', onClosed);
  }, [onClose]);

  useEffect(() => {
    if (!project) return;
    const onKey = (e) => {
      if (e.key === 'ArrowRight') onNavigate(1);
      if (e.key === 'ArrowLeft') onNavigate(-1);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [project, onNavigate]);

  const p = shown;
  const gallery = p ? (p.gallery?.length ? p.gallery : p.image ? [p.image] : []) : [];
  const showingVideo = p?.video && media === -1;
  const index = p ? PROJECTS.findIndex((x) => x.id === p.id) : 0;

  const links = p
    ? [
        p.liveUrl && { href: p.liveUrl, label: `Open ${host(p.liveUrl)}`, icon: ArrowUpRight, primary: true },
        p.repoUrl && { href: p.repoUrl, label: 'Source code', icon: Github },
        p.secondaryUrl && { href: p.secondaryUrl, label: p.secondaryLabel || 'Package', icon: Package },
        p.extraUrl && { href: p.extraUrl, label: p.extraLabel || 'More', icon: Github },
      ].filter(Boolean)
    : [];

  return (
    <dialog
      ref={ref}
      aria-labelledby="dialog-title"
      onClick={(e) => e.target === ref.current && ref.current.close()}
      className="project-dialog m-auto max-h-[92dvh] w-[min(64rem,calc(100%-1.5rem))] overflow-hidden rounded-3xl bg-paper p-0 text-ink shadow-[0_40px_120px_-30px_rgb(14_24_48/0.7)] backdrop:bg-transparent"
    >
      {p && (
        <div className="flex max-h-[92dvh] flex-col">
          <div className="flex items-center justify-between gap-3 border-b border-line px-4 py-3 sm:px-6">
            <span className="text-sm tabular-nums text-ink-soft">
              {index + 1} of {PROJECTS.length}
            </span>
            <div className="flex items-center gap-1">
              <button
                type="button"
                onClick={() => onNavigate(-1)}
                aria-label="Previous project"
                className="flex h-10 w-10 items-center justify-center rounded-full transition hover:bg-paper-2"
              >
                <ChevronLeft className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={() => onNavigate(1)}
                aria-label="Next project"
                className="flex h-10 w-10 items-center justify-center rounded-full transition hover:bg-paper-2"
              >
                <ChevronRight className="h-5 w-5" />
              </button>
              <button
                type="button"
                onClick={() => ref.current.close()}
                aria-label="Close"
                autoFocus
                className="ml-1 flex h-10 w-10 items-center justify-center rounded-full bg-ink text-paper transition hover:bg-night-2"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>

          <div key={p.id} className="grid min-h-0 flex-1 overflow-y-auto overscroll-contain lg:grid-cols-[1.15fr_1fr]">
            <div className="bg-paper-2 p-4 sm:p-6">
              <div className="aspect-[16/10] overflow-hidden rounded-xl bg-paper ring-1 ring-ink/10">
                {showingVideo ? (
                  <ProjectMedia project={p} video size="full" />
                ) : gallery.length ? (
                  <img
                    src={gallery[Math.max(media, 0)]}
                    alt={`${p.title} screenshot ${Math.max(media, 0) + 1}`}
                    className="h-full w-full object-cover object-top"
                  />
                ) : (
                  <ProjectMedia project={p} />
                )}
              </div>
              {(gallery.length > 1 || p.video) && (
                <div className="mt-3 flex gap-2" role="group" aria-label="Media">
                  {p.video && (
                    <button
                      type="button"
                      aria-pressed={showingVideo}
                      onClick={() => setMedia(-1)}
                      className="rounded-lg px-3 py-2 text-sm font-semibold ring-1 ring-ink/15 transition aria-pressed:bg-ink aria-pressed:text-paper"
                    >
                      Video
                    </button>
                  )}
                  {gallery.map((src, i) => (
                    <button
                      key={src}
                      type="button"
                      aria-pressed={!showingVideo && media === i}
                      aria-label={`Screenshot ${i + 1}`}
                      onClick={() => setMedia(i)}
                      className="overflow-hidden rounded-lg opacity-60 ring-2 ring-transparent transition hover:opacity-100 aria-pressed:opacity-100 aria-pressed:ring-ink"
                    >
                      <img src={src.replace('/projects/', '/projects/thumbs/')} alt="" className="h-11 w-16 object-cover object-top" />
                    </button>
                  ))}
                </div>
              )}
              {p.metrics && (
                <dl className="mt-6 grid grid-cols-3 gap-4">
                  {p.metrics.map((m) => (
                    <div key={m.label} className="border-t-2 border-ink pt-2">
                      <dt className="sr-only">{m.label}</dt>
                      <dd className="display text-3xl">{m.value}</dd>
                      <dd className="text-sm leading-snug text-ink-soft">{m.label}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </div>

            <div className="flex flex-col p-5 sm:p-8">
              <p className="text-sm text-ink-soft">{p.year}</p>
              <h2 id="dialog-title" className="display mt-1 text-5xl">
                {p.title}
              </h2>
              <p className="mt-2 text-lg font-medium">{p.tagline}</p>
              <p className="mt-4 text-ink-soft">{p.summary}</p>
              {p.highlights && (
                <ul className="mt-5 space-y-2.5">
                  {p.highlights.map((h) => (
                    <li key={h} className="flex gap-3 text-[0.95rem] leading-snug">
                      <span className="mt-2 h-1.5 w-3 shrink-0 rounded-full bg-gold" aria-hidden="true" />
                      {h}
                    </li>
                  ))}
                </ul>
              )}
              <p className="mt-6 text-sm text-ink-soft">Built with {p.stack.join(', ')}</p>
              {links.length > 0 && (
                <div className="mt-auto flex flex-wrap gap-2 pt-8">
                  {links.map(({ href, label, icon: Icon, primary }) => (
                    <a
                      key={href}
                      href={href}
                      target="_blank"
                      rel="noopener noreferrer"
                      className={`inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold transition ${
                        primary
                          ? 'bg-gold text-ink hover:brightness-105'
                          : 'ring-1 ring-ink/20 hover:bg-ink hover:text-paper'
                      }`}
                    >
                      <Icon className="h-4 w-4" aria-hidden="true" />
                      {label}
                    </a>
                  ))}
                </div>
              )}
            </div>
          </div>
        </div>
      )}
    </dialog>
  );
}
