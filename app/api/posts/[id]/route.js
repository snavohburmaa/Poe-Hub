import { NextResponse } from 'next/server';
import * as Post from '@/models/postModel';
import * as Comment from '@/models/commentModel';
import * as User from '@/models/userModel';
import { getSession } from '@/utils/session';

async function attachAuthor(post) {
  const author = User.publicView(await User.findById(post.userId));
  return { ...post, author };
}

export async function GET(_request, { params }) {
  const { id } = await params;
  const post = await Post.findById(id);
  if (!post) return NextResponse.json({ error: 'Post not found.' }, { status: 404 });
  const enriched = await attachAuthor(post);
  const rawComments = await Comment.findByPost(post.id);
  const comments = await Promise.all(rawComments.map(async c => ({
    ...c,
    author: User.publicView(await User.findById(c.userId))
  })));
  return NextResponse.json({ post: enriched, comments });
}

export async function DELETE(_request, { params }) {
  const { id } = await params;
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'You must be logged in.' }, { status: 401 });

  const post = await Post.findById(id);
  if (!post) return NextResponse.json({ error: 'Post not found.' }, { status: 404 });
  if (post.userId !== session.id) {
    return NextResponse.json({ error: 'You can only delete your own posts.' }, { status: 403 });
  }
  await Post.remove(post.id);
  return NextResponse.json({ ok: true });
}
