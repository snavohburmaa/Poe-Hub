import { NextResponse } from 'next/server';
import * as User from '@/models/userModel';
import { setSession } from '@/utils/session';

export async function POST(request) {
  const { username, password } = await request.json();
  const user = await User.verify(username, password);
  if (!user) {
    return NextResponse.json({ error: 'Wrong username or password.' }, { status: 401 });
  }
  const pub = User.publicView(user);
  await setSession(pub);
  return NextResponse.json({ user: pub });
}
