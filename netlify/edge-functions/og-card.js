// /og/childhood.png?s=… : the personalised share card for a childhood-cost link preview.
// The summary is validated and bounded (lib/gf-card.js); anything else gets the static card.
// The image URL carries the whole summary, so two different links can never share artwork.
import { parseSummary, cardText, drawCard, encodePNG, deflateStream } from './lib/gf-card.js';

export default async (request) => {
  const url = new URL(request.url);
  const s = parseSummary(url.searchParams.get('s') || '');
  if (!s) return Response.redirect(new URL('/og/childhood-card.png', url), 302);
  const wide = url.searchParams.get('f') !== 'tall';
  const png = await encodePNG(drawCard(cardText(s), wide ? 1200 : 1080, wide ? 630 : 1350), deflateStream);
  return new Response(png, { headers: {
    'content-type': 'image/png',
    'cache-control': 'public, max-age=31536000, immutable',
    'netlify-cdn-cache-control': 'public, durable, max-age=31536000, immutable',
    'netlify-vary': 'query=s|f',
  } });
};
export const config = { path: '/og/childhood.png', cache: 'manual' };
