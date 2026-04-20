import { NextResponse } from 'next/server';
import * as Post from '@/models/postModel';
import * as User from '@/models/userModel';
import * as Notification from '@/models/notificationModel';
import { getSession } from '@/utils/session';

export async function POST(_request, { params }) {
  const { id } = await params;
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'You must be logged in.' }, { status: 401 });

  const post = await Post.findById(id);
  if (!post) return NextResponse.json({ error: 'Post not found.' }, { status: 404 });

  const updated = await Post.toggleLike(post.id, session.id);
  if (updated.likes.includes(session.id)) {
    await Notification.create({
      userId: post.userId,
      actorId: session.id,
      type: 'like',
      postId: post.id,
      message: `${User.displayName(session)} liked your post`
    });
  }

  const author = User.publicView(await User.findById(updated.userId));
  return NextResponse.json({ post: { ...updated, author } });
}
