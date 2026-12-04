// Drawing kit for the traffic scenes: pure functions that return SVG markup.
// No DOM access, so the same code renders the static diagrams at build time (Astro)
// and every video frame (Remotion, see video/). Top-down view, US right-hand traffic.
// Angles in degrees: 0 = heading up (north), 90 = right (east), 180 = down, 270 = left.

export const P = {
  grass: '#cfe6bf',
  grassDot: '#bfdcab',
  tree: '#93c788',
  treeDark: '#78b06e',
  shadow: 'rgba(31, 36, 48, 0.16)',
  walk: '#ebe5d9',
  curb: '#d3cbbd',
  road: '#686f7c',
  roadDark: '#5d6370',
  line: '#f5f7fa',
  yellow: '#f2c94c',
  ink: '#1f2430',
  white: '#ffffff',
  red: '#e5484d',
  redLit: '#ff4f55',
  amber: '#f5a524',
  green: '#2fb465',
  glass: '#dcefff',
  you: '#3b78e7',
  coral: '#f27d6b',
  butter: '#f3c25a',
  mint: '#4fc2a0',
  lilac: '#a689dc',
  sky: '#5aa8e6',
  bus: '#f7c531',
  skin: ['#f1c7a0', '#c98e62', '#8e5b3c'],
} as const;

export const FONT = "Overpass, 'Overpass Variable', ui-sans-serif, system-ui, -apple-system, 'Segoe UI', sans-serif";

/** Round for compact markup. */
export const n = (v: number): string => String(Math.round(v * 10) / 10);

export function svg(w: number, h: number, body: string, label?: string): string {
  const a11y = label ? ` role="img" aria-label="${esc(label)}"` : ' aria-hidden="true"';
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}"${a11y} font-family="${FONT}">${body}</svg>`;
}

