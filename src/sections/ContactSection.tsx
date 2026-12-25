import { Check, Copy } from 'lucide-react';
import { useState, type ChangeEvent, type FormEvent } from 'react';
import { Section } from '../components/layout/Section';
import { CvButton, MagneticButton, SplitHeading } from '../components/motion/SplitText';
import { PROFILE } from '../data/profile';
import { copyText } from '../lib/clipboard';

const DRAFT_KEY = 'harikesavan-contact-draft';
const EMPTY = { name: '', email: '', subject: '', message: '' };

function loadDraft() {
  try {
    return { ...EMPTY, ...JSON.parse(sessionStorage.getItem(DRAFT_KEY) || '{}') };
  } catch {
    return EMPTY;
  }
}

export function ContactSection() {
  const [form, setForm] = useState(loadDraft);
  const [status, setStatus] = useState('');
  const [copied, setCopied] = useState(false);

  const onChange = (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const next = { ...form, [e.target.name]: e.target.value };
    setForm(next);
    try {
      sessionStorage.setItem(DRAFT_KEY, JSON.stringify(next));
    } catch {
      // ignore storage errors
    }
  };

  const onSubmit = (e: FormEvent) => {
    e.preventDefault();
    const subject = encodeURIComponent(form.subject);
    const body = encodeURIComponent(`${form.message}\n\n${form.name}\n${form.email}`);
    window.location.href = `mailto:${PROFILE.email}?subject=${subject}&body=${body}`;
    setStatus(`Your email app should open with this message ready. Or write directly to ${PROFILE.email}.`);
  };

  return (
    <Section id="contact" tone="light" className="contact">
      <SplitHeading id="contact-title" lines={["Let's Connect", 'for Research.']} />
      <div className="contact__grid">
        <form onSubmit={onSubmit}>
          <div className="field">
            <label htmlFor="c-name">Name</label>
            <input id="c-name" name="name" autoComplete="name" required value={form.name} onChange={onChange} />
          </div>
          <div className="field">
            <label htmlFor="c-email">Email</label>
            <input
              id="c-email"
              name="email"
              type="email"
              autoComplete="email"
              required
              value={form.email}
              onChange={onChange}
            />
          </div>
          <div className="field field--wide">
            <label htmlFor="c-subject">Subject</label>
            <input id="c-subject" name="subject" required value={form.subject} onChange={onChange} />
          </div>
          <div className="field field--wide">
            <label htmlFor="c-message">Message</label>
            <textarea id="c-message" name="message" rows={4} required value={form.message} onChange={onChange} />
          </div>
          <MagneticButton type="submit" variant="gold">
            Send message
          </MagneticButton>
          <p className="contact__status" role="status">
            {status}
          </p>
        </form>

        <div className="contact__side">
          <p>
            Open to research collaborations, academic conferences, edited volumes, digital finance
            discussions and scholarly initiatives.
          </p>
          <a className="contact__mail" href={`mailto:${PROFILE.email}`}>
            {PROFILE.email}
          </a>
          <div className="contact__profiles">
            <a href={PROFILE.orcid} target="_blank" rel="noopener noreferrer">
              ORCID
            </a>
            <a href={PROFILE.scholar} target="_blank" rel="noopener noreferrer">
              Google Scholar
            </a>
            <a href={PROFILE.sites} target="_blank" rel="noopener noreferrer">
              Google Sites
            </a>
          </div>
          <div className="contact__acts">
            <button
              type="button"
              className="copy"
              onClick={async () => {
                setCopied(await copyText(PROFILE.email));
                setTimeout(() => setCopied(false), 2000);
              }}
            >
              {copied ? <Check size={15} aria-hidden="true" /> : <Copy size={15} aria-hidden="true" />}
              <span aria-live="polite">{copied ? 'Copied' : 'Copy email'}</span>
            </button>
            <CvButton />
          </div>
        </div>
      </div>
    </Section>
  );
}
