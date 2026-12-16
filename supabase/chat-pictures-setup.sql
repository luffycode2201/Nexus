-- Private, atomic chat attachments. No public/community image records or URLs.
create table nexus_private.chat_pictures (
 message_id uuid primary key references public.nexus_chat_messages(id) on delete cascade,
 data text not null check(length(data) between 28 and 699052)
);
alter table nexus_private.chat_pictures enable row level security;
revoke all on nexus_private.chat_pictures from public,anon,authenticated;

create function nexus_private.chat_send_photo(p_friendship uuid,p_content text,p_client uuid,p_data text) returns jsonb
language plpgsql security definer set search_path='' as $$
declare actor uuid:=nexus_private.social_actor();previous uuid;result jsonb;bytes bytea;
begin
 if p_data is null or length(p_data)>699052 or length(p_data)%4<>0 or p_data!~'^[A-Za-z0-9+/]*={0,2}$' then raise exception 'Invalid picture' using errcode='22023';end if;
 bytes:=decode(p_data,'base64');
 if octet_length(bytes) not between 20 and 524288 or substring(bytes from 1 for 2)<>decode('ffd8','hex') or substring(bytes from octet_length(bytes)-1 for 2)<>decode('ffd9','hex') then raise exception 'Invalid JPEG' using errcode='22023';end if;
 perform pg_advisory_xact_lock(hashtextextended('nexus-chat:'||actor::text,0));
 select id into previous from public.nexus_chat_messages where sender_id=actor and client_id=p_client;
 if previous is not null and not exists(select 1 from nexus_private.chat_pictures where message_id=previous and data=p_data) then raise exception 'Picture retry mismatch' using errcode='22023';end if;
 -- Existing sender, accepted-friend, retry and rate checks run in the same transaction.
 result:=nexus_private.chat_send(p_friendship,p_content,p_client);
 if previous is null then
  if (select count(*) from nexus_private.chat_pictures p join public.nexus_chat_messages m on m.id=p.message_id where m.sender_id=actor and m.created_at>now()-interval '1 day')>=100 then raise exception 'Daily picture limit reached' using errcode='P0001';end if;
  insert into nexus_private.chat_pictures(message_id,data) values((result->>'id')::uuid,p_data);
 end if;
 return result||jsonb_build_object('image_id',result->>'id');
end $$;

create function nexus_private.chat_picture(p_message uuid) returns text
language plpgsql stable security definer set search_path='' as $$
declare actor uuid:=nexus_private.social_actor();result text;
begin
 select p.data into result from nexus_private.chat_pictures p
 join public.nexus_chat_messages m on m.id=p.message_id
 join public.nexus_friendships f on f.id=m.friendship_id
 join auth.users u on u.id=case when f.requester_id=actor then f.recipient_id else f.requester_id end
 where p.message_id=p_message and f.status='accepted' and (f.requester_id=actor or f.recipient_id=actor)
 and not coalesce(u.is_anonymous,false) and (u.banned_until is null or u.banned_until<=now());
 return result;
end $$;

create function public.nexus_chat_send_photo(p_friendship uuid,p_content text,p_client uuid,p_data text) returns jsonb language sql security invoker set search_path='' as $$select nexus_private.chat_send_photo(p_friendship,p_content,p_client,p_data);$$;
create function public.nexus_chat_picture(p_message uuid) returns text language sql stable security invoker set search_path='' as $$select nexus_private.chat_picture(p_message);$$;
revoke all on function nexus_private.chat_send_photo(uuid,text,uuid,text),nexus_private.chat_picture(uuid),public.nexus_chat_send_photo(uuid,text,uuid,text),public.nexus_chat_picture(uuid) from public,anon;
grant execute on function nexus_private.chat_send_photo(uuid,text,uuid,text),nexus_private.chat_picture(uuid),public.nexus_chat_send_photo(uuid,text,uuid,text),public.nexus_chat_picture(uuid) to authenticated;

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
      select id,sender_id,content,created_at,case when exists(select 1 from nexus_private.chat_pictures p where p.message_id=nexus_chat_messages.id) then id else null end as image_id from public.nexus_chat_messages
      where friendship_id=p_friendship and (created_at,id)>(p_after,p_after_id)
      order by created_at,id limit 31
    ) message_row;
  else
    select coalesce(jsonb_agg(to_jsonb(message_row)),'[]'::jsonb) into items from (
      select id,sender_id,content,created_at,case when exists(select 1 from nexus_private.chat_pictures p where p.message_id=nexus_chat_messages.id) then id else null end as image_id from public.nexus_chat_messages
      where friendship_id=p_friendship and (p_before is null or (created_at,id)<(p_before,p_before_id))
      order by created_at desc,id desc limit 31
    ) message_row;
  end if;
  return jsonb_build_object('peer',peer,'messages',items);
end $$;


notify pgrst,'reload schema';
