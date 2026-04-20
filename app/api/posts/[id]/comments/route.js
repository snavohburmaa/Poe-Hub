import { NextResponse } from 'next/server';
import * as Post from '@/models/postModel';
import * as Comment from '@/models/commentModel';
import * as User from '@/models/userModel';
import * as Notification from '@/models/notificationModel';
import { getSession } from '@/utils/session';

export async function POST(request, { params }) {
  const { id } = await params;
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'You must be logged in.' }, { status: 401 });

  const post = await Post.findById(id);
  if (!post) return NextResponse.json({ error: 'Post not found.' }, { status: 404 });

  const { body } = await request.json();
  if (!body || !body.trim()) {
    return NextResponse.json({ error: 'Comment cannot be empty.' }, { status: 400 });
  }

  const comment = await Comment.create({ postId: post.id, userId: session.id, body });

  await Notification.create({
    userId: post.userId,
    actorId: session.id,
    type: 'comment',
    postId: post.id,
    message: `${User.displayName(session)} commented on your post`
  });

  const author = User.publicView(await User.findById(comment.userId));
  return NextResponse.json({ comment: { ...comment, author } });
}
