-- 전자책 클릭 집계(12/29 결정). Supabase SQL Editor에서 한 번 실행해요. 여러 번 실행해도 괜찮아요.
-- 기록 표가 받는 종류에 ebook_* 6개만 더해요. 있던 기록은 바뀌지 않아요.
begin;
alter table public.events drop constraint if exists events_kind_check;
alter table public.events add constraint events_kind_check check (kind in (
    'visit', 'standalone', 'answer', 'explain_open', 'more', 'anniv', 'outlink', 'video_open',
    'eve_start', 'eve_submit', 'fav', 'push_sub', 'push_open',
    'survey_next_yes', 'survey_next_no', 'survey_cbt_yes', 'survey_cbt_no',
    'ebook_card', 'ebook_view', 'ebook_sample', 'ebook_buy', 'ebook_pay', 'ebook_order'
));
commit;

-- 결과 보기: 이 줄만 따로 실행하면 날짜별 사람 수가 나와요.
select day, kind, count(*) as people from public.events where kind like 'ebook\_%' group by day, kind order by day desc, kind;
