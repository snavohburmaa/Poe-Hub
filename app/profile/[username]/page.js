'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useParams, useRouter } from 'next/navigation';
import { displayName, avatarInitial, timeAgo } from '@/utils/helpers';

export default function ProfilePage() {
  const { username } = useParams();
  const router = useRouter();
  const [user, setUser] = useState(null);
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function load() {
      let u = decodeURIComponent(username);
      if (!u) {
        const me = await fetch('/api/auth/me').then(r => r.json());
        if (!me.user) { router.push('/login'); return; }
        u = me.user.username;
      }
      try {
        const res = await fetch(`/api/users/${encodeURIComponent(u)}`);
        const data = await res.json();
        if (!res.ok) throw new Error(data.error);
        setUser(data.user);
        setPosts(data.posts);
        setLoading(false);
      } catch (e) {
        setError(e.message);
        setLoading(false);
      }
    }
    load();
  }, [username, router]);

  if (loading) return <main className="container"><p className="muted">Loading profile...</p></main>;
  if (error) return <main className="container"><p className="alert alert-error">{error}</p></main>;

  return (
    <main className="container">
      <header className="profile-head">
        <span className="avatar" style={{ background: user.avatarColor || '#ff9000', width: 64, height: 64, fontSize: '1.6rem' }}>
          {avatarInitial(user)}
        </span>
        <div>
          <h1>{displayName(user)}</h1>
          <p className="muted">{user.bio || ''}</p>
          <p className="muted small">Joined {new Date(user.createdAt).toLocaleDateString()}</p>
        </div>
      </header>

      <h2>Posts ({posts.length})</h2>
      <div className="feed">
        {posts.length === 0 ? (
          <p className="muted">No posts yet.</p>
        ) : posts.map(p => (
          <article key={p.id} className="post-card">
            <Link href={`/posts/${p.id}`} className="post-card-body">
              {p.title && <h2>{p.title}</h2>}
              {p.body && (
                <p className="caption">
                  {p.body.slice(0, 200)}{p.body.length > 200 ? '...' : ''}
                </p>
              )}
            </Link>
            {p.photo && (
              <Link href={`/posts/${p.id}`}>
                <img className="post-photo" src={p.photo} alt="post photo" loading="lazy" />
              </Link>
            )}
            <footer className="post-card-foot">
              <span className="muted small">{timeAgo(p.createdAt)}</span>
              <span>{(p.likes || []).length} likes</span>
              <span>{p.commentCount || 0} comments</span>
            </footer>
          </article>
        ))}
      </div>
    </main>
  );
}
