-- Run after 20261215_community_feed.sql. Every new submission needs admin review.
begin;
create table if not exists public.nexus_media (
 id uuid primary key default gen_random_uuid(),owner_id uuid not null references auth.users(id) on delete cascade,
 purpose text not null check(purpose in ('avatar','post')),data text not null check(char_length(data) between 20 and 699052 and data ~ '^[A-Za-z0-9+/]*={0,2}$'),
 status text not null default 'pending' check(status in ('pending','approved','rejected')),created_at timestamptz not null default now(),reviewed_at timestamptz
);
create index if not exists nexus_media_owner on public.nexus_media(owner_id,purpose,created_at desc);
create index if not exists nexus_media_review on public.nexus_media(status,created_at,id);
alter table public.nexus_media enable row level security;
-- No direct table reads or writes: tightly scoped functions are the only access.
revoke all on public.nexus_media from anon,authenticated;
alter table public.nexus_feed_posts add column if not exists image_id uuid references public.nexus_media(id) on delete set null;
alter table public.nexus_feed_posts add column if not exists status text not null default 'pending' check(status in ('pending','approved','rejected'));
alter table public.nexus_feed_comments add column if not exists status text not null default 'pending' check(status in ('pending','approved','rejected'));
create index if not exists nexus_posts_moderation on public.nexus_feed_posts(status,created_at,id);
create index if not exists nexus_comments_moderation on public.nexus_feed_comments(status,created_at,id);

create or replace function public.nexus_feed_stamp() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if not public.nexus_feed_verified() then raise exception 'Verified account required' using errcode='42501';end if;
 perform pg_advisory_xact_lock(hashtextextended(auth.uid()::text,0));
 if tg_table_name='nexus_feed_posts' then
  if (select count(*) from public.nexus_feed_posts where author_id=auth.uid() and created_at>now()-interval '5 minutes')>=5 then raise exception 'Please wait before posting' using errcode='P0001';end if;
  if new.image_id is not null and not exists(select 1 from public.nexus_media m where m.id=new.image_id and m.owner_id=auth.uid() and m.purpose='post' and m.status<>'rejected') then raise exception 'Invalid picture attachment' using errcode='42501';end if;
 else
  if (select count(*) from public.nexus_feed_comments where author_id=auth.uid() and created_at>now()-interval '1 minute')>=20 then raise exception 'Please wait before commenting' using errcode='P0001';end if;
  if not exists(select 1 from public.nexus_feed_posts p where p.id=new.post_id and p.status='approved') then raise exception 'Comments require an approved post' using errcode='42501';end if;
 end if;
 new.id:=gen_random_uuid();new.author_id:=auth.uid();new.author_name:=coalesce(nullif(left(btrim(auth.jwt()->'user_metadata'->>'display_name'),60),''),'Player');new.created_at:=now();new.content:=btrim(new.content);new.status:='pending';return new;
end $$;
drop policy if exists nexus_posts_read on public.nexus_feed_posts;
create policy nexus_posts_read on public.nexus_feed_posts for select to anon,authenticated using(status='approved' or author_id=(select auth.uid()) or case when auth.uid() is not null then public.nexus_feed_admin() else false end);
drop policy if exists nexus_comments_read on public.nexus_feed_comments;
create policy nexus_comments_read on public.nexus_feed_comments for select to anon,authenticated using((status='approved' and exists(select 1 from public.nexus_feed_posts p where p.id=post_id and p.status='approved')) or author_id=(select auth.uid()) or case when auth.uid() is not null then public.nexus_feed_admin() else false end);

create or replace function public.nexus_avatar(p_owner uuid) returns uuid language sql stable security definer set search_path='' as $$
 select id from public.nexus_media where owner_id=p_owner and purpose='avatar' and status='approved' order by created_at desc,id desc limit 1;
