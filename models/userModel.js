import bcrypt from 'bcryptjs';
import { supabase } from '@/utils/supabase';

function rowToUser(row) {
  if (!row) return null;
  return {
    id: row.id,
    username: row.username,
    email: row.email,
    password: row.password,
    bio: row.bio,
    avatarColor: row.avatar_color,
    createdAt: row.created_at
  };
}

async function all() {
  const { data, error } = await supabase.from('users').select('*');
  if (error) throw error;
  return (data || []).map(rowToUser);
}

async function findById(id) {
  const { data, error } = await supabase
    .from('users').select('*').eq('id', Number(id)).maybeSingle();
  if (error) throw error;
  return rowToUser(data);
}

async function findByUsername(username) {
  const { data, error } = await supabase
    .from('users').select('*').ilike('username', String(username)).maybeSingle();
  if (error) throw error;
  return rowToUser(data);
}

async function create({ username, email, password }) {
  const hash = bcrypt.hashSync(password, 10);
  const { data, error } = await supabase
    .from('users')
    .insert({
      username,
      email,
      password: hash,
      bio: 'New roach in the colony.',
      avatar_color: pickColor(username)
    })
    .select('*')
    .single();
  if (error) throw error;
  return rowToUser(data);
}

async function verify(username, password) {
  const user = await findByUsername(username);
  if (!user) return null;
  return bcrypt.compareSync(password, user.password) ? user : null;
}

function publicView(user) {
  if (!user) return null;
  const { password, email, ...rest } = user;
  return rest;
}

function displayName(user) {
  if (!user) return '???';
  const u = String(user.username || '');
  const at = u.indexOf('@');
  return at > 0 ? u.slice(0, at) : u;
}

function pickColor(seed) {
  const palette = ['#ff9000', '#ffb347', '#ff6a00', '#ffd166', '#ff7849', '#f9a826'];
  let h = 0;
  for (const c of String(seed)) h = (h * 31 + c.charCodeAt(0)) >>> 0;
  return palette[h % palette.length];
}

export { all, findById, findByUsername, create, verify, publicView, displayName };
