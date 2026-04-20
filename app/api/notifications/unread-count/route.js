import { NextResponse } from 'next/server';
import * as Notification from '@/models/notificationModel';
import { getSession } from '@/utils/session';

export async function GET() {
  const session = await getSession();
  if (!session) return NextResponse.json({ unread: 0 });
  const unread = await Notification.unreadCount(session.id);
  return NextResponse.json({ unread });
}
