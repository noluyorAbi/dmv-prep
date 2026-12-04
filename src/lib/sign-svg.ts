// Inline SVG artwork for the road signs in src/data/signs.ts.
// Simplified but faithful shapes and colors (MUTCD style). The accessible label
// describes what the sign looks like, not what it means, so it does not give
// away quiz answers to screen reader users.

import { SIGN_BY_ID, type SignId } from '../data/signs';

const RED = '#C1272D';
const YELLOW = '#FFCD00';
const FYG = '#C8D400'; // fluorescent yellow-green (school, pedestrian, bicycle)
const ORANGE = '#F58220';
const BLUE = '#1F5AA6';
const INK = '#111111';
const WHITE = '#FFFFFF';

const txt = (x: number, y: number, size: number, fill: string, s: string, extra = '') =>
  `<text x="${x}" y="${y}" font-size="${size}" fill="${fill}" text-anchor="middle" ${extra}>${s}</text>`;

const diamond = (fill: string, inner = '') =>
  `<path d="M50 2 98 50 50 98 2 50Z" fill="${fill}"/>` +
  `<path d="M50 7.5 92.5 50 50 92.5 7.5 50Z" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>` +
  inner;

const noSymbol = (inner: string) =>
  `<rect x="2.5" y="2.5" width="95" height="95" rx="6" fill="${WHITE}" stroke="${INK}" stroke-width="2"/>` +
  inner +
  `<circle cx="50" cy="50" r="38" fill="none" stroke="${RED}" stroke-width="8"/>` +
  `<path d="M23.1 23.1 76.9 76.9" stroke="${RED}" stroke-width="8"/>`;

const plate = (w: number, h: number, inner: string, stroke = INK) =>
  `<rect x="1.5" y="1.5" width="${w - 3}" height="${h - 3}" rx="6" fill="${WHITE}" stroke="${stroke}" stroke-width="3"/>` + inner;