export function esc(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

export const rect = (x: number, y: number, w: number, h: number, fill: string, rx = 0, extra = ''): string =>
  `<rect x="${n(x)}" y="${n(y)}" width="${n(w)}" height="${n(h)}"${rx ? ` rx="${n(rx)}"` : ''} fill="${fill}"${extra ? ` ${extra}` : ''}/>`;

export const circle = (cx: number, cy: number, r: number, fill: string, extra = ''): string =>
  `<circle cx="${n(cx)}" cy="${n(cy)}" r="${n(r)}" fill="${fill}"${extra ? ` ${extra}` : ''}/>`;

export const ellipse = (cx: number, cy: number, rx: number, ry: number, fill: string, extra = ''): string =>
  `<ellipse cx="${n(cx)}" cy="${n(cy)}" rx="${n(rx)}" ry="${n(ry)}" fill="${fill}"${extra ? ` ${extra}` : ''}/>`;

export const text = (x: number, y: number, s: string, size: number, fill: string, weight = 800, extra = ''): string =>
  `<text x="${n(x)}" y="${n(y)}" font-size="${n(size)}" font-weight="${weight}" fill="${fill}" text-anchor="middle"${extra ? ` ${extra}` : ''}>${esc(s)}</text>`;

export const group = (x: number, y: number, angle: number, body: string, opacity = 1, scale = 1): string => {
  const t = `translate(${n(x)} ${n(y)})${angle ? ` rotate(${n(angle)})` : ''}${scale !== 1 ? ` scale(${Math.round(scale * 1000) / 1000})` : ''}`;
  return `<g transform="${t}"${opacity < 1 ? ` opacity="${Math.round(Math.max(0, opacity) * 100) / 100}"` : ''}>${body}</g>`;
};

/** Darken (amt < 0) or lighten (amt > 0) a #rrggbb colour. */
export function shade(hex: string, amt: number): string {
  const v = parseInt(hex.slice(1), 16);
  const ch = (c: number) => {
    const t = amt < 0 ? 0 : 255;
    return Math.round(c + (t - c) * Math.abs(amt));
  };
  const r = ch((v >> 16) & 255), g = ch((v >> 8) & 255), b = ch(v & 255);
  return `#${((1 << 24) | (r << 16) | (g << 8) | b).toString(16).slice(1)}`;
}

// ---------------------------------------------------------------- timing helpers

export const clamp = (v: number, a = 0, b = 1): number => Math.min(b, Math.max(a, v));
export const lerp = (a: number, b: number, t: number): number => a + (b - a) * t;
/** progress of time s through [a, b], clamped to 0..1 */
export const span = (s: number, a: number, b: number): number => clamp((s - a) / (b - a));
export const easeOut = (t: number): number => 1 - Math.pow(1 - t, 3);
export const easeIn = (t: number): number => t * t;
export const easeInOut = (t: number): number => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
export const smooth = (t: number): number => t * t * (3 - 2 * t);
/** small overshoot, for badges popping in (starts at 0.85, not 0) */
export function pop(t: number): number {
  if (t <= 0) return 0;
  if (t >= 1) return 1;
  const c1 = 1.70158, c3 = c1 + 1;
  return 1 + c3 * Math.pow(t - 1, 3) + c1 * Math.pow(t - 1, 2);
}
/** on/off blink at about 1.5 Hz (well below the 3 flashes per second limit) */
export const blink = (s: number, period = 0.66): boolean => s % period < period / 2;

/** Arrive at a stop: decelerate from `from` to `to` between a and b (seconds). */
export const arrive = (s: number, a: number, b: number, from: number, to: number): number => lerp(from, to, easeOut(span(s, a, b)));
/** Leave from a stop: accelerate from `from` to `to` between a and b. */
export const leave = (s: number, a: number, b: number, from: number, to: number): number => lerp(from, to, easeIn(span(s, a, b)));

// ---------------------------------------------------------------- actors

export interface CarOpts {
  color: string;
  blink?: 'left' | 'right';
  /** blinker lamp currently lit */
  lit?: boolean;
  brake?: boolean;
  /** heads visible through the roof (carpool) */
  people?: number;
  /** squash after a stop, 0..1 */
  settle?: number;
  /** look direction of the eyes, -1 left .. 1 right */
  look?: number;
}

/** A small, friendly car, 34 x 64, centred on (x, y). */
export function car(x: number, y: number, angle: number, o: CarOpts, opacity = 1): string {
  const body = o.color;
  const roof = shade(body, -0.16);
  const sq = o.settle ? 1 - 0.05 * Math.sin(Math.PI * clamp(o.settle)) : 1;
  const look = (o.look ?? 0) * 1.6;
  const lamp = (cx: number, cy: number, on: boolean) =>
    on ? circle(cx, cy, 7.5, P.amber, 'opacity="0.35"') + circle(cx, cy, 3.6, '#ffd166') : circle(cx, cy, 3, shade(body, -0.28));
  let s = '';
  s += rect(-15, -29, 34, 64, P.shadow, 12);
  s += `<g transform="scale(1 ${Math.round(sq * 1000) / 1000})">`;
  s += rect(-17, -32, 34, 64, body, 12);
  s += rect(-13, -13, 26, 31, roof, 8);
  s += rect(-12.5, -20, 25, 8.5, P.glass, 3.5);
  s += rect(-11, 18.5, 22, 6, P.glass, 3, 'opacity="0.85"');
  s += ellipse(-19, -9, 3, 2.2, shade(body, -0.22)) + ellipse(19, -9, 3, 2.2, shade(body, -0.22));
  if (o.people) {
    const seats = [
      [-6, -4],
      [6, -4],
      [-6, 9],
      [6, 9],
    ];
    for (let i = 0; i < Math.min(4, o.people); i++) {
      const [px, py] = seats[i]!;
      s += circle(px!, py!, 4.6, P.skin[i % 3]!) + circle(px!, py! - 1.2, 3, shade(P.skin[i % 3]!, -0.45), 'opacity="0.55"');
    }
  }
  // eyes (the headlights)
  s += circle(-8, -25, 5.6, P.white) + circle(8, -25, 5.6, P.white);
  s += circle(-8 + look, -26.4, 2.7, P.ink) + circle(8 + look, -26.4, 2.7, P.ink);
  s += circle(-6.9 + look, -27.4, 0.9, P.white) + circle(9.1 + look, -27.4, 0.9, P.white);
  // blinkers front and rear
  const onL = o.blink === 'left' && !!o.lit;
  const onR = o.blink === 'right' && !!o.lit;
  s += lamp(-14.5, -30, onL) + lamp(14.5, -30, onR) + lamp(-14.5, 30, onL) + lamp(14.5, 30, onR);
  if (o.brake) s += rect(-12, 29.5, 7, 3.4, P.redLit, 1.5) + rect(5, 29.5, 7, 3.4, P.redLit, 1.5);
  s += '</g>';
  return group(x, y, angle, s, opacity);
}

export interface BusOpts {
  /** red lights flashing state: null = off */
  red?: boolean | null;
  amber?: boolean | null;
  /** stop arm extension 0..1 */
  arm?: number;
}

/** School bus, 48 x 176, pointing up, centred on (x, y). */
export function bus(x: number, y: number, angle: number, o: BusOpts = {}): string {
  const L = 176, W = 48;
  let s = '';
  s += rect(-W / 2 + 3, -L / 2 + 4, W, L, P.shadow, 10);
  s += rect(-W / 2, -L / 2, W, L, P.bus, 10);
  s += rect(-W / 2 + 6, -L / 2 + 24, W - 12, L - 36, shade(P.bus, 0.25), 6);
  for (let i = 0; i < 6; i++) s += rect(-W / 2 + 9, -L / 2 + 32 + i * 21, W - 18, 3, shade(P.bus, -0.12), 1.5);
  s += rect(-W / 2 + 5, -L / 2 + 6, W - 10, 13, '#3a4252', 4);
  s += rect(-W / 2 + 8, -L / 2 + 8, W - 16, 8, P.glass, 3, 'opacity="0.85"');
  s += rect(-W / 2, -L / 2 + 22, 2.5, L - 30, P.ink, 1) + rect(W / 2 - 2.5, -L / 2 + 22, 2.5, L - 30, P.ink, 1);
  const light = (cx: number, cy: number, color: string, on: boolean | null | undefined) =>
    on ? circle(cx, cy, 10, color, 'opacity="0.35"') + circle(cx, cy, 4.4, color) : circle(cx, cy, 3.6, shade(color, -0.45));
  // red at the outer corners, amber inboard, front and back
  s += light(-17, -L / 2 + 3, P.redLit, o.red) + light(17, -L / 2 + 3, P.redLit, o.red);
  s += light(-7, -L / 2 + 3, P.amber, o.amber) + light(7, -L / 2 + 3, P.amber, o.amber);
  s += light(-17, L / 2 - 3, P.redLit, o.red) + light(17, L / 2 - 3, P.redLit, o.red);
  s += light(-7, L / 2 - 3, P.amber, o.amber) + light(7, L / 2 - 3, P.amber, o.amber);
  // stop arm on the driver side (left), near the front
  const arm = clamp(o.arm ?? 0);
  if (arm > 0) {
    const ax = -W / 2 - 4 - 15 * arm;
    s += rect(ax, -L / 2 + 40, -ax - W / 2, 3, '#3a4252', 1.5);
    s += group(ax - 3, -L / 2 + 41.5, 0, octagon(0, 0, 11 * (0.6 + 0.4 * arm), P.red, P.white, 2.2), arm);
  }
  return group(x, y, angle, s);
}

/** A walking person seen from above. phase cycles the feet. */
export function person(x: number, y: number, angle: number, shirt: string, skin: string, phase: number, kid = false, opacity = 1, scale = 1.9): string {
  const k = kid ? 0.82 : 1;
  const step = Math.sin(phase * Math.PI * 2) * 4;
  let s = '';
  s += ellipse(2, 3, 12 * k, 9 * k, P.shadow);
  s += ellipse(-5 * k, step * k, 3.4 * k, 4.6 * k, P.ink) + ellipse(5 * k, -step * k, 3.4 * k, 4.6 * k, P.ink);
  if (kid) s += rect(-8 * k, 3 * k, 16 * k, 9 * k, shade(shirt, -0.3), 3);
  s += ellipse(0, 0, 11 * k, 7.5 * k, shirt);
  s += circle(0, -1 * k, 6.4 * k, skin);
  s += circle(0, -2.2 * k, 4.2 * k, shade(skin, -0.55), 'opacity="0.6"');
  return group(x, y, angle, s, opacity, scale);
}

export function octagon(cx: number, cy: number, r: number, fill: string, stroke: string, sw: number): string {
  const pts: string[] = [];
  for (let i = 0; i < 8; i++) {
    const a = ((22.5 + i * 45) * Math.PI) / 180;
    pts.push(`${n(cx + r * Math.cos(a))},${n(cy + r * Math.sin(a))}`);
  }
  return `<polygon points="${pts.join(' ')}" fill="${fill}" stroke="${stroke}" stroke-width="${sw}"/>`;
}

/** STOP sign on a post, drawn upright (map symbol). */
export function stopSign(x: number, y: number, scale = 1): string {
  let s = '';
  s += ellipse(3, 22, 9, 4, P.shadow) + rect(-1.6, 4, 3.2, 18, '#8a909b', 1.5);
  s += octagon(0, 0, 17, P.red, P.white, 2.6);
  s += text(0, 3.6, 'STOP', 9.6, P.white, 900, 'letter-spacing="0.2"');
  return group(x, y, 0, s, 1, scale);
}

/** Traffic light head (upright map symbol). state: which lamp is lit. */
export function signal(x: number, y: number, state: 'red' | 'amber' | 'green', scale = 1): string {
  const lamp = (cy: number, c: string, on: boolean) => (on ? circle(0, cy, 11, c, 'opacity="0.3"') + circle(0, cy, 6.2, c) : circle(0, cy, 6.2, shade(c, -0.62)));
  let s = '';
  s += ellipse(4, 34, 10, 4, P.shadow) + rect(-1.8, 22, 3.6, 12, '#8a909b', 1.5);
  s += rect(-11, -26, 22, 50, '#2b303a', 7);
  s += lamp(-14, P.redLit, state === 'red') + lamp(-1, P.amber, state === 'amber') + lamp(12, P.green, state === 'green');
  return group(x, y, 0, s, 1, scale);
}

/** Round badge with a number or short text. */
export function badge(x: number, y: number, label: string, t = 1, fill: string = P.ink, color: string = P.white, r = 15): string {
  if (t <= 0) return '';
  const sc = 0.85 + 0.15 * pop(t);
  const s = circle(1.5, 2.5, r, P.shadow) + circle(0, 0, r, fill, `stroke="${P.white}" stroke-width="3"`) + text(0, r * 0.38, label, r * 1.05, color, 900);
  return group(x, y, 0, s, clamp(t * 2.2), sc);
}

/** Pill label such as "Du". */
export function tag(x: number, y: number, label: string, fill: string = P.you, t = 1, size = 1): string {
  if (t <= 0) return '';
  const w = 14 + label.length * 9.5;
  const s =
    rect(-w / 2 + 1.5, -12 + 2.5, w, 24, P.shadow, 12) +
    rect(-w / 2, -12, w, 24, fill, 12, `stroke="${P.white}" stroke-width="2.5"`) +
    text(0, 5.6, label, 15, P.white, 900);
  return group(x, y, 0, s, clamp(t * 2.2), size * (0.9 + 0.1 * pop(t)));
}

/** Green "go" check or amber "wait" bars in a white disc. */
export function mark(x: number, y: number, kind: 'go' | 'wait' | 'stop', t = 1, r = 14): string {
  const k = r / 14;
  if (t <= 0) return '';
  let icon = '';
  if (kind === 'go') icon = `<path d="M-6.5 0.5 -1.8 5.2 7 -4.6" fill="none" stroke="${P.white}" stroke-width="3.6" stroke-linecap="round" stroke-linejoin="round"/>`;
  else if (kind === 'wait') icon = rect(-5.5, -6, 4, 12, P.white, 1.5) + rect(1.5, -6, 4, 12, P.white, 1.5);
  else icon = rect(-6.5, -2, 13, 4, P.white, 2);
  const fill = kind === 'go' ? P.green : kind === 'wait' ? P.amber : P.red;
  const s = circle(1.5, 2.5, 14, P.shadow) + circle(0, 0, 14, fill, `stroke="${P.white}" stroke-width="3"`) + icon;
  return group(x, y, 0, s, clamp(t * 2.2), k * (0.85 + 0.15 * pop(t)));
}

/** Dashed guide arrow along a polyline (points in order), with a head at the end. */
export function guide(points: [number, number][], color: string = P.green, t = 1, width = 6): string {
  if (t <= 0 || points.length < 2) return '';
  const d = points.map(([x, y], i) => `${i ? 'L' : 'M'}${n(x)} ${n(y)}`).join(' ');
  const [x1, y1] = points[points.length - 2]!;
  const [x2, y2] = points[points.length - 1]!;
  const a = Math.atan2(y2 - y1, x2 - x1);
  const hx = (dx: number, dy: number) => `${n(x2 + dx * Math.cos(a) - dy * Math.sin(a))},${n(y2 + dx * Math.sin(a) + dy * Math.cos(a))}`;
  const head = `<polygon points="${hx(8, 0)} ${hx(-8, 9)} ${hx(-8, -9)}" fill="${color}"/>`;
  return `<g opacity="${Math.round(clamp(t) * 100) / 100}"><path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="2 12"/>${head}</g>`;
}

/** Smooth path through points (quadratic midpoints), for guides around corners. */
export function curve(points: [number, number][], color: string = P.green, t = 1, width = 6): string {
  if (t <= 0 || points.length < 3) return guide(points, color, t, width);
  let d = `M${n(points[0]![0])} ${n(points[0]![1])}`;
  for (let i = 1; i < points.length - 1; i++) {
    const [x, y] = points[i]!;
    const [nx, ny] = points[i + 1]!;
    const mx = i === points.length - 2 ? nx : (x + nx) / 2;
    const my = i === points.length - 2 ? ny : (y + ny) / 2;
    d += ` Q${n(x)} ${n(y)} ${n(mx)} ${n(my)}`;
  }
  const [x1, y1] = points[points.length - 2]!;
  const [x2, y2] = points[points.length - 1]!;
  const a = Math.atan2(y2 - y1, x2 - x1);
  const hx = (dx: number, dy: number) => `${n(x2 + dx * Math.cos(a) - dy * Math.sin(a))},${n(y2 + dx * Math.sin(a) + dy * Math.cos(a))}`;
  const head = `<polygon points="${hx(8, 0)} ${hx(-8, 9)} ${hx(-8, -9)}" fill="${color}"/>`;
  return `<g opacity="${Math.round(clamp(t) * 100) / 100}"><path d="${d}" fill="none" stroke="${color}" stroke-width="${width}" stroke-linecap="round" stroke-dasharray="2 12"/>${head}</g>`;
}

export function tree(x: number, y: number, r = 26): string {
  return ellipse(x + 6, y + 8, r, r * 0.8, P.shadow) + circle(x, y, r, P.tree) + circle(x - r * 0.25, y - r * 0.28, r * 0.55, shade(P.tree, 0.18)) + circle(x + r * 0.3, y + r * 0.3, r * 0.35, P.treeDark, 'opacity="0.6"');
}

export function bush(x: number, y: number, r = 12): string {
  return circle(x, y, r, P.grassDot) + circle(x + r * 0.8, y + 2, r * 0.75, P.grassDot);
}

// ---------------------------------------------------------------- road layouts

export interface CrossOpts {
  size: number;
  /** half width of each road (two lanes of `half` / 2 ... here one lane per direction) */
  half: number;
  walk: number;
  crosswalks: boolean;
  stopLines: boolean;
  /** yellow centre lines on the approaches */
  center: boolean;
  trees?: [number, number, number][];
}

/** Four-way intersection of two two-lane roads, centred in a square canvas. */
export function crossroads(o: CrossOpts): string {
  const { size: S, half: h, walk: w } = o;
  const c = S / 2;
  const r = 24;
  let s = '';
  s += rect(0, 0, S, S, P.walk);
  // grass blocks in the four quadrants, rounded towards the corner
  const g = c - h - w;
  s += rect(-20, -20, g + 20, g + 20, P.grass, 26) + rect(c + h + w, -20, g + 20, g + 20, P.grass, 26);
  s += rect(-20, c + h + w, g + 20, g + 20, P.grass, 26) + rect(c + h + w, c + h + w, g + 20, g + 20, P.grass, 26);
  // roads
  s += rect(0, c - h, S, 2 * h, P.road) + rect(c - h, 0, 2 * h, S, P.road);
  // curb returns
  for (const [sx, sy] of [
    [-1, -1],
    [1, -1],
    [-1, 1],
    [1, 1],
  ] as const) {
    const x0 = c + sx * h, y0 = c + sy * h;
    s += rect(sx < 0 ? x0 - r : x0, sy < 0 ? y0 - r : y0, r, r, P.road);
    s += circle(x0 + sx * r, y0 + sy * r, r, P.walk);
  }
  if (o.center) {
    // double yellow on each approach, stopping short of the crosswalk
    const end = h + 34;
    s += rect(0, c - 3.5, c - end, 2.5, P.yellow) + rect(0, c + 1, c - end, 2.5, P.yellow);
    s += rect(c + end, c - 3.5, c - end, 2.5, P.yellow) + rect(c + end, c + 1, c - end, 2.5, P.yellow);
    s += rect(c - 3.5, 0, 2.5, c - end, P.yellow) + rect(c + 1, 0, 2.5, c - end, P.yellow);
    s += rect(c - 3.5, c + end, 2.5, c - end, P.yellow) + rect(c + 1, c + end, 2.5, c - end, P.yellow);
  }
  if (o.crosswalks) {
    const a = h + 4, b = 24;
    for (let i = 0; i < 2 * h - 8; i += 16) {
      const p = c - h + 6 + i;
      s += rect(c - a - b, p, b, 8, P.line, 1.5) + rect(c + a, p, b, 8, P.line, 1.5);
      s += rect(p, c - a - b, 8, b, P.line, 1.5) + rect(p, c + a, 8, b, P.line, 1.5);
    }
  }
  if (o.stopLines) {
    const d = h + 36;
    s += rect(c + 2, c + d, h - 4, 6, P.line, 1.5); // south approach, northbound lane
    s += rect(c - h + 2, c - d - 6, h - 4, 6, P.line, 1.5); // north approach, southbound lane
    s += rect(c - d - 6, c + 2, 6, h - 4, P.line, 1.5); // west approach, eastbound lane
    s += rect(c + d, c - h + 2, 6, h - 4, P.line, 1.5); // east approach, westbound lane
  }
  for (const [x, y, rr] of o.trees ?? []) s += tree(x, y, rr);
  return s;
}

/** Horizontal road band with sidewalks. Returns markup for y range [top, top + lanes * lane]. */
export function hRoad(S: number, top: number, lanes: number, lane: number, walk: number): string {
  const h = lanes * lane;
  return rect(0, top - walk, S, walk, P.walk) + rect(0, top + h, S, walk, P.walk) + rect(0, top, S, h, P.road) + rect(0, top - walk - 1, S, 2, P.curb) + rect(0, top + h + walk - 1, S, 2, P.curb);
}

export function dashedH(x0: number, x1: number, y: number, color: string = P.line, dash = 26, gap = 22, h = 4): string {
  let s = '';
  for (let x = x0; x < x1; x += dash + gap) s += rect(x, y - h / 2, Math.min(dash, x1 - x), h, color, 1.5);
  return s;
}

export function dashedV(y0: number, y1: number, x: number, color: string = P.line, dash = 26, gap = 22, w = 4): string {
  let s = '';
  for (let y = y0; y < y1; y += dash + gap) s += rect(x - w / 2, y, w, Math.min(dash, y1 - y), color, 1.5);
  return s;
}

/** Diamond lane marking (HOV), pointing along x. */
export function diamond(cx: number, cy: number, len = 46, wid = 20, color: string = P.line): string {
  return `<polygon points="${n(cx - len / 2)},${n(cy)} ${n(cx)},${n(cy - wid / 2)} ${n(cx + len / 2)},${n(cy)} ${n(cx)},${n(cy + wid / 2)}" fill="none" stroke="${color}" stroke-width="4" stroke-linejoin="round"/>`;
}
