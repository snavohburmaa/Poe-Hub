insert into storage.buckets (id, name, public)
values ('post-photos', 'post-photos', true)
on conflict (id) do update set public = excluded.public;

update public.posts
   set photo = null
 where photo is not null
   and photo like '/uploads/%';
