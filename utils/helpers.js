// username without @domain (for UI labels)
export function displayName(user) {
  if (!user) return '???';
  const u = String(user.username || '');
  const at = u.indexOf('@');
  return at > 0 ? u.slice(0, at) : u;
}

// "5m ago" / "3h ago" / "2d ago" relative timestamp
export function timeAgo(iso) {
  const then = new Date(iso).getTime();
  const diff = Math.max(0, Date.now() - then);
  const m = Math.floor(diff / 60000);
  if (m < 1) return 'just now';
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  const d = Math.floor(h / 24);
  if (d < 7) return `${d}d ago`;
  return new Date(iso).toLocaleDateString();
}

// first letter of displayName, uppercase (for avatar circle)
export function avatarInitial(user) {
  if (!user) return '?';
  return (displayName(user) || '?')[0].toUpperCase();
}
