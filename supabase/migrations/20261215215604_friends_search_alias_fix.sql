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
