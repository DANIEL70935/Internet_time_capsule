// src/components/Navbar.jsx — Sticky top navigation bar
import React, { useState, useEffect } from 'react';
import { Link, useLocation } from 'react-router-dom';

function Navbar() {
  const location = useLocation();
  const [scrolled, setScrolled] = useState(false);

  // Add a subtle shadow when the page is scrolled
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 10);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  const isActive = (path) => location.pathname === path;

  return (
    <>
      <nav className={`navbar ${scrolled ? 'navbar--scrolled' : ''}`}>
        <div className="container navbar-inner">
          {/* Brand */}
          <Link to="/" className="navbar-brand" aria-label="Home">
            <span className="navbar-icon">⏳</span>
            <span className="navbar-title">Time Capsule</span>
          </Link>

          {/* Navigation links */}
          <div className="navbar-links" role="navigation">
            <Link to="/" className={`navbar-link ${isActive('/') ? 'navbar-link--active' : ''}`}>
              Home
            </Link>
            <Link
              to="/create"
              className={`navbar-link ${isActive('/create') ? 'navbar-link--active' : ''}`}
            >
              Create
            </Link>
          </div>

          {/* CTA */}
          <Link to="/create" className="btn btn-primary navbar-cta">
            + New Capsule
          </Link>
        </div>
      </nav>

      <style>{`
        .navbar {
          position: sticky;
          top: 0;
          z-index: 100;
          height: var(--header-h);
          background: rgba(13, 13, 26, 0.82);
          backdrop-filter: blur(14px);
          -webkit-backdrop-filter: blur(14px);
          border-bottom: 1px solid var(--color-border);
          transition: box-shadow var(--t-normal);
        }
        .navbar--scrolled {
          box-shadow: 0 4px 24px rgba(0,0,0,0.4);
        }
        .navbar-inner {
          display: flex;
          align-items: center;
          height: 100%;
          gap: var(--sp-xl);
        }
        .navbar-brand {
          display: flex;
          align-items: center;
          gap: var(--sp-sm);
          color: var(--color-text-heading);
          font-size: 1.15rem;
          font-weight: 700;
          letter-spacing: -0.02em;
          text-decoration: none;
          flex-shrink: 0;
        }
        .navbar-brand:hover { color: var(--color-accent); }
        .navbar-icon { font-size: 1.35rem; }
        .navbar-links {
          display: flex;
          gap: var(--sp-lg);
          flex: 1;
        }
        .navbar-link {
          color: var(--color-text-muted);
          font-size: 0.92rem;
          font-weight: 500;
          text-decoration: none;
          padding-bottom: 2px;
          border-bottom: 2px solid transparent;
          transition: color var(--t-fast), border-color var(--t-fast);
        }
        .navbar-link:hover,
        .navbar-link--active {
          color: var(--color-text-heading);
          border-color: var(--color-accent);
        }
        .navbar-cta {
          padding: 0.45rem 1.1rem;
          font-size: 0.85rem;
          margin-left: auto;
        }
        @media (max-width: 560px) {
          .navbar-links { display: none; }
          .navbar-inner  { justify-content: space-between; }
        }
      `}</style>
    </>
  );
}

export default Navbar;
