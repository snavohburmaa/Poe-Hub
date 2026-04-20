'use client';

import { useState } from 'react';
import Link from 'next/link';
export default function LoginPage() {
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    try {
      const res = await fetch('/api/auth/login', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ username: fd.get('username'), password: fd.get('password') })
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error);
      window.location.href = '/';
    } catch (err) {
      setError(err.message);
    }
  }

  return (
    <main className="container narrow">
      <div className="card">
        <h1>Welcome back, roach.</h1>
        <p className="muted">Log in to post, comment and follow the colony.</p>
        {error && <div className="alert alert-error">{error}</div>}
        <form className="form" onSubmit={handleSubmit}>
          <label>Username
            <input name="username" type="text" required autoComplete="username" />
          </label>
          <label>Password
            <input name="password" type="password" required autoComplete="current-password" />
          </label>
          <button type="submit" className="btn btn-primary">Log in</button>
        </form>
        <p className="muted small" style={{ marginTop: 14 }}>No account? <Link href="/signup">Sign up</Link></p>
      </div>
    </main>
  );
}
