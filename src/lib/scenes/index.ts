// Scene catalogue for the Deutschland vs. Kalifornien page.
// 'video' scenes are functions of time (seconds) and are rendered to webm/mp4 by Remotion
// (video/), with a still frame as poster. 'compare' scenes draw the same situation twice,
// once under German and once under Californian rules. 'still' scenes are single diagrams.

import {
  P, svg, rect, circle, ellipse, group, text, shade,
  span, lerp, easeIn, smooth, arrive, leave, blink,
  car, bus, person, stopSign, signal, badge, tag, mark, guide, curve, tree, bush,
  crossroads, hRoad, dashedH, dashedV, diamond,
} from './kit.ts';

export type SceneId =
  | 'four-way-stop'
  | 'right-on-red'
  | 'school-bus'
  | 'freeway-merge'
  | 'uncontrolled'
  | 't-intersection'
  | 'emergency'
  | 'bike-lane'
  | 'curbs'
  | 'hov';

export interface VideoScene {
  kind: 'video';
  w: number;
  h: number;
  /** loop length in seconds */
  duration: number;
  fps: number;
  /** frame at time s (0 <= s < duration); the loop is seamless */
  render: (s: number) => string;
  /** time of the poster frame */
  stillAt: number;
  alt: string;
  caption: string;
}

export interface CompareScene {
  kind: 'compare';
  w: number;
  h: number;
  de: () => string;
  ca: () => string;
  deAlt: string;
  caAlt: string;
  deCaption: string;
  caCaption: string;
}

export interface StillScene {
  kind: 'still';
  w: number;
  h: number;
  render: () => string;
  alt: string;
  caption: string;
}

export type Scene = VideoScene | CompareScene | StillScene;

const S = 720;
/** label size in the 720 px scenes, which are shown at about 0.43x on phones */
const L = 1.85;
const BR = 27;

// ------------------------------------------------------------------ four-way stop

const FW_TREES: [number, number, number][] = [
  [112, 118, 34], [212, 66, 20], [604, 112, 30], [662, 214, 18],
  [96, 604, 30], [206, 668, 20], [612, 612, 34], [664, 506, 18],
];

function fourWayStop(s: number): string {
  let b = crossroads({ size: S, half: 60, walk: 22, crosswalks: true, stopLines: true, center: true, trees: FW_TREES });
  b += stopSign(450, 478) + stopSign(242, 450) + stopSign(270, 242) + stopSign(478, 270);

  // A: from the west, first to stop
  const ax = s < 3 ? arrive(s, 0.2, 1.4, -60, 220) : leave(s, 3, 4.4, 220, 800);
  // You: from the south, second
  const yy = s < 4 ? arrive(s, 0.6, 1.9, 780, 500) : leave(s, 4, 5.4, 500, -70);
  // C: from the north, third
  const cy = s < 5 ? arrive(s, 1, 2.3, -60, 220) : leave(s, 5, 6.4, 220, 790);

  const stopped = (a: number, b2: number) => s >= a && s < b2;
  b += guide([[262, 390], [480, 390]], P.green, span(s, 2.5, 2.8) - span(s, 3.3, 3.6));
  b += guide([[390, 452], [390, 240]], P.green, span(s, 3.5, 3.8) - span(s, 4.3, 4.6));
  b += guide([[330, 268], [330, 480]], P.green, span(s, 4.5, 4.8) - span(s, 5.3, 5.6));

  b += car(ax, 390, 90, { color: P.coral, brake: stopped(1.4, 3), settle: span(s, 1.4, 1.65) });
  b += car(390, yy, 0, { color: P.you, brake: stopped(1.9, 4), settle: span(s, 1.9, 2.15) });
  b += car(330, cy, 180, { color: P.butter, brake: stopped(2.3, 5), settle: span(s, 2.3, 2.55) });

  b += badge(220, 334, '1', span(s, 1.45, 1.75) - span(s, 3, 3.2), P.ink, P.white, BR);
  b += badge(336, 500, '2', span(s, 1.95, 2.25) - span(s, 4, 4.2), P.ink, P.white, BR);
  b += badge(330, 152, '3', span(s, 2.35, 2.65) - span(s, 5, 5.2), P.ink, P.white, BR);
  if (yy < 760 && yy > -60) b += tag(390, yy + 66, 'Du', P.you, 1, L);
  return svg(S, S, b);
}

