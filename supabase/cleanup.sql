-- 개인정보 처리방침의 보관 기간에 맞춰 지워요(12/29 결정: 날짜별 합계만 남기고 삭제).
-- 2026-12-31에 Supabase SQL Editor에서 전체를 실행해요. 지운 기록은 되돌릴 수 없어요.
-- 12/31 전에 실행하면 아무것도 지우지 않아요. 12/31 밤에 한 번 더 실행해도 합계는 이어서 더해져요.
create table if not exists public.events_daily (
  day date not null,
  kind text not null,
  people bigint not null,
  primary key (day, kind)
);
alter table public.events_daily enable row level security; -- 정책을 두지 않아서 대시보드에서만 볼 수 있어요.
revoke all on public.events_daily from anon, authenticated;

-- 지운 줄을 그대로 세어 저장해요. 한 문장이라 저장이 실패하면 삭제도 취소돼요.
with gone as (
  delete from public.events
  where day <= date '2026-12-31'
    and (now() at time zone 'Asia/Seoul')::date >= date '2026-12-31'
  returning day, kind
)
insert into public.events_daily as d (day, kind, people)
select day, kind, count(*) from gone group by day, kind
on conflict (day, kind) do update set people = d.people + excluded.people;

-- 확인: saved는 저장한 합계, left_rows는 아직 남은 12/31까지의 기록(0이어야 해요)
select (select coalesce(sum(people), 0) from public.events_daily) as saved,
       (select count(*) from public.events where day <= date '2026-12-31') as left_rows;
