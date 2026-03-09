// src/pages/ViewCapsule.jsx
// Fetches a capsule by ID and renders one of three states:
//   1. Loading  — spinner while the API call is in-flight
//   2. Locked   — lock icon + live countdown; no message shown
//   3. Unlocked — animated reveal of the plaintext message
//
// When the countdown reaches zero, the component re-fetches so the
// server can confirm the unlock and return the decrypted message.

import React, { useState, useEffect, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import CountdownTimer from '../components/CountdownTimer';
import { getCapsule } from '../utils/api';

function ViewCapsule() {
  const { id } = useParams();
  const [capsule,  setCapsule]  = useState(null);
  const [loading,  setLoading]  = useState(true);
  const [error,    setError]    = useState('');
  const [copied,   setCopied]   = useState(false);

  /* ── Data fetching ─────────────────────────────────────── */
  const fetchCapsule = useCallback(async () => {
    try {
      setError('');
      const res = await getCapsule(id);
      if (res.success) setCapsule(res.data);
    } catch (err) {
      if (err.response?.status === 404) {
        setError('Capsule not found. The link may be incorrect.');
      } else {
        setError('Could not load capsule. Please refresh and try again.');
      }
    } finally {
      setLoading(false);
    }
  }, [id]);

  useEffect(() => {
    fetchCapsule();
  }, [fetchCapsule]);

  // Called by CountdownTimer when it hits zero.
  // Give a short pause for the animation, then re-fetch to get the
  // decrypted message from the server.
  const handleTimerExpired = useCallback(() => {
    setTimeout(fetchCapsule, 1_200);
  }, [fetchCapsule]);

  /* ── Copy current URL to clipboard ─────────────────────── */
  const handleCopyLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
    } catch {
      // Browsers without Clipboard API — silent fail
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2_200);
  };

  /* ── Helpers ────────────────────────────────────────────── */
  const fmtDate = (iso, options) =>
    new Date(iso).toLocaleString(undefined, options);

  const UNLOCK_OPTIONS = {
    weekday: 'long', year: 'numeric', month: 'long',
    day: 'numeric', hour: '2-digit', minute: '2-digit',
  };

  /* ═══════════════════════════════════════════════════════
     Render states
  ════════════════════════════════════════════════════════ */

  if (loading) {
    return (
      <div className="loading-container section">
        <div className="spinner" style={{ width: 44, height: 44, borderWidth: 3 }} />
        <p>Retrieving capsule…</p>
      </div>
    );
  }

  if (error) {
    return (
      <>
        <div className="vp section">
          <div className="container narrow-vp">
            <div className="err-card card animate-fade-in">
              <div className="err-icon">🔍</div>
              <h2>Capsule Not Found</h2>
              <p>{error}</p>
              <Link to="/create" className="btn btn-primary">Create a New Capsule</Link>
            </div>
          </div>
        </div>
        <style>{sharedStyles}</style>
      </>
    );
  }

  const { title, author, createdAt, unlockDate, isUnlocked, message, attachmentCount, attachments } = capsule;

  /* ── LOCKED ──────────────────────────────────────────── */
  if (!isUnlocked) {
    return (
      <>
        <div className="vp section">
          <div className="container narrow-vp">

            {/* Header */}
            <div className="vp-header animate-fade-in-up">
              <span className="badge badge-locked">🔒 Locked</span>
              <h1 className="vp-title">{title}</h1>
              <div className="vp-meta">
                <span>By <strong>{author}</strong></span>
                <span className="dot">·</span>
                <span>Created {fmtDate(createdAt, { dateStyle: 'medium' })}</span>
              </div>
            </div>

            {/* Lock card */}
            <div className="lock-card card animate-fade-in">
              <div className="lock-icon" aria-hidden="true">🔐</div>
              <h2>This capsule is sealed</h2>
              <p>The message is encrypted and will only be revealed on:</p>
              <div className="unlock-pill">{fmtDate(unlockDate, UNLOCK_OPTIONS)}</div>

              <div className="cd-section">
                <p className="cd-label-text">Opens in</p>
                <CountdownTimer unlockDate={unlockDate} onExpired={handleTimerExpired} />
              </div>

              <div className="share-row">
                <button onClick={handleCopyLink} className="btn btn-secondary">
                  {copied ? '✓ Copied!' : '🔗 Copy Capsule Link'}
                </button>
              </div>

              {attachmentCount > 0 && (
                <div className="locked-attachments">
                  📎 {attachmentCount} attachment{attachmentCount !== 1 ? 's' : ''} sealed inside — revealed on unlock
                </div>
              )}
            </div>

          </div>
        </div>
        <style>{sharedStyles + lockedStyles}</style>
      </>
    );
  }

  /* ── UNLOCKED ────────────────────────────────────────── */
  return (
    <>
      <div className="vp section">
        <div className="container narrow-vp">

          {/* Header */}
          <div className="vp-header animate-fade-in-up">
            <span className="badge badge-unlocked">🔓 Unlocked</span>
            <h1 className="vp-title">{title}</h1>
            <div className="vp-meta">
              <span>By <strong>{author}</strong></span>
              <span className="dot">·</span>
              <span>Created {fmtDate(createdAt, { dateStyle: 'medium' })}</span>
              <span className="dot">·</span>
              <span>Unlocked {fmtDate(unlockDate, { dateStyle: 'medium' })}</span>
            </div>
          </div>

          {/* Message reveal */}
          <div className="reveal-card card animate-reveal">
            <p className="reveal-label">📨 Message Revealed</p>
            <div className="reveal-message">{message}</div>
            <div className="reveal-footer">
              <span>Sealed on {fmtDate(createdAt, { dateStyle: 'long', timeStyle: 'short' })}</span>
              <span className="dot">·</span>
              <span>Unlocked on {fmtDate(unlockDate, { dateStyle: 'long', timeStyle: 'short' })}</span>
            </div>
          </div>

          {/* Attachments */}
          {attachments && attachments.length > 0 && (
            <div className="attachments-section">
              <h3 className="attachments-heading">📎 Attachments</h3>
              <div className="attachments-grid">
                {attachments.map((file, i) => (
                  <AttachmentItem key={i} file={file} />
                ))}
              </div>
            </div>
          )}

          <div className="reveal-actions">
            <button onClick={handleCopyLink} className="btn btn-secondary">
              {copied ? '✓ Copied!' : '🔗 Share Link'}
            </button>
            <Link to="/create" className="btn btn-primary">
              + Create Your Own Capsule
            </Link>
          </div>

        </div>
      </div>
      <style>{sharedStyles + unlockedStyles}</style>
    </>
  );
}

