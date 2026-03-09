// src/pages/Home.jsx — Landing page
import React from 'react';
import { Link } from 'react-router-dom';

const HOW_IT_WORKS = [
  {
    icon: '✍️',
    title: 'Write Your Message',
    desc: 'Pour your thoughts, dreams, or memories into a personal message. Add a title and name — or stay anonymous.',
  },
  {
    icon: '⏰',
    title: 'Set the Unlock Date',
    desc: 'Choose when your capsule will be revealed — tomorrow, next year, or a decade from now.',
  },
  {
    icon: '🔗',
    title: 'Get a Unique Link',
    desc: 'Receive a one-of-a-kind URL. Bookmark it, share it, or tuck it away for the future.',
  },
  {
    icon: '🔓',
    title: 'Reveal in the Future',
    desc: 'When the date arrives, the capsule opens and your encrypted message is finally revealed.',
  },
];

const FEATURES = [
  { icon: '🔐', title: 'AES-256 Encrypted',  desc: 'Messages are encrypted before storage. The server only decrypts after the unlock date.' },
  { icon: '⏱️', title: 'Live Countdown',     desc: 'Watch a real-time countdown tick down to the exact second of unlock.' },
  { icon: '🔗', title: 'Shareable Links',    desc: 'Every capsule gets a permanent URL you can share with anyone.' },
  { icon: '🌐', title: 'Always Available',   desc: 'Accessible from any device, anywhere in the world.' },
];

