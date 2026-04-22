'use client';

import { useState, useRef } from 'react';
import { useRouter } from 'next/navigation';

export default function NewPostPage() {
  const router = useRouter();
  const [error, setError] = useState('');
  const [preview, setPreview] = useState(null);
  const fileRef = useRef(null);

  function handlePhotoChange(e) {
    const file = e.target.files[0];
    if (!file) { setPreview(null); return; }
    setPreview(URL.createObjectURL(file));
  }

  async function handleSubmit(e) {
    e.preventDefault();
    const fd = new FormData(e.target);
    try {
      const res = await fetch('/api/posts', { method: 'POST', body: fd });
      const text = await res.text();
      let data = {};
      try { data = text ? JSON.parse(text) : {}; } catch {}
      if (!res.ok) throw new Error(data.error || `Upload failed (HTTP ${res.status}).`);
      router.push(`/posts/${data.post.id}`);
    } catch (err) {
      if (err.message.includes('logged in')) {
        router.push('/login');
      } else {
        setError(err.message);
      }
    }
  }

  return (
    <main className="container narrow">
      <div className="card">
        <h1>Drop a roach story</h1>
        <p className="muted">Tell the colony what you saw, found or fought.</p>
        {error && <div className="alert alert-error">{error}</div>}
        <form className="form" onSubmit={handleSubmit}>
          <label>Caption
            <textarea name="caption" rows={5} required maxLength={500} placeholder="What's the roach story? Say something..." />
          </label>
          <label>Photo (optional)
            <input ref={fileRef} name="photo" type="file" accept="image/png,image/jpeg,image/gif,image/webp" onChange={handlePhotoChange} />
          </label>
          {preview && <img className="photo-preview" src={preview} alt="preview" />}
          <button type="submit" className="btn btn-primary">Post to feed</button>
        </form>
      </div>
    </main>
  );
}