// ------------------------------------------------------------------ right turn on red

const RR_TREES: [number, number, number][] = [
  [110, 112, 32], [604, 116, 30], [662, 220, 18], [214, 64, 18], [100, 612, 32], [208, 668, 18], [614, 620, 32],
];

/** position and heading of the turning car after `d` px along its path */
function rightTurnPath(d: number): [number, number, number] {
  const R = 50;
  const arc = (Math.PI / 2) * R;
  if (d <= 60) return [390, 500 - d, 0];
  if (d <= 60 + arc) {
    const phi = (d - 60) / R;
    return [440 - R * Math.cos(phi), 440 - R * Math.sin(phi), (phi * 180) / Math.PI];
  }
  return [440 + (d - 60 - arc), 390, 90];
}

function rightOnRed(s: number): string {
  let b = crossroads({ size: S, half: 60, walk: 22, crosswalks: true, stopLines: true, center: true, trees: RR_TREES });
  b += signal(456, 474, 'red') + signal(236, 452, 'green', 0.78);

  // pedestrian on the south crosswalk, walking east with the green cross traffic
  const pt = span(s, 1.1, 4.1);
  const px = lerp(258, 430, pt);
  const pOp = span(s, 1.1, 1.3) - span(s, 3.85, 4.1);
  if (pOp > 0) b += person(px, 436, 90, '#6d4fc2', P.skin[1]!, s * 1.7, false, pOp, 1.5);

  // cross traffic with green
  const cx = -50 + 420 * (s - 2.35);
  if (cx > -60 && cx < 790) b += car(cx, 390, 90, { color: P.coral });

  // you: approach, full stop, wait, turn
  let x = 390, y = 500, a = 0;
  if (s < 4.6) y = arrive(s, 0.2, 1.5, 780, 500);
  else {
    const L = 60 + (Math.PI / 2) * 50 + 380;
    [x, y, a] = rightTurnPath(L * easeIn(span(s, 4.6, 6.6)));
  }
  const waiting = s >= 1.5 && s < 4.6;
  b += curve([[390, 452], [390, 392], [530, 392]], P.green, span(s, 4.1, 4.4) - span(s, 5, 5.3));
  if (y < 790 && x < 800) {
    b += car(x, y, a, { color: P.you, blink: s > 0.4 && s < 6 ? 'right' : undefined, lit: blink(s), brake: waiting, settle: span(s, 1.5, 1.75) });
    b += tag(x, y + 66, 'Du', P.you, 1 - span(s, 4.55, 4.9), L);
  }
  b += tag(314, 500, 'Halt', P.red, span(s, 1.55, 1.85) - span(s, 2.55, 2.8), L);
  b += mark(330, 500, 'wait', span(s, 2.8, 3.1) - span(s, 4.1, 4.4), 26);
  return svg(S, S, b);
}

// ------------------------------------------------------------------ school bus

function house(x: number, y: number, w: number, h: number, roof: string): string {
  return rect(x + 5, y + 7, w, h, P.shadow, 6) + rect(x, y, w, h, roof, 6) + rect(x, y + h / 2 - 2, w, 4, shade(roof, -0.18), 2) + rect(x + w * 0.62, y + 10, 16, 16, shade(roof, -0.25), 3);
}

