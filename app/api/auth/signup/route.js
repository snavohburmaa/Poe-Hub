import { NextResponse } from 'next/server';
import * as User from '@/models/userModel';
import { setSession } from '@/utils/session';

export async function POST(request) {
  const { username, email, password } = await request.json();

  if (!username || !email || !password) {
    return NextResponse.json({ error: 'username, email, and password are required.' }, { status: 400 });
  }
  if (password.length < 4) {
    return NextResponse.json({ error: 'Password must be at least 4 characters.' }, { status: 400 });
  }
  if (username.includes('@') || /\s/.test(username)) {
    return NextResponse.json({ error: 'Username cannot contain @ or spaces.' }, { status: 400 });
  }
  if (await User.findByUsername(username)) {
    return NextResponse.json({ error: 'That username is already crawling around here.' }, { status: 409 });
  }

  const user = await User.create({ username, email, password });
  const pub = User.publicView(user);
  await setSession(pub);
  return NextResponse.json({ user: pub });
}
