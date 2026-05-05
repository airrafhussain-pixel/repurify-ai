import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import './LandingPage.css';

const PLATFORMS = [
  { icon: '💼', name: 'LinkedIn Post',  desc: 'Professional hooks that drive engagement' },
  { icon: '🐦', name: 'Twitter Thread', desc: '5–8 tweet threads built to go viral' },
  { icon: '📧', name: 'Newsletter',      desc: 'Subject line + full email body, ready to send' },
  { icon: '📝', name: 'Blog Summary',   desc: 'SEO-friendly intros that keep readers reading' },
  { icon: '🪝', name: 'Hook / Opener',  desc: '5 attention-grabbing openers per piece' },
];

const FEATURES = [
  {
    icon: '⚡',
    title: 'Generate in seconds',
    desc: 'Paste your content, pick your platforms, click generate. Repurify does the rest — no prompting skills needed.',
  },
  {
    icon: '◉',
    title: 'Brand Voice Engine',
    desc: 'Define your tone, style, and keywords once. Every output sounds like you wrote it personally.',
  },
  {
    icon: '✦',
    title: 'Smart chunking',
    desc: 'Long articles, transcripts, even 10,000-word pieces. Our AI breaks it down and rebuilds it perfectly.',
  },
  {
    icon: '◈',
    title: 'Content scoring',
    desc: 'Every output gets an engagement + readability score so you know what to post first.',
  },
];

const PRICING = [
  {
    name: 'Free',
    price: '$0',
    period: 'forever',
    desc: 'Perfect to get started',
    features: ['10 repurposes / month', '5 output formats', '1 brand profile', 'Copy & export'],
    cta: 'Start free',
    highlighted: false,
  },
  {
    name: 'Pro',
    price: '$19',
    period: '/ month',
    desc: 'For serious creators',
    features: ['100 repurposes / month', 'All 5 formats', '10 brand profiles', 'Content scoring', 'Priority AI speed'],
    cta: 'Get Pro',
    highlighted: true,
  },
  {
    name: 'Agency',
    price: '$49',
    period: '/ month',
    desc: 'For teams & agencies',
    features: ['Unlimited repurposes', 'All formats', 'Unlimited brand profiles', 'Team workspace', 'API access'],
    cta: 'Contact us',
    highlighted: false,
  },
];

const TESTIMONIALS = [
  {
    quote: 'I publish 5x more content now with the same amount of writing time. Repurify is the tool I didn\'t know I needed.',
    name: 'Sarah K.',
    role: 'Content Strategist',
    avatar: 'SK',
  },
  {
    quote: 'My LinkedIn engagement went up 3x after I started using the hooks and posts Repurify generates. It just gets the platform.',
    name: 'Marcus T.',
    role: 'Founder & Blogger',
    avatar: 'MT',
  },
  {
    quote: 'We manage content for 12 clients. Repurify cut our production time by 60%. The Brand Voice feature is a game changer.',
    name: 'Priya M.',
    role: 'Agency Director',
    avatar: 'PM',
  },
];

// Rotating words in hero
const ROTATING_WORDS = ['LinkedIn posts', 'Twitter threads', 'newsletters', 'blog summaries', 'viral hooks'];

