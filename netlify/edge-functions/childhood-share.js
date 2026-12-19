// Link previews for shared childhood lists. A link with an opt-in public summary (?s=…) gets
// crawler-readable Open Graph and Twitter tags in the first HTML response, pointing at its own
// card. Private inputs (typed prices and years) are never in the link, so never in the tags.
// Shared variants stay canonical to the base tool and are kept out of search indexes.
import { parseSummary, cardText } from './lib/gf-card.js';

const esc = (t) => String(t).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
const meta = (html, attr, key, value) => {
  const re = new RegExp(`<meta ${attr}="${key}" content="[^"]*">`);
  const tag = `<meta ${attr}="${key}" content="${esc(value)}">`;
  return re.test(html) ? html.replace(re, tag) : html.replace('</head>', tag + '\n</head>');
};

export function personalise(html, origin, s) {
  const t = cardText(s);
  const title = `My childhood cost ${t.big} in today's money | Gameflation`;
  const line = t.line ? t.line.toLowerCase().replace(/^./, (c) => c.toUpperCase()) + '. ' : '';
  const desc = `${line}What did your childhood cost? Add the consoles and games you had and see the total in today's money.`;
  const img = `${origin}/og/childhood.png?s=${encodeURIComponent(encodeSummaryString(s))}`;
  html = meta(html, 'property', 'og:title', title);
  html = meta(html, 'property', 'og:description', desc);
  html = meta(html, 'property', 'og:image', img);
  html = meta(html, 'property', 'og:image:width', '1200');
  html = meta(html, 'property', 'og:image:height', '630');
  html = meta(html, 'property', 'og:image:alt', `A till receipt reading: my childhood cost ${t.big} in today's money`);
  html = meta(html, 'name', 'twitter:card', 'summary_large_image');
  html = meta(html, 'name', 'twitter:title', title);
  html = meta(html, 'name', 'twitter:description', desc);
  html = meta(html, 'name', 'twitter:image', img);
  html = meta(html, 'name', 'robots', 'noindex, follow');
  return html;
}
function encodeSummaryString(s) { const v = (n) => (n === null ? '-' : String(n)); return ['1', s.cur, v(s.now), v(s.then), v(s.consoles), v(s.games), v(s.y1), v(s.y2)].join('.'); }

export default async (request, context) => {
  const url = new URL(request.url);
  const s = parseSummary(url.searchParams.get('s') || '');
  const res = await context.next();
  if (!s || !(res.headers.get('content-type') || '').includes('text/html')) return res;
  const html = personalise(await res.text(), url.origin, s);
  const headers = new Headers(res.headers);
  headers.delete('content-length');
  headers.set('cache-control', 'public, max-age=0, must-revalidate');
  headers.set('netlify-vary', 'query=s');
  return new Response(html, { status: res.status, headers });
};
export const config = { path: '/what-did-your-childhood-cost/' };
