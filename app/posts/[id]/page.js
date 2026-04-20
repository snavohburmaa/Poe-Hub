'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { displayName, avatarInitial, timeAgo } from '@/utils/helpers';

export default function PostPage() {
  const { id } = useParams();
  const router = useRouter();
  const [post, setPost] = useState(null);
  const [comments, setComments] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  async function load() {
    try {
      const [postRes, meRes] = await Promise.all([
        fetch(`/api/posts/${id}`).then(r => r.json()),
        fetch('/api/auth/me').then(r => r.json())
      ]);
      if (postRes.error) throw new Error(postRes.error);
      setPost(postRes.post);
      setComments(postRes.comments);
      setCurrentUser(meRes.user);
      setLoading(false);
    } catch (e) {
      setError(e.message);
      setLoading(false);
    }
  }

  useEffect(() => { load(); }, [id]);

  async function toggleLike() {
    if (!currentUser) { router.push('/login'); return; }
    try {
      const res = await fetch(`/api/posts/${id}/like`, { method: 'POST' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setPost(data.post);
    } catch (e) { alert(e.message); }
  }

  async function handleDelete() {
    if (!confirm('Squash this post?')) return;
    try {
      const res = await fetch(`/api/posts/${id}`, { method: 'DELETE' });
      if (!res.ok) { const d = await res.json(); throw new Error(d.error); }
      router.push('/');
    } catch (e) { alert(e.message); }
  }

  async function handleComment(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    try {
      const res = await fetch(`/api/posts/${id}/comments`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ body: fd.get('body') })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      e.target.reset();
      load();
    } catch (err) { alert(err.message); }
  }

  if (loading) return <main className="container"><p className="muted">Loading post...</p></main>;
  if (error) return <main className="container"><p className="alert alert-error">{error}</p></main>;

  const author = post.author || { username: '???' };
  const liked = currentUser && (post.likes || []).includes(currentUser.id);
  const isOwner = currentUser && post.userId === currentUser.id;
  const likeCount = (post.likes || []).length;

  return (
    <main className="container">
      <article className="post-full">
        <header className="post-full-head">
          <Link href={`/profile/${encodeURIComponent(author.username)}`} className="author-link">
            <span className="avatar" style={{ background: author.avatarColor || '#ff9000' }}>{avatarInitial(author)}</span>
            <span className="strong">{displayName(author)}</span>
          </Link>
          <span className="dot">&bull;</span>
          <span className="muted small">{timeAgo(post.createdAt)}</span>
          {post.species && <span className="tag">{post.species}</span>}
          {isOwner && (
            <button className="icon-btn icon-btn-danger" title="Delete post" onClick={handleDelete}>
              <svg viewBox="0 0 24 24" width="16" height="16" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"/><path d="M19 6l-1 14a2 2 0 0 1-2 2H8a2 2 0 0 1-2-2L5 6"/><path d="M10 11v6M14 11v6"/><path d="M9 6V4a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2"/></svg>
            </button>
          )}
        </header>
        {post.title && <h1>{post.title}</h1>}
        {post.photo && <img className="post-photo post-photo-full" src={post.photo} alt="post photo" />}
        {post.body && <p className="post-full-body">{post.body}</p>}

        <div className="reaction-summary">
          <span className="reaction-pill">
            <span className="reaction-icon">
              <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor"><path d="M2 21h4V9H2v12zm20-11c0-1.1-.9-2-2-2h-6.31l.95-4.57.03-.32c0-.41-.17-.79-.44-1.06L13.17 1 7.59 6.59C7.22 6.95 7 7.45 7 8v10c0 1.1.9 2 2 2h9c.83 0 1.54-.5 1.84-1.22l3.02-7.05c.09-.23.14-.47.14-.73v-1.91l-.01-.01L22 10z"/></svg>
            </span>
            <span>{likeCount}</span>
          </span>
          <span className="muted small">{comments.length} comment{comments.length === 1 ? '' : 's'}</span>
        </div>

        <div className="action-bar">
          <button className={`action-btn ${liked ? 'action-btn-active' : ''}`} onClick={toggleLike}>
            <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M2 21h4V9H2v12zm20-11c0-1.1-.9-2-2-2h-6.31l.95-4.57.03-.32c0-.41-.17-.79-.44-1.06L13.17 1 7.59 6.59C7.22 6.95 7 7.45 7 8v10c0 1.1.9 2 2 2h9c.83 0 1.54-.5 1.84-1.22l3.02-7.05c.09-.23.14-.47.14-.73v-1.91l-.01-.01L22 10z"/></svg>
            <span>{liked ? 'Liked' : 'Like'}</span>
          </button>
          <button className="action-btn" onClick={() => document.getElementById('comment-input')?.focus()}>
            <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
            <span>Comment</span>
          </button>
        </div>
      </article>

      <section id="comments" className="comments">
        {currentUser ? (
          <form className="comment-composer" onSubmit={handleComment}>
            <span className="avatar" style={{ background: currentUser.avatarColor || '#ff9000' }}>{avatarInitial(currentUser)}</span>
            <input id="comment-input" name="body" type="text" placeholder="Write a comment..." required maxLength={500} autoComplete="off" />
            <button className="composer-send" type="submit" aria-label="Send">
              <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><line x1="22" y1="2" x2="11" y2="13"/><polygon points="22 2 15 22 11 13 2 9 22 2"/></svg>
            </button>
          </form>
        ) : (
          <p className="muted"><Link href="/login">Log in</Link> to comment.</p>
        )}
        <ul className="comment-list">
          {comments.map(c => {
            const ca = c.author || { username: '???' };
            return (
              <li key={c.id} className="comment">
                <div className="comment-head">
                  <span className="avatar" style={{ background: ca.avatarColor || '#ff9000', width: 24, height: 24, fontSize: '0.75rem' }}>{avatarInitial(ca)}</span>
                  <Link href={`/profile/${encodeURIComponent(ca.username)}`} className="strong">{displayName(ca)}</Link>
                  <span className="muted small">{timeAgo(c.createdAt)}</span>
                </div>
                <p className="comment-body">{c.body}</p>
              </li>
            );
          })}
        </ul>
      </section>
    </main>
  );
}
