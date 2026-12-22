-- Additive review system: existing courses, user progress and materials remain untouched.
begin;
create table if not exists public.chembridge_reviews (
 id uuid primary key default gen_random_uuid(),
 user_id uuid not null references auth.users(id) on delete cascade,
 nickname text not null check(char_length(btrim(nickname)) between 2 and 32),
 rating smallint not null check(rating between 1 and 5),
 body text not null check(char_length(btrim(body)) between 10 and 1000),
 status text not null default 'pending' check(status in ('pending','approved','rejected')),
 created_at timestamptz not null default now(),
 reviewed_at timestamptz,
 reviewed_by uuid references auth.users(id) on delete set null
);
create index if not exists chembridge_reviews_published_idx on public.chembridge_reviews(created_at desc) where status='approved';
create index if not exists chembridge_reviews_queue_idx on public.chembridge_reviews(created_at) where status='pending';
alter table public.chembridge_reviews enable row level security;
revoke all on public.chembridge_reviews from public,anon,authenticated;
grant select on public.chembridge_reviews to anon,authenticated;
drop policy if exists chembridge_reviews_public_approved on public.chembridge_reviews;
create policy chembridge_reviews_public_approved on public.chembridge_reviews for select to anon,authenticated
 using (status='approved' or public.is_admin());
create or replace function public.submit_chembridge_review(p_nickname text,p_rating integer,p_body text)
returns uuid language plpgsql security definer set search_path='' as $$
declare user_uuid uuid := auth.uid(); result uuid;
begin
 if user_uuid is null then raise exception 'login_required'; end if;
 if p_nickname is null or char_length(btrim(p_nickname)) not between 2 and 32
    or p_rating is null or p_rating not between 1 and 5
    or p_body is null or char_length(btrim(p_body)) not between 10 and 1000
 then raise exception 'invalid_review'; end if;
 -- Simple anti-flood: maximum three submitted reviews per user per UTC day.
 if (select count(*) from public.chembridge_reviews
     where user_id=user_uuid and created_at >= date_trunc('day',now() at time zone 'utc') at time zone 'utc')>=3
 then raise exception 'daily_review_limit'; end if;
 insert into public.chembridge_reviews(user_id,nickname,rating,body)
 values(user_uuid,btrim(p_nickname),p_rating,btrim(p_body)) returning id into result;
 return result;
end $$;
revoke all on function public.submit_chembridge_review(text,integer,text) from public,anon;
grant execute on function public.submit_chembridge_review(text,integer,text) to authenticated;
create or replace function public.moderate_chembridge_review(p_id uuid,p_status text)
returns void language plpgsql security definer set search_path='' as $$
begin
 if not public.is_admin() then raise exception 'forbidden'; end if;
 if p_status is null or p_status not in ('approved','rejected') then raise exception 'invalid_status'; end if;
 update public.chembridge_reviews set status=p_status,reviewed_at=now(),reviewed_by=auth.uid()
 where id=p_id and status='pending';
 if not found then raise exception 'review_not_pending'; end if;
end $$;
revoke all on function public.moderate_chembridge_review(uuid,text) from public,anon;
grant execute on function public.moderate_chembridge_review(uuid,text) to authenticated;
commit;
