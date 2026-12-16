// Gotowe rysunki: dzielnik, LED z rezystorem, obwód z dwoma źródłami, rezystor z paskami.
import * as G from './svg.js';

export function dividerSvg({ Uin = 'U<tspan dy="4" font-size="10">we</tspan>', R1 = '', R2 = '', RL = null, out = '?' } = {}) {
  const xo = RL !== null ? 350 : 290, o = [];
  o.push(G.batV(40, 30, 230, 'U', Uin, 'r'));
  o.push(G.wire([[40, 30], [170, 30]]), G.resV(170, 30, 130, 'R1', R1), G.resV(170, 130, 230, 'R2', R2));
  o.push(G.wire([[170, 130], [xo, 130]]), G.dot(170, 130), G.wire([[40, 230], [xo, 230]]), G.dot(170, 230));
  if (RL !== null) o.push(G.resV(262, 130, 230, 'RL', RL, 'r', 'load'), G.dot(262, 130), G.dot(262, 230));
  o.push(`<circle class="term" cx="${xo}" cy="130" r="4.5"/><circle class="term" cx="${xo}" cy="230" r="4.5"/>`,
    `<line class="w thin cu" x1="${xo}" y1="214" x2="${xo}" y2="150"/>`, G.arrow(xo, 148, 'u'),
    `<text x="${xo + 12}" y="176" class="b">U<tspan dy="4" font-size="10">wy</tspan></text>`,
    `<text x="${xo + 12}" y="196" class="val">${out}</text>`);
  return G.svg(xo + 70, 246, o.join(''), 'Dzielnik napięcia: dwa rezystory szeregowo, wyjście z punktu między nimi');
}

export function ledSvg({ U = '', R = '', color = '#e5322d', glow = 0, Uf = '' } = {}) {
  const o = [];
  o.push(`<defs><radialGradient id="gl"><stop offset="0" stop-color="${color}" stop-opacity=".95"/><stop offset="1" stop-color="${color}" stop-opacity="0"/></radialGradient></defs>`);
  o.push(`<circle cx="262" cy="110" r="${30 + 46 * glow}" fill="url(#gl)" opacity="${Math.min(1, glow * 1.2)}" class="glow"/>`);
  o.push(G.batV(40, 30, 190, 'U', U, 'r'), G.wire([[40, 30], [92, 30]]), G.resH(92, 30, 'R', R), G.wire([[180, 30], [262, 30]]));
  o.push(G.ledV(262, 30, 190, 'LED', Uf, 'r'), G.wire([[262, 190], [40, 190]]), G.arrow(212, 30, 'r', 'I'));
  return G.svg(380, 206, o.join('').replace('class="diode"', `class="diode" style="fill:${color}"`), 'Dioda LED z rezystorem ograniczającym prąd');
}

export function kirchSvg({ E1 = '', E2 = '', R1 = '', R2 = '', R3 = '' } = {}) {
  const o = [];
  o.push(G.batV(40, 30, 220, 'E1', E1, 'r'), G.wire([[40, 30], [70, 30]]), G.resH(70, 30, 'R1', R1), G.wire([[158, 30], [210, 30]]));
  o.push(G.resV(210, 30, 220, 'R3', R3, 'r'), G.wire([[210, 30], [262, 30]]), G.resH(262, 30, 'R2', R2), G.wire([[350, 30], [380, 30]]));
  o.push(G.batV(380, 30, 220, 'E2', E2, 'l'), G.wire([[40, 220], [380, 220]]), G.dot(210, 30), G.dot(210, 220));
  o.push(`<text x="210" y="16" text-anchor="middle" class="b">A</text>`, `<text x="210" y="240" text-anchor="middle" class="mute">masa (0 V)</text>`);
  o.push(G.arrow(186, 30, 'r', 'I1'), G.arrow(236, 30, 'l', 'I2'), G.arrow(210, 186, 'd', 'I3'));
  return G.svg(420, 250, o.join(''), 'Obwód z dwoma źródłami E1 i E2 połączonymi przez R1 i R2 z węzłem A, z którego R3 idzie do masy');
}

// ---- kod paskowy ----
export const COLORS = [
  ['czarny', '#1d1d1f'], ['brązowy', '#7a4520'], ['czerwony', '#d3262a'], ['pomarańczowy', '#f07a14'], ['żółty', '#f3cf1b'],
  ['zielony', '#2a9a45'], ['niebieski', '#2361cc'], ['fioletowy', '#7c3cbc'], ['szary', '#8b9097'], ['biały', '#f6f6f4'],
];
export const MULTS = [...COLORS.slice(0, 7).map((c, i) => [c[0], c[1], 10 ** i]), ['złoty', '#c8a13a', 0.1], ['srebrny', '#bfc3c8', 0.01]];
export const TOLS = [['złoty', '#c8a13a', 5], ['srebrny', '#bfc3c8', 10], ['brązowy', '#7a4520', 1], ['czerwony', '#d3262a', 2]];

/** Rezystor z 4 paskami; bands = [hex, hex, hex, hex] */
export function resistorSvg(bands, title = 'Rezystor z paskami kodu barwnego') {
  const xs = [96, 122, 148, 206];
  return G.svg(320, 96,
    `<line class="lead" x1="0" y1="48" x2="320" y2="48"/>` +
    `<path class="body" d="M70 26 q-8 0 -8 10 v24 q0 10 8 10 h18 q6 -4 12 -4 h120 q6 0 12 4 h18 q8 0 8 -10 v-24 q0 -10 -8 -10 h-18 q-6 4 -12 4 h-120 q-6 0 -12 -4z"/>` +
    bands.map((c, i) => `<rect x="${xs[i]}" y="${i === 0 || i === 3 ? 27 : 30}" width="12" height="${i === 0 || i === 3 ? 42 : 36}" fill="${c}" class="band"/>`).join(''),
    title);
}

/** Wartość -> paski [cyfra1, cyfra2, mnożnik] lub null, jeśli się nie da 2 cyframi. */
export function toBands(v) {
  for (let m = MULTS.length - 1; m >= 0; m--) {
    const d = v / MULTS[m][2], r = Math.round(d);
    if (r >= 10 && r <= 99 && Math.abs(d - r) < 1e-6) return [Math.floor(r / 10), r % 10, m];
  }
  return null;
}
