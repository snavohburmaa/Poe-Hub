import { NextResponse } from 'next/server';
import * as Notification from '@/models/notificationModel';
import { getSession } from '@/utils/session';

export async function POST() {
  const session = await getSession();
  if (!session) return NextResponse.json({ error: 'You must be logged in.' }, { status: 401 });
  await Notification.markAllRead(session.id);
  return NextResponse.json({ ok: true });
}