$$;
create or replace function public.nexus_media_upload(p_purpose text,p_data text) returns jsonb language plpgsql security definer set search_path='' as $$
declare result uuid;raw bytea;
begin
 if not public.nexus_feed_verified() then raise exception 'Verified account required' using errcode='42501';end if;
 if p_purpose is null or p_purpose not in ('avatar','post') or p_data is null or char_length(p_data)>699052 then raise exception 'Invalid picture';end if;
 raw:=decode(p_data,'base64');
 if octet_length(raw)>524288 or octet_length(raw)<20 or substring(raw from 1 for 2)<>decode('ffd8','hex') or substring(raw from octet_length(raw)-1 for 2)<>decode('ffd9','hex') then raise exception 'Invalid JPEG';end if;
 perform pg_advisory_xact_lock(hashtextextended(auth.uid()::text,0));
 if (select count(*) from public.nexus_media where owner_id=auth.uid() and created_at>now()-interval '10 minutes')>=5 then raise exception 'Upload limit reached' using errcode='P0001';end if;
 insert into public.nexus_media(owner_id,purpose,data) values(auth.uid(),p_purpose,p_data) returning id into result;
 return jsonb_build_object('id',result,'status','pending');
end $$;
create or replace function public.nexus_media_read(p_id uuid) returns table(data text) language sql stable security definer set search_path='' as $$
 select m.data from public.nexus_media m where m.id=p_id and (
  (m.status='approved' and (m.purpose='avatar' or exists(select 1 from public.nexus_feed_posts p where p.image_id=m.id and p.status='approved')))
  or case when auth.uid() is null then false else public.nexus_feed_verified() and (m.owner_id=auth.uid() or public.nexus_feed_admin()) end
 );
$$;
create or replace function public.nexus_media_profile() returns jsonb language plpgsql stable security definer set search_path='' as $$
begin
 if not public.nexus_feed_verified() then raise exception 'Verified account required' using errcode='42501';end if;
 return jsonb_build_object('avatarId',public.nexus_avatar(auth.uid()),'submissions',coalesce((select jsonb_agg(to_jsonb(t)) from (select id,status,created_at from public.nexus_media where owner_id=auth.uid() and purpose='avatar' order by created_at desc,id desc limit 5)t),'[]'::jsonb));
end $$;
create or replace function public.nexus_moderation_queue(p_status text default 'pending') returns jsonb language plpgsql stable security definer set search_path='' as $$
begin
 if not public.nexus_feed_admin() then raise exception 'Admin required' using errcode='42501';end if;
 if p_status is null or p_status not in ('pending','approved','rejected') then raise exception 'Invalid status';end if;
 return coalesce((select jsonb_agg(to_jsonb(t) order by t.created_at desc,t.id desc) from (
 select * from (
  select 'image'::text kind,id,case when purpose='avatar' then 'Profile picture' else 'Post picture' end content,created_at,id image_id from public.nexus_media where status=p_status
  union all select 'post',id,content,created_at,image_id from public.nexus_feed_posts where status=p_status
  union all select 'comment',id,content,created_at,null::uuid from public.nexus_feed_comments where status=p_status
 ) q order by created_at desc,id desc limit 30)t),'[]'::jsonb);
end $$;
create or replace function public.nexus_moderation_review(p_kind text,p_id uuid,p_status text) returns jsonb language plpgsql security definer set search_path='' as $$
declare affected integer;
begin
 if not public.nexus_feed_admin() then raise exception 'Admin required' using errcode='42501';end if;
 if p_status is null or p_status not in ('approved','rejected') then raise exception 'Invalid decision';end if;
 if p_kind='image' then update public.nexus_media set status=p_status,reviewed_at=now() where id=p_id;
 elsif p_kind='post' then
  if p_status='approved' and exists(select 1 from public.nexus_feed_posts p join public.nexus_media m on m.id=p.image_id where p.id=p_id and m.status<>'approved') then raise exception 'Review the attached picture first';end if;
  update public.nexus_feed_posts set status=p_status where id=p_id;
 elsif p_kind='comment' then update public.nexus_feed_comments set status=p_status where id=p_id;
 else raise exception 'Invalid item';end if;
 get diagnostics affected=row_count;if affected=0 then raise exception 'Item not found';end if;
 return jsonb_build_object('id',p_id,'status',p_status);
