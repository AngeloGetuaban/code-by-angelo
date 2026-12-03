import { useEffect, useRef } from 'react';

export const thumbOf = (src) => src?.replace('/projects/', '/projects/thumbs/');

// Plays muted loops only while on screen, so off-screen video costs nothing.
function InViewVideo({ src, poster, className }) {
  const ref = useRef(null);
  useEffect(() => {
    const v = ref.current;
    if (!v) return;
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const io = new IntersectionObserver(
      ([e]) => {
        if (e.isIntersecting) v.play().catch(() => {});
        else v.pause();
      },
      { threshold: 0.25 }
    );
    io.observe(v);
    return () => io.disconnect();
  }, []);
  return (
    <video
      ref={ref}
      src={src}
      poster={poster}
      muted
      loop
      playsInline
      preload="none"
      className={className}
    />
  );
}

// Projects without screenshots show their architecture as a typographic plate.
function Schematic({ project }) {
  const nodes = project.blueprint?.nodes || [];
  return (
    <div className="flex h-full w-full flex-col justify-between bg-night p-5 text-paper sm:p-6">
      <span className="text-sm font-semibold text-gold">{project.blueprint?.code}</span>
      <ul className="grid grid-cols-2 gap-2">
        {nodes.map((n) => (
          <li key={n} className="rounded-lg border border-mist/25 px-3 py-2 text-sm font-medium">
            {n}
          </li>
        ))}
      </ul>
      <span className="text-sm leading-snug text-mist">{project.blueprint?.caption}</span>
    </div>
  );
}

export default function ProjectMedia({ project, size = 'thumb', video = false, className = '', eager = false }) {
  const cls = `h-full w-full object-cover object-top ${className}`;
  if (video && project.video) {
    return <InViewVideo src={project.video} poster={thumbOf(project.image)} className={cls} />;
  }
  if (!project.image) return <Schematic project={project} />;
  return (
    <img
      src={size === 'thumb' ? thumbOf(project.image) : project.image}
      alt={`${project.title} screenshot`}
      loading={eager ? 'eager' : 'lazy'}
      decoding="async"
      draggable={false}
      className={cls}
    />
  );
}