function Home() {
  return (
    <>
      <div className="home">
        {/* ── Hero ──────────────────────────────────────────── */}
        <section className="hero section">
          <div className="container hero-grid">
            <div className="hero-content animate-fade-in-up">
              <div className="hero-pill">🌐 Digital Time Capsule</div>
              <h1 className="hero-title">
                Send a Message<br />
                <span className="hero-accent">To the Future</span>
              </h1>
              <p className="hero-desc">
                Write a message, seal it with an unlock date, and let time do the rest.
                Your words stay completely hidden — encrypted — until the moment arrives.
              </p>
              <Link to="/create" className="btn btn-primary btn-lg">
                🕰️ Create Your Capsule
              </Link>
            </div>

            {/* Decorative orbiting capsule */}
            <div className="hero-visual animate-fade-in" aria-hidden="true">
              <div className="capsule-wrap">
                <div className="cap-core">
                  <span>⏳</span>
                </div>
                <div className="cap-orbit cap-orbit--1" />
                <div className="cap-orbit cap-orbit--2" />
                <div className="cap-orbit cap-orbit--3" />
              </div>
            </div>
          </div>
        </section>

        {/* ── How it works ──────────────────────────────────── */}
        <section className="hiw section">
          <div className="container">
            <div className="section-hd">
              <h2>How It Works</h2>
              <p>Create and seal your time capsule in under a minute.</p>
            </div>
            <div className="hiw-grid">
              {HOW_IT_WORKS.map((step, i) => (
                <div
                  key={step.title}
                  className="hiw-card card animate-fade-in-up"
                  style={{ animationDelay: `${i * 90}ms` }}
                >
                  <span className="hiw-num">{i + 1}</span>
                  <div className="hiw-icon">{step.icon}</div>
                  <h3>{step.title}</h3>
                  <p>{step.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── Features ──────────────────────────────────────── */}
        <section className="feats section">
          <div className="container">
            <div className="feats-grid">
              {FEATURES.map((f) => (
                <div key={f.title} className="feat-item">
                  <span className="feat-icon">{f.icon}</span>
                  <h3>{f.title}</h3>
                  <p>{f.desc}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* ── CTA ───────────────────────────────────────────── */}
        <section className="cta-sec section">
          <div className="container">
            <div className="cta-card card">
              <h2>Ready to seal your message?</h2>
              <p>Write something worth waiting for.</p>
              <Link to="/create" className="btn btn-primary btn-lg">
                Get Started — It's Free
              </Link>
            </div>
          </div>
        </section>
      </div>

      <style>{`
        /* ── Hero ─────────────────── */
        .hero-grid {
          display: grid;
          grid-template-columns: 1fr 1fr;
          gap: var(--sp-3xl);
          align-items: center;
          min-height: 480px;
        }
        .hero-pill {
          display: inline-flex;
          align-items: center;
          padding: 5px 14px;
          background: var(--color-accent-dim);
          border: 1px solid rgba(226,185,64,.3);
          border-radius: var(--r-full);
          font-size: 0.78rem;
          font-weight: 700;
          color: var(--color-accent);
          text-transform: uppercase;
          letter-spacing: .06em;
          margin-bottom: var(--sp-lg);
        }
        .hero-title {
          font-size: clamp(2.4rem, 4.5vw, 3.8rem);
          line-height: 1.1;
          margin-bottom: var(--sp-lg);
        }
        .hero-accent { color: var(--color-accent); }
        .hero-desc {
          font-size: 1.05rem;
          color: var(--color-text-muted);
          line-height: 1.75;
          margin-bottom: var(--sp-xl);
          max-width: 480px;
        }

        /* Capsule visual */
        .hero-visual {
          display: flex;
          justify-content: center;
          align-items: center;
        }
        .capsule-wrap {
          position: relative;
          width: 200px;
          height: 200px;
          display: flex;
          align-items: center;
          justify-content: center;
        }
        .cap-core {
          width: 110px;
          height: 110px;
          background: var(--color-bg-card);
          border: 2px solid var(--color-accent);
          border-radius: 50%;
          display: flex;
          align-items: center;
          justify-content: center;
          font-size: 2.8rem;
          z-index: 2;
          box-shadow: 0 0 36px rgba(226,185,64,.28);
          animation: pulse 3s ease infinite;
        }
        .cap-orbit {
          position: absolute;
          border-radius: 50%;
          border: 1px solid rgba(226,185,64,.18);
        }
        .cap-orbit--1 { width: 148px; height: 148px; animation: orbitSpin 8s  linear infinite; }
        .cap-orbit--2 { width: 172px; height: 172px; animation: orbitSpin 13s linear infinite reverse; }
        .cap-orbit--3 { width: 198px; height: 198px; animation: orbitSpin 18s linear infinite; border-style: dashed; }

        /* ── How It Works ─────────── */
        .section-hd { text-align: center; margin-bottom: var(--sp-2xl); }
        .section-hd h2 { font-size: 1.9rem; margin-bottom: var(--sp-sm); }
        .section-hd p  { color: var(--color-text-muted); font-size: 1rem; }

        .hiw-grid { display: grid; grid-template-columns: repeat(4,1fr); gap: var(--sp-lg); }
        .hiw-card { position: relative; text-align: center; }
        .hiw-num {
          position: absolute;
          top: -11px; left: var(--sp-lg);
          width: 22px; height: 22px;
          background: var(--color-accent);
          color: #0d0d1a;
          border-radius: 50%;
          display: flex; align-items: center; justify-content: center;
          font-size: 0.72rem; font-weight: 800;
        }
        .hiw-icon { font-size: 2.4rem; margin-bottom: var(--sp-md); }
        .hiw-card h3 { font-size: 0.95rem; margin-bottom: var(--sp-sm); }
        .hiw-card p  { font-size: 0.84rem; color: var(--color-text-muted); line-height: 1.6; }

        /* ── Features ─────────────── */
        .feats { background: linear-gradient(180deg, transparent, var(--color-bg-card), transparent); }
        .feats-grid { display: grid; grid-template-columns: repeat(4,1fr); gap: var(--sp-xl); }
        .feat-item  { text-align: center; }
        .feat-icon  { font-size: 1.9rem; display: block; margin-bottom: var(--sp-md); }
        .feat-item h3 { font-size: 0.95rem; margin-bottom: var(--sp-sm); }
        .feat-item p  { font-size: 0.84rem; color: var(--color-text-muted); line-height: 1.6; }

        /* ── CTA ──────────────────── */
        .cta-card {
          text-align: center;
          padding: var(--sp-3xl);
          background: linear-gradient(135deg, var(--color-bg-card), var(--color-bg-input));
          border-color: rgba(226,185,64,.18);
        }
        .cta-card h2 { font-size: 1.9rem; margin-bottom: var(--sp-sm); }
        .cta-card p  { color: var(--color-text-muted); margin-bottom: var(--sp-xl); font-size: 1rem; }

        /* ── Responsive ───────────── */
        @media (max-width: 1024px) {
          .hiw-grid, .feats-grid { grid-template-columns: repeat(2,1fr); }
        }
        @media (max-width: 768px) {
          .hero-grid { grid-template-columns: 1fr; text-align: center; min-height: auto; }
          .hero-visual { order: -1; }
          .hero-desc   { margin: 0 auto var(--sp-xl); }
          .hiw-grid, .feats-grid { grid-template-columns: 1fr; }
        }
      `}</style>
    </>
  );
}

export default Home;
