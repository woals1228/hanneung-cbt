// 회차별 정답 정적 페이지({회}.html)를 data/exams.json + data/answers-{회}.json으로 만들어요. 검색용(앱은 # 주소라 검색에 안 잡혀요).
// 사용: node tools/answer-page.mjs 82   → 82.html 생성, sitemap.xml 갱신
// 시험 당일: answers-82.json에 released:true, provisional:true, answers, points 넣고 실행 → push.
import fs from 'node:fs';

const BASE = 'https://woals1228.github.io/hanneung-cbt/';
const CIRCLED = ['①', '②', '③', '④', '⑤'];
const round = Number(process.argv[2]);
if (!round) throw new Error('회차를 넣어 주세요: node tools/answer-page.mjs 82');

const exams = JSON.parse(fs.readFileSync('data/exams.json', 'utf8'));
const exam = exams.find(e => e.round === round);
if (!exam) throw new Error(`exams.json에 ${round}회가 없어요`);
const file = `data/answers-${round}.json`;
const key = fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')) : null;
const has = key?.released && key.answers?.length === 50;
if (has && key.answers.some(a => !(a >= 1 && a <= 5))) throw new Error('정답은 1~5 숫자 50개여야 해요');
const official = has && !key.provisional;
const pts = has && key.points?.length === 50;

const [y, m, d] = exam.date.split('-').map(Number);
const day = '일월화수목금토'[new Date(y, m - 1, d).getDay()];
const dateKo = `${y}.${m}.${d}(${day})`;
const state = official ? '정답 (공식 확정)' : '정답 · 가답안';
const title = `한능검 ${round}회 ${state} | 한국사능력검정시험 심화 ${y}년 ${m}월 ${d}일`;
const desc = official
  ? `제${round}회 한국사능력검정시험 심화(${dateKo}) 정답 50문항과 배점. 국사편찬위원회 정답표 기준. 내 답을 넣으면 점수와 급수를 바로 계산해요.`
  : has
    ? `제${round}회 한국사능력검정시험 심화(${dateKo}) 가답안 50문항. 시험 직후 올린 수험생 가답안(비공식)이에요. 국사편찬위원회 발표 즉시 공식 정답으로 바꿔요.`
    : `제${round}회 한국사능력검정시험 심화(${dateKo}) 정답·가답안을 시험이 끝나는 즉시 이 페이지에 올려요. 내 답을 넣어 두면 점수와 급수를 바로 계산해요.`;
const og = fs.existsSync(`icons/og-${round}.png`) ? `icons/og-${round}.png` : 'icons/icon-512.png';
const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

const cell = j => `<td>${j + 1}</td><td><b>${CIRCLED[key.answers[j] - 1]}</b></td>${pts ? `<td>${key.points[j]}</td>` : ''}`;
const head = `<th>번호</th><th>정답</th>${pts ? '<th>배점</th>' : ''}`;
const table = has ? `<table class="ans-table">
        <thead><tr>${head}${head}</tr></thead>
        <tbody>
        ${Array.from({ length: 25 }, (_, i) => `<tr>${cell(i)}${cell(i + 25)}</tr>`).join('\n        ')}
        </tbody>
      </table>` : '';

const status = official
  ? `<p class="small">국사편찬위원회 정답표 기준 <b>공식 정답</b>이에요. <a href="${esc(key.source)}" target="_blank" rel="noopener">출처: 국사편찬위원회 자료실</a></p>`
  : has
    ? `<p class="small"><b>⚠️ 수험생 가답안(비공식)</b>이에요. 틀린 번호가 있을 수 있어요. 국사편찬위원회 정답이 나오면 바로 공식 정답으로 바꿔요.</p>`
    : `<p><b>시험이 끝나면 이 페이지에 바로 정답(가답안)을 올려요.</b> 국사편찬위원회 정답이 나오면 공식 정답으로 바꿔요.</p>
      <p class="muted small">원서 접수 ${esc(exam.apply || '공고 확인')} · 시험 ${dateKo} 10:00 · ${esc(exam.level)}</p>`;

const others = exams.filter(e => e.round !== round && fs.existsSync(`${e.round}.html`))
  .map(e => `<a href="${e.round}.html">${e.round}회 정답</a>`).join(' · ');

// FAQ 구조화 데이터(FAQPage) — 화면에 보이는 내용과 같은 사실만 넣어요.
const faqs = [];
if (official) {
  faqs.push([`한능검 ${round}회 정답은 공식 정답인가요?`, `네. 국사편찬위원회 정답표 기준의 공식 정답이에요. 정답 번호와 배점 50문항을 이 페이지에서 확인할 수 있어요.`]);
} else if (has) {
  faqs.push([`한능검 ${round}회 가답안은 공식 정답인가요?`, `수험생 가답안(비공식)이에요. 틀린 번호가 있을 수 있고, 국사편찬위원회 정답이 나오면 바로 공식 정답으로 바꿔요.`]);
} else {
  faqs.push([`한능검 ${round}회 정답은 언제 올라오나요?`, `시험이 끝나면 이 페이지에 바로 정답(가답안)을 올리고, 국사편찬위원회 정답이 나오면 공식 정답으로 바꿔요.`]);
}
faqs.push([`한능검 ${round}회 시험은 언제인가요?`, `제${round}회 한국사능력검정시험은 ${dateKo}에 치르는 ${exam.level} 시험이에요.${!official && !has && exam.apply ? ` 원서 접수는 ${exam.apply}예요.` : ''}`]);
faqs.push(['가채점은 어떻게 하나요?', '기억나는 내 답을 번호마다 누르거나 숫자 50개를 한 줄로 붙여 넣으면 점수, 맞은 문항 수, 예상 급수(1급 80점 · 2급 70점 · 3급 60점), 틀린 문항이 바로 나와요.']);
faqs.push(['한국사 CBT에서 기출을 풀 수 있나요?', '심화 기출 57~80회 실전 CBT, 보기마다 틀린 이유 해설, 오답 1·3·7일 자동 복습을 무료로 쓸 수 있어요.']);
const faqLd = JSON.stringify({
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: faqs.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
}).replace(/</g, '\\u003c');

