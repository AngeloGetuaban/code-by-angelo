import { useEffect, useRef, useState } from 'react';
import { Download, Menu, X } from 'lucide-react';

export const NAV = [
  { id: 'work', label: 'Work' },
  { id: 'systems', label: 'Systems' },
  { id: 'about', label: 'About' },
  { id: 'contact', label: 'Contact' },
];

function useActiveSection(ids) {
  const [active, setActive] = useState(null);
  useEffect(() => {
    const els = ids.map((id) => document.getElementById(id)).filter(Boolean);
    const io = new IntersectionObserver(
      (entries) => {
        const visible = entries.filter((e) => e.isIntersecting);
        if (visible.length) setActive(visible[0].target.id);
      },
      { rootMargin: '-45% 0px -50% 0px' }
    );
    els.forEach((el) => io.observe(el));
    return () => io.disconnect();
  }, [ids]);
  return active;
}

const NAV_IDS = NAV.map((n) => n.id);

export default function Header() {
  const active = useActiveSection(NAV_IDS);
  const [open, setOpen] = useState(false);
  const [scrolled, setScrolled] = useState(false);
  const progressRef = useRef(null);

  useEffect(() => {
    let raf = 0;
    const onScroll = () => {
      cancelAnimationFrame(raf);
      raf = requestAnimationFrame(() => {
        const max = document.documentElement.scrollHeight - window.innerHeight;
        const p = max > 0 ? window.scrollY / max : 0;
        if (progressRef.current) progressRef.current.style.transform = `scaleX(${p})`;
        setScrolled(window.scrollY > 12);
      });
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKey = (e) => e.key === 'Escape' && setOpen(false);
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  return (
    <header
      className={`sticky top-0 z-40 transition-[background-color,box-shadow] duration-300 ${
        scrolled || open ? 'bg-paper/90 shadow-[0_1px_0_var(--color-line)] backdrop-blur-md' : 'bg-transparent'
      }`}
    >
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-6 px-4 sm:px-8">
        <a href="#top" className="flex items-center gap-2.5" onClick={() => setOpen(false)}>
          <img src="/logo.png" alt="" width="32" height="32" className="h-8 w-8 rounded-md bg-ink object-contain p-0.5" />
          <span className="text-[1.05rem] font-bold [font-stretch:80%]">CodeByAngelo</span>
        </a>

        <nav aria-label="Sections" className="hidden items-center gap-1 md:flex">
          {NAV.map((n) => (
            <a
              key={n.id}
              href={`#${n.id}`}
              aria-current={active === n.id ? 'true' : undefined}
              className="relative px-3 py-2 text-[0.95rem] font-medium text-ink-soft transition-colors hover:text-ink aria-[current]:text-ink"
            >
              {n.label}
              <span
                aria-hidden="true"
                className={`absolute inset-x-3 -bottom-0.5 h-[3px] origin-left rounded-full bg-gold transition-transform duration-500 ease-[var(--ease-out-quint)] ${
                  active === n.id ? 'scale-x-100' : 'scale-x-0'
                }`}
              />
            </a>
          ))}
          <a
            href="/Getuaban_Resume.pdf"
            download="Michael-Angelo-Getuaban-Resume.pdf"
            className="ml-3 inline-flex items-center gap-2 rounded-full bg-ink px-4 py-2 text-sm font-semibold text-paper transition hover:bg-night-2"
          >
            <Download className="h-4 w-4" aria-hidden="true" />
            Resume
          </a>
        </nav>

        <button
          type="button"
          onClick={() => setOpen((v) => !v)}
          aria-expanded={open}
          aria-controls="mobile-nav"
          aria-label={open ? 'Close menu' : 'Open menu'}
          className="flex h-10 w-10 items-center justify-center rounded-full border border-line md:hidden"
        >
          {open ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      <div
        id="mobile-nav"
        className={`grid overflow-hidden transition-[grid-template-rows] duration-400 ease-[var(--ease-out-quint)] md:hidden ${
          open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]'
        }`}
      >
        <nav aria-label="Sections" className="min-h-0" inert={!open}>
          <ul className="space-y-1 px-4 pb-5 pt-1">
            {NAV.map((n) => (
              <li key={n.id}>
                <a
                  href={`#${n.id}`}
                  onClick={() => setOpen(false)}
                  className="display block py-2 text-4xl"
                >
                  {n.label}
                </a>
              </li>
            ))}
            <li className="pt-3">
              <a
                href="/Getuaban_Resume.pdf"
                download="Michael-Angelo-Getuaban-Resume.pdf"
                className="inline-flex items-center gap-2 rounded-full bg-ink px-5 py-3 font-semibold text-paper"
              >
                <Download className="h-4 w-4" aria-hidden="true" />
                Download resume
              </a>
            </li>
          </ul>
        </nav>
      </div>

      <div
        ref={progressRef}
        aria-hidden="true"
        className="absolute inset-x-0 bottom-0 h-[2px] origin-left scale-x-0 bg-gold"
      />
    </header>
  );
}
