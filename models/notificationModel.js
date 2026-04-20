import { supabase } from '@/utils/supabase';

function rowToNotification(row) {
  if (!row) return null;
  return {
    id: row.id,
    userId: row.user_id,
    actorId: row.actor_id,
    type: row.type,
    postId: row.post_id,
    message: row.message,
    read: row.read,
    createdAt: row.created_at
  };
}

async function all() {
  const { data, error } = await supabase.from('notifications').select('*');
  if (error) throw error;
  return (data || []).map(rowToNotification);
}

async function forUser(userId) {
  const { data, error } = await supabase
    .from('notifications').select('*')
    .eq('user_id', Number(userId))
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data || []).map(rowToNotification);
}

async function unreadCount(userId) {
  const { count, error } = await supabase
    .from('notifications')
    .select('*', { count: 'exact', head: true })
    .eq('user_id', Number(userId))
    .eq('read', false);
  if (error) throw error;
  return count || 0;
}

async function create({ userId, actorId, type, postId, message }) {
  if (Number(userId) === Number(actorId)) return null;
  const { data, error } = await supabase
    .from('notifications')
    .insert({
      user_id: Number(userId),
      actor_id: Number(actorId),
      type,
      post_id: postId != null ? Number(postId) : null,
      message
    })
    .select('*')
    .single();
  if (error) throw error;
  return rowToNotification(data);
}

async function markAllRead(userId) {
  const { error } = await supabase
    .from('notifications').update({ read: true })
    .eq('user_id', Number(userId));
  if (error) throw error;
}

export { all, forUser, unreadCount, create, markAllRead };
