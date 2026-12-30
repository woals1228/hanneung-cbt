// 회차별 정답 정적 페이지({회}.html)를 data/exams.json + data/answers-{회}.json으로 만들어요. 검색용(앱은 # 주소라 검색에 안 잡혀요).
// 사용: node tools/answer-page.mjs 82   → 82.html 생성, sitemap.xml 갱신
// 지난 회차(60~80)는 past-exams.json(날짜)과 past-questions.json(국편 정답표에서 뽑은 정답·배점)으로 만들어요. 60~69회는 past-notes.json 해설도 실어요.
// 회차를 새로 만들면 다른 페이지의 회차 링크도 바뀌니, 있는 회차를 모두 다시 돌려요.
// 시험 당일: answers-82.json에 released:true, provisional:true, answers, points 넣고 실행 → push.
import fs from 'node:fs';
import { read, esc, answerRounds, ebookCard, pageHTML, writeSitemap } from './page-shell.mjs';

const CIRCLED = ['①', '②', '③', '④', '⑤'];
const round = Number(process.argv[2]);
if (!round) throw new Error('회차를 넣어 주세요: node tools/answer-page.mjs 82');

const past = read('past-exams').find(e => e.round === round);
const exam = past ?? read('exams').find(e => e.round === round);
if (!exam) throw new Error(`exams.json과 past-exams.json에 ${round}회가 없어요`);
const file = `data/answers-${round}.json`;
const pastQs = past ? read('past-questions').filter(q => q.round === round).sort((a, b) => a.no - b.no) : [];
const key = past
  ? { released: true, source: 'https://www.historyexam.go.kr/pst/list.do?bbs=dat', answers: pastQs.map(q => q.answer), points: pastQs.map(q => q.points) }
  : fs.existsSync(file) ? read(`answers-${round}`) : null;
const has = key?.released && key.answers?.length === 50;
// 0 = 이의 심사로 '정답 없음', 전원 정답 처리된 문항(지난 회차에만 있어요).
if (has && key.answers.some(a => !(a >= (past ? 0 : 1) && a <= 5))) throw new Error('정답은 1~5 숫자 50개여야 해요');
const mark = a => (a ? CIRCLED[a - 1] : '없음');
const voided = has ? key.answers.flatMap((a, j) => (a ? [] : [j + 1])) : [];
const official = has && !key.provisional;
const withNotes = past && round < 70;
const pts = has && key.points?.length === 50;

const [y, m, d] = exam.date.split('-').map(Number);
const day = '일월화수목금토'[new Date(y, m - 1, d).getDay()];
const dateKo = `${y}.${m}.${d}(${day})`;
const state = official ? '정답 (공식 확정)' : '정답 · 가답안';
const title = `한능검 ${round}회 ${state} | 한국사능력검정시험 심화 ${y}년 ${m}월 ${d}일`;
const desc = official
  ? `제${round}회 한국사능력검정시험 심화(${dateKo}) 정답 50문항과 배점. 국사편찬위원회 정답표 기준${past ? (withNotes ? '이고, 문항별 핵심과 해설을 함께 볼 수 있어요.' : '이에요.') : '. 내 답을 넣으면 점수와 급수를 바로 계산해요.'}`
  : has
    ? `제${round}회 한국사능력검정시험 심화(${dateKo}) 가답안 50문항. 시험 직후 올린 수험생 가답안(비공식)이에요. 국사편찬위원회 발표 즉시 공식 정답으로 바꿔요.`
    : `제${round}회 한국사능력검정시험 심화(${dateKo}) 정답·가답안을 시험이 끝나는 즉시 이 페이지에 올려요. 내 답을 넣어 두면 점수와 급수를 바로 계산해요.`;
const og = fs.existsSync(`icons/og-${round}.png`) ? `icons/og-${round}.png` : 'icons/icon-512.png';
const cell = j => `<td>${j + 1}</td><td><b>${mark(key.answers[j])}</b></td>${pts ? `<td>${key.points[j]}</td>` : ''}`;
const head = `<th>번호</th><th>정답</th>${pts ? '<th>배점</th>' : ''}`;
const table = has ? `<table class="ans-table">
        <thead><tr>${head}${head}</tr></thead>
        <tbody>
        ${Array.from({ length: 25 }, (_, i) => `<tr>${cell(i)}${cell(i + 25)}</tr>`).join('\n        ')}
        </tbody>
      </table>` : '';

const status = official
  ? `<p class="small">국사편찬위원회 정답표 기준 <b>공식 정답</b>이에요. <a href="${esc(key.source)}" target="_blank" rel="noopener">출처: 국사편찬위원회 자료실</a></p>${voided.length ? `<p class="small">${voided.join('·')}번은 이의 심사에서 <b>정답 없음</b>으로 바뀌어 응시자 모두 정답 처리됐어요.</p>` : ''}`
  : has
    ? `<p class="small"><b>⚠️ 수험생 가답안(비공식)</b>이에요. 틀린 번호가 있을 수 있어요. 국사편찬위원회 정답이 나오면 바로 공식 정답으로 바꿔요.</p>`
    : `<p><b>시험이 끝나면 이 페이지에 바로 정답(가답안)을 올려요.</b> 국사편찬위원회 정답이 나오면 공식 정답으로 바꿔요.</p>
      <p class="muted small">원서 접수 ${esc(exam.apply || '공고 확인')} · 시험 ${dateKo} 10:00 · ${esc(exam.level)}</p>`;

