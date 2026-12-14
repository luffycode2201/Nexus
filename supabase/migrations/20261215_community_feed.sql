-- Nexus community feed. Creates only namespaced feed objects, never auth users.
begin;
create table if not exists public.nexus_feed_posts (
  id uuid primary key default gen_random_uuid(),
  author_id uuid not null references auth.users(id) on delete cascade,
  author_name text not null check (char_length(author_name) between 1 and 60),
  kind text not null check (kind in ('improvement','suggestion')),
  game text not null check (game in ('general','bgmi','codm','freefire','valorant','codpc','pubgpc')),
  content text not null check (char_length(btrim(content)) between 5 and 2000 and content ~ '[^[:space:]]'),
  created_at timestamptz not null default now()
);
create table if not exists public.nexus_feed_comments (
  id uuid primary key default gen_random_uuid(),
  post_id uuid not null references public.nexus_feed_posts(id) on delete cascade,
  author_id uuid not null references auth.users(id) on delete cascade,
  author_name text not null check (char_length(author_name) between 1 and 60),
  content text not null check (char_length(btrim(content)) between 1 and 800 and content ~ '[^[:space:]]'),
  created_at timestamptz not null default now()
);
create table if not exists public.nexus_feed_likes (
  post_id uuid not null references public.nexus_feed_posts(id) on delete cascade,
  user_id uuid not null references auth.users(id) on delete cascade,
  created_at timestamptz not null default now(),
  primary key (post_id,user_id)
);
create index if not exists nexus_feed_posts_newest on public.nexus_feed_posts(created_at desc,id desc);
create index if not exists nexus_feed_posts_author on public.nexus_feed_posts(author_id,created_at desc);
create index if not exists nexus_feed_comments_post on public.nexus_feed_comments(post_id,created_at,id);
create index if not exists nexus_feed_comments_author on public.nexus_feed_comments(author_id,created_at desc);
create index if not exists nexus_feed_likes_user on public.nexus_feed_likes(user_id);

create or replace function public.nexus_feed_verified() returns boolean
language sql stable security definer set search_path=''
as $$ select exists(select 1 from auth.users u where u.id=auth.uid() and u.email_confirmed_at is not null
  and not coalesce(u.is_anonymous,false) and (u.banned_until is null or u.banned_until<=now())); $$;
create or replace function public.nexus_feed_admin() returns boolean
language sql stable security definer set search_path=''
as $$ select exists(select 1 from auth.users u where u.id=auth.uid() and lower(u.email)='nithinkochutharayil@gmail.com'
  and u.email_confirmed_at is not null and not coalesce(u.is_anonymous,false) and not coalesce(u.is_sso_user,false)
  and (u.banned_until is null or u.banned_until<=now())); $$;
revoke all on function public.nexus_feed_verified(),public.nexus_feed_admin() from public,anon;
grant execute on function public.nexus_feed_verified(),public.nexus_feed_admin() to authenticated;

-- The database derives attribution and timestamps; supplied IDs/names are ignored.
create or replace function public.nexus_feed_stamp() returns trigger
language plpgsql security definer set search_path=''
as $$
begin
  if not public.nexus_feed_verified() then raise exception 'Verified sign-in required' using errcode='42501'; end if;
  perform pg_advisory_xact_lock(hashtextextended(auth.uid()::text,0));
  if tg_table_name='nexus_feed_posts' and
    (select count(*) from public.nexus_feed_posts where author_id=auth.uid() and created_at>now()-interval '5 minutes')>=5 then
    raise exception 'Please wait before posting again' using errcode='P0001';
  elsif tg_table_name='nexus_feed_comments' and
    (select count(*) from public.nexus_feed_comments where author_id=auth.uid() and created_at>now()-interval '1 minute')>=20 then
    raise exception 'Please wait before commenting again' using errcode='P0001';
  end if;
  new.id:=gen_random_uuid();
  new.author_id:=auth.uid();
  new.author_name:=coalesce(nullif(left(btrim(auth.jwt()->'user_metadata'->>'display_name'),60),''),'Player');
  new.created_at:=now();
  new.content:=btrim(new.content);
  return new;
end $$;
revoke all on function public.nexus_feed_stamp() from public,anon,authenticated;
drop trigger if exists nexus_feed_posts_stamp on public.nexus_feed_posts;
create trigger nexus_feed_posts_stamp before insert on public.nexus_feed_posts for each row execute function public.nexus_feed_stamp();
drop trigger if exists nexus_feed_comments_stamp on public.nexus_feed_comments;
create trigger nexus_feed_comments_stamp before insert on public.nexus_feed_comments for each row execute function public.nexus_feed_stamp();