const ART: Record<SignId, { vb: string; body: string }> = {
  stop: {
    vb: '0 0 100 100',
    body:
      `<path d="M29.3 0h41.4L100 29.3v41.4L70.7 100H29.3L0 70.7V29.3Z" fill="${RED}"/>` +
      `<path d="M31 4h38L96 31v38L69 96H31L4 69V31Z" fill="none" stroke="${WHITE}" stroke-width="2.5"/>` +
      txt(50, 60.5, 28, WHITE, 'STOP', 'letter-spacing="0.5"'),
  },
  yield: {
    vb: '0 0 100 96',
    body:
      `<path d="M2 6h96L50 94Z" fill="${RED}" stroke="${RED}" stroke-width="2" stroke-linejoin="round"/>` +
      `<path d="M21 17h58L50 70Z" fill="${WHITE}"/>` +
      txt(50, 34, 11.5, RED, 'YIELD'),
  },
  'do-not-enter': {
    vb: '0 0 100 100',
    body:
      `<rect x="2" y="2" width="96" height="96" rx="6" fill="${WHITE}" stroke="#9aa3ad" stroke-width="1.5"/>` +
      `<circle cx="50" cy="50" r="44" fill="${RED}"/>` +
      `<rect x="14" y="43" width="72" height="14" fill="${WHITE}"/>` +
      txt(50, 34, 12, WHITE, 'DO NOT') +
      txt(50, 76, 12, WHITE, 'ENTER'),
  },
  'wrong-way': {
    vb: '0 0 120 80',
    body:
      `<rect x="1" y="1" width="118" height="78" rx="6" fill="${RED}"/>` +
      `<rect x="5" y="5" width="110" height="70" rx="4" fill="none" stroke="${WHITE}" stroke-width="2"/>` +
      txt(60, 36, 21, WHITE, 'WRONG') +
      txt(60, 63, 21, WHITE, 'WAY'),
  },
  'no-u-turn': {
    vb: '0 0 100 100',
    body: noSymbol(
      `<g transform="matrix(-1 0 0 1 100 0)">` +
        `<path d="M39 75V45c0-15 24-15 24 0v13" fill="none" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>` +
        `<path d="M53 56h20L63 70Z" fill="${INK}"/></g>`,
    ),
  },
  'no-left-turn': {
    vb: '0 0 100 100',
    body: noSymbol(
      `<path d="M60 76V47c0-7-4-11-11-11H40" fill="none" stroke="${INK}" stroke-width="7" stroke-linejoin="round"/>` +
        `<path d="M41 26v20L27 36Z" fill="${INK}"/>`,
    ),
  },
  'no-turn-on-red': {
    vb: '0 0 80 100',
    body: plate(
      80,
      100,
      txt(40, 25, 16, INK, 'NO') + txt(40, 46, 16, INK, 'TURN') + txt(40, 67, 16, INK, 'ON') + txt(40, 88, 16, INK, 'RED'),
    ),
  },
  'speed-limit-65': {
    vb: '0 0 80 100',
    body: plate(80, 100, txt(40, 24, 13, INK, 'SPEED') + txt(40, 40, 13, INK, 'LIMIT') + txt(40, 84, 40, INK, '65')),
  },
  'speed-limit-25': {
    vb: '0 0 80 100',
    body: plate(80, 100, txt(40, 24, 13, INK, 'SPEED') + txt(40, 40, 13, INK, 'LIMIT') + txt(40, 84, 40, INK, '25')),
  },
  'rr-advance': {
    vb: '0 0 100 100',
    body:
      `<circle cx="50" cy="50" r="48" fill="${YELLOW}"/>` +
      `<circle cx="50" cy="50" r="44" fill="none" stroke="${INK}" stroke-width="2.6"/>` +
      `<path d="M24 24 76 76M76 24 24 76" stroke="${INK}" stroke-width="7"/>` +
      txt(22, 57, 18, INK, 'R') +
      txt(78, 57, 18, INK, 'R'),
  },
  'rr-crossbuck': {
    vb: '0 0 120 120',
    body:
      `<g transform="rotate(-45 60 60)"><rect x="4" y="49" width="112" height="22" rx="3" fill="${WHITE}" stroke="${INK}" stroke-width="2.5"/>${txt(28, 65, 12, INK, 'RAIL', 'letter-spacing="1"')}${txt(93, 65, 12, INK, 'ROAD', 'letter-spacing="1"')}</g>` +
      `<g transform="rotate(45 60 60)"><rect x="4" y="49" width="112" height="22" rx="3" fill="${WHITE}" stroke="${INK}" stroke-width="2.5"/>${txt(28, 65, 12, INK, 'CROSS', 'letter-spacing="1"')}${txt(92, 65, 12, INK, 'ING', 'letter-spacing="1"')}</g>`,
  },
  school: {
    vb: '0 0 100 100',
    body:
      `<path d="M50 3 97 39v58H3V39Z" fill="${FYG}" stroke="${FYG}" stroke-width="2" stroke-linejoin="round"/>` +
      `<path d="M50 8.5 92.5 41v51.5h-85V41Z" fill="none" stroke="${INK}" stroke-width="2.6" stroke-linejoin="round"/>` +
      `<g fill="none" stroke="${INK}" stroke-width="5.5" stroke-linecap="round" stroke-linejoin="round">` +
      `<path d="M38 50v17M38 56l-7 7M38 56l7 5M38 67l-6 13M38 67l6 13"/>` +
      `<path d="M62 54v14M62 59l-6 6M62 59l6 5M62 68l-5 12M62 68l5 12"/></g>` +
      `<circle cx="38" cy="43" r="5" fill="${INK}"/><circle cx="62" cy="47" r="4.5" fill="${INK}"/>`,
  },
  'ped-xing': {
    vb: '0 0 100 100',
    body: diamond(
      FYG,
      `<circle cx="51" cy="27" r="6" fill="${INK}"/>` +
        `<g fill="none" stroke="${INK}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round">` +
        `<path d="M50 36 47 56M49 42l-9 8M49 42l9 6M47 56l-8 16M47 56l9 16"/></g>`,
    ),
  },
  'bike-xing': {
    vb: '0 0 100 100',
    body: diamond(
      FYG,
      `<g fill="none" stroke="${INK}" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">` +
        `<circle cx="33" cy="60" r="11"/><circle cx="67" cy="60" r="11"/>` +
        `<path d="M33 60l11-17h17l6 17M44 43l9 17h-20M53 60l8-17M59 37h7M42 39h8"/></g>`,
    ),
  },
  'deer-xing': {
    vb: '0 0 100 100',
    body: diamond(
      YELLOW,
      `<path fill="${INK}" d="M26 66 33 57c-3-5-1-11 5-13l15-2 6-1 4-9-2-7 3-1 2 5 3-6 3 1-3 7 1 2 7 3-1 3-6 1-4 9 2 5 8 6 4-1 1 3-6 2-9-6-5 2-12 1-6 4-8 9Z"/>`,
    ),
  },
  slippery: {
    vb: '0 0 100 100',
    body: diamond(
      YELLOW,
      `<g fill="${INK}"><rect x="36" y="26" width="28" height="22" rx="5"/><rect x="33" y="44" width="34" height="10" rx="3"/>` +
        `<rect x="34" y="52" width="7" height="7" rx="2"/><rect x="59" y="52" width="7" height="7" rx="2"/></g>` +
        `<rect x="40" y="30" width="20" height="9" rx="2" fill="${YELLOW}"/>` +
        `<g fill="none" stroke="${INK}" stroke-width="3.5" stroke-linecap="round">` +
        `<path d="M38 63c-6 6 6 10 0 16s4 8 0 10"/><path d="M62 63c6 6-6 10 0 16s-4 8 0 10"/></g>`,
    ),
  },
  'curve-right': {
    vb: '0 0 100 100',
    body: diamond(
      YELLOW,
      `<path d="M41 78V60c0-14 7-22 19-27" fill="none" stroke="${INK}" stroke-width="8" stroke-linejoin="round"/>` +
        `<path d="M55 22l15 9-12 13Z" fill="${INK}"/>`,
    ),
  },
  merge: {
    vb: '0 0 100 100',
    body: diamond(
      YELLOW,
      `<g fill="none" stroke="${INK}" stroke-width="8" stroke-linejoin="round">` +
        `<path d="M44 82V30"/><path d="M68 80c0-16-10-24-22-30"/></g>` +
        `<path d="M44 16l11 16H33Z" fill="${INK}"/>`,
    ),
  },
  'signal-ahead': {
    vb: '0 0 100 100',
    body: diamond(
      YELLOW,
      `<rect x="39" y="22" width="22" height="56" rx="7" fill="${INK}"/>` +
        `<circle cx="50" cy="34" r="6.5" fill="${RED}"/><circle cx="50" cy="50" r="6.5" fill="${YELLOW}"/><circle cx="50" cy="66" r="6.5" fill="#1E9E4A"/>`,
    ),
  },
  'road-work': {
    vb: '0 0 100 100',
    body: diamond(ORANGE, txt(50, 41, 11, INK, 'ROAD') + txt(50, 55, 11, INK, 'WORK') + txt(50, 69, 11, INK, 'AHEAD')),
  },
  'slow-moving': {
    vb: '0 0 100 90',
    body:
      `<path d="M50 4 97 86H3Z" fill="${RED}" stroke="${RED}" stroke-width="3" stroke-linejoin="round"/>` +
      `<path d="M50 24 80 76H20Z" fill="#FF7A1A"/>`,
  },
  hazmat: {
    vb: '0 0 100 100',
    body:
      `<path d="M50 2 98 50 50 98 2 50Z" fill="#D7262E"/>` +
      `<path d="M50 7.5 92.5 50 50 92.5 7.5 50Z" fill="none" stroke="${WHITE}" stroke-width="2"/>` +
      `<path d="M50 16c2 6 7 8 8 14 1-3 0-6-1-8 5 4 7 10 5 16-2 5-6 8-12 8s-11-4-11-10c0-4 2-7 4-9 0 3 1 5 3 6-1-7 2-12 4-17Z" fill="${WHITE}"/>` +
      txt(50, 64, 6.6, WHITE, 'FLAMMABLE', 'letter-spacing="0.2"') +
      txt(50, 84, 12, WHITE, '3'),
  },
  turnouts: {
    vb: '0 0 140 90',
    body: plate(140, 90, txt(70, 30, 15, INK, 'SLOWER TRAFFIC') + txt(70, 52, 15, INK, 'USE') + txt(70, 74, 15, INK, 'TURNOUTS')),
  },
  'hov-lane': {
    vb: '0 0 90 110',
    body: plate(
      90,
      110,
      `<path d="M7.5 1.5h75a6 6 0 0 1 6 6V46H1.5V7.5a6 6 0 0 1 6-6Z" fill="${INK}"/><path d="M45 9 59 26 45 43 31 26Z" fill="none" stroke="${WHITE}" stroke-width="3.5" stroke-linejoin="round"/>` +
        txt(45, 64, 13, INK, 'CARPOOL') +
        txt(45, 80, 13, INK, 'LANE') +
        txt(45, 99, 10.5, INK, '2+ PERSONS'),
    ),
  },
  'disabled-parking': {
    vb: '0 0 100 100',
    body:
      `<rect x="2" y="2" width="96" height="96" rx="8" fill="${BLUE}"/>` +
      `<circle cx="47" cy="22" r="6.5" fill="${WHITE}"/>` +
      `<g fill="none" stroke="${WHITE}" stroke-width="6" stroke-linecap="round" stroke-linejoin="round">` +
      `<path d="M47 32v22h17l6 17"/><path d="M47 41h14"/><path d="M35 49a18 18 0 1 0 25 23"/></g>`,
  },
};