const others = answerRounds().filter(r => r !== round).map(r => `<a href="${r}.html">${r}회 정답</a>`).join(' · ');

// FAQ 구조화 데이터(FAQPage) — 화면에 보이는 내용과 같은 사실만 넣어요.
const faqs = [];
if (official) {
  faqs.push([`한능검 ${round}회 정답은 공식 정답인가요?`, `네. 국사편찬위원회 정답표 기준의 공식 정답이에요.${voided.length ? ` ${voided.join('·')}번은 정답 없음으로 바뀌어 모두 정답 처리됐어요.` : ''} 정답 번호와 배점 50문항을 이 페이지에서 확인할 수 있어요.`]);
} else if (has) {
  faqs.push([`한능검 ${round}회 가답안은 공식 정답인가요?`, `수험생 가답안(비공식)이에요. 틀린 번호가 있을 수 있고, 국사편찬위원회 정답이 나오면 바로 공식 정답으로 바꿔요.`]);
} else {
  faqs.push([`한능검 ${round}회 정답은 언제 올라오나요?`, `시험이 끝나면 이 페이지에 바로 정답(가답안)을 올리고, 국사편찬위원회 정답이 나오면 공식 정답으로 바꿔요.`]);
}
faqs.push([`한능검 ${round}회 시험은 언제인가요?`, `제${round}회 한국사능력검정시험은 ${dateKo}에 ${past ? '치른' : '치르는'} ${exam.level} 시험이에요.${!official && !has && exam.apply ? ` 원서 접수는 ${exam.apply}예요.` : ''}`]);
if (!past) faqs.push(['가채점은 어떻게 하나요?', '기억나는 내 답을 번호마다 누르거나 숫자 50개를 한 줄로 붙여 넣으면 점수, 맞은 문항 수, 예상 급수(1급 80점 · 2급 70점 · 3급 60점), 틀린 문항이 바로 나와요.']);
faqs.push(['한국사 CBT에서 기출을 풀 수 있나요?', '심화 기출 57~80회 실전 CBT, 보기마다 틀린 이유 해설, 오답 1·3·7일 자동 복습을 무료로 쓸 수 있어요.']);
const guide = `<section class="card stack">
      <h2>가채점은 이렇게 해요</h2>
      <p>1. 기억나는 내 답을 번호마다 누르거나, 숫자 50개를 한 줄로 붙여 넣어요.</p>
      <p>2. 점수, 맞은 문항 수, 예상 급수(1급 80점 · 2급 70점 · 3급 60점), 틀린 문항이 바로 나와요.</p>
      <p class="muted small">가채점은 참고용이에요. 공식 결과는 국사편찬위원회 발표를 따라요. 이 페이지는 문제지 이미지와 문장을 싣지 않고, 정답 번호와 배점만 써요.</p>
    </section>`;

// topic은 낱말로 자동으로 붙인 값이라 틀린 게 많아서 싣지 않아요. 핵심(keyPoint)에 주제가 들어 있어요.
const pastNotes = withNotes ? read('past-notes') : null;
const notes = withNotes ? `<section class="card stack">
      <h2>${round}회 문항별 해설</h2>
      <p class="muted small">한국사 CBT가 직접 쓴 해설이에요. 시대 구분은 자동 분류라 참고용이에요. 문제지 이미지와 문장은 싣지 않아요.</p>
      <ol class="notes">
        ${pastQs.map(q => `<li><p><b>${q.no}번 ${mark(q.answer)}</b> <span class="muted small">${q.points}점 · ${esc(q.era)}</span></p><p><b>${esc(pastNotes[q.id].keyPoint)}</b></p><p>${esc(pastNotes[q.id].explanation)}</p></li>`).join('\n        ')}
      </ol>
    </section>` : `<section class="card stack">
      <p class="muted small">이 페이지는 문제지 이미지와 문장을 싣지 않고, 정답 번호와 배점만 써요. 문항별 해설은 한국사 CBT에서 기출을 풀면 볼 수 있어요.</p>
    </section>`;

const body = `<section class="card stack">
      <p class="muted small">제${round}회 한국사능력검정시험 ${esc(exam.level)} · ${dateKo}</p>
      ${status}
      ${table}
      ${past
        ? `<a class="btn btn-primary btn-block mt" href="./#/exam">${round}회 기출 풀러 가기 (실전 CBT)</a>`
        : '<a class="btn btn-primary btn-block mt" href="./#/grade">내 답 넣고 점수·급수 보기 (가채점)</a>'}
    </section>
    ${ebookCard}
    ${past ? notes : guide}
    <section class="card stack">
      <h2>다음 시험 준비</h2>
      <p>심화 기출 57~80회 실전 CBT, 보기마다 틀린 이유 해설, 오답 1·3·7일 자동 복습을 무료로 쓸 수 있어요.</p>
      <a class="btn btn-ghost btn-block" href="./">한국사 CBT 열기</a>
      <p class="small mt"><a href="top20.html">기출 빈출 주제 TOP 20 보기</a></p>
      ${others ? `<p class="muted small mt">${others}</p>` : ''}
    </section>`;

fs.writeFileSync(`${round}.html`, pageHTML({ file: `${round}.html`, tool: 'answer-page.mjs', title, desc, og, h1: `한능검 ${round}회 ${state}`, faqs, body }));

console.log(`${round}.html (${official ? '공식' : has ? '가답안' : '대기'}) · sitemap ${writeSitemap()}쪽`);
