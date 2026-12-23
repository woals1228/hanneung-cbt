// 추천 교재 카드: 쿠팡 파트너스 제휴 링크예요.
// 문제 풀이를 방해하지 않도록 홈 맨 아래와 채점 결과 맨 아래에만 놓아요.
// 상품을 바꿀 때는 쿠팡 파트너스에서 새 단축 URL을 받아 BOOKS만 고치면 돼요.
import { esc } from '../ui.js';

export const BOOKS = [
  {
    type: '기출문제집',
    title: '2026 EBS 한국사능력검정시험 심화 1·2·3급 회차별 기출문제집 + 첨삭해설',
    meta: '신지원 · 쿠팡 19,800원',
    url: 'https://link.coupang.com/a/jDzGKCelUq',
  },
  {
    type: '기본서',
    title: '2027 큰별쌤 최태성 한국사능력검정시험 개념서 심화 1·2·3급 상+하 세트',
    meta: '(주)비상교육 · 쿠팡 33,750원',
    url: 'https://link.coupang.com/a/jDzK00wL9w',
  },
];

// 공정거래위원회 심사지침에 따른 경제적 이해관계 고지 문구예요. 빼지 마세요.
export const DISCLOSURE = '쿠팡 파트너스 활동의 일환으로, 이에 따른 일정액의 수수료를 제공받습니다.';

export function booksHTML() {
  return `<section class="card books" aria-label="한능검 추천 교재">
    <div class="card-title"><span>📚 한능검 추천 교재</span><span class="muted small">쿠팡 파트너스</span></div>
    <ul class="book-list">
      ${BOOKS.map(b => `<li><a class="book-item" href="${esc(b.url)}" target="_blank" rel="noopener sponsored">
        <span class="book-tag">${esc(b.type)}</span>
        <span class="grow"><b>${esc(b.title)}</b><small>${esc(b.meta)}</small></span>
        <span class="book-go" aria-hidden="true">보기 ›</span>
      </a></li>`).join('')}
    </ul>
    <p class="book-note muted">${esc(DISCLOSURE)}</p>
  </section>`;
}

// 전자책 카드: 홈과 가채점 화면에서 ebook.html(소개·판매 페이지)로 보내요.
// data/monetization.json의 ebook 제목·쪽수는 있으면 쓰고, 없으면 기본 문구를 보여 줘요.
export const EBOOK_PAGE = 'ebook.html';
const EBOOK_DEFAULT = { title: '한능검 82회 실전 선택지 노트', meta: 'PDF 78쪽 + 30일 학습지 76쪽' };

export function ebookHTML(m) {
  const e = { ...EBOOK_DEFAULT, ...(m?.ebook ?? {}) };
  return `<section class="card books" aria-label="전자책">
    <a class="book-item" href="${esc(e.url || EBOOK_PAGE)}">
      <span class="book-tag">전자책</span>
      <span class="grow"><b>${esc(e.title)}</b><small>${esc(e.meta ?? '')} · 24회 기출 1,200문항 선택지 분석 · 무료 맛보기 10쪽</small></span>
      <span class="book-go" aria-hidden="true">보기 ›</span>
    </a>
  </section>`;
}