function schoolBus(s: number): string {
  let b = rect(0, 0, S, S, P.grass);
  b += hRoad(S, 290, 2, 70, 26);
  b += rect(0, 356, S, 2.5, P.yellow) + rect(0, 361.5, S, 2.5, P.yellow);
  b += house(70, 120, 150, 96, '#e9a07c') + house(470, 104, 170, 112, '#c4a7e7') + house(290, 150, 110, 70, '#9cc7e8');
  b += tree(258, 112, 26) + tree(420, 70, 20) + tree(684, 176, 22) + tree(32, 80, 22);
  b += tree(92, 560, 34) + tree(268, 620, 26) + tree(470, 566, 30) + tree(640, 640, 34) + bush(380, 520) + bush(560, 506);

  // bus heading west, stops with its front at x = 352
  const bx = s < 6.1 ? arrive(s, 0, 1.6, 920, 440) : leave(s, 6.1, 7.6, 440, -140);
  const redOn = s >= 1.6 && s < 5.8;
  const amberOn = s >= 0.5 && s < 1.6;
  const arm = span(s, 1.6, 1.9) - span(s, 5.6, 5.9);
  b += bus(bx, 325, 270, { red: redOn ? blink(s, 0.8) : null, amber: amberOn ? blink(s, 0.8) : null, arm });

  // car behind the bus, same direction
  const mx = s < 6.3 ? arrive(s, 0.9, 2.2, 800, 600) : leave(s, 6.3, 7.8, 600, -80);
  b += car(mx, 325, 270, { color: P.mint, brake: s >= 2.2 && s < 6.3, settle: span(s, 2.2, 2.45) });
  // you, opposite direction
  const yx = s < 6.4 ? arrive(s, 0.8, 2.3, -60, 216) : leave(s, 6.4, 7.8, 216, 800);
  b += car(yx, 395, 90, { color: P.you, brake: s >= 2.3 && s < 6.4, settle: span(s, 2.3, 2.55) });
  if (yx > -50 && yx < 790) b += tag(yx, 458, 'Du', P.you, 1, L);

  // both stop: stop marks while the red lights flash
  b += mark(600, 266, 'stop', span(s, 2.25, 2.55) - span(s, 5.8, 6.1), 26);
  b += mark(216, 344, 'stop', span(s, 2.35, 2.65) - span(s, 5.8, 6.1), 26);

  // two kids cross in front of the bus
  const kOp = span(s, 2.4, 2.65) - span(s, 5.2, 5.6);
  if (kOp > 0) {
    const ky = lerp(272, 470, smooth(span(s, 2.6, 5)));
    const kx = s > 5 ? (s - 5) * 40 : 0;
    b += person(286 + kx, ky, 180, '#ef6f8e', P.skin[0]!, s * 1.6, true, kOp);
    b += person(316 + kx, ky - 14, 180, '#4aa3df', P.skin[2]!, s * 1.6 + 0.4, true, kOp);
  }
  return svg(S, S, b);
}

// ------------------------------------------------------------------ freeway merge

const V3 = 1600 / 7; // right lane speed: two wraps of 800 px per loop
const V1 = 2400 / 7;
const V2 = 2000 / 7;
const wrap = (x0: number, v: number, s: number) => (((x0 + v * s) % 800) + 800) % 800 - 40;

function bezier(p0: [number, number], p1: [number, number], p2: [number, number], u: number): [number, number, number] {
  const x = (1 - u) ** 2 * p0[0] + 2 * (1 - u) * u * p1[0] + u ** 2 * p2[0];
  const y = (1 - u) ** 2 * p0[1] + 2 * (1 - u) * u * p1[1] + u ** 2 * p2[1];
  const dx = 2 * (1 - u) * (p1[0] - p0[0]) + 2 * u * (p2[0] - p1[0]);
  const dy = 2 * (1 - u) * (p1[1] - p0[1]) + 2 * u * (p2[1] - p1[1]);
  return [x, y, (Math.atan2(dx, -dy) * 180) / Math.PI];
}

function mergePos(s: number): [number, number, number] {
  if (s < 2.2) {
    const t = s / 2.2;
    return bezier([-40, 650], [100, 412], [260, 412], 0.4 * t + 0.6 * t * t);
  }
  const x = 260 + V3 * (s - 2.2);
  if (s < 3) return [x, 412, 90];
  if (s < 3.9) {
    const k = (s - 3) / 0.9;
    const y = lerp(412, 350, smooth(k));
    const dy = (-62 * 6 * k * (1 - k)) / 0.9;
    return [x, y, 90 + (Math.atan2(dy, V3) * 180) / Math.PI];
  }
  return [x, 350, 90];
}

