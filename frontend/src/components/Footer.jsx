// src/components/Footer.jsx — Simple site footer
import React from 'react';
import { Link } from 'react-router-dom';

function Footer() {
  return (
    <>
      <footer className="footer">
        <div className="container footer-inner">
          <div className="footer-brand">
            <span className="footer-logo">⏳ Internet Time Capsule</span>
            <p>Preserve your thoughts for the future.</p>
          </div>

          <nav className="footer-links" aria-label="Footer navigation">
            <Link to="/">Home</Link>
            <Link to="/create">Create Capsule</Link>
          </nav>

          <p className="footer-copy">
            Messages are encrypted with AES-256 and sealed until their unlock date.
          </p>
        </div>
      </footer>

      <style>{`
        .footer {
          border-top: 1px solid var(--color-border);
          background: var(--color-bg-card);
          padding: var(--sp-xl) 0;
          margin-top: auto;
        }
        .footer-inner {
          display: grid;
          grid-template-columns: 1fr 1fr 1fr;
          gap: var(--sp-xl);
          align-items: center;
        }
        .footer-logo {
          font-size: 1rem;
          font-weight: 700;
          color: var(--color-text-heading);
        }
        .footer-brand p {
          color: var(--color-text-muted);
          font-size: 0.82rem;
          margin-top: 4px;
        }
        .footer-links {
          display: flex;
          gap: var(--sp-lg);
          justify-content: center;
        }
        .footer-links a {
          color: var(--color-text-muted);
          font-size: 0.88rem;
          transition: color var(--t-fast);
        }
        .footer-links a:hover { color: var(--color-accent); }
        .footer-copy {
          text-align: right;
          font-size: 0.78rem;
          color: var(--color-text-muted);
        }
        @media (max-width: 768px) {
          .footer-inner {
            grid-template-columns: 1fr;
            text-align: center;
            gap: var(--sp-md);
          }
          .footer-links  { justify-content: center; }
          .footer-copy   { text-align: center; }
        }
      `}</style>
    </>
  );
}

export default Footer;
