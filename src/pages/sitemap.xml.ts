import type { APIRoute } from 'astro';
import { TOPICS } from '../data/topics';

const PATHS = [
  '/',
  '/lernen/',
  '/lernen/mix/',
  ...TOPICS.map((t) => `/lernen/${t.id}/`),
  '/pruefung/',
  '/wiederholen/',
  '/karteikarten/',
  '/fortschritt/',
  '/fahrpruefung/',
  '/real-id/',
  '/termin/',
  '/faq/',
  '/quellen/',
];

export const GET: APIRoute = ({ site }) => {
  const origin = (site ?? new URL('https://dmv.adatepe.dev')).origin;
  const urls = PATHS.map((p) => `  <url><loc>${origin}${p}</loc></url>`).join('\n');
  const body = `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls}\n</urlset>\n`;
  return new Response(body, { headers: { 'Content-Type': 'application/xml; charset=utf-8' } });
};
