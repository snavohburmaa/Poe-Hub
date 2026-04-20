'use client';

import { useState, useEffect, useRef } from 'react';
import Link from 'next/link';
import { displayName, avatarInitial } from '@/utils/helpers';

export default function Navbar() {
  const [user, setUser] = useState(null);
  const [unread, setUnread] = useState(0);
  const [showModal, setShowModal] = useState(false);
  const [caption, setCaption] = useState('');
  const [photoFile, setPhotoFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [posting, setPosting] = useState(false);
  const fileRef = useRef(null);

  useEffect(() => {
    fetch('/api/auth/me').then(r => r.json()).then(d => {
      setUser(d.user);
      if (d.user) {
        fetch('/api/notifications/unread-count').then(r => r.json()).then(d => setUnread(d.unread));
      }
    });
  }, []);

  useEffect(() => {
    if (!showModal) return;
    function onKey(e) { if (e.key === 'Escape') setShowModal(false); }
    document.addEventListener('keydown', onKey);
    return () => document.removeEventListener('keydown', onKey);
  }, [showModal]);

  async function handleLogout() {
    await fetch('/api/auth/logout', { method: 'POST' });
    window.location.href = '/login';
  }

  function handlePhotoChange(e) {
    const file = e.target.files[0];
    if (!file) { setPhotoFile(null); setPreview(null); return; }
    setPhotoFile(file);
    setPreview(URL.createObjectURL(file));
  }

  function clearPreview() {
    setPhotoFile(null);
    setPreview(null);
    if (fileRef.current) fileRef.current.value = '';
  }

  function closeModal() {
    setShowModal(false);
    setCaption('');
    clearPreview();
  }

  async function handlePost(e) {
    e.preventDefault();
    if (!caption.trim() && !photoFile) { alert('Add a caption or a photo.'); return; }
    setPosting(true);
    const fd = new FormData();
    fd.append('caption', caption);
    if (photoFile) fd.append('photo', photoFile);
    try {
      const res = await fetch('/api/posts', { method: 'POST', body: fd });
      if (!res.ok) { const d = await res.json(); throw new Error(d.error); }
      closeModal();
      window.location.href = '/';
    } catch (err) {
      alert(err.message);
    }
    setPosting(false);
  }

  const name = displayName(user);
  const initial = avatarInitial(user);
  const color = user?.avatarColor || '#ff9000';

  return (
    <>
      <nav className="nav">
        <Link className="brand" href="/">
          <span className="brand-poe">ပိုး</span><span className="brand-hub">ဟပ်</span>
        </Link>

        {user && (
          <button className="compose-bar" type="button" onClick={() => setShowModal(true)}>
            <span className="avatar" style={{ background: color }}>{initial}</span>
            <span className="compose-placeholder">What&apos;s on your mind, {name}?</span>
            <span className="compose-photo-hint">
              <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
            </span>
          </button>
        )}

        <div className="nav-right">
          {user ? (
            <>
              <Link className="nav-link nav-bell" href="/notifications">
                Notifications{unread > 0 && <span className="badge">{unread}</span>}
              </Link>
              <Link className="nav-link" href={`/profile/${encodeURIComponent(user.username)}`}>
                <span className="avatar" style={{ background: color }}>{initial}</span> {name}
              </Link>
              <button className="nav-link" onClick={handleLogout}>Log out</button>
            </>
          ) : (
            <>
              <Link className="nav-link" href="/login">Log in</Link>
              <Link className="nav-link nav-link-primary" href="/signup">Sign up</Link>
            </>
          )}
        </div>
      </nav>

      {user && showModal && (
        <div className="modal-backdrop" onClick={e => { if (e.target === e.currentTarget) closeModal(); }}>
          <div className="modal" role="dialog" aria-modal="true">
            <header className="modal-head">
              <h2>Create post</h2>
              <button className="icon-btn" type="button" onClick={closeModal}>
                <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
              </button>
            </header>
            <div className="modal-author">
              <span className="avatar" style={{ background: color }}>{initial}</span>
              <span className="strong">{name}</span>
            </div>
            <form id="compose-form" onSubmit={handlePost} style={{ padding: '4px 18px 18px' }}>
              <textarea
                value={caption}
                onChange={e => setCaption(e.target.value)}
                rows={4}
                maxLength={500}
                placeholder={`What's on your mind, ${name}?`}
                style={{ width: '100%', background: 'transparent', border: 'none', color: 'var(--text)', fontFamily: 'inherit', fontSize: '1.15rem', resize: 'vertical', padding: '12px 0', minHeight: '96px', outline: 'none' }}
              />
              {preview && (
                <div className="preview-wrap">
                  <img src={preview} alt="" />
                  <button type="button" className="preview-remove" onClick={clearPreview}>
                    <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><line x1="18" y1="6" x2="6" y2="18"/><line x1="6" y1="6" x2="18" y2="18"/></svg>
                  </button>
                </div>
              )}
              <div className="compose-tools">
                <label className="compose-photo-btn">
                  <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><rect x="3" y="3" width="18" height="18" rx="2" ry="2"/><circle cx="8.5" cy="8.5" r="1.5"/><polyline points="21 15 16 10 5 21"/></svg>
                  <span>Add a photo</span>
                  <input ref={fileRef} type="file" accept="image/png,image/jpeg,image/gif,image/webp" hidden onChange={handlePhotoChange} />
                </label>
              </div>
              <button type="submit" className="btn btn-primary btn-block" disabled={posting}>
                {posting ? 'Posting...' : 'Post'}
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
