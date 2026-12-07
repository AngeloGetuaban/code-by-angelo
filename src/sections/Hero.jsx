import { Download, Github, Linkedin, Mail, MapPin } from 'lucide-react';
import SpringName from '../components/SpringName';
import portrait from '../assets/portrait.webp';
import { PROJECTS } from '../data/projects';

const liveCount = PROJECTS.filter((p) => p.liveUrl).length;

const FACTS = [
  { value: '30+', text: 'school campuses run daily on systems I built' },
  { value: `${liveCount}`, text: 'projects live on the web right now' },
  { value: '78', text: 'spring-physics widgets in Kipluo for React and Flutter' },
];

const SOCIAL = [
  { href: 'https://github.com/AngeloGetuaban', label: 'GitHub', icon: Github },
  { href: 'https://www.linkedin.com/in/michael-angelo-getuaban-0954bb155', label: 'LinkedIn', icon: Linkedin },
  { href: 'mailto:getuaban143@gmail.com', label: 'Email', icon: Mail },
];

export default function Hero() {
  return (
    <section id="top" className="relative touch-pan-y overflow-hidden pb-16 pt-6 sm:pb-24 sm:pt-10">
      <div className="mx-auto max-w-7xl px-4 sm:px-8">
        <p className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[0.95rem] text-ink-soft">
          <img
            src={portrait}
            alt=""
            width="48"
            height="48"
            className="h-12 w-12 rounded-full bg-paper-2 object-cover object-top lg:hidden"
          />
          <span className="inline-flex items-center gap-2 font-medium text-ink">
            <span className="relative flex h-2.5 w-2.5">
              <span className="absolute inset-0 animate-ping rounded-full bg-live/60 [animation-duration:2.4s]" />
              <span className="relative h-2.5 w-2.5 rounded-full bg-live" />
            </span>
            Open to remote work
          </span>
          <span className="inline-flex items-center gap-1.5">
            <MapPin className="h-4 w-4" aria-hidden="true" />
            Cagayan de Oro, Philippines
          </span>
        </p>

        <div className="mt-6 grid items-end gap-10 lg:grid-cols-[minmax(0,1fr)_auto]">
          <div className="hero-name">
            <SpringName lines={['Angelo', 'Getuaban']} className="-ml-[0.04em] select-none" />
          </div>

          <figure className="hero-portrait relative hidden w-[17rem] shrink-0 lg:block xl:w-[19rem]">
            <img
              src={portrait}
              alt="Michael Angelo Getuaban"
              width="900"
              height="1035"
              fetchPriority="high"
              className="aspect-[4/4.6] w-full rounded-[1.75rem] bg-paper-2 object-cover object-top"
            />
            <figcaption className="absolute -left-6 bottom-6 rotate-[-4deg] rounded-full bg-gold px-4 py-2 text-sm font-bold shadow-[0_10px_30px_-10px_rgb(19_32_63/0.5)]">
              Hi, I'm Angelo
            </figcaption>
          </figure>
        </div>

        <div className="mt-10 grid gap-10 lg:grid-cols-[minmax(0,38rem)_1fr] lg:gap-16">
          <div>
            <p className="text-xl leading-relaxed text-ink sm:text-[1.4rem] sm:leading-[1.5]">
              I'm Michael Angelo Getuaban, a full-stack developer who builds the software schools,
              factories and players use every day: school management systems, ERPs, offline POS
              terminals, a physics UI library and multiplayer 3D games.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <a
                href="#work"
                className="inline-flex items-center rounded-full bg-gold px-6 py-3.5 font-semibold text-ink shadow-[0_12px_30px_-12px_rgb(242_177_46/0.9)] transition hover:-translate-y-0.5 hover:shadow-[0_16px_34px_-12px_rgb(242_177_46/1)] active:translate-y-0"
              >
                See the work
              </a>
              <a
                href="/Getuaban_Resume.pdf"
                download="Michael-Angelo-Getuaban-Resume.pdf"
                className="inline-flex items-center gap-2 rounded-full border border-ink/20 px-5 py-3.5 font-semibold transition hover:border-ink hover:bg-ink hover:text-paper"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                Download resume
              </a>
              <div className="flex items-center gap-1 sm:ml-2">
                {SOCIAL.map(({ href, label, icon: Icon }) => (
                  <a
                    key={label}
                    href={href}
                    target={href.startsWith('http') ? '_blank' : undefined}
                    rel="noopener noreferrer"
                    aria-label={label}
                    className="flex h-11 w-11 items-center justify-center rounded-full text-ink-soft transition hover:bg-paper-2 hover:text-ink"
                  >
                    <Icon className="h-5 w-5" />
                  </a>
                ))}
              </div>
            </div>
          </div>

          <ul className="grid content-end gap-4 sm:grid-cols-3 lg:grid-cols-1 xl:grid-cols-3">
            {FACTS.map((f) => (
              <li key={f.text} className="border-t-2 border-ink pt-3">
                <span className="display block text-5xl tabular-nums">{f.value}</span>
                <span className="mt-1 block text-[0.95rem] leading-snug text-ink-soft">{f.text}</span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  );
}
