-- Private messages between accepted friends, plus signed-in community profile views.
create table public.nexus_chat_messages (
  id uuid primary key default gen_random_uuid(),
  friendship_id uuid not null references public.nexus_friendships(id) on delete cascade,
  sender_id uuid not null references auth.users(id) on delete cascade,
  client_id uuid not null,
  content text not null check(char_length(btrim(content)) between 1 and 2000),
  created_at timestamptz not null default now(),
  unique(sender_id,client_id)
);
create index nexus_chat_history on public.nexus_chat_messages(friendship_id,created_at desc,id desc);
create index nexus_chat_sender_limit on public.nexus_chat_messages(sender_id,created_at desc);
alter table public.nexus_chat_messages enable row level security;
revoke all on public.nexus_chat_messages from public,anon,authenticated;
grant select on public.nexus_chat_messages to authenticated;
create policy nexus_chat_participant_read on public.nexus_chat_messages for select to authenticated
using((select public.nexus_feed_verified()) and exists(select 1 from public.nexus_friendships f
  where f.id=friendship_id and f.status='accepted' and (f.requester_id=(select auth.uid()) or f.recipient_id=(select auth.uid()))));

create or replace function nexus_private.chat_inbox(p_before timestamptz default null,p_before_id uuid default null) returns jsonb
language plpgsql stable security definer set search_path='' as $$
declare actor uuid:=nexus_private.social_actor();result jsonb;
begin
  select coalesce(jsonb_agg(to_jsonb(conversation)),'[]'::jsonb) into result from (
    select f.id,p.user_id,p.username,public.nexus_avatar(p.user_id) as avatar_id,
      latest.content as last_message,coalesce(latest.created_at,f.updated_at) as updated_at
    from public.nexus_friendships f
    join public.nexus_player_profiles p on p.user_id=case when f.requester_id=actor then f.recipient_id else f.requester_id end
    join auth.users u on u.id=p.user_id and not coalesce(u.is_anonymous,false) and (u.banned_until is null or u.banned_until<=now())
    left join lateral(select m.content,m.created_at from public.nexus_chat_messages m where m.friendship_id=f.id order by m.created_at desc,m.id desc limit 1) latest on true
    where f.status='accepted' and (f.requester_id=actor or f.recipient_id=actor)
      and (p_before is null or (coalesce(latest.created_at,f.updated_at),f.id)<(p_before,p_before_id))
    order by coalesce(latest.created_at,f.updated_at) desc,f.id desc limit 21
  ) conversation;
  return result;
end $$;

create or replace function nexus_private.chat_messages(p_friendship uuid,p_before timestamptz default null,p_before_id uuid default null,p_after timestamptz default null,p_after_id uuid default null) returns jsonb
language plpgsql stable security definer set search_path='' as $$
declare actor uuid:=nexus_private.social_actor();connection public.nexus_friendships%rowtype;peer jsonb;items jsonb;
begin
  select * into connection from public.nexus_friendships f where f.id=p_friendship and f.status='accepted' and (f.requester_id=actor or f.recipient_id=actor);
  if connection.id is null then raise exception 'Accepted friendship required' using errcode='42501';end if;
  select jsonb_build_object('id',connection.id,'user_id',p.user_id,'username',p.username,'avatar_id',public.nexus_avatar(p.user_id)) into peer
    from public.nexus_player_profiles p join auth.users u on u.id=p.user_id and not coalesce(u.is_anonymous,false) and (u.banned_until is null or u.banned_until<=now())
    where p.user_id=case when connection.requester_id=actor then connection.recipient_id else connection.requester_id end;
  if peer is null then raise exception 'Accepted friendship required' using errcode='42501';end if;
  if p_after is not null then
    select coalesce(jsonb_agg(to_jsonb(message_row)),'[]'::jsonb) into items from (
      select id,sender_id,content,created_at from public.nexus_chat_messages
      where friendship_id=p_friendship and (created_at,id)>(p_after,p_after_id)
      order by created_at,id limit 31
    ) message_row;
  else
    select coalesce(jsonb_agg(to_jsonb(message_row)),'[]'::jsonb) into items from (
      select id,sender_id,content,created_at from public.nexus_chat_messages
      where friendship_id=p_friendship and (p_before is null or (created_at,id)<(p_before,p_before_id))
      order by created_at desc,id desc limit 31
    ) message_row;
  end if;
  return jsonb_build_object('peer',peer,'messages',items);
end $$;

