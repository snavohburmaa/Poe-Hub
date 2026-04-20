'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { avatarInitial, timeAgo } from '@/utils/helpers';

export default function NotificationsPage() {
  const router = useRouter();
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    async function load() {
      try {
        const res = await fetch('/api/notifications');
        const data = await res.json();
        if (!res.ok) {
          if (data.error?.includes('logged in')) { router.push('/login'); return; }
          throw new Error(data.error);
        }
        setNotifications(data.notifications || []);
        setLoading(false);
        await fetch('/api/notifications/read-all', { method: 'POST' });
      } catch (e) {
        setError(e.message);
        setLoading(false);
      }
    }
    load();
  }, [router]);

  if (loading) return <main className="container narrow"><p className="muted">Loading...</p></main>;
  if (error) return <main className="container narrow"><p className="alert alert-error">{error}</p></main>;

  return (
    <main className="container narrow">
      <header className="page-head">
        <h1>Notifications</h1>
        <p className="muted">Likes and comments on your posts.</p>
      </header>
      {notifications.length === 0 ? (
        <p className="muted">No notifications yet. The colony is quiet.</p>
      ) : (
        <ul className="note-list">
          {notifications.map(n => {
            const actor = n.actor || { username: '???' };
            return (
              <li key={n.id} className={`note ${n.read ? '' : 'note-unread'}`}>
                <span className="avatar" style={{ background: actor.avatarColor || '#ff9000' }}>{avatarInitial(actor)}</span>
                <div className="note-body">
                  <p><Link href={`/posts/${n.postId}`} className="strong">{n.message}</Link></p>
                  <span className="muted small">{timeAgo(n.createdAt)}</span>
                </div>
                <Link className="link" href={`/posts/${n.postId}`}>View</Link>
              </li>
            );
          })}
        </ul>
      )}
    </main>
  );
}
