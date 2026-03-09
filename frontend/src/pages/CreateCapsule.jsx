// src/pages/CreateCapsule.jsx — Form to write and seal a new time capsule
import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { createCapsule } from '../utils/api';

// Return a datetime-local min value at least 1 hour from now
function getMinDateTime() {
  const d = new Date();
  d.setHours(d.getHours() + 1);
  // Format: YYYY-MM-DDTHH:mm  (datetime-local input format)
  return d.toISOString().slice(0, 16);
}

// ── File-related helpers ──────────────────────────────────────────────────────
const ALLOWED_MIME = new Set([
  'image/jpeg', 'image/png',
  'video/mp4',  'video/quicktime',
  'application/pdf',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  'text/plain',
]);

const MAX_FILE_SIZE = 50 * 1024 * 1024; // 50 MB
const MAX_FILES     = 5;

function fileIcon(mimetype) {
  if (mimetype.startsWith('image/')) return '🖼️';
  if (mimetype.startsWith('video/')) return '🎥';
  if (mimetype === 'application/pdf') return '📄';
  if (mimetype.includes('wordprocessingml')) return '📝';
  return '📄';
}

function formatBytes(bytes) {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

function CreateCapsule() {
  const [form, setForm]       = useState({ title: '', message: '', author: '', unlockDate: '' });
  const [anonymous, setAnonymous] = useState(false);
  const [files, setFiles]     = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState('');
  const [success, setSuccess] = useState(null); // holds API response data
  const [copied, setCopied]   = useState(false);

  /* ── Handlers ────────────────────────────────────────────── */
  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    if (error) setError('');
  };

  const handleFileChange = (e) => {
    const incoming = Array.from(e.target.files);
    // Reset so the same file can be re-selected after removal
    e.target.value = '';

    if (files.length + incoming.length > MAX_FILES) {
      return setError(`You can attach up to ${MAX_FILES} files.`);
    }
    for (const file of incoming) {
      if (!ALLOWED_MIME.has(file.type)) {
        return setError(
          `“${file.name}” is not a supported type. Allowed: JPG, PNG, MP4, MOV, PDF, DOCX, TXT`
        );
      }
      if (file.size > MAX_FILE_SIZE) {
        return setError(`“${file.name}” exceeds the 50 MB size limit.`);
      }
    }
    setFiles((prev) => [...prev, ...incoming]);
  };

  const removeFile = (index) => setFiles((prev) => prev.filter((_, i) => i !== index));

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    // Client-side validation (mirrors server-side rules)
    if (!form.message.trim()) {
      return setError('Please write a message for your capsule.');
    }
    if (!form.unlockDate) {
      return setError('Please select an unlock date and time.');
    }
    if (new Date(form.unlockDate) <= new Date()) {
      return setError('Unlock date must be in the future.');
    }

    setLoading(true);
    try {
      const payload = {
        title:      form.title.trim()  || 'Untitled Capsule',
        message:    form.message.trim(),
        author:     anonymous ? 'Anonymous' : (form.author.trim() || 'Anonymous'),
        unlockDate: new Date(form.unlockDate).toISOString(),
      };

      const res = await createCapsule(payload, files);
      if (res.success) {
        setSuccess(res.data);
        window.scrollTo({ top: 0, behavior: 'smooth' });
      }
    } catch (err) {
      const msg =
        err.response?.data?.errors?.[0]?.msg ||
        err.response?.data?.error ||
        'Failed to create capsule. Please try again.';
      setError(msg);
    } finally {
      setLoading(false);
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(success.capsuleLink);
    } catch {
      // Fallback for older browsers
      const el = document.getElementById('capsule-link');
      el?.select();
      document.execCommand('copy');
    }
    setCopied(true);
    setTimeout(() => setCopied(false), 2500);
  };

  const handleReset = () => {
    setSuccess(null);
    setForm({ title: '', message: '', author: '', unlockDate: '' });
    setAnonymous(false);
    setFiles([]);
    setError('');
  };

  /* ── Success screen ──────────────────────────────────────── */
  if (success) {
    const unlockStr = new Date(success.unlockDate).toLocaleString(undefined, {
      weekday: 'long', year: 'numeric', month: 'long',
      day: 'numeric', hour: '2-digit', minute: '2-digit',
    });

    return (
      <>
        <div className="create-page section">
          <div className="container narrow">
            <div className="success-card card animate-fade-in-up">
              <div className="sc-icon">🎉</div>
              <h1>Capsule Sealed!</h1>
              <p className="sc-sub">Your message is locked and encrypted. It will open on:</p>
              <div className="sc-date">{unlockStr}</div>

              <div className="sc-link-section">
                <p>Your unique capsule link:</p>
                <div className="copy-row">
                  <input
                    id="capsule-link"
                    type="text"
                    value={success.capsuleLink}
                    readOnly
                    aria-label="Capsule link"
                  />
                  <button onClick={handleCopy} className="copy-btn">
                    {copied ? '✓ Copied!' : '📋 Copy'}
                  </button>
                </div>
              </div>

              <div className="sc-actions">
                <Link to={`/capsule/${success.id}`} className="btn btn-primary">
                  🔒 View Capsule
                </Link>
                <button onClick={handleReset} className="btn btn-secondary">
                  + Create Another
                </button>
              </div>
            </div>
          </div>
        </div>

        <style>{`
          .success-card { text-align: center; padding: var(--sp-2xl); }
          .sc-icon  { font-size: 3.2rem; margin-bottom: var(--sp-lg); }
          .success-card h1 { font-size: 1.9rem; margin-bottom: var(--sp-sm); }
          .sc-sub   { color: var(--color-text-muted); margin-bottom: var(--sp-md); }
          .sc-date  {
            display: inline-block;
            background: var(--color-accent-dim);
            border: 1px solid rgba(226,185,64,.3);
            border-radius: var(--r-sm);
            padding: var(--sp-sm) var(--sp-lg);
            color: var(--color-accent);
            font-weight: 600;
            margin-bottom: var(--sp-xl);
          }
          .sc-link-section p { font-size: 0.84rem; color: var(--color-text-muted); margin-bottom: var(--sp-sm); }
          .sc-link-section   { margin-bottom: var(--sp-xl); }
          .sc-actions { display: flex; gap: var(--sp-md); justify-content: center; flex-wrap: wrap; }
        `}</style>
      </>
    );
  }

  /* ── Create form ─────────────────────────────────────────── */
  return (
    <>
      <div className="create-page section">
        <div className="container narrow">
          <div className="create-hd animate-fade-in-up">
            <h1>Create a Time Capsule</h1>
            <p>Write a message and choose when it will be revealed.</p>
          </div>

          <form
            onSubmit={handleSubmit}
            className="create-form card animate-fade-in-up"
            noValidate
          >
            {error && <div className="alert alert-error">{error}</div>}

            {/* Title */}
            <div className="form-group">
              <label htmlFor="title" className="form-label">
                Capsule Title <span className="optional">(optional)</span>
              </label>
              <input
                type="text"
                id="title"
                name="title"
                className="form-input"
                placeholder="e.g. Letter to my future self, 2030"
                value={form.title}
                onChange={handleChange}
                maxLength={100}
              />
            </div>

            {/* Message */}
            <div className="form-group">
              <label htmlFor="message" className="form-label">
                Your Message <span style={{ color: 'var(--color-error)' }}>*</span>
              </label>
              <textarea
                id="message"
                name="message"
                className="form-textarea"
                placeholder="Pour your heart out — this will stay sealed until your chosen date…"
                value={form.message}
                onChange={handleChange}
                maxLength={10_000}
                required
              />
              <p className="form-hint" style={{ textAlign: 'right' }}>
                {form.message.length.toLocaleString()} / 10,000
              </p>
            </div>

            {/* Author */}
            <div className="form-group">
              <label htmlFor="author" className="form-label">
                Your Name <span className="optional">(optional)</span>
              </label>
              <div className="author-row">
                <input
                  type="text"
                  id="author"
                  name="author"
                  className="form-input"
                  placeholder="Enter your name"
                  value={anonymous ? '' : form.author}
                  onChange={handleChange}
                  maxLength={50}
                  disabled={anonymous}
                />
                <label className="anon-toggle">
                  <input
                    type="checkbox"
                    checked={anonymous}
                    onChange={(e) => setAnonymous(e.target.checked)}
                  />
                  <span>Stay Anonymous</span>
                </label>
              </div>
            </div>

            {/* Unlock date */}
            <div className="form-group">
              <label htmlFor="unlockDate" className="form-label">
                Unlock Date &amp; Time <span style={{ color: 'var(--color-error)' }}>*</span>
              </label>
              <input
                type="datetime-local"
                id="unlockDate"
                name="unlockDate"
                className="form-input"
                value={form.unlockDate}
                onChange={handleChange}
                min={getMinDateTime()}
                required
              />
              <p className="form-hint">
                The capsule will remain locked until this exact moment.
              </p>
            </div>

            {/* Attachments */}
            <div className="form-group">
              <label className="form-label">
                Attachments <span className="optional">(optional, up to {MAX_FILES} files)</span>
              </label>
              <label className="file-drop-zone" aria-label="Add file attachments">
                <input
                  type="file"
                  multiple
                  accept=".jpg,.jpeg,.png,.mp4,.mov,.pdf,.docx,.txt"
                  onChange={handleFileChange}
                  className="file-input-hidden"
                />
                <span className="file-drop-icon">📎</span>
                <span className="file-drop-text">Click to attach files</span>
                <span className="file-drop-hint">
                  JPG, PNG, MP4, MOV, PDF, DOCX, TXT · max 50 MB each
                </span>
              </label>

              {files.length > 0 && (
                <ul className="file-list" aria-label="Selected files">
                  {files.map((file, i) => (
                    <li key={i} className="file-item">
                      <span className="file-item-icon">{fileIcon(file.type)}</span>
                      <span className="file-item-name">{file.name}</span>
                      <span className="file-item-size">{formatBytes(file.size)}</span>
                      <button
                        type="button"
                        className="file-item-remove"
                        onClick={() => removeFile(i)}
                        aria-label={`Remove ${file.name}`}
                      >
                        ✕
                      </button>
                    </li>
                  ))}
                </ul>
              )}
              <p className="form-hint">{files.length} / {MAX_FILES} files selected</p>
            </div>

            <button
              type="submit"
              className="btn btn-primary btn-lg submit-btn"
              disabled={loading}
            >
              {loading ? (
                <>
                  <span className="spinner" />
                  Sealing Capsule…
                </>
              ) : (
                '🔒 Seal the Capsule'
              )}
            </button>
          </form>
        </div>
      </div>

      <style>{`
        .narrow { max-width: 660px; }
        .create-hd { text-align: center; margin-bottom: var(--sp-xl); }
        .create-hd h1 { font-size: 2.1rem; margin-bottom: var(--sp-sm); }
        .create-hd p  { color: var(--color-text-muted); font-size: 1rem; }
        .create-form  { padding: var(--sp-2xl); }
        .author-row   { display: flex; gap: var(--sp-md); align-items: center; }
        .author-row .form-input { flex: 1; }
        .anon-toggle  {
          display: flex; align-items: center; gap: 7px;
          white-space: nowrap; cursor: pointer;
          font-size: 0.87rem; color: var(--color-text-muted);
          user-select: none;
        }
        .anon-toggle input {
          accent-color: var(--color-accent); width: 15px; height: 15px; cursor: pointer;
        }
        .submit-btn { width: 100%; justify-content: center; margin-top: var(--sp-sm); }

        /* ── File picker ─────────────────────────────────────────── */
        .file-drop-zone {
          display: flex; flex-direction: column; align-items: center;
          gap: var(--sp-xs, 4px);
          padding: var(--sp-lg) var(--sp-md);
          border: 2px dashed var(--color-border);
          border-radius: var(--r-md, 8px);
          cursor: pointer;
          transition: border-color .2s, background .2s;
          text-align: center;
        }
        .file-drop-zone:hover {
          border-color: var(--color-accent);
          background: var(--color-accent-dim, rgba(226,185,64,.06));
        }
        .file-input-hidden { display: none; }
        .file-drop-icon   { font-size: 1.6rem; }
        .file-drop-text   { font-size: 0.92rem; font-weight: 600; color: var(--color-text); }
        .file-drop-hint   { font-size: 0.78rem; color: var(--color-text-muted); }

        .file-list {
          list-style: none; margin: var(--sp-sm) 0 0; padding: 0;
          display: flex; flex-direction: column; gap: 6px;
        }
        .file-item {
          display: flex; align-items: center; gap: var(--sp-sm);
          padding: var(--sp-sm) var(--sp-md);
          background: var(--color-surface, #1e1e2e);
          border: 1px solid var(--color-border);
          border-radius: var(--r-sm, 6px);
          font-size: 0.87rem;
        }
        .file-item-icon { font-size: 1.1rem; flex-shrink: 0; }
        .file-item-name { flex: 1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; }
        .file-item-size { color: var(--color-text-muted); white-space: nowrap; }
        .file-item-remove {
          background: none; border: none; cursor: pointer;
          color: var(--color-text-muted); font-size: 0.9rem; padding: 2px 4px;
          border-radius: 4px; line-height: 1;
          transition: color .15s, background .15s;
        }
        .file-item-remove:hover { color: var(--color-error, #e05); background: rgba(255,0,80,.08); }

        @media (max-width: 480px) {
          .author-row { flex-direction: column; align-items: flex-start; }
          .author-row .form-input { width: 100%; }
          .create-form { padding: var(--sp-lg); }
        }
      `}</style>
    </>
  );
}

export default CreateCapsule;
