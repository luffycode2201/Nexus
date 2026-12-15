-- Usernames and private friend requests. Does not change Auth settings or admin access.
create table public.nexus_player_profiles (
  user_id uuid primary key references auth.users(id) on delete cascade,
  username text not null unique check(username ~ '^[a-z][a-z0-9_]{2,19}$'),
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index nexus_profiles_prefix on public.nexus_player_profiles(username text_pattern_ops);
create table public.nexus_friendships (
  id uuid primary key default gen_random_uuid(),
  requester_id uuid not null references public.nexus_player_profiles(user_id) on delete cascade,
  recipient_id uuid not null references public.nexus_player_profiles(user_id) on delete cascade,
  status text not null default 'pending' check(status in ('pending','accepted','declined','cancelled')),
  requested_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  check(requester_id<>recipient_id)
);
create unique index nexus_friendships_pair on public.nexus_friendships(least(requester_id,recipient_id),greatest(requester_id,recipient_id));
create index nexus_friendships_incoming on public.nexus_friendships(recipient_id,status,updated_at desc,id desc);
create index nexus_friendships_outgoing on public.nexus_friendships(requester_id,status,updated_at desc,id desc);
create index nexus_friendships_send_limit on public.nexus_friendships(requester_id,requested_at);
alter table public.nexus_player_profiles enable row level security;
alter table public.nexus_friendships enable row level security;
revoke all on public.nexus_player_profiles,public.nexus_friendships from public,anon,authenticated;
grant select on public.nexus_player_profiles,public.nexus_friendships to authenticated;
create policy nexus_profile_own_read on public.nexus_player_profiles for select to authenticated using(user_id=(select auth.uid()));
create policy nexus_friendships_participant_read on public.nexus_friendships for select to authenticated using(requester_id=(select auth.uid()) or recipient_id=(select auth.uid()));

create or replace function nexus_private.social_actor() returns uuid
language plpgsql stable security definer set search_path='' as $$
declare actor uuid:=auth.uid();
begin
  if not exists(select 1 from auth.users u where u.id=actor and u.email_confirmed_at is not null
    and not coalesce(u.is_anonymous,false) and (u.banned_until is null or u.banned_until<=now())) then
    raise exception 'Sign in to use friends' using errcode='42501';
  end if;
  return actor;
end $$;

create or replace function nexus_private.social_profile(p_username text) returns jsonb
language plpgsql security definer set search_path='' as $$
declare actor uuid:=nexus_private.social_actor();handle text:=lower(btrim(p_username));
begin
  if handle is null or handle !~ '^[a-z][a-z0-9_]{2,19}$' then raise exception 'Use 3-20 letters, numbers or underscores, starting with a letter' using errcode='22023';end if;
  if handle in ('admin','administrator','nexus','support','moderator','system') and not public.nexus_feed_admin() then raise exception 'That username is reserved' using errcode='22023';end if;
  insert into public.nexus_player_profiles(user_id,username) values(actor,handle)
    on conflict(user_id) do update set username=excluded.username,updated_at=now();
  return jsonb_build_object('username',handle);
end $$;

create or replace function nexus_private.social_view(p_kind text default 'all',p_before timestamptz default null,p_before_id uuid default null) returns jsonb
language plpgsql stable security definer set search_path='' as $$
declare actor uuid:=nexus_private.social_actor();result jsonb;category text;items jsonb;
begin
  if p_kind is null or p_kind not in ('all','profile','incoming','outgoing','friends') then raise exception 'Invalid friends list' using errcode='22023';end if;
  result=jsonb_build_object('profile',jsonb_build_object('username',(select username from public.nexus_player_profiles where user_id=actor)));
  foreach category in array array['incoming','outgoing','friends'] loop
    if p_kind not in ('all',category) then continue;end if;
    select coalesce(jsonb_agg(to_jsonb(page)),'[]'::jsonb) into items from (
      select f.id,peer.user_id,peer.username,public.nexus_avatar(peer.user_id) as avatar_id,f.status,f.updated_at
      from public.nexus_friendships f
      join public.nexus_player_profiles peer on peer.user_id=case when f.requester_id=actor then f.recipient_id else f.requester_id end
      join auth.users u on u.id=peer.user_id and not coalesce(u.is_anonymous,false) and (u.banned_until is null or u.banned_until<=now())
      where ((category='incoming' and f.recipient_id=actor and f.status='pending')
        or (category='outgoing' and f.requester_id=actor and f.status='pending')
        or (category='friends' and (f.requester_id=actor or f.recipient_id=actor) and f.status='accepted'))
        and (p_before is null or (f.updated_at,f.id)<(p_before,p_before_id))
      order by f.updated_at desc,f.id desc limit 21
    ) page;
    result=result||jsonb_build_object(category,items);
  end loop;
  return result;
end $$;

create or replace function nexus_private.social_search(p_query text) returns jsonb
language plpgsql stable security definer set search_path='' as $$
declare actor uuid:=nexus_private.social_actor();term text:=lower(btrim(p_query));result jsonb;
begin
  if term is null or term !~ '^[a-z][a-z0-9_]{2,19}$' then raise exception 'Search with at least 3 username characters' using errcode='22023';end if;
  select coalesce(jsonb_agg(to_jsonb(matches)),'[]'::jsonb) into result from (
    select p.user_id,p.username,public.nexus_avatar(p.user_id) as avatar_id,f.id as request_id,
      case when f.status='accepted' then 'friend' when f.status='pending' and f.requester_id=actor then 'outgoing'
        when f.status='pending' then 'incoming' else 'none' end as relationship
    from public.nexus_player_profiles p join auth.users u on u.id=p.user_id
    left join public.nexus_friendships f on least(f.requester_id,f.recipient_id)=least(actor,p.user_id) and greatest(f.requester_id,f.recipient_id)=greatest(actor,p.user_id)
    where p.user_id<>actor and p.username like replace(term,'_',E'\\_')||'%' escape E'\\'
      and not coalesce(u.is_anonymous,false) and (u.banned_until is null or u.banned_until<=now())
    order by p.username limit 12
  ) matches;
  return result;
end $$;

create or replace function nexus_private.social_action(p_action text,p_username text default null,p_request uuid default null) returns jsonb
language plpgsql security definer set search_path='' as $$
declare actor uuid:=nexus_private.social_actor();target uuid;existing public.nexus_friendships%rowtype;
begin
  if p_action is null or p_action not in ('request','accept','decline','cancel','remove') then raise exception 'Invalid friend action' using errcode='22023';end if;
  perform pg_advisory_xact_lock(hashtextextended('nexus-social:'||actor::text,0));
  if not exists(select 1 from public.nexus_player_profiles where user_id=actor) then raise exception 'Choose your username first' using errcode='22023';end if;
  if p_action='request' then
    select p.user_id into target from public.nexus_player_profiles p join auth.users u on u.id=p.user_id
      where p.username=lower(btrim(p_username)) and not coalesce(u.is_anonymous,false) and (u.banned_until is null or u.banned_until<=now());
    if target is null then raise exception 'Player not found' using errcode='22023';end if;
    if target=actor then raise exception 'You cannot add yourself' using errcode='22023';end if;
    perform pg_advisory_xact_lock(hashtextextended('nexus-pair:'||least(actor,target)::text||greatest(actor,target)::text,0));
    select * into existing from public.nexus_friendships where least(requester_id,recipient_id)=least(actor,target) and greatest(requester_id,recipient_id)=greatest(actor,target) for update;
    if existing.status='accepted' then return jsonb_build_object('message','You are already friends.');end if;
    if existing.status='pending' then return jsonb_build_object('message',case when existing.requester_id=actor then 'Friend request already sent.' else 'This player has already invited you. Accept their incoming request.' end);end if;
    if existing.status='declined' and existing.updated_at>now()-interval '1 day' then raise exception 'Please wait a day before requesting this player again' using errcode='P0001';end if;
    if existing.status='cancelled' and existing.updated_at>now()-interval '1 minute' then raise exception 'Please wait a minute before requesting this player again' using errcode='P0001';end if;
    perform pg_advisory_xact_lock(hashtextextended('nexus-inbox:'||target::text,0));
    if (select count(*) from public.nexus_friendships where requester_id=actor and requested_at>now()-interval '1 hour')>=20 then raise exception 'Friend request limit reached. Try again later' using errcode='P0001';end if;
    if (select count(*) from public.nexus_friendships where recipient_id=target and status='pending')>=50 then raise exception 'This player has too many pending requests. Try later' using errcode='P0001';end if;
    if existing.id is null then insert into public.nexus_friendships(requester_id,recipient_id) values(actor,target);
    else update public.nexus_friendships set requester_id=actor,recipient_id=target,status='pending',requested_at=now(),updated_at=now() where id=existing.id;end if;
    return jsonb_build_object('message','Friend request sent.');
  end if;
  select * into existing from public.nexus_friendships where id=p_request and (requester_id=actor or recipient_id=actor) for update;
  if existing.id is null then raise exception 'Friend request not found' using errcode='42501';end if;
  if p_action in ('accept','decline') and (existing.recipient_id<>actor or existing.status<>'pending') then raise exception 'Only the recipient can answer a pending request' using errcode='42501';end if;
  if p_action='cancel' and (existing.requester_id<>actor or existing.status<>'pending') then raise exception 'Only the sender can cancel a pending request' using errcode='42501';end if;
  if p_action='remove' and existing.status<>'accepted' then raise exception 'You are not friends with this player' using errcode='22023';end if;
  update public.nexus_friendships set status=case p_action when 'accept' then 'accepted' when 'decline' then 'declined' else 'cancelled' end,updated_at=now() where id=existing.id;
  return jsonb_build_object('message',case p_action when 'accept' then 'Friend request accepted.' when 'decline' then 'Friend request declined.' when 'cancel' then 'Friend request cancelled.' else 'Friend removed.' end);
end $$;

create or replace function public.nexus_social_profile(p_username text) returns jsonb language sql security invoker set search_path='' as $$select nexus_private.social_profile(p_username);$$;
create or replace function public.nexus_social_view(p_kind text default 'all',p_before timestamptz default null,p_before_id uuid default null) returns jsonb language sql stable security invoker set search_path='' as $$select nexus_private.social_view(p_kind,p_before,p_before_id);$$;
create or replace function public.nexus_social_search(p_query text) returns jsonb language sql stable security invoker set search_path='' as $$select nexus_private.social_search(p_query);$$;
create or replace function public.nexus_social_action(p_action text,p_username text default null,p_request uuid default null) returns jsonb language sql security invoker set search_path='' as $$select nexus_private.social_action(p_action,p_username,p_request);$$;
revoke all on function nexus_private.social_actor(),nexus_private.social_profile(text),nexus_private.social_view(text,timestamptz,uuid),nexus_private.social_search(text),nexus_private.social_action(text,text,uuid),public.nexus_social_profile(text),public.nexus_social_view(text,timestamptz,uuid),public.nexus_social_search(text),public.nexus_social_action(text,text,uuid) from public,anon;
grant execute on function nexus_private.social_actor(),nexus_private.social_profile(text),nexus_private.social_view(text,timestamptz,uuid),nexus_private.social_search(text),nexus_private.social_action(text,text,uuid),public.nexus_social_profile(text),public.nexus_social_view(text,timestamptz,uuid),public.nexus_social_search(text),public.nexus_social_action(text,text,uuid) to authenticated;
notify pgrst,'reload schema';
