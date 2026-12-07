import { useState } from 'react';
import { ArrowUpRight } from 'lucide-react';
import { ECOSYSTEM_LAYERS } from '../data/projects';
import ScrollStage from '../components/ScrollStage';

const LAYER = Object.fromEntries(ECOSYSTEM_LAYERS.map((l) => [l.id, l]));

const NODES = [
  { id: 'tapping', label: 'RFID Tapping', x: 220, y: 16, w: 200, h: 72 },
  { id: 'sms', label: 'SMS + LMS', x: 16, y: 176, w: 200, h: 72 },
  { id: 'hris', label: 'HRIS & Payroll', x: 424, y: 176, w: 200, h: 72 },
  { id: 'identity', label: 'Identity & sign-in core', x: 16, y: 344, w: 608, h: 72 },
];

// Scrolling through the pinned section walks the suite in this order.
const ORDER = ['tapping', 'sms', 'hris', 'identity'];

const EDGES = [
  { from: 'tapping', to: 'sms', d: 'M250 88 C 200 130, 140 130, 116 176', label: 'attendance', lx: 150, ly: 122 },
  { from: 'tapping', to: 'hris', d: 'M390 88 C 440 130, 500 130, 524 176', label: 'gate logs', lx: 490, ly: 122 },
  { from: 'hris', to: 'sms', d: 'M424 212 L 216 212', label: 'faculty profiles', lx: 320, ly: 202 },
  { from: 'sms', to: 'identity', d: 'M116 248 L 116 344', label: 'sign-in', lx: 126, ly: 302, anchor: 'start' },
  { from: 'hris', to: 'identity', d: 'M524 248 L 524 344', label: 'sign-in', lx: 514, ly: 302, anchor: 'end' },
];

export default function Systems() {
  const [selected, setSelected] = useState('tapping');
  const layer = LAYER[selected];
  const related = (e) => e.from === selected || e.to === selected;

  return (
    <ScrollStage
      id="systems"
      labelledBy="systems-title"
      screens={3.2}
      steps={ORDER.length}
      onStep={(step) => setSelected(ORDER[step])}
      className="suite border-t border-line bg-paper-2/60"
      stageClassName="flex items-center"
    >
      <div className="mx-auto w-full max-w-7xl px-4 py-20 sm:px-8 lg:py-10">
        <div className="flex flex-wrap items-end justify-between gap-6">
          <div className="max-w-3xl">
            <h2 id="systems-title" className="display text-6xl sm:text-7xl">How the suite connects</h2>
            <p className="mt-4 text-lg text-ink-soft">
              SyvanteQ is the school and business suite I designed end to end. Every app signs in
              through one identity core and passes data to the others as it happens. Keep
              scrolling to walk through it, or pick a system.
            </p>
          </div>
          <ol className="suite-steps hidden lg:flex" aria-hidden="true">
            {ORDER.map((id) => (
              <li key={id} className={id === selected ? 'is-on' : ''}>
                {NODES.find((n) => n.id === id).label}
              </li>
            ))}
          </ol>
        </div>

        <div className="mt-10 grid items-start gap-10 lg:grid-cols-[1.2fr_1fr] lg:gap-16">
          <svg
            viewBox="0 0 640 432"
            className="w-full overflow-visible"
            role="group"
            aria-label="How the SyvanteQ systems connect"
          >
            <defs>
              <marker id="arrow" viewBox="0 0 10 10" refX="8" refY="5" markerWidth="7" markerHeight="7" orient="auto-start-reverse">
                <path d="M0 0 L10 5 L0 10 z" fill="context-stroke" />
              </marker>
            </defs>

            {EDGES.map((e) => {
              const on = related(e);
              return (
                <g key={e.d} className="transition-opacity duration-300" opacity={on ? 1 : 0.55}>
                  <path
                    d={e.d}
                    fill="none"
                    stroke={on ? 'var(--color-ink)' : 'var(--color-ink-soft)'}
                    strokeWidth={on ? 3 : 2}
                    strokeDasharray={on ? '7 7' : undefined}
                    markerEnd="url(#arrow)"
                    className={on ? 'animate-[flow_0.9s_linear_infinite]' : ''}
                  />
                  <text
                    x={e.lx}
                    y={e.ly}
                    textAnchor={e.anchor || 'middle'}
                    className="fill-ink-soft text-[19px] font-medium"
                    paintOrder="stroke"
                    stroke="var(--color-paper)"
                    strokeWidth="6"
                  >
                    {e.label}
                  </text>
                </g>
              );
            })}

            {NODES.map((n) => {
              const on = n.id === selected;
              return (
                <g
                  key={n.id}
                  role="button"
                  tabIndex={0}
                  aria-pressed={on}
                  aria-label={LAYER[n.id].name}
                  onClick={() => setSelected(n.id)}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      setSelected(n.id);
                    }
                  }}
                  className="group cursor-pointer outline-none"
                >
                  <rect
                    x={n.x}
                    y={n.y}
                    width={n.w}
                    height={n.h}
                    rx="18"
                    className={`transition-[fill,stroke] duration-300 group-focus-visible:stroke-gold ${
                      on ? 'fill-ink stroke-ink' : 'fill-paper stroke-ink/30 group-hover:stroke-ink'
                    }`}
                    strokeWidth="2"
                  />
                  {on && <rect x={n.x + 18} y={n.y + n.h - 12} width="36" height="5" rx="2.5" className="fill-gold" />}
                  <text
                    x={n.x + n.w / 2}
                    y={n.y + n.h / 2 + 8}
                    textAnchor="middle"
                    className={`text-[26px] font-bold [font-stretch:80%] transition-[fill] duration-300 ${on ? 'fill-paper' : 'fill-ink'}`}
                  >
                    {n.label}
                  </text>
                </g>
              );
            })}
          </svg>

          <div aria-live="polite" className="lg:pt-4">
            <p className="text-sm font-medium text-ink-soft">{layer.role}</p>
            <h3 key={layer.id} className="display mt-1 animate-[rise_0.45s_var(--ease-out-quint)_both] text-4xl sm:text-5xl">
              {layer.name}
            </h3>
            <p className="mt-4 text-ink-soft">{layer.summary}</p>
            <ul className="mt-6 divide-y divide-line border-y border-line">
              {layer.connections.map((c) => (
                <li key={c} className="py-3 font-medium">
                  {c}
                </li>
              ))}
            </ul>
            {layer.url && (
              <a
                href={layer.url}
                target="_blank"
                rel="noopener noreferrer"
                className="mt-6 inline-flex items-center gap-1 font-semibold underline decoration-gold decoration-2 underline-offset-4 transition hover:decoration-ink"
              >
                {layer.url.replace(/^https?:\/\//, '')}
                <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
              </a>
            )}
          </div>
        </div>
      </div>
    </ScrollStage>
  );
}
