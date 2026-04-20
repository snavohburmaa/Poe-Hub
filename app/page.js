'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { displayName, avatarInitial, timeAgo } from '@/utils/helpers';

export default function FeedPage() {
  const [posts, setPosts] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    Promise.all([
      fetch('/api/auth/me').then(r => r.json()),
      fetch('/api/posts').then(r => r.json())
    ]).then(([meData, feedData]) => {
      setCurrentUser(meData.user);
      setPosts(feedData.posts || []);
      setLoading(false);
    }).catch(e => {
      setError(e.message);
      setLoading(false);
    });
  }, []);

  async function toggleLike(postId) {
    if (!currentUser) { window.location.href = '/login'; return; }
    try {
      const res = await fetch(`/api/posts/${postId}/like`, { method: 'POST' });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      setPosts(prev => prev.map(p =>
        p.id === postId ? { ...data.post, _score: p._score, _ageHours: p._ageHours } : p
      ));
    } catch (e) {
      alert(e.message);
    }
  }

  if (loading) return <main className="container"><p className="muted">Loading the colony...</p></main>;
  if (error) return <main className="container"><p className="alert alert-error">{error}</p></main>;

  return (
    <main className="container">
      <header className="page-head">
        <h1>Top Roach Stories</h1>
        <p className="muted">Ranked by likes, comments &amp; how fresh the crawl is.</p>
      </header>
      <div className="feed">
        {posts.length === 0 ? (
          <p className="muted">No roach stories yet. Be the first!</p>
        ) : posts.map(post => {
          const author = post.author || { username: '???' };
          const liked = currentUser && (post.likes || []).includes(currentUser.id);
          const likeCount = (post.likes || []).length;
          const commentCount = post.commentCount || 0;
          const initial = avatarInitial(author);
          const color = author.avatarColor || '#ff9000';

          return (
            <article key={post.id} className="post-card">
              <header className="post-card-head">
                <Link href={`/profile/${encodeURIComponent(author.username)}`} className="author-link">
                  <span className="avatar" style={{ background: color }}>{initial}</span>
                  <span>{displayName(author)}</span>
                </Link>
                <span className="dot">&bull;</span>
                <span className="muted small">{timeAgo(post.createdAt)}</span>
                {post.species && <span className="tag">{post.species}</span>}
              </header>
              <Link href={`/posts/${post.id}`} className="post-card-body">
                {post.title && <h2>{post.title}</h2>}
                {post.body && (
                  <p className="caption">
                    {post.body.slice(0, 280)}{post.body.length > 280 ? '...' : ''}
                  </p>
                )}
              </Link>
              {post.photo && (
                <Link href={`/posts/${post.id}`}>
                  <img className="post-photo" src={post.photo} alt="post photo" loading="lazy" />
                </Link>
              )}
              <div className="reaction-summary">
                <span className="reaction-pill">
                  <span className="reaction-icon">
                    <svg viewBox="0 0 24 24" width="14" height="14" fill="currentColor"><path d="M2 21h4V9H2v12zm20-11c0-1.1-.9-2-2-2h-6.31l.95-4.57.03-.32c0-.41-.17-.79-.44-1.06L13.17 1 7.59 6.59C7.22 6.95 7 7.45 7 8v10c0 1.1.9 2 2 2h9c.83 0 1.54-.5 1.84-1.22l3.02-7.05c.09-.23.14-.47.14-.73v-1.91l-.01-.01L22 10z"/></svg>
                  </span>
                  <span>{likeCount}</span>
                </span>
                <Link className="muted small" href={`/posts/${post.id}`}>
                  {commentCount} comment{commentCount === 1 ? '' : 's'}
                </Link>
              </div>
              <div className="action-bar">
                <button
                  className={`action-btn ${liked ? 'action-btn-active' : ''}`}
                  onClick={() => toggleLike(post.id)}
                >
                  <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor"><path d="M2 21h4V9H2v12zm20-11c0-1.1-.9-2-2-2h-6.31l.95-4.57.03-.32c0-.41-.17-.79-.44-1.06L13.17 1 7.59 6.59C7.22 6.95 7 7.45 7 8v10c0 1.1.9 2 2 2h9c.83 0 1.54-.5 1.84-1.22l3.02-7.05c.09-.23.14-.47.14-.73v-1.91l-.01-.01L22 10z"/></svg>
                  <span>{liked ? 'Liked' : 'Like'}</span>
                </button>
                <Link className="action-btn" href={`/posts/${post.id}#comments`}>
                  <svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"/></svg>
                  <span>Comment</span>
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </main>
  );
}