alter table public.nexus_feed_posts enable row level security;
alter table public.nexus_feed_comments enable row level security;
alter table public.nexus_feed_likes enable row level security;
revoke all on public.nexus_feed_posts,public.nexus_feed_comments,public.nexus_feed_likes from anon,authenticated;
grant select on public.nexus_feed_posts,public.nexus_feed_comments to anon,authenticated;
grant insert,delete on public.nexus_feed_posts,public.nexus_feed_comments to authenticated;
grant select,insert,delete on public.nexus_feed_likes to authenticated;
drop policy if exists nexus_posts_read on public.nexus_feed_posts;
create policy nexus_posts_read on public.nexus_feed_posts for select to anon,authenticated using(true);
drop policy if exists nexus_posts_write on public.nexus_feed_posts;
create policy nexus_posts_write on public.nexus_feed_posts for insert to authenticated with check(author_id=(select auth.uid()) and (select public.nexus_feed_verified()));
drop policy if exists nexus_posts_delete on public.nexus_feed_posts;
create policy nexus_posts_delete on public.nexus_feed_posts for delete to authenticated using((select public.nexus_feed_verified()) and (author_id=(select auth.uid()) or (select public.nexus_feed_admin())));
drop policy if exists nexus_comments_read on public.nexus_feed_comments;
create policy nexus_comments_read on public.nexus_feed_comments for select to anon,authenticated using(true);
drop policy if exists nexus_comments_write on public.nexus_feed_comments;
create policy nexus_comments_write on public.nexus_feed_comments for insert to authenticated with check(author_id=(select auth.uid()) and (select public.nexus_feed_verified()));
drop policy if exists nexus_comments_delete on public.nexus_feed_comments;
create policy nexus_comments_delete on public.nexus_feed_comments for delete to authenticated using((select public.nexus_feed_verified()) and (author_id=(select auth.uid()) or (select public.nexus_feed_admin())));
drop policy if exists nexus_likes_read on public.nexus_feed_likes;
create policy nexus_likes_read on public.nexus_feed_likes for select to authenticated using(user_id=(select auth.uid()));
drop policy if exists nexus_likes_write on public.nexus_feed_likes;
create policy nexus_likes_write on public.nexus_feed_likes for insert to authenticated with check(user_id=(select auth.uid()) and (select public.nexus_feed_verified()));
drop policy if exists nexus_likes_delete on public.nexus_feed_likes;
create policy nexus_likes_delete on public.nexus_feed_likes for delete to authenticated using(user_id=(select auth.uid()) and (select public.nexus_feed_verified()));

-- Aggregates expose counts, never the identities of other users who liked a post.
create or replace function public.nexus_feed_page(
  p_game text default null,p_kind text default null,p_before timestamptz default null,
  p_before_id uuid default null,p_post uuid default null,p_limit integer default 21
) returns table(id uuid,author_id uuid,author_name text,kind text,game text,content text,created_at timestamptz,
  like_count bigint,comment_count bigint,liked boolean,can_delete boolean)
language sql stable security definer set search_path=''
as $$
  select p.id,p.author_id,p.author_name,p.kind,p.game,p.content,p.created_at,
    (select count(*) from public.nexus_feed_likes l where l.post_id=p.id),
    (select count(*) from public.nexus_feed_comments c where c.post_id=p.id),
    exists(select 1 from public.nexus_feed_likes l where l.post_id=p.id and l.user_id=auth.uid()),
    case when auth.uid() is null then false else public.nexus_feed_verified() and (p.author_id=auth.uid() or public.nexus_feed_admin()) end
  from public.nexus_feed_posts p
  where (p_game is null or p.game=p_game) and (p_kind is null or p.kind=p_kind) and (p_post is null or p.id=p_post)
    and (p_before is null or (p.created_at,p.id)<(p_before,p_before_id))
  order by p.created_at desc,p.id desc limit least(greatest(p_limit,1),31);
$$;
create or replace function public.nexus_feed_comments_page(
  p_post uuid,p_after timestamptz default null,p_after_id uuid default null,p_limit integer default 11
) returns table(id uuid,post_id uuid,author_id uuid,author_name text,content text,created_at timestamptz,can_delete boolean)
language sql stable security definer set search_path=''
as $$
  select c.id,c.post_id,c.author_id,c.author_name,c.content,c.created_at,
    case when auth.uid() is null then false else public.nexus_feed_verified() and (c.author_id=auth.uid() or public.nexus_feed_admin()) end
  from public.nexus_feed_comments c where c.post_id=p_post
    and (p_after is null or (c.created_at,c.id)>(p_after,p_after_id))
  order by c.created_at,c.id limit least(greatest(p_limit,1),21);
$$;
revoke all on function public.nexus_feed_page(text,text,timestamptz,uuid,uuid,integer),public.nexus_feed_comments_page(uuid,timestamptz,uuid,integer) from public;
grant execute on function public.nexus_feed_page(text,text,timestamptz,uuid,uuid,integer),public.nexus_feed_comments_page(uuid,timestamptz,uuid,integer) to anon,authenticated;
notify pgrst,'reload schema';
commit;