function freewayMerge(s: number): string {
  let b = rect(0, 0, S, S, P.grass);
  b += tree(70, 70, 30) + tree(250, 110, 22) + tree(430, 60, 28) + tree(640, 100, 30);
  b += rect(0, 172, S, 18, '#c9c3b6') + rect(0, 189, S, 3, '#b3ad9f');
  // ramp first (white outline, then asphalt), freeway on top, acceleration lane y 380..444
  const ramp = 'M-70 700 Q 70 412 300 412 L 560 412';
  b += `<path d="${ramp}" fill="none" stroke="${P.line}" stroke-width="72"/>`;
  b += `<path d="${ramp}" fill="none" stroke="${P.road}" stroke-width="64"/>`;
  b += rect(0, 196, S, 188, P.road);
  b += `<path d="M560 380 L 664 380 L 560 444 Z" fill="${P.road}"/>`;
  b += `<path d="M560 446 L 664 382" fill="none" stroke="${P.line}" stroke-width="4"/>`;
  b += rect(0, 201, S, 3.5, P.yellow);
  b += dashedH(0, S, 260, P.line) + dashedH(10, S, 320, P.line);
  b += rect(0, 378, 236, 4, P.line) + rect(662, 378, 60, 4, P.line) + dashedH(240, 650, 380, P.line, 14, 14, 4);
  b += bush(120, 560, 16) + bush(420, 560, 14) + tree(560, 600, 34) + tree(320, 660, 26) + bush(660, 480, 14);

  b += car(wrap(100, V1, s), 230, 90, { color: P.lilac }) + car(wrap(500, V1, s), 230, 90, { color: P.sky });
  b += car(wrap(250, V2, s), 290, 90, { color: P.butter }) + car(wrap(650, V2, s), 290, 90, { color: P.butter });
  b += car(wrap(797, V3, s), 350, 90, { color: P.coral }) + car(wrap(397, V3, s), 350, 90, { color: P.mint });

  const [x, y, a] = mergePos(s);
  if (x < 790) {
    b += car(x, y, a, { color: P.you, blink: s > 1.8 && s < 3.9 ? 'left' : undefined, lit: blink(s) });
    b += tag(x, y + 62, 'Du', P.you, 1, L);
  }
  return svg(S, S, b);
}

// ------------------------------------------------------------------ compare panels

const PW = 360;
const SMALL_TREES: [number, number, number][] = [[60, 62, 26], [300, 60, 22], [62, 300, 22], [300, 302, 26]];

function smallCross(): string {
  return crossroads({ size: PW, half: 46, walk: 16, crosswalks: false, stopLines: false, center: false, trees: SMALL_TREES });
}

/** uncontrolled four-way crossing: coral from the west arrived first, you from the south */
function uncontrolled(rule: 'de' | 'ca'): string {
  const c = PW / 2;
  let b = smallCross();
  const youX = c + 23, youY = c + 46 + 44;
  const coralX = c - 46 - 44, coralY = c + 23;
  if (rule === 'de') b += guide([[youX, youY - 40], [youX, 40]], P.green);
  else b += guide([[coralX + 40, coralY], [PW - 40, coralY]], P.green);
  b += car(coralX, coralY, 90, { color: P.coral, brake: rule === 'de' });
  b += car(youX, youY, 0, { color: P.you, brake: rule === 'ca' });
  b += badge(coralX, coralY - 46, '1', 1, P.ink, P.white, 14) + badge(youX - 44, youY, '2', 1, P.ink, P.white, 14);
  b += tag(youX, youY + 54, 'Du');
  b += mark(rule === 'de' ? youX + 40 : coralX, rule === 'de' ? youY - 2 : coralY + 44, 'go');
  b += mark(rule === 'de' ? coralX : youX + 40, rule === 'de' ? coralY + 44 : youY - 2, 'wait');
  return svg(PW, PW, b);
}

