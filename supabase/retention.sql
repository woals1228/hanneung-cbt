-- 기록 보관 6개월(12/29 결정, privacy.html 3번). Supabase SQL Editor에서 한 번 실행해요. 여러 번 실행해도 괜찮아요.
-- 매일 새벽 3시(한국 시간)에 6개월 지난 이용 기록과 풀이 기록을 지워요. 이용 기록은 날짜별 사람 수만 남겨요.
create extension if not exists pg_cron;

create table if not exists public.events_daily (
  day date not null,
  kind text not null,
  people bigint not null,
  primary key (day, kind)
);
alter table public.events_daily enable row level security; -- 정책을 두지 않아서 대시보드에서만 볼 수 있어요.
revoke all on public.events_daily from anon, authenticated;

create or replace function public.purge_old_records()
returns void
language sql
set search_path = public
as $$
  with gone as (
    delete from public.events
    where day < ((now() at time zone 'Asia/Seoul')::date - interval '6 months')
    returning day, kind
  )
  insert into public.events_daily as d (day, kind, people)
  select day, kind, count(*) from gone group by day, kind
  on conflict (day, kind) do update set people = d.people + excluded.people;

  delete from public.answers where at < now() - interval '6 months';
$$;
revoke all on function public.purge_old_records() from public, anon, authenticated; -- 앱에서는 부를 수 없어요.

select cron.schedule('purge-old-records', '0 18 * * *', 'select public.purge_old_records()');

notify pgrst, 'reload schema';

-- 확인: purge-old-records 한 줄이 나오면 켜진 거예요.
select jobname, schedule, active from cron.job where jobname = 'purge-old-records';