/* ── AttachmentItem ──────────────────────────────────────────────────────── */
function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function AttachmentItem({ file }) {
  const { originalName, mimetype, size, url } = file;
  const isImage = mimetype.startsWith('image/');
  const isVideo = mimetype.startsWith('video/');

  if (isImage) {
    return (
      <div className="attach-card attach-image">
        <a href={url} target="_blank" rel="noopener noreferrer" aria-label={`Open ${originalName}`}>
          <img src={url} alt={originalName} className="attach-img" loading="lazy" />
        </a>
        <div className="attach-meta">
          <span className="attach-name">{originalName}</span>
          <span className="attach-size">{formatBytes(size)}</span>
        </div>
      </div>
    );
  }

  if (isVideo) {
    return (
      <div className="attach-card attach-video">
        {/* eslint-disable-next-line jsx-a11y/media-has-caption */}
        <video controls className="attach-vid" preload="metadata">
          <source src={url} type={mimetype} />
          Your browser does not support the video tag.
        </video>
        <div className="attach-meta">
          <span className="attach-name">{originalName}</span>
          <span className="attach-size">{formatBytes(size)}</span>
        </div>
      </div>
    );
  }

  // Document — PDF / DOCX / TXT
  const docIcons = {
    'application/pdf': '📄',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document': '📝',
    'text/plain': '📃',
  };
  const icon = docIcons[mimetype] || '📎';

  return (
    <div className="attach-card attach-doc">
      <div className="attach-doc-body">
        <span className="attach-doc-icon">{icon}</span>
        <div className="attach-doc-info">
          <span className="attach-name">{originalName}</span>
          <span className="attach-size">{formatBytes(size)}</span>
        </div>
      </div>
      <a
        href={url}
        download={originalName}
        className="btn btn-secondary attach-dl-btn"
        target="_blank"
        rel="noopener noreferrer"
      >
        ⬇ Download
      </a>
    </div>
  );
}

/* ── Styles ─────────────────────────────────────────────────── */
const sharedStyles = `
  .narrow-vp { max-width: 680px; }
  .vp-header { text-align: center; margin-bottom: var(--sp-2xl); }
  .vp-title  { font-size: 2rem; margin: var(--sp-md) 0 var(--sp-sm); }
  .vp-meta   {
    display: flex; gap: var(--sp-sm); justify-content: center;
    flex-wrap: wrap; color: var(--color-text-muted); font-size: 0.88rem;
  }
  .dot { opacity: .4; }
  .err-card { text-align: center; padding: var(--sp-2xl); }
  .err-icon { font-size: 3rem; margin-bottom: var(--sp-md); }
  .err-card h2 { margin-bottom: var(--sp-sm); }
  .err-card p  { color: var(--color-text-muted); margin-bottom: var(--sp-xl); }
`;

