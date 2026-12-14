-- Run after the feed and picture migrations. New content publishes immediately.
-- Existing rejected or queued content is not automatically made public.
begin;
alter table public.nexus_feed_posts alter column status set default 'approved';
alter table public.nexus_feed_comments alter column status set default 'approved';
create or replace function public.nexus_feed_stamp() returns trigger language plpgsql security definer set search_path='' as $$
begin
 if not public.nexus_feed_verified() then raise exception 'Verified account required' using errcode='42501';end if;
 perform pg_advisory_xact_lock(hashtextextended(auth.uid()::text,0));
 if tg_table_name='nexus_feed_posts' then
  if (select count(*) from public.nexus_feed_posts where author_id=auth.uid() and created_at>now()-interval '5 minutes')>=5 then raise exception 'Please wait before posting' using errcode='P0001';end if;
  if new.image_id is not null and not exists(select 1 from public.nexus_media m where m.id=new.image_id and m.owner_id=auth.uid() and m.purpose='post' and m.status='approved') then raise exception 'Invalid picture attachment' using errcode='42501';end if;
 else
  if (select count(*) from public.nexus_feed_comments where author_id=auth.uid() and created_at>now()-interval '1 minute')>=20 then raise exception 'Please wait before commenting' using errcode='P0001';end if;
  if not exists(select 1 from public.nexus_feed_posts p where p.id=new.post_id and p.status='approved') then raise exception 'Comments require an approved post' using errcode='42501';end if;
 end if;
 new.id:=gen_random_uuid();new.author_id:=auth.uid();new.author_name:=coalesce(nullif(left(btrim(auth.jwt()->'user_metadata'->>'display_name'),60),''),'Player');new.created_at:=now();new.content:=btrim(new.content);new.status:='approved';return new;
end $$;
create or replace function public.nexus_media_upload(p_purpose text,p_data text) returns jsonb language plpgsql security definer set search_path='' as $$
declare result uuid;raw bytea;
begin
 if not public.nexus_feed_verified() then raise exception 'Verified account required' using errcode='42501';end if;
 if p_purpose is null or p_purpose not in ('avatar','post') or p_data is null or char_length(p_data)>699052 then raise exception 'Invalid picture';end if;
 raw:=decode(p_data,'base64');
 if octet_length(raw)>524288 or octet_length(raw)<20 or substring(raw from 1 for 2)<>decode('ffd8','hex') or substring(raw from octet_length(raw)-1 for 2)<>decode('ffd9','hex') then raise exception 'Invalid JPEG';end if;
 perform pg_advisory_xact_lock(hashtextextended(auth.uid()::text,0));
 if (select count(*) from public.nexus_media where owner_id=auth.uid() and created_at>now()-interval '10 minutes')>=5 then raise exception 'Upload limit reached' using errcode='P0001';end if;
 insert into public.nexus_media(owner_id,purpose,data,status) values(auth.uid(),p_purpose,p_data,'approved') returning id into result;
 return jsonb_build_object('id',result,'status','approved');
end $$;
notify pgrst,'reload schema';
commit;
