create table public.sunbreak_challenges (
 weekday smallint primary key check (weekday between 0 and 6),
 course smallint not null check (course between 0 and 2),
 target_ms integer not null check (target_ms between 30000 and 120000)
);
alter table public.sunbreak_challenges enable row level security;
revoke all on public.sunbreak_challenges from public, anon, authenticated;
grant select on public.sunbreak_challenges to anon, authenticated;
create policy "read challenge calendar" on public.sunbreak_challenges for select to anon,authenticated using (true);
insert into public.sunbreak_challenges values
 (0,2,78000),(1,0,49000),(2,1,61000),(3,2,75000),(4,0,46000),(5,1,59000),(6,2,74000);
create function public.sunbreak_today() returns table(course smallint,target_ms integer)
language sql stable security invoker set search_path='' as $$
 select c.course,c.target_ms from public.sunbreak_challenges c
 where c.weekday=extract(dow from now() at time zone 'UTC')::int;
$$;
revoke execute on function public.sunbreak_today() from public;
grant execute on function public.sunbreak_today() to anon, authenticated;
