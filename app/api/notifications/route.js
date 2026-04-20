import { NextResponse } from 'next/server';
import * as Notification from '@/models/notificationModel';
import * as User from '@/models/userModel';
import { getSession } from '@/utils/session';

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'You must be logged in.' }, { status: 401 });

  const [raw, unread] = await Promise.all([
    Notification.forUser(session.id),
    Notification.unreadCount(session.id)
  ]);
  const notes = await Promise.all(raw.map(async n => ({
    ...n,
    actor: User.publicView(await User.findById(n.actorId))
  })));
  return NextResponse.json({ notifications: notes, unread });
}
