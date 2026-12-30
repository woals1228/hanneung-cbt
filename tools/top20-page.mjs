// 기출 빈출 주제 TOP 20 정적 페이지(top20.html)를 data/frequency.json으로 만들어요. 검색용이에요.
// 사용: node tools/top20-page.mjs   → top20.html 생성, sitemap.xml 갱신
import fs from 'node:fs';
import { read, esc, answerRounds, ebookCard, pageHTML, writeSitemap } from './page-shell.mjs';

const ROUND = 82;
const exam = read('exams').find(e => e.round === ROUND);
const [y, m, d] = exam.date.split('-').map(Number);
const examKo = `${y}년 ${m}월 ${d}일`;
const [from, to] = exam.apply.split('~').map(s => s.split('.').map(Number)).map(([mm, dd]) => `${mm}월 ${dd}일`);

const n = f => f.pastIds?.length ?? 0;
const sorted = read('frequency').sort((a, b) => b.all - a.all || b.recent - a.recent || n(b) - n(a) || a.topic.localeCompare(b.topic, 'ko'));
const top = sorted.slice(0, 20);
const tiedOut = sorted.slice(20).filter(f => f.all === top[19].all).length;

const have = new Set(answerRounds());
const links = f => [...new Set((f.pastIds ?? []).map(id => parseInt(id, 10)))].filter(r => have.has(r)).sort((a, b) => b - a)
  .map(r => `<a href="${r}.html">${r}회</a>`).join(' · ');

const title = `한능검 심화 기출 빈출 주제 TOP 20 | 제${ROUND}회 대비 (57~80회 분석)`;
const desc = `한국사능력검정시험 심화 57~80회 24회분에서 많은 회차에 나온 주제 20개를 정리했어요. 제${ROUND}회 원서 접수 ${from}~${to}, 시험 ${examKo}.`;
const faqs = [
  ['빈출 순위는 어떻게 정했나요?', '심화 57~80회 24회분에서 그 주제의 관련 낱말이 나온 회차 수로 정했어요. 회차 수가 같으면 최근 8회(73~80회)에 나온 회차가 많은 순, 그것도 같으면 그 주제로 분류한 기출 문항이 많은 순이에요.'],
  [`제${ROUND}회 한능검 원서 접수와 시험은 언제인가요?`, `원서 접수는 ${y}년 ${from}~${to}, 시험은 ${examKo}이에요. 신청 전에 국사편찬위원회 공고로 꼭 확인하세요.`],
];

const body = `<section class="card stack">
      <p>심화 57~80회 <b>24회분</b>에서 많은 회차에 나온 주제예요.</p>
      <p class="small"><b>제${ROUND}회</b> 원서 접수 ${y}년 ${from}~${to} · 시험 ${examKo}<br><span class="muted">신청 전에 <a href="https://www.historyexam.go.kr/" target="_blank" rel="noopener">국사편찬위원회 공고</a>로 꼭 확인하세요.</span></p>
      <ol class="notes">
        ${top.map((f, i) => `<li><p><b>${i + 1}. ${esc(f.topic)}</b> <span class="muted small">${esc(f.era)}</span></p><p class="small">24회 중 <b>${f.all}회</b> · 최근 8회 중 <b>${f.recent}회</b></p>${links(f) ? `<p class="muted small">이 주제를 물은 회차: ${links(f)}</p>` : ''}</li>`).join('\n        ')}
      </ol>
    </section>
    ${ebookCard}
    <section class="card stack">
      <h2>순위는 이렇게 정했어요</h2>
      <p>${faqs[0][1]}</p>
      <p>${top[19].all}회 나온 주제는 20위 밖에도 ${tiedOut}개 더 있어요. 순위 차이보다 "거의 매회 나온다"는 점을 봐 주세요.</p>
      <p class="muted small">오답 보기에만 나온 회차도 세고, 자료에서 이름을 가린 주제는 실제보다 적게 세어질 수 있어요. 다음 시험에 꼭 나온다는 뜻은 아니에요. 회차 링크는 정답 페이지가 있는 회차만 걸었어요.</p>
    </section>
    <section class="card stack">
      <h2>이 주제로 문제 풀기</h2>
      <p>한국사 CBT에서 빈출 주제 문제와 심화 기출 57~80회를 무료로 풀 수 있어요.</p>
      <a class="btn btn-primary btn-block" href="./#/hot">빈출 주제 문제 풀기</a>
    </section>`;

fs.writeFileSync('top20.html', pageHTML({ file: 'top20.html', tool: 'top20-page.mjs', title, desc, og: 'icons/icon-512.png', h1: '한능검 심화 기출 빈출 주제 TOP 20', faqs, body }));
console.log(`top20.html · ${top.length}개 · 20위 밖 동점 ${tiedOut}개 · sitemap ${writeSitemap()}쪽`);
