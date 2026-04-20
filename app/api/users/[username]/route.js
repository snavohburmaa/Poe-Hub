import { NextResponse } from 'next/server';
import * as User from '@/models/userModel';
import * as Post from '@/models/postModel';

export async function GET(_request, { params }) {
  const { username } = await params;
  const user = await User.findByUsername(username);
  if (!user) return NextResponse.json({ error: 'User not found.' }, { status: 404 });
  const posts = await Post.findByUser(user.id);
  return NextResponse.json({ user: User.publicView(user), posts });
}
