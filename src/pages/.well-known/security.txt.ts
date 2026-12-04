import type { APIRoute } from 'astro';

export const GET: APIRoute = ({ site }) => {
  const origin = (site ?? new URL('https://dmv.adatepe.dev')).origin;
  const body = [
    'Contact: https://github.com/noluyorAbi/dmv-prep/security/advisories/new',
    'Expires: 2027-12-03T00:00:00.000Z',
    'Preferred-Languages: de, en',
    `Canonical: ${origin}/.well-known/security.txt`,
    '',
  ].join('\n');
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
};