create or replace function nexus_private.chat_send(p_friendship uuid,p_content text,p_client uuid) returns jsonb
language plpgsql security definer set search_path='' as $$
declare actor uuid:=nexus_private.social_actor();connection public.nexus_friendships%rowtype;previous public.nexus_chat_messages%rowtype;created public.nexus_chat_messages%rowtype;body text:=btrim(p_content);
begin
  if p_client is null or body is null or char_length(body) not between 1 and 2000 then raise exception 'Use 1-2000 characters' using errcode='22023';end if;
  perform pg_advisory_xact_lock(hashtextextended('nexus-chat:'||actor::text,0));
  select * into connection from public.nexus_friendships f where f.id=p_friendship and f.status='accepted' and (f.requester_id=actor or f.recipient_id=actor) for update;
  if connection.id is null or not exists(select 1 from auth.users u where u.id=case when connection.requester_id=actor then connection.recipient_id else connection.requester_id end
    and not coalesce(u.is_anonymous,false) and (u.banned_until is null or u.banned_until<=now())) then raise exception 'Accepted friendship required' using errcode='42501';end if;
  select * into previous from public.nexus_chat_messages where sender_id=actor and client_id=p_client;
  if previous.id is not null then
    if previous.friendship_id<>p_friendship or previous.content<>body then raise exception 'This retry does not match the original message' using errcode='22023';end if;
    return jsonb_build_object('id',previous.id,'sender_id',previous.sender_id,'content',previous.content,'created_at',previous.created_at);
  end if;
  if (select count(*) from public.nexus_chat_messages where sender_id=actor and created_at>now()-interval '1 minute')>=30 then raise exception 'Message limit reached' using errcode='P0001';end if;
  insert into public.nexus_chat_messages(friendship_id,sender_id,client_id,content) values(p_friendship,actor,p_client,body) returning * into created;
  return jsonb_build_object('id',created.id,'sender_id',created.sender_id,'content',created.content,'created_at',created.created_at);
end $$;

create or replace function nexus_private.player_view(p_player uuid) returns jsonb
language plpgsql stable security definer set search_path='' as $$
declare actor uuid:=nexus_private.social_actor();result jsonb;connection public.nexus_friendships%rowtype;posts jsonb;
begin
  select jsonb_build_object('id',u.id,'name',coalesce(nullif(left(btrim(u.raw_user_meta_data->>'display_name'),60),''),'Player'),
    'username',p.username,'avatar_id',public.nexus_avatar(u.id)) into result
    from auth.users u left join public.nexus_player_profiles p on p.user_id=u.id
    where u.id=p_player and u.email_confirmed_at is not null and not coalesce(u.is_anonymous,false) and (u.banned_until is null or u.banned_until<=now());
  if result is null then return null;end if;
  select * into connection from public.nexus_friendships where least(requester_id,recipient_id)=least(actor,p_player) and greatest(requester_id,recipient_id)=greatest(actor,p_player);
  select coalesce(jsonb_agg(to_jsonb(post_row)),'[]'::jsonb) into posts from (
    select id,content,kind,game,image_id,created_at from public.nexus_feed_posts where author_id=p_player and status='approved' order by created_at desc,id desc limit 10
  ) post_row;
  return result||jsonb_build_object('relationship',case when actor=p_player then 'self' when connection.status='accepted' then 'friend'
    when connection.status='pending' and connection.requester_id=actor then 'outgoing' when connection.status='pending' then 'incoming' else 'none' end,
    'request_id',case when connection.status in ('pending','accepted') then connection.id else null end,
    'my_username',(select username from public.nexus_player_profiles where user_id=actor),'posts',posts);
end $$;

create or replace function public.nexus_chat_inbox(p_before timestamptz default null,p_before_id uuid default null) returns jsonb language sql stable security invoker set search_path='' as $$select nexus_private.chat_inbox(p_before,p_before_id);$$;
create or replace function public.nexus_chat_messages(p_friendship uuid,p_before timestamptz default null,p_before_id uuid default null,p_after timestamptz default null,p_after_id uuid default null) returns jsonb language sql stable security invoker set search_path='' as $$select nexus_private.chat_messages(p_friendship,p_before,p_before_id,p_after,p_after_id);$$;
create or replace function public.nexus_chat_send(p_friendship uuid,p_content text,p_client uuid) returns jsonb language sql security invoker set search_path='' as $$select nexus_private.chat_send(p_friendship,p_content,p_client);$$;
create or replace function public.nexus_player_view(p_player uuid) returns jsonb language sql stable security invoker set search_path='' as $$select nexus_private.player_view(p_player);$$;
revoke all on function nexus_private.chat_inbox(timestamptz,uuid),nexus_private.chat_messages(uuid,timestamptz,uuid,timestamptz,uuid),nexus_private.chat_send(uuid,text,uuid),nexus_private.player_view(uuid),public.nexus_chat_inbox(timestamptz,uuid),public.nexus_chat_messages(uuid,timestamptz,uuid,timestamptz,uuid),public.nexus_chat_send(uuid,text,uuid),public.nexus_player_view(uuid) from public,anon;
grant execute on function nexus_private.chat_inbox(timestamptz,uuid),nexus_private.chat_messages(uuid,timestamptz,uuid,timestamptz,uuid),nexus_private.chat_send(uuid,text,uuid),nexus_private.player_view(uuid),public.nexus_chat_inbox(timestamptz,uuid),public.nexus_chat_messages(uuid,timestamptz,uuid,timestamptz,uuid),public.nexus_chat_send(uuid,text,uuid),public.nexus_player_view(uuid) to authenticated;
notify pgrst,'reload schema';
