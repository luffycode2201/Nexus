-- Optional email ownership proof, independent of signup auto-confirm.
begin;
create schema if not exists nexus_private;
revoke all on schema nexus_private from public,anon;
grant usage on schema nexus_private to authenticated;

create or replace function nexus_private.confirm_email_ownership() returns boolean
language plpgsql security definer set search_path=''
as $$
declare
  claims jsonb := auth.jwt();
  owner_id uuid := auth.uid();
  proven_email text := lower(claims->>'email');
begin
  if owner_id is null or claims->>'role' is distinct from 'authenticated'
    or jsonb_typeof(claims->'amr') is distinct from 'array' then
    raise exception 'Fresh email verification required' using errcode='42501';
  end if;
  if not exists(select 1 from auth.sessions s where s.id=(claims->>'session_id')::uuid and s.user_id=owner_id) then
    raise exception 'Active sign-in required' using errcode='42501';
  end if;
  -- Auto-confirmed signup/password login is NOT mailbox ownership proof.
  if not exists (
    select 1 from jsonb_array_elements(claims->'amr') entry
    where entry->>'method' in ('magiclink','recovery')
      and case when jsonb_typeof(entry->'timestamp')='number'
        then (entry->>'timestamp')::numeric between extract(epoch from now())-600 and extract(epoch from now())+30
        else false end
  ) then raise exception 'Fresh email verification required' using errcode='42501';end if;
  update auth.users u set raw_app_meta_data=coalesce(u.raw_app_meta_data,'{}'::jsonb)||jsonb_build_object(
    'nexus_verified_email',lower(u.email),'nexus_email_verified_at',now())
    where u.id=owner_id and lower(u.email)=proven_email and u.email_confirmed_at is not null
      and not coalesce(u.is_anonymous,false) and (u.banned_until is null or u.banned_until<=now());
  return found;
end;
$$;
revoke all on function nexus_private.confirm_email_ownership() from public,anon;
grant execute on function nexus_private.confirm_email_ownership() to authenticated;

create or replace function public.nexus_confirm_email_ownership() returns boolean
language sql security invoker set search_path=''
as $$ select nexus_private.confirm_email_ownership(); $$;
revoke all on function public.nexus_confirm_email_ownership() from public,anon;
grant execute on function public.nexus_confirm_email_ownership() to authenticated;

-- Pin moderation to the existing sole administrator with auto-confirm signup.
create or replace function nexus_private.feed_admin() returns boolean
language sql stable security definer set search_path=''
as $$ select exists(select 1 from auth.users u
  where u.id=auth.uid() and u.id='1a91188f-ff90-4d21-a4f4-ccc251453cee'::uuid
    and lower(u.email)='nithinkochutharayil@gmail.com' and u.email_confirmed_at is not null
    and not coalesce(u.is_anonymous,false) and not coalesce(u.is_sso_user,false)
    and (u.banned_until is null or u.banned_until<=now())); $$;
revoke all on function nexus_private.feed_admin() from public,anon;
grant execute on function nexus_private.feed_admin() to authenticated;
create or replace function public.nexus_feed_admin() returns boolean
language sql stable security invoker set search_path=''
as $$ select nexus_private.feed_admin(); $$;
revoke all on function public.nexus_feed_admin() from public,anon;
grant execute on function public.nexus_feed_admin() to authenticated;
commit;
