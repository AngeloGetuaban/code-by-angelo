import { useState } from 'react';
import { AlertCircle, ArrowUpRight, CheckCircle2, Copy, Check } from 'lucide-react';

const EMAIL = 'getuaban143@gmail.com';
const EMPTY = { name: '', email: '', phone: '', subject: '', message: '' };

const LINKS = [
  { href: 'https://github.com/AngeloGetuaban', label: 'GitHub' },
  { href: 'https://www.linkedin.com/in/michael-angelo-getuaban-0954bb155', label: 'LinkedIn' },
  { href: 'https://kipluo.com', label: 'Kipluo' },
  { href: 'https://syvanteq.cloud-ip.cc', label: 'SyvanteQ' },
];

function Field({ label, id, textarea, ...props }) {
  const cls =
    'peer w-full rounded-xl border border-mist/30 bg-night-2/50 px-4 py-3 text-paper placeholder:text-mist/60 transition focus:border-gold focus:bg-night-2 focus:outline-none';
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-sm font-medium text-mist">
        {label}
      </label>
      {textarea ? (
        <textarea id={id} rows={5} className={`${cls} resize-y`} {...props} />
      ) : (
        <input id={id} className={cls} {...props} />
      )}
    </div>
  );
}

export default function Contact() {
  const [form, setForm] = useState(EMPTY);
  const [status, setStatus] = useState('idle'); // idle | sending | sent | failed
  const [copied, setCopied] = useState(false);

  const onChange = (e) => setForm((f) => ({ ...f, [e.target.name]: e.target.value }));

  const onSubmit = async (e) => {
    e.preventDefault();
    setStatus('sending');
    try {
      // Loaded on demand so the email SDK stays out of the first page load.
      const { default: emailjs } = await import('@emailjs/browser');
      const opts = { publicKey: 'DSzwHd6qsdZtoJh1I' };
      await emailjs.send('service_g4chyxq', 'template_tqsmojo', form, opts);
      await emailjs.send('service_g4chyxq', 'template_ctomnho', form, opts);
      setStatus('sent');
      setForm(EMPTY);
    } catch (err) {
      console.error('EmailJS error:', err);
      setStatus('failed');
    }
  };

  const copyEmail = async () => {
    try {
      await navigator.clipboard.writeText(EMAIL);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      window.location.href = `mailto:${EMAIL}`;
    }
  };

  return (
    <section id="contact" className="on-night bg-night py-20 text-paper sm:py-28">
      <div className="mx-auto grid max-w-7xl gap-14 px-4 sm:px-8 lg:grid-cols-[1fr_1.1fr] lg:gap-20">
        <div>
          <h2 className="reveal display text-6xl sm:text-8xl">Let's build something</h2>
          <p className="mt-6 max-w-md text-lg text-mist">
            Hiring, or have a school system, ERP or interactive product in mind? Tell me about it.
            I usually reply within a day.
          </p>

          <div className="mt-10 space-y-6">
            <div>
              <p className="text-sm text-mist">Email</p>
              <div className="mt-1 flex flex-wrap items-center gap-3">
                <a href={`mailto:${EMAIL}`} className="text-2xl font-semibold underline decoration-gold decoration-2 underline-offset-[6px] sm:text-3xl">
                  {EMAIL}
                </a>
                <button
                  type="button"
                  onClick={copyEmail}
                  className="inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-sm font-medium text-mist ring-1 ring-mist/30 transition hover:text-paper hover:ring-paper"
                >
                  {copied ? <Check className="h-4 w-4 text-gold" /> : <Copy className="h-4 w-4" />}
                  <span aria-live="polite">{copied ? 'Copied' : 'Copy'}</span>
                </button>
              </div>
            </div>
            <div>
              <p className="text-sm text-mist">Phone and Viber</p>
              <a href="tel:+639169865706" className="mt-1 block text-2xl font-semibold tabular-nums sm:text-3xl">
                +63 916 986 5706
              </a>
            </div>
            <ul className="flex flex-wrap gap-x-6 gap-y-2 pt-2">
              {LINKS.map((l) => (
                <li key={l.label}>
                  <a
                    href={l.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-medium text-mist transition hover:text-paper"
                  >
                    {l.label}
                    <ArrowUpRight className="h-4 w-4" aria-hidden="true" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <form onSubmit={onSubmit} className="space-y-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <Field label="Name" id="c-name" name="name" value={form.name} onChange={onChange} autoComplete="name" required />
            <Field label="Email" id="c-email" name="email" type="email" value={form.email} onChange={onChange} autoComplete="email" required />
            <Field label="Phone (optional)" id="c-phone" name="phone" type="tel" value={form.phone} onChange={onChange} autoComplete="tel" />
            <Field label="Subject" id="c-subject" name="subject" value={form.subject} onChange={onChange} placeholder="A new platform, an ERP, a role" />
          </div>
          <Field
            label="Message"
            id="c-message"
            name="message"
            textarea
            value={form.message}
            onChange={onChange}
            placeholder="What are you building, and when do you need it?"
            required
          />
          <div className="flex flex-wrap items-center gap-4 pt-2">
            <button
              type="submit"
              disabled={status === 'sending'}
              className="inline-flex items-center rounded-full bg-gold px-7 py-3.5 font-semibold text-ink transition hover:-translate-y-0.5 active:translate-y-0 disabled:cursor-wait disabled:opacity-70"
            >
              {status === 'sending' ? 'Sending…' : 'Send message'}
            </button>
            <p aria-live="polite" className="text-[0.95rem]">
              {status === 'sent' && (
                <span className="inline-flex items-center gap-2 text-paper">
                  <CheckCircle2 className="h-5 w-5 text-gold" aria-hidden="true" />
                  Message sent. A confirmation is on its way to your inbox.
                </span>
              )}
              {status === 'failed' && (
                <span className="inline-flex items-center gap-2 text-paper">
                  <AlertCircle className="h-5 w-5 text-gold" aria-hidden="true" />
                  The message didn't go through. Email {EMAIL} directly instead.
                </span>
              )}
            </p>
          </div>
        </form>
      </div>

      <footer className="mx-auto mt-24 max-w-7xl px-4 text-sm text-mist sm:px-8">
        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-mist/20 pt-8">
          <p>© {new Date().getFullYear()} Michael Angelo Getuaban</p>
          <a href="#top" className="font-medium transition hover:text-paper">
            Back to top
          </a>
        </div>
      </footer>
    </section>
  );
}
