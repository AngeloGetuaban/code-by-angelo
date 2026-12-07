import { useState } from 'react';
import { Plus } from 'lucide-react';
import { CRAFT_DOMAINS } from '../data/projects';
import portrait from '../assets/portrait.webp';

function Discipline({ domain, open, onToggle }) {
  const panelId = `discipline-${domain.id}`;
  return (
    <li className="border-b border-line">
      <h3>
        <button
          type="button"
          aria-expanded={open}
          aria-controls={panelId}
          onClick={onToggle}
          className="flex w-full items-center justify-between gap-6 py-5 text-left"
        >
          <span className="display text-3xl sm:text-4xl">{domain.title}</span>
          <Plus
            aria-hidden="true"
            className={`h-6 w-6 shrink-0 transition-transform duration-500 ease-[var(--ease-spring)] ${open ? 'rotate-[135deg]' : ''}`}
          />
        </button>
      </h3>
      <div
        id={panelId}
        className={`grid transition-[grid-template-rows] duration-500 ease-[var(--ease-out-quint)] ${
          open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
        }`}
      >
        <div className="min-h-0 overflow-hidden" inert={!open}>
          <div className="grid gap-6 pb-7 md:grid-cols-[1.3fr_1fr]">
            <div>
              <p className="text-ink-soft">{domain.summary}</p>
              <p className="mt-4 border-l-4 border-gold pl-4 font-medium">{domain.proof}</p>
            </div>
            <ul className="flex flex-wrap content-start gap-2">
              {domain.tools.map((t) => (
                <li key={t} className="rounded-full bg-paper-2 px-3 py-1.5 text-sm font-medium">
                  {t}
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </li>
  );
}

export default function About() {
  const [open, setOpen] = useState(CRAFT_DOMAINS[0].id);

  return (
    <section id="about" className="border-t border-line py-20 sm:py-28">
      <div className="mx-auto grid max-w-7xl gap-12 px-4 sm:px-8 lg:grid-cols-[22rem_1fr] lg:gap-20">
        <div className="lg:sticky lg:top-24 lg:self-start">
          <img
            src={portrait}
            alt="Michael Angelo Getuaban"
            loading="lazy"
            width="900"
            height="1035"
            className="aspect-[4/4.6] w-full max-w-sm rounded-[1.75rem] bg-paper-2 object-cover object-top"
          />
          <dl className="mt-6 grid grid-cols-2 gap-x-6 gap-y-4 text-[0.95rem]">
            <div>
              <dt className="text-ink-soft">Based in</dt>
              <dd className="font-semibold">Cagayan de Oro, PH</dd>
            </div>
            <div>
              <dt className="text-ink-soft">Works</dt>
              <dd className="font-semibold">Remote, any timezone</dd>
            </div>
            <div>
              <dt className="text-ink-soft">Founder of</dt>
              <dd className="font-semibold">SyvanteQ</dd>
            </div>
            <div>
              <dt className="text-ink-soft">Author of</dt>
              <dd className="font-semibold">Kipluo</dd>
            </div>
          </dl>
        </div>

        <div>
          <h2 className="reveal display text-6xl sm:text-8xl">About me</h2>
          <div className="mt-8 max-w-[42rem] space-y-5 text-lg leading-relaxed">
            <p>
              I'm a full-stack developer from Cagayan de Oro. Most of my week goes to software that
              organisations run on: school platforms used across 30+ campuses, multi-portal
              industrial ERPs, RFID gate attendance and offline Android point-of-sale terminals.
            </p>
            <p className="text-ink-soft">
              The rest goes to the playful side. I build Kipluo, a spring-physics UI and icon kit
              for React and Flutter, and multiplayer games in Three.js, Phaser and Roblox. I handle
              the whole path myself, from schema and API to interface, mobile build and the Linux
              server it deploys to.
            </p>
          </div>

          <h3 className="mt-16 text-lg font-semibold">What I do</h3>
          <ul className="mt-3 border-t-2 border-ink">
            {CRAFT_DOMAINS.map((d) => (
              <Discipline
                key={d.id}
                domain={d}
                open={open === d.id}
                onToggle={() => setOpen((cur) => (cur === d.id ? null : d.id))}
              />
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
