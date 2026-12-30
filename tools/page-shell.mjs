// 검색용 정적 페이지(answer-page.mjs, top20-page.mjs)가 함께 쓰는 틀·전자책 카드·sitemap이에요.
import fs from 'node:fs';

export const BASE = 'https://woals1228.github.io/hanneung-cbt/';
export const read = name => JSON.parse(fs.readFileSync(`data/${name}.json`, 'utf8'));
export const esc = s => String(s).replace(/[&<>"]/g, c => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);
// 정적 페이지가 있는 회차(최근 회차부터)
export const answerRounds = () => fs.readdirSync('.').map(f => Number(/^(\d+)\.html$/.exec(f)?.[1])).filter(Boolean).sort((a, b) => b - a);

// 앱의 ebookHTML(js/views/books.js)과 같은 마크업이에요. 그 파일은 브라우저 전용 코드를 불러와서 여기서 못 써요.
const { ebook } = read('monetization');
export const ebookCard = `<section class="card books" aria-label="전자책">
      <a class="book-item" href="ebook.html">
        <span class="book-tag">전자책</span>
        <span class="grow"><b>${esc(ebook.title)}</b><small>${esc(ebook.meta)} · 묶음 7,900원 · 무료 맛보기 10쪽</small></span>
        <span class="book-go" aria-hidden="true">보기 ›</span>
      </a>
    </section>`;

export function pageHTML({ file, tool, title, desc, og, h1, faqs, body }) {
  const faqLd = JSON.stringify({
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map(([q, a]) => ({ '@type': 'Question', name: q, acceptedAnswer: { '@type': 'Answer', text: a } })),
  }).replace(/</g, '\\u003c');
  return `<!doctype html>
<html lang="ko">
<head>
  <meta charset="utf-8">
  <meta name="viewport" content="width=device-width, initial-scale=1">
  <!-- tools/${tool}가 만든 파일이에요. 직접 고치지 말고 data를 고친 뒤 다시 실행하세요. -->
  <title>${esc(title)}</title>
  <meta name="description" content="${esc(desc)}">
  <link rel="canonical" href="${BASE}${file}">
  <meta name="google-adsense-account" content="ca-pub-5011372853764787">
  <script async src="https://pagead2.googlesyndication.com/pagead/js/adsbygoogle.js?client=ca-pub-5011372853764787" crossorigin="anonymous"></script>
  <meta property="og:type" content="website">
  <meta property="og:title" content="${esc(h1)}">
  <meta property="og:description" content="${esc(desc)}">
  <meta property="og:image" content="${BASE}${og}">
  <meta property="og:url" content="${BASE}${file}">
  <meta name="twitter:card" content="summary_large_image">
  <link rel="icon" href="icons/favicon-32.png" sizes="32x32" type="image/png">
  <link rel="stylesheet" href="css/style.css">
  <style>.stack h2{font-size:18px}.stack p{font-size:15px}
  .ans-table{width:100%;border-collapse:collapse;text-align:center;font-size:15px}
  .ans-table th,.ans-table td{border:1px solid #ddd;padding:6px 2px}
  .ans-table th{background:rgba(127,127,127,.12)}
  .notes{list-style:none;margin:0;padding:0}.notes li{padding:12px 0;border-top:1px solid var(--line)}.notes p{margin:4px 0 0}</style>
  <script type="application/ld+json">${faqLd}</script>
</head>
<body>
  <main class="app">
    <header class="page-head"><div><a class="back" href="./">← 한국사 CBT</a><h1>${esc(h1)}</h1></div></header>
    ${body}
    <p class="muted small center"><a href="privacy.html">개인정보 처리방침</a></p>
  </main>
  <script type="module">
    import { track } from './js/track.js';
    document.querySelector('a[href="ebook.html"]').addEventListener('click', () => track('ebook_card'));
  </script>
</body>
</html>
`;
}

export function writeSitemap() {
  const pages = ['', ...[...answerRounds().map(r => `${r}.html`), 'top20.html', 'privacy.html', 'ebook.html'].filter(p => fs.existsSync(p))];
  const today = new Date().toISOString().slice(0, 10);
  fs.writeFileSync('sitemap.xml', `<?xml version="1.0" encoding="UTF-8"?>
<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">
${pages.map(p => `  <url><loc>${BASE}${p}</loc><lastmod>${today}</lastmod></url>`).join('\n')}
</urlset>
`);
  return pages.length;
}