end $$;

drop function if exists public.nexus_feed_page(text,text,timestamptz,uuid,uuid,integer);
create function public.nexus_feed_page(p_game text default null,p_kind text default null,p_before timestamptz default null,p_before_id uuid default null,p_post uuid default null,p_limit integer default 21)
returns table(id uuid,author_id uuid,author_name text,kind text,game text,content text,created_at timestamptz,like_count bigint,comment_count bigint,liked boolean,can_delete boolean,status text,image_id uuid,image_status text,avatar_id uuid)
language sql stable security definer set search_path='' as $$
 select p.id,p.author_id,p.author_name,p.kind,p.game,p.content,p.created_at,
 (select count(*) from public.nexus_feed_likes l where l.post_id=p.id),(select count(*) from public.nexus_feed_comments c where c.post_id=p.id and c.status='approved'),
 exists(select 1 from public.nexus_feed_likes l where l.post_id=p.id and l.user_id=auth.uid()),
 case when auth.uid() is null then false else public.nexus_feed_verified() and (p.author_id=auth.uid() or public.nexus_feed_admin()) end,
 p.status,p.image_id,m.status,public.nexus_avatar(p.author_id)
 from public.nexus_feed_posts p left join public.nexus_media m on m.id=p.image_id
 where (p.status='approved' or case when auth.uid() is null then false else public.nexus_feed_verified() and (p.author_id=auth.uid() or public.nexus_feed_admin()) end)
 and(p_game is null or p.game=p_game)and(p_kind is null or p.kind=p_kind)and(p_post is null or p.id=p_post)and(p_before is null or(p.created_at,p.id)<(p_before,p_before_id))
 order by p.created_at desc,p.id desc limit least(greatest(p_limit,1),31);
$$;
drop function if exists public.nexus_feed_comments_page(uuid,timestamptz,uuid,integer);
create function public.nexus_feed_comments_page(p_post uuid,p_after timestamptz default null,p_after_id uuid default null,p_limit integer default 11)
returns table(id uuid,post_id uuid,author_id uuid,author_name text,content text,created_at timestamptz,can_delete boolean,status text,avatar_id uuid)
language sql stable security definer set search_path='' as $$
 select c.id,c.post_id,c.author_id,c.author_name,c.content,c.created_at,case when auth.uid() is null then false else public.nexus_feed_verified() and(c.author_id=auth.uid() or public.nexus_feed_admin()) end,c.status,public.nexus_avatar(c.author_id)
 from public.nexus_feed_comments c join public.nexus_feed_posts p on p.id=c.post_id where c.post_id=p_post
 and (p.status='approved' and c.status='approved' or case when auth.uid() is null then false else public.nexus_feed_verified() and(c.author_id=auth.uid() or public.nexus_feed_admin()) end)
 and(p_after is null or(c.created_at,c.id)>(p_after,p_after_id))order by c.created_at,c.id limit least(greatest(p_limit,1),21);
$$;
revoke all on function public.nexus_avatar(uuid),public.nexus_media_upload(text,text),public.nexus_media_read(uuid),public.nexus_media_profile(),public.nexus_moderation_queue(text),public.nexus_moderation_review(text,uuid,text),public.nexus_feed_page(text,text,timestamptz,uuid,uuid,integer),public.nexus_feed_comments_page(uuid,timestamptz,uuid,integer) from public,anon,authenticated;
grant execute on function public.nexus_media_read(uuid),public.nexus_feed_page(text,text,timestamptz,uuid,uuid,integer),public.nexus_feed_comments_page(uuid,timestamptz,uuid,integer) to anon,authenticated;
grant execute on function public.nexus_media_upload(text,text),public.nexus_media_profile(),public.nexus_moderation_queue(text),public.nexus_moderation_review(text,uuid,text) to authenticated;
notify pgrst,'reload schema';
commit;
