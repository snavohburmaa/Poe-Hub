import { supabase } from '@/utils/supabase';

function rowToComment(row) {
  if (!row) return null;
  return {
    id: row.id,
    postId: row.post_id,
    userId: row.user_id,
    body: row.body,
    createdAt: row.created_at
  };
}

async function all() {
  const { data, error } = await supabase.from('comments').select('*');
  if (error) throw error;
  return (data || []).map(rowToComment);
}

async function findByPost(postId) {
  const { data, error } = await supabase
    .from('comments').select('*')
    .eq('post_id', Number(postId))
    .order('created_at', { ascending: true });
  if (error) throw error;
  return (data || []).map(rowToComment);
}

async function findByUser(userId) {
  const { data, error } = await supabase
    .from('comments').select('*').eq('user_id', Number(userId));
  if (error) throw error;
  return (data || []).map(rowToComment);
}

async function create({ postId, userId, body }) {
  const { data, error } = await supabase
    .from('comments')
    .insert({
      post_id: Number(postId),
      user_id: Number(userId),
      body: String(body || '').trim()
    })
    .select('*')
    .single();
  if (error) throw error;
  return rowToComment(data);
}

async function remove(id) {
  const { error } = await supabase.from('comments').delete().eq('id', Number(id));
  if (error) throw error;
}

export { all, findByPost, findByUser, create, remove };