/** T intersection: you on the through road heading east, coral leaves the side road (from your right) */
function tIntersection(rule: 'de' | 'ca'): string {
  const c = PW / 2, h = 46, w = 16;
  let b = rect(0, 0, PW, PW, P.walk);
  b += rect(-20, -20, PW + 40, c - h - w + 20, P.grass, 26);
  b += rect(-20, c + h + w, c - h - w + 20, PW, P.grass, 26) + rect(c + h + w, c + h + w, PW, PW, P.grass, 26);
  b += rect(0, c - h, PW, 2 * h, P.road) + rect(c - h, c, 2 * h, PW, P.road);
  for (const sx of [-1, 1]) {
    const x0 = c + sx * h, y0 = c + h, r = 22;
    b += rect(sx < 0 ? x0 - r : x0, y0, r, r, P.road) + circle(x0 + sx * r, y0 + r, r, P.walk);
  }
  b += tree(70, 64, 26) + tree(200, 48, 18) + tree(300, 70, 24) + tree(60, 300, 24) + tree(306, 300, 24);
  const youX = c - h - 52, youY = c + 23;
  const coX = c + 23, coY = c + h + 44;
  if (rule === 'de') b += curve([[coX, coY - 40], [coX, c - 24], [40, c - 24]], P.green);
  else b += guide([[youX + 40, youY], [PW - 36, youY]], P.green);
  b += car(youX, youY, 90, { color: P.you, brake: rule === 'de' });
  b += car(coX, coY, 0, { color: P.coral, brake: rule === 'ca', blink: 'left', lit: true });
  b += tag(youX, youY + 52, 'Du');
  b += mark(rule === 'de' ? coX + 42 : youX, rule === 'de' ? coY : youY - 44, 'go');
  b += mark(rule === 'de' ? youX : coX + 42, rule === 'de' ? youY - 44 : coY, 'wait');
  return svg(PW, PW, b);
}

function ambulance(x: number, y: number): string {
  let s = rect(-15, -33, 36, 76, P.shadow, 9);
  s += rect(-18, -38, 36, 76, P.white, 9) + rect(-18, -6, 36, 9, P.red);
  s += rect(-13, -30, 26, 8, P.glass, 3) + rect(-11, -18, 22, 5, P.redLit, 2.5) + rect(-11, -18, 11, 5, '#3d7be8', 2.5);
  s += circle(-8, -33, 4.6, P.white, `stroke="${P.ink}" stroke-width="1"`) + circle(8, -33, 4.6, P.white, `stroke="${P.ink}" stroke-width="1"`);
  s += circle(-8, -34, 2.2, P.ink) + circle(8, -34, 2.2, P.ink);
  s += rect(-3, 12, 6, 18, P.red, 1) + rect(-9, 18, 18, 6, P.red, 1);
  return group(x, y, 0, s);
}

/** Two lanes heading north, stopped traffic, ambulance from behind. */
function emergency(rule: 'de' | 'ca'): string {
  let b = rect(0, 0, PW, PW, P.grass);
  b += rect(86, 0, 214, PW, P.walk) + rect(100, 0, 186, PW, P.road);
  b += rect(104, 0, 3.5, PW, rule === 'de' ? P.line : P.yellow) + rect(278, 0, 3.5, PW, P.line) + dashedV(0, PW, 191, P.line);
  b += tree(40, 60, 26) + tree(36, 250, 22) + tree(330, 140, 22) + tree(332, 320, 20);
  const colors = [P.coral, P.butter, P.mint, P.lilac, P.sky];
  if (rule === 'de') {
    for (let i = 0; i < 3; i++) {
      const y = 56 + i * 92;
      b += car(130, y, -8, { color: colors[i]!, brake: true }) + car(254, y + 36, 8, { color: colors[i + 2]!, brake: true });
    }
  } else {
    for (let i = 0; i < 4; i++) b += car(256, 44 + i * 84, i % 2 ? 4 : -3, { color: colors[i]!, brake: true });
  }
  const ax = rule === 'de' ? 192 : 146;
  b += guide([[ax, 240], [ax, 60]], '#3d7be8', 1, 5);
  b += ambulance(ax, 302);
  return svg(PW, PW, b);
}

function bicycle(x: number, y: number, angle: number): string {
  let s = ellipse(2, 3, 9, 24, P.shadow);
  s += rect(-1.6, -24, 3.2, 14, P.ink, 1.6) + rect(-1.6, 10, 3.2, 14, P.ink, 1.6);
  s += rect(-11, -14, 22, 3, '#3a4252', 1.5);
  s += ellipse(0, 0, 9, 7, '#ff9f43') + circle(0, -1, 6, '#f1c7a0') + circle(0, -2, 6.4, '#4aa3df', 'opacity="0.95"');
  return group(x, y, angle, s, 1, 1.4);
}