export default function LandingPage() {
  const { isAuthenticated } = useAuth();
  const navigate = useNavigate();
  const [wordIndex, setWordIndex] = useState(0);
  const [wordVisible, setWordVisible] = useState(true);
  const [menuOpen, setMenuOpen] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setWordVisible(false);
      setTimeout(() => {
        setWordIndex(i => (i + 1) % ROTATING_WORDS.length);
        setWordVisible(true);
      }, 350);
    }, 2400);
    return () => clearInterval(interval);
  }, []);

  const handleCTA = () => navigate(isAuthenticated ? '/dashboard' : '/register');

  return (
    <div className="landing">

      {/* ── NAV ── */}
      <nav className="landing-nav">
        <div className="landing-nav__inner">
          <div className="landing-nav__logo">
            <div className="landing-nav__logo-mark">R</div>
            <span className="landing-nav__logo-name">Repurify</span>
          </div>
          <div className={`landing-nav__links ${menuOpen ? 'landing-nav__links--open' : ''}`}>
            <a href="#features" onClick={() => setMenuOpen(false)}>Features</a>
            <a href="#pricing"  onClick={() => setMenuOpen(false)}>Pricing</a>
            <a href="#testimonials" onClick={() => setMenuOpen(false)}>Reviews</a>
          </div>
          <div className="landing-nav__actions">
            <Link to="/login" className="landing-nav__login">Sign in</Link>
            <Link to="/register" className="landing-nav__cta">Get started free</Link>
          </div>
          <button className="landing-nav__burger" onClick={() => setMenuOpen(o => !o)} aria-label="Menu">
            <span /><span /><span />
          </button>
        </div>
      </nav>

      {/* ── HERO ── */}
      <section className="landing-hero">
        <div className="landing-hero__bg">
          <div className="landing-hero__orb landing-hero__orb--1" />
          <div className="landing-hero__orb landing-hero__orb--2" />
          <div className="landing-hero__grid" />
        </div>
        <div className="landing-hero__inner">
          <div className="landing-hero__badge">
            <span className="landing-hero__badge-dot" />
            AI-powered content repurposing
          </div>
          <h1 className="landing-hero__headline">
            Write once.<br />
            Publish as{' '}
            <span className={`landing-hero__rotating ${wordVisible ? 'landing-hero__rotating--in' : 'landing-hero__rotating--out'}`}>
              {ROTATING_WORDS[wordIndex]}
            </span>
          </h1>
          <p className="landing-hero__sub">
            Paste a blog post, article, or transcript. Repurify transforms it into perfectly
            crafted content for every platform — in your brand voice, in seconds.
          </p>
          <div className="landing-hero__actions">
            <button className="landing-hero__cta" onClick={handleCTA}>
              {isAuthenticated ? 'Go to dashboard' : 'Start free — no card needed'}
              <span>→</span>
            </button>
            <a href="#features" className="landing-hero__secondary">See how it works</a>
          </div>
          <div className="landing-hero__social-proof">
            <div className="landing-hero__avatars">
              {['JD','SK','MT','PR','AL'].map(i => (
                <div key={i} className="landing-hero__avatar">{i}</div>
              ))}
            </div>
            <p>Trusted by <strong>2,000+</strong> creators & marketers</p>
          </div>
        </div>

        {/* Demo card */}
        <div className="landing-hero__demo anim-fadeUp">
          <div className="demo-card">
            <div className="demo-card__header">
              <div className="demo-card__input-label">Your blog post</div>
              <div className="demo-card__arrow">→</div>
              <div className="demo-card__output-label">5 platform formats</div>
            </div>
            <div className="demo-card__body">
              <div className="demo-card__input">
                <div className="demo-card__text-line demo-card__text-line--80" />
                <div className="demo-card__text-line demo-card__text-line--100" />
                <div className="demo-card__text-line demo-card__text-line--60" />
                <div className="demo-card__text-line demo-card__text-line--90" />
                <div className="demo-card__text-line demo-card__text-line--70" />
              </div>
              <div className="demo-card__outputs">
                {PLATFORMS.map((p, i) => (
                  <div key={p.name} className="demo-card__output-chip" style={{ animationDelay: `${i * 0.15}s` }}>
                    <span>{p.icon}</span>
                    <span>{p.name}</span>
                    <span className="demo-card__check">✓</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── PLATFORMS ── */}
      <section className="landing-platforms">
        <div className="landing-section-inner">
          <p className="landing-label">What we generate</p>
          <div className="landing-platforms__grid">
            {PLATFORMS.map(({ icon, name, desc }) => (
              <div key={name} className="platform-card">
                <div className="platform-card__icon">{icon}</div>
                <h4 className="platform-card__name">{name}</h4>
                <p className="platform-card__desc">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FEATURES ── */}
      <section className="landing-features" id="features">
        <div className="landing-section-inner">
          <p className="landing-label">Why Repurify</p>
          <h2 className="landing-section-title">
            Built for creators who<br />value their time
          </h2>
          <div className="landing-features__grid">
            {FEATURES.map(({ icon, title, desc }) => (
              <div key={title} className="feature-card">
                <div className="feature-card__icon">{icon}</div>
                <h4 className="feature-card__title">{title}</h4>
                <p className="feature-card__desc">{desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── HOW IT WORKS ── */}
      <section className="landing-how">
        <div className="landing-section-inner">
          <p className="landing-label">How it works</p>
          <h2 className="landing-section-title">Three steps. That's it.</h2>
          <div className="landing-how__steps">
            {[
              { n: '01', title: 'Paste your content', desc: 'Any text — blog post, article, or interview transcript. Up to 50,000 characters.' },
              { n: '02', title: 'Pick your platforms', desc: 'Select which formats you need. LinkedIn, Twitter, newsletter, summary, or hooks.' },
              { n: '03', title: 'Generate & publish', desc: 'Get polished, platform-optimised content in seconds. Copy, save, or schedule.' },
            ].map(({ n, title, desc }) => (
              <div key={n} className="how-step">
                <div className="how-step__number">{n}</div>
                <div className="how-step__content">
                  <h4 className="how-step__title">{title}</h4>
                  <p className="how-step__desc">{desc}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── TESTIMONIALS ── */}
      <section className="landing-testimonials" id="testimonials">
        <div className="landing-section-inner">
          <p className="landing-label">What creators say</p>
          <h2 className="landing-section-title">Real results, real people</h2>
          <div className="landing-testimonials__grid">
            {TESTIMONIALS.map(({ quote, name, role, avatar }) => (
              <div key={name} className="testimonial-card">
                <div className="testimonial-card__quote">{quote}</div>
                <div className="testimonial-card__author">
                  <div className="testimonial-card__avatar">{avatar}</div>
                  <div>
                    <p className="testimonial-card__name">{name}</p>
                    <p className="testimonial-card__role">{role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── PRICING ── */}
      <section className="landing-pricing" id="pricing">
        <div className="landing-section-inner">
          <p className="landing-label">Pricing</p>
          <h2 className="landing-section-title">Simple, honest pricing</h2>
          <p className="landing-pricing__sub">Start free. Upgrade when you need more.</p>
          <div className="landing-pricing__grid">
            {PRICING.map(({ name, price, period, desc, features, cta, highlighted }) => (
              <div key={name} className={`pricing-card ${highlighted ? 'pricing-card--highlighted' : ''}`}>
                {highlighted && <div className="pricing-card__badge">Most popular</div>}
                <div className="pricing-card__header">
                  <h4 className="pricing-card__name">{name}</h4>
                  <p className="pricing-card__desc">{desc}</p>
                </div>
                <div className="pricing-card__price">
                  <span className="pricing-card__amount">{price}</span>
                  <span className="pricing-card__period">{period}</span>
                </div>
                <ul className="pricing-card__features">
                  {features.map(f => (
                    <li key={f}><span className="pricing-card__check">✓</span> {f}</li>
                  ))}
                </ul>
                <Link
                  to="/register"
                  className={`pricing-card__cta ${highlighted ? 'pricing-card__cta--primary' : 'pricing-card__cta--secondary'}`}
                >
                  {cta}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── FINAL CTA ── */}
      <section className="landing-final-cta">
        <div className="landing-section-inner">
          <div className="landing-final-cta__card">
            <div className="landing-final-cta__glow" />
            <h2 className="landing-final-cta__title">Ready to 10x your content output?</h2>
            <p className="landing-final-cta__sub">Join 2,000+ creators already using Repurify. Free forever, no credit card.</p>
            <button className="landing-hero__cta" onClick={handleCTA}>
              {isAuthenticated ? 'Go to dashboard' : 'Get started for free'} <span>→</span>
            </button>
          </div>
        </div>
      </section>

      {/* ── FOOTER ── */}
      <footer className="landing-footer">
        <div className="landing-section-inner">
          <div className="landing-footer__inner">
            <div className="landing-footer__brand">
              <div className="landing-nav__logo">
                <div className="landing-nav__logo-mark" style={{ width: 28, height: 28, fontSize: 14 }}>R</div>
                <span className="landing-nav__logo-name">Repurify</span>
              </div>
              <p className="landing-footer__tagline">Write once. Publish everywhere.</p>
            </div>
            <div className="landing-footer__links">
              <div className="landing-footer__col">
                <p className="landing-footer__col-title">Product</p>
                <a href="#features">Features</a>
                <a href="#pricing">Pricing</a>
                <Link to="/register">Sign up</Link>
              </div>
              <div className="landing-footer__col">
                <p className="landing-footer__col-title">Company</p>
                <a href="#faq">FAQ</a>
                <a href="/privacy">Privacy</a>
                <a href="/terms">Terms</a>
              </div>
            </div>
          </div>
          <div className="landing-footer__bottom">
            <p>© {new Date().getFullYear()} Repurify. All rights reserved.</p>
          </div>
        </div>
      </footer>
    </div>
  );
}
