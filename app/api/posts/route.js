import { NextResponse } from 'next/server';
import fs from 'fs';
import path from 'path';
import * as Post from '@/models/postModel';
import * as Comment from '@/models/commentModel';
import * as User from '@/models/userModel';
import { getSession } from '@/utils/session';

async function attachAuthor(post) {
  const author = User.publicView(await User.findById(post.userId));
  return { ...post, author };
}

export async function GET() {
  const session = await getSession();
  const userId = session && session.id;
  let interactedPostIds = new Set();
  if (userId) {
    const [myComments, allPosts] = await Promise.all([
      Comment.findByUser(userId),
      Post.all()
    ]);
    interactedPostIds = new Set([
      ...myComments.map(c => c.postId),
      ...allPosts.filter(p => (p.likes || []).includes(userId)).map(p => p.id)
    ]);
  }
  const ranked = await Post.rankedFeed({ interactedPostIds });
  const posts = await Promise.all(ranked.map(attachAuthor));
  return NextResponse.json({ posts });
}

export async function POST(request) {
  try {
    const session = await getSession();
    if (!session) {
      return NextResponse.json({ error: 'You must be logged in.' }, { status: 401 });
    }

    const formData = await request.formData();
    const caption = (formData.get('caption') || '').toString().trim();
    const photoFile = formData.get('photo');

    let photoPath = null;
    if (photoFile && typeof photoFile !== 'string' && photoFile.size > 0) {
      const buffer = Buffer.from(await photoFile.arrayBuffer());
      const safeName = (photoFile.name || 'photo').replace(/[^a-zA-Z0-9._-]/g, '_');
      const filename = `${Date.now()}-${Math.round(Math.random() * 1e9)}-${safeName}`;
      const uploadDir = path.join(process.cwd(), 'public', 'uploads');
      if (!fs.existsSync(uploadDir)) fs.mkdirSync(uploadDir, { recursive: true });
      fs.writeFileSync(path.join(uploadDir, filename), buffer);
      photoPath = `/uploads/${filename}`;
    }

    if (!caption && !photoPath) {
      return NextResponse.json({ error: 'Add a caption or a photo.' }, { status: 400 });
    }

    const post = await Post.create({
      userId: session.id,
      title: '',
      body: caption,
      species: '',
      photo: photoPath
    });

    return NextResponse.json({ post: await attachAuthor(post) });
  } catch (err) {
    console.error('[POST /api/posts] failed:', err);
    return NextResponse.json({ error: err.message || 'Upload failed.' }, { status: 500 });
  }
}
