'use client';

import { useState } from 'react';
import Link from 'next/link';
export default function SignupPage() {
  const [error, setError] = useState('');

  async function handleSubmit(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    try {
      const res = await fetch('/api/auth/signup', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          username: fd.get('username'),
          email: fd.get('email'),
          password: fd.get('password')
        })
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
        <h1>Join the colony.</h1>
        <p className="muted">Create your PoeHub account.</p>
        {error && <div className="alert alert-error">{error}</div>}
        <form className="form" onSubmit={handleSubmit}>
          <label>Username
            <input name="username" type="text" required autoComplete="username" placeholder="e.g. roachking - no @ or spaces" pattern="[^@\s]+" />
          </label>
          <label>Email
            <input name="email" type="email" required autoComplete="email" />
          </label>
          <label>Password
            <input name="password" type="password" required minLength={4} autoComplete="new-password" />
          </label>
          <button type="submit" className="btn btn-primary">Create account</button>
        </form>
        <p className="muted small" style={{ marginTop: 14 }}>Already a roach? <Link href="/login">Log in</Link></p>
      </div>
    </main>
  );
}