// 앱의 ebookHTML(js/views/books.js)과 같은 마크업이에요. 그 파일은 브라우저 전용 코드를 불러와서 여기서 못 써요.
const { ebook } = JSON.parse(fs.readFileSync('data/monetization.json', 'utf8'));
const ebookCard = `<section class="card books" aria-label="전자책">
      <a class="book-item" href="ebook.html">
        <span class="book-tag">전자책</span>
        <span class="grow"><b>${esc(ebook.title)}</b><small>${esc(ebook.meta)} · 묶음 7,900원 · 무료 맛보기 10쪽</small></span>
        <span class="book-go" aria-hidden="true">보기 ›</span>
      </a>
    </section>`;

const html = `<!doctype html>
<html lang="ko">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <!-- tools/answer-page.mjs가 만든 파일이에요. 직접 고치지 말고 data를 고친 뒤 다시 실행하세요. -->
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(desc)}">
  <link rel="canonical" href="${BASE}${round}.html">
  <meta name="google-adsense-account" content="ca-pub-5011372853764787">
  <script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-5011372853764787" crossorigin="anonymous"></script>
  <meta property="og:type" content="website">
  <meta property="og:title" content="한능검 ${round}회 ${esc(state)}">
  <meta property="og:description" content="${esc(desc)}">
  <meta property="og:image" content="${BASE}${og}">
  <meta property="og:url" content="${BASE}${round}.html">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="icon" href="icons/favicon-32.png" sizes="32x32" type="image/png">
  <link rel="stylesheet" href="css/style.css">
  <style>.stack h2{font-size:18px}.stack p{font-size:15px}
  .ans-table{width:100%;border-collapse:collapse;text-align:center;font-size:15px}
  .ans-table th,.ans-table td{border:1px solid #ddd;padding:6px 2px}
  .ans-table th{background:rgba(127,127,127,.12)}</style>
  <script type="application/ld+json">${faqLd}</script>
</head>
<body>
  <main class="app">
    <header class="page-head"><div><a class="back" href="./">← 한국사 CBT</a><h1>한능검 ${round}회 ${esc(state)}</h1></div></header>
    <section class="card stack">
      <p class="muted small">제${round}회 한국사능력검정시험 ${esc(exam.level)} · ${dateKo}</p>
      ${status}
      ${table}
      <a class="btn btn-primary btn-block mt" href="./#/grade">내 답 넣고 점수·급수 보기 (가채점)</a>
    </section>
    ${ebookCard}
    <section class="card stack">
      <h2>가채점은 이렇게 해요</h2>
      <p>1. 기억나는 내 답을 번호마다 누르거나, 숫자 50개를 한 줄로 붙여 넣어요.</p>
      <p>2. 점수, 맞은 문항 수, 예상 급수(1급 80점 · 2급 70점 · 3급 60점), 틀린 문항이 바로 나와요.</p>
      <p class="muted small">가채점은 참고용이에요. 공식 결과는 국사편찬위원회 발표를 따라요. 이 페이지는 문제지 이미지와 문장을 싣지 않고, 정답 번호와 배점만 써요.</p>
    </section>
    <section class="card stack">
      <h2>다음 시험 준비</h2>
      <p>심화 기출 57~80회 실전 CBT, 보기마다 틀린 이유 해설, 오답 1·3·7일 자동 복습을 무료로 쓸 수 있어요.</p>
      <a class="btn btn-ghost btn-block" href="./">한국사 CBT 열기</a>
      ${others ? `<p class="muted small mt">${others}</p>` : ''}
    </section>
    <p class="muted small center"><a href="privacy.html">개인정보 처리방침</a></p>
  </main>
  <script type="module">
    import { track } from './js/track.js';
    document.querySelector('a[href="ebook.html"]').addEventListener('click', () => track('ebook_card'));
  </script>
</body>
</html>
`;
fs.writeFileSync(`${round}.html`, html);

const pages = ['', ...exams.filter(e => fs.existsSync(`${e.round}.html`)).map(e => `${e.round}.html`), ...['privacy.html', 'ebook.html'].filter(p => fs.existsSync(p))];
const today = new Date().toISOString().slice(0, 10);
fs.writeFileSync('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map(p => `  <url><loc>${BASE}${p}</loc><lastmod>${today}</lastmod></url>`).join('\n')}
</urlset>
`);
console.log(`${round}.html (${official ? '공식' : has ? '가답안' : '대기'}) · sitemap ${pages.length}쪽`);