/** Words printed on the sign, read out to screen reader users like sighted users read them. */
const PRINTED: Partial<Record<SignId, string>> = {
  stop: 'STOP',
  yield: 'YIELD',
  'do-not-enter': 'DO NOT ENTER',
  'wrong-way': 'WRONG WAY',
  'no-turn-on-red': 'NO TURN ON RED',
  'speed-limit-65': 'SPEED LIMIT 65',
  'speed-limit-25': 'SPEED LIMIT 25',
  'rr-advance': 'R R',
  'rr-crossbuck': 'RAILROAD CROSSING',
  'road-work': 'ROAD WORK AHEAD',
  hazmat: 'FLAMMABLE 3',
  turnouts: 'SLOWER TRAFFIC USE TURNOUTS',
  'hov-lane': 'CARPOOL LANE, 2+ PERSONS',
};

export interface SignSvgOptions {
  /** CSS class on the svg element */
  className?: string;
  /** override the accessible label */
  label?: string;
  /** mark as decorative (aria-hidden) */
  decorative?: boolean;
}

export function signSvg(id: SignId, opts: SignSvgOptions = {}): string {
  const art = ART[id];
  const sign = SIGN_BY_ID[id];
  if (!art || !sign) return '';
  const cls = ['sign', opts.className].filter(Boolean).join(' ');
  const a11y = opts.decorative
    ? 'aria-hidden="true" focusable="false"'
    : `role="img" aria-label="${escapeAttr(opts.label ?? describe(id))}"`;
  return `<svg class="${cls}" viewBox="${art.vb}" xmlns="http://www.w3.org/2000/svg" ${a11y}>${art.body}</svg>`;
}

export function describe(id: SignId): string {
  const sign = SIGN_BY_ID[id];
  const printed = PRINTED[id];
  return `Verkehrszeichen: ${sign.shape}${printed ? `, Aufschrift: ${printed}` : ''}`;
}

function escapeAttr(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;');
}