/** Right turn across a bike lane: cross street at the top, bike lane on the right. */
function bikeLane(rule: 'de' | 'ca'): string {
  let b = rect(0, 0, PW, PW, P.walk);
  b += rect(-20, -20, 120, 70, P.grass, 22) + rect(300, -20, 80, 70, P.grass, 22);
  b += rect(-20, 172, 120, 210, P.grass, 22) + rect(300, 172, 80, 210, P.grass, 22);
  b += rect(0, 62, PW, 92, P.road) + rect(112, 62, 176, PW, P.road);
  b += dashedH(0, PW, 108, P.line, 18, 16, 3.5);
  // bike lane x 238..288, solid line, dashed in the last stretch before the corner
  b += rect(235, 300, 4, 60, P.line) + dashedV(166, 300, 237, P.line, 16, 12, 4);
  b += rect(198, 166, 3, PW, rule === 'de' ? P.line : P.yellow);
  b += tree(40, 250, 26) + tree(44, 340, 20) + tree(332, 250, 20) + tree(40, 20, 18);
  b += `<path d="M300 154 v-4" stroke="${P.curb}"/>`;
  b += bicycle(263, rule === 'de' ? 190 : 96, 0);
  if (rule === 'de') {
    b += guide([[263, 168], [263, 70]], P.green, 1, 5);
    b += car(218, 236, 0, { color: P.you, blink: 'right', lit: true, brake: true });
    b += tag(218, 290, 'Du') + mark(176, 236, 'wait') + mark(300, 196, 'go');
  } else {
    b += curve([[263, 226], [263, 138], [354, 134]], P.green, 1, 5);
    b += car(263, 266, 0, { color: P.you, blink: 'right', lit: true });
    b += tag(263, 320, 'Du');
    b += rect(306, 166, 3, 134, P.ink, 1.5) + rect(300, 166, 15, 3, P.ink, 1.5) + rect(300, 297, 15, 3, P.ink, 1.5);
    b += group(330, 233, -90, text(0, 5, '200 ft', 15, P.ink, 900));
  }
  return svg(PW, PW, b);
}

// ------------------------------------------------------------------ stills

function clock(x: number, y: number): string {
  return circle(x, y, 13, P.white, `stroke="${P.ink}" stroke-width="2.5"`) + `<path d="M${x} ${y - 7} V${y} L${x + 5} ${y + 3}" fill="none" stroke="${P.ink}" stroke-width="2.5" stroke-linecap="round"/>`;
}

function wheelchair(x: number, y: number): string {
  return (
    rect(x - 14, y - 14, 28, 28, '#2f6fd6', 6) +
    circle(x - 1, y - 8, 3, P.white) +
    `<path d="M${x - 1} ${y - 4} V${y + 3} H${x + 6} L${x + 8} ${y + 9}" fill="none" stroke="${P.white}" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/>` +
    `<path d="M${x - 5} ${y - 1} a7 7 0 1 0 9 9" fill="none" stroke="${P.white}" stroke-width="2.4" stroke-linecap="round"/>`
  );
}

/** Street with the five curb colours. */
function curbs(): string {
  const W = 720, H = 330;
  let b = rect(0, 0, W, H, P.grass);
  b += tree(60, 34, 24) + tree(250, 26, 20) + tree(470, 34, 24) + tree(670, 28, 20);
  b += rect(0, 64, W, 18, P.walk) + rect(0, 82, W, 150, P.road) + dashedH(0, W, 157, P.yellow, 30, 20, 4);
  b += rect(0, 232, W, 52, P.walk);
  const zones = [
    ['#e5484d'],
    ['#f2c94c'],
    ['#ffffff'],
    ['#3fb26f'],
    ['#3b78e7'],
  ];
  zones.forEach(([c], i) => {
    b += rect(i * 144 + 3, 228, 138, 10, c!, 3, `stroke="${shade(P.curb, -0.2)}" stroke-width="1"`);
  });
  b += mark(72, 196, 'stop', 1, 16);
  // yellow: van with a parcel
  let van = rect(-15, -40, 38, 86, P.shadow, 10) + rect(-19, -44, 38, 88, '#f0f0ea', 10) + rect(-14, -36, 28, 10, P.glass, 4) + rect(-15, -18, 30, 54, '#e2e2da', 6);
  van += circle(-9, -40, 4.6, P.white, `stroke="${P.ink}" stroke-width="1"`) + circle(9, -40, 4.6, P.white, `stroke="${P.ink}" stroke-width="1"`) + circle(-9, -41, 2.1, P.ink) + circle(9, -41, 2.1, P.ink);
  b += group(216, 196, 90, van);
  b += rect(268, 248, 22, 20, '#c8935a', 3) + rect(268, 255, 22, 4, '#a8763f', 1);
  // white: passenger getting out
  b += car(360, 196, 90, { color: P.lilac }) + person(380, 256, 180, P.coral, P.skin[1]!, 0.2);
  // green: time limited
  b += car(504, 196, 90, { color: P.mint }) + clock(554, 262);
  // blue: disabled parking
  b += car(648, 196, 90, { color: P.sky }) + wheelchair(696, 262);
  b += car(150, 120, 270, { color: P.butter });
  return svg(W, H, b);
}

