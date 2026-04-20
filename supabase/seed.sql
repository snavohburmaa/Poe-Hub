-- Seed data migrated from data/*.json snapshots.
-- Safe to re-run: uses on conflict do nothing, then realigns the id sequences.

insert into public.users (id, username, email, password, bio, avatar_color, created_at) values
  (1, 'testroach', 'test@test.com',   '$2a$10$hdIREnQ3k3tkifWtG1C8gOxhxMQTL0kQ.6ioqAr47PRbQgLwob4UC', 'New roach in the colony.', '#ffb347', '2026-04-16T03:05:19.195Z'),
  (2, 'test',      'test@gmail.com',  '$2a$10$avc.pLGJmZnm6BkRYFuEw.yywxpkJqz0yuK91l0BJz/bd6bF5PM66', 'New roach in the colony.', '#ff7849', '2026-04-16T03:06:56.776Z'),
  (3, 'test2',     'test2@gmail.com', '$2a$10$F0MtKY8qRqYjvvWZexma6uNKYzLaDchSyQml84bom3spStsX7/c6C', 'New roach in the colony.', '#ff9000', '2026-04-16T03:08:22.235Z')
on conflict (id) do nothing;

insert into public.posts (id, user_id, title, body, species, photo, created_at) values
  (1, 2, '', 'ok', '', '/uploads/1776308856204-251781774-cockroach.jpeg', '2026-04-16T03:07:36.206Z')
on conflict (id) do nothing;

insert into public.post_likes (post_id, user_id) values
  (1, 2),
  (1, 3)
on conflict do nothing;

insert into public.comments (id, post_id, user_id, body, created_at) values
  (1, 1, 2, 'poe hubb', '2026-04-16T03:07:52.951Z'),
  (2, 1, 3, 'hoke tr',  '2026-04-16T03:08:30.315Z')
on conflict (id) do nothing;

insert into public.notifications (id, user_id, actor_id, type, post_id, message, read, created_at) values
  (1, 2, 3, 'like',    1, 'test2 liked your post',        true, '2026-04-16T03:08:25.980Z'),
  (2, 2, 3, 'comment', 1, 'test2 commented on your post', true, '2026-04-16T03:08:30.316Z'),
  (3, 2, 3, 'like',    1, 'test2 liked your post',        true, '2026-04-16T03:11:10.072Z')
on conflict (id) do nothing;

-- Advance identity sequences past the manually inserted ids.
select setval(pg_get_serial_sequence('public.users',         'id'), coalesce((select max(id) from public.users),         1));
select setval(pg_get_serial_sequence('public.posts',         'id'), coalesce((select max(id) from public.posts),         1));
select setval(pg_get_serial_sequence('public.comments',      'id'), coalesce((select max(id) from public.comments),      1));
select setval(pg_get_serial_sequence('public.notifications', 'id'), coalesce((select max(id) from public.notifications), 1));
