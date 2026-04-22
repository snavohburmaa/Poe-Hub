import { supabase } from '@/utils/supabase';

const SELECT_WITH_RELATIONS = `
  id, user_id, title, body, species, photo, created_at,
  post_likes ( user_id ),
  comments ( count )
`;

function rowToPost(row) {
  if (!row) return null;
  const likes = Array.isArray(row.post_likes) ? row.post_likes.map(l => l.user_id) : [];
  const commentCount = Array.isArray(row.comments) && row.comments[0]
    ? Number(row.comments[0].count) || 0
    : 0;
  return {
    id: row.id,
    userId: row.user_id,
    title: row.title || '',
    body: row.body || '',
    species: row.species || '',
    photo: row.photo || null,
    likes,
    commentCount,
    createdAt: row.created_at
  };
}

// all posts, newest first (with likes + comment count)
async function all() {
  const { data, error } = await supabase
    .from('posts').select(SELECT_WITH_RELATIONS)
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data || []).map(rowToPost);
}

// one post by id
async function findById(id) {
  const { data, error } = await supabase
    .from('posts').select(SELECT_WITH_RELATIONS)
    .eq('id', Number(id)).maybeSingle();
  if (error) throw error;
  return rowToPost(data);
}

// all posts by one author (for profile page)
async function findByUser(userId) {
  const { data, error } = await supabase
    .from('posts').select(SELECT_WITH_RELATIONS)
    .eq('user_id', Number(userId))
    .order('created_at', { ascending: false });
  if (error) throw error;
  return (data || []).map(rowToPost);
}

// insert a new post
async function create({ userId, title, body, species, photo }) {
  const { data, error } = await supabase
    .from('posts')
    .insert({
      user_id: Number(userId),
      title: String(title || '').trim(),
      body:  String(body  || '').trim(),
      species: String(species || '').trim(),
      photo: photo || null
    })
    .select(SELECT_WITH_RELATIONS)
    .single();
  if (error) throw error;
  return rowToPost(data);
}

// edit an existing post (partial fields)
async function update(id, patch) {
  const dbPatch = {};
  if ('title'   in patch) dbPatch.title   = patch.title;
  if ('body'    in patch) dbPatch.body    = patch.body;
  if ('species' in patch) dbPatch.species = patch.species;
  if ('photo'   in patch) dbPatch.photo   = patch.photo;
  const { data, error } = await supabase
    .from('posts').update(dbPatch).eq('id', Number(id))
    .select(SELECT_WITH_RELATIONS).maybeSingle();
  if (error) throw error;
  return rowToPost(data);
}

// delete a post by id
async function remove(id) {
  const { error } = await supabase.from('posts').delete().eq('id', Number(id));
  if (error) throw error;
}

// like if not liked, unlike if already liked
async function toggleLike(postId, userId) {
  const pid = Number(postId);
  const uid = Number(userId);

  const { data: existing, error: findErr } = await supabase
    .from('post_likes').select('user_id')
    .eq('post_id', pid).eq('user_id', uid).maybeSingle();
  if (findErr) throw findErr;

  if (existing) {
    const { error } = await supabase
      .from('post_likes').delete().eq('post_id', pid).eq('user_id', uid);
    if (error) throw error;
  } else {
    const { error } = await supabase
      .from('post_likes').insert({ post_id: pid, user_id: uid });
    if (error) throw error;
  }

  return findById(pid);
}

// No-op: comment count is derived from the comments table via a nested select.
// Left as a callable for backward compatibility with existing API routes.
async function bumpCommentCount() {}

// home feed: score + sort posts by engagement, recency, photo boost, affinity
async function rankedFeed(opts = {}) {
  const interacted = opts.interactedPostIds || new Set();
  const now = Date.now();
  const posts = await all();

  return posts
    .map(p => {
      const ageHours = Math.max(0, (now - new Date(p.createdAt).getTime()) / 3_600_000);
      const likes = (p.likes || []).length;
      const comments = p.commentCount || 0;

      const engagement   = likes * 1 + comments * 4 + 1;
      const timeDecay    = 1 / Math.pow(ageHours + 2, 1.8);
      const contentBoost = p.photo ? 1.4 : 1.0;
      const affinity     = interacted.has(p.id) ? 1.5 : 1.0;
      const freshness    = ageHours < 1 ? 1.5 : 1.0;

      const score = engagement * timeDecay * contentBoost * affinity * freshness;
      return { ...p, _score: score, _ageHours: ageHours };
    })
    .sort((a, b) => b._score - a._score);
}

export {
  all, findById, findByUser, create, update, remove,
  toggleLike, bumpCommentCount, rankedFeed
};