/** Freeway with a carpool lane: diamond, double solid white lines, gap to enter. */
function hov(): string {
  const W = 720, H = 320;
  let b = rect(0, 0, W, H, P.grass) + rect(0, 22, W, 14, '#c9c3b6');
  b += rect(0, 36, W, 258, P.road) + rect(0, 39, W, 3.5, P.yellow) + rect(0, 290, W, 3.5, P.line);
  // carpool lane y 40..100, double solid white at 100 except the entry gap 300..470
  b += rect(0, 97, 300, 3, P.line) + rect(0, 103, 300, 3, P.line) + rect(470, 97, W - 470, 3, P.line) + rect(470, 103, W - 470, 3, P.line);
  b += dashedH(300, 470, 101.5, P.line, 18, 14, 4);
  b += dashedH(0, W, 166, P.line) + dashedH(12, W, 230, P.line);
  b += diamond(140, 70) + diamond(620, 70);
  b += car(400, 70, 90, { color: P.mint, people: 2 }) + tag(470, 70, '2+', P.green, 1, 1.85);
  b += car(230, 134, 90, { color: P.coral, people: 1 });
  b += car(560, 198, 90, { color: P.butter, people: 1 }) + car(90, 262, 90, { color: P.lilac, people: 1 });
  b += tree(80, 308, 0);
  return svg(W, H, b);
}

// ------------------------------------------------------------------ catalogue

