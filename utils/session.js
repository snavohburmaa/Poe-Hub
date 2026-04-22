import { cookies } from 'next/headers';

const COOKIE_NAME = 'poehub_session';

// read + decode the logged-in user from the session cookie
export async function getSession() {
  const cookieStore = await cookies();
  const cookie = cookieStore.get(COOKIE_NAME);
  if (!cookie) return null;
  try {
    const json = Buffer.from(cookie.value, 'base64').toString('utf-8');
    return JSON.parse(json);
  } catch {
    return null;
  }
}

// write session cookie on login/signup (7-day, httpOnly)
export async function setSession(userData) {
  const cookieStore = await cookies();
  const encoded = Buffer.from(JSON.stringify(userData)).toString('base64');
  cookieStore.set(COOKIE_NAME, encoded, {
    httpOnly: true,
    path: '/',
    maxAge: 60 * 60 * 24 * 7,
    sameSite: 'lax'
  });
}

// delete session cookie on logout
export async function clearSession() {
  const cookieStore = await cookies();
  cookieStore.delete(COOKIE_NAME);
}