const lockedStyles = `
  .lock-card {
    text-align: center;
    padding: var(--sp-2xl);
    display: flex; flex-direction: column; align-items: center; gap: var(--sp-sm);
  }
  .lock-icon { font-size: 3.8rem; margin-bottom: var(--sp-sm); }
  .lock-card h2 { font-size: 1.5rem; }
  .lock-card > p { color: var(--color-text-muted); }
  .unlock-pill {
    display: inline-block;
    background: rgba(91,155,214,.1);
    border: 1px solid rgba(91,155,214,.3);
    border-radius: var(--r-sm);
    padding: var(--sp-sm) var(--sp-lg);
    color: var(--color-locked);
    font-weight: 600;
    font-size: 0.92rem;
    margin: var(--sp-sm) 0 var(--sp-xl);
  }
  .cd-section { width: 100%; margin-bottom: var(--sp-xl); }
  .cd-label-text {
    color: var(--color-text-muted); font-size: 0.78rem;
    text-transform: uppercase; letter-spacing: .08em;
    margin-bottom: var(--sp-md);
  }
  .share-row {
    border-top: 1px solid var(--color-border);
    padding-top: var(--sp-lg);
    width: 100%;
  }
  .locked-attachments {
    font-size: 0.82rem; color: var(--color-text-muted);
    border-top: 1px solid var(--color-border);
    padding-top: var(--sp-md);
    width: 100%; text-align: center;
  }
`;

const unlockedStyles = `
  .reveal-card {
    margin-bottom: var(--sp-xl);
    border-color: rgba(76,175,130,.28);
  }
  .reveal-label {
    font-size: 0.78rem; font-weight: 700;
    text-transform: uppercase; letter-spacing: .08em;
    color: var(--color-unlocked);
    margin-bottom: var(--sp-lg);
    padding-bottom: var(--sp-lg);
    border-bottom: 1px solid var(--color-border);
    display: block;
  }
  .reveal-message {
    font-size: 1.04rem; line-height: 1.82;
    color: var(--color-text); white-space: pre-wrap; word-break: break-word;
  }
  .reveal-footer {
    display: flex; gap: var(--sp-sm); flex-wrap: wrap;
    margin-top: var(--sp-xl); padding-top: var(--sp-lg);
    border-top: 1px solid var(--color-border);
    color: var(--color-text-muted); font-size: 0.78rem;
  }
  .reveal-actions {
    display: flex; gap: var(--sp-md); justify-content: center; flex-wrap: wrap;
  }

  /* ── Attachments section ─────────────────────────────────── */
  .attachments-section { margin-bottom: var(--sp-xl); }
  .attachments-heading {
    font-size: 0.9rem; font-weight: 700;
    text-transform: uppercase; letter-spacing: .07em;
    color: var(--color-text-muted);
    margin-bottom: var(--sp-md);
  }
  .attachments-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(240px, 1fr));
    gap: var(--sp-md);
  }
  .attach-card {
    border: 1px solid var(--color-border);
    border-radius: var(--r-md, 8px);
    overflow: hidden;
    background: var(--color-surface, #1e1e2e);
  }
  .attach-meta {
    display: flex; justify-content: space-between; align-items: center;
    padding: var(--sp-sm) var(--sp-md);
    font-size: 0.8rem;
  }
  .attach-name { overflow: hidden; text-overflow: ellipsis; white-space: nowrap; flex: 1; margin-right: 8px; }
  .attach-size { color: var(--color-text-muted); white-space: nowrap; flex-shrink: 0; }
  /* Image */
  .attach-img {
    display: block; width: 100%; height: 180px;
    object-fit: cover; cursor: pointer;
    transition: opacity .2s;
  }
  .attach-img:hover { opacity: .85; }
  /* Video */
  .attach-vid {
    display: block; width: 100%; max-height: 240px; background: #000;
  }
  /* Document */
  .attach-doc-body {
    display: flex; align-items: center; gap: var(--sp-md);
    padding: var(--sp-lg) var(--sp-md) var(--sp-sm);
  }
  .attach-doc-icon { font-size: 2rem; flex-shrink: 0; }
  .attach-doc-info { display: flex; flex-direction: column; gap: 2px; overflow: hidden; }
  .attach-dl-btn   { display: block; margin: var(--sp-sm) var(--sp-md) var(--sp-md); text-align: center; }
`;

export default ViewCapsule;