export const SCENES: Record<SceneId, Scene> = {
  'four-way-stop': {
    kind: 'video', w: S, h: S, duration: 8, fps: 30, render: fourWayStop, stillAt: 2.9,
    alt: 'Kreuzung mit vier Stoppschildern: drei Autos halten nacheinander und fahren in derselben Reihenfolge weiter.',
    caption: 'Alle halten. Wer zuerst angehalten hat, fährt zuerst: das Auto von links (1), dann du (2), dann das Auto von oben (3).',
  },
  'right-on-red': {
    kind: 'video', w: S, h: S, duration: 8, fps: 30, render: rightOnRed, stillAt: 3.2,
    alt: 'Du hältst an der roten Ampel, lässt einen Fußgänger und den Querverkehr vorbei und biegst dann bei Rot rechts ab.',
    caption: 'Rot für dich: vollständig anhalten, den Fußgänger über den Überweg lassen, den Querverkehr abwarten, dann rechts abbiegen. Die Ampel bleibt rot.',
  },
  'school-bus': {
    kind: 'video', w: S, h: S, duration: 9, fps: 30, render: schoolBus, stillAt: 3.6,
    alt: 'Ein Schulbus hält mit roten Blinklichtern und Stopp-Arm. Das Auto dahinter und dein Auto im Gegenverkehr halten, bis die Kinder die Straße überquert haben und die roten Lichter aus sind.',
    caption: 'Rote Blinklichter und STOP-Arm: Beide Richtungen halten, bis die Kinder drüben sind und die Lichter aus sind.',
  },
  'freeway-merge': {
    kind: 'video', w: S, h: S, duration: 7, fps: 30, render: freewayMerge, stillAt: 3.35,
    alt: 'Du fährst über die Auffahrt, beschleunigst auf das Tempo des Verkehrs, blinkst links und fädelst in eine Lücke ein.',
    caption: 'Auf der Auffahrt auf das Tempo des Verkehrs beschleunigen, blinken, in die Lücke einfädeln. Nicht anhalten.',
  },
  uncontrolled: {
    kind: 'compare', w: PW, h: PW, de: () => uncontrolled('de'), ca: () => uncontrolled('ca'),
    deAlt: 'Kreuzung ohne Schilder, Regel in Deutschland: Du kommst von rechts und fährst zuerst, das Auto von links wartet.',
    caAlt: 'Dieselbe Kreuzung in Kalifornien: Das Auto von links war zuerst da und fährt zuerst, du wartest.',
    deCaption: 'Du kommst von rechts und fährst zuerst, obwohl das andere Auto früher da war.',
    caCaption: 'Das Auto links war zuerst da (1) und fährt zuerst. Du (2) wartest.',
  },
  't-intersection': {
    kind: 'compare', w: PW, h: PW, de: () => tIntersection('de'), ca: () => tIntersection('ca'),
    deAlt: 'T-Kreuzung in Deutschland: Das Auto aus der Einmündung kommt von rechts und fährt zuerst, du wartest auf der durchgehenden Straße.',
    caAlt: 'T-Kreuzung in Kalifornien: Du fährst auf der durchgehenden Straße zuerst, das Auto aus der endenden Straße wartet.',
    deCaption: 'Das Auto aus der Einmündung kommt von rechts und darf zuerst.',
    caCaption: 'Du bist auf der durchgehenden Straße und darfst zuerst.',
  },
  emergency: {
    kind: 'compare', w: PW, h: PW, de: () => emergency('de'), ca: () => emergency('ca'),
    deAlt: 'Stau auf zwei Spuren in Deutschland: Die Autos bilden eine Rettungsgasse in der Mitte, der Krankenwagen fährt hindurch.',
    caAlt: 'Dieselbe Straße in Kalifornien: Alle Autos fahren nach rechts und halten, der Krankenwagen fährt links vorbei.',
    deCaption: 'Rettungsgasse zwischen der linken Spur und der Spur daneben.',
    caCaption: 'Alle fahren an den rechten Rand und halten.',
  },
  'bike-lane': {
    kind: 'compare', w: PW, h: PW, de: () => bikeLane('de'), ca: () => bikeLane('ca'),
    deAlt: 'Rechts abbiegen in Deutschland: Du bleibst in deiner Spur und lässt den Radfahrer geradeaus durchfahren.',
    caAlt: 'Rechts abbiegen in Kalifornien: Du fährst hinter dem Radfahrer in den Radstreifen und biegst von dort ab.',
    deCaption: 'In deiner Spur bleiben, den Radfahrer geradeaus durchlassen, dann abbiegen.',
    caCaption: 'Höchstens 200 Fuß vorher hinter dem Radfahrer in den Radstreifen, dann abbiegen.',
  },
  curbs: {
    kind: 'still', w: 720, h: 330, render: curbs,
    alt: 'Straße mit fünf Bordsteinfarben: rot ohne Auto, gelb mit Lieferwagen, weiß mit aussteigender Person, grün mit Uhr, blau mit Rollstuhlsymbol.',
    caption: 'Von links: Rot, Gelb, Weiß, Grün, Blau.',
  },
  hov: {
    kind: 'still', w: 720, h: 320, render: hov,
    alt: 'Freeway mit Carpool-Spur ganz oben: Rauten auf der Fahrbahn, doppelte durchgezogene weiße Linien und eine Lücke, an der man wechseln darf.',
    caption: 'Rauten markieren die Carpool-Spur. Wechseln nur dort, wo die doppelte weiße Linie unterbrochen ist.',
  },
};

/** Static SVG for a scene (video scenes: the poster frame). */
export function still(id: SceneId, side?: 'de' | 'ca'): string {
  const sc = SCENES[id];
  if (sc.kind === 'video') return sc.render(sc.stillAt);
  if (sc.kind === 'still') return sc.render();
  return side === 'ca' ? sc.ca() : sc.de();
}

export const VIDEO_IDS = (Object.keys(SCENES) as SceneId[]).filter((id) => SCENES[id].kind === 'video');

