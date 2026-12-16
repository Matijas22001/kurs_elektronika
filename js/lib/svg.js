// Prymitywy schematów w symbolach IEC (PN-EN 60617): rezystor jako prostokąt, źródło jako ogniwo.

export const wire = (pts, cls = 'w') => `<polyline class="${cls}" points="${pts.map((p) => p.join(',')).join(' ')}"/>`;
export const dot = (x, y) => `<circle class="dot" cx="${x}" cy="${y}" r="3.5"/>`;

/** Tekst z indeksem dolnym i powrotem do linii bazowej: sub('U','f',' = 2 V') */
export const sub = (a, b, rest = '') => `${a}<tspan dy="4" font-size="10">${b}</tspan>${rest ? `<tspan dy="-4">${rest}</tspan>` : ''}`;

/** "R12" -> R z indeksem dolnym 12 */
export function lab(name) {
  const s = String(name);
  if (/^[A-Z]{3,}$/.test(s)) return s; // np. LED — bez indeksu
  const m = s.match(/^([A-Z])([0-9A-Za-z]+)$/);
  return m ? `${m[1]}<tspan dy="4" font-size="10">${m[2]}</tspan>` : s;
}

const txt = (x, y, s, anchor = 'middle', cls = '') =>
  `<text x="${x}" y="${y}" text-anchor="${anchor}"${cls ? ` class="${cls}"` : ''}>${s}</text>`;

export function term(x, y, label, side = 'l') {
  return `<circle class="term" cx="${x}" cy="${y}" r="4.5"/>` +
    txt(side === 'l' ? x - 10 : x + 10, y + 5, label, side === 'l' ? 'end' : 'start', 'b');
}

/** Rezystor poziomo, zajmuje odcinek x..x+88 na wysokości y. */
export function resH(x, y, name, val, cls = '') {
  return wire([[x, y], [x + 22, y]]) +
    `<rect class="r ${cls}" x="${x + 22}" y="${y - 8}" width="44" height="16" rx="1"/>` +
    wire([[x + 66, y], [x + 88, y]]) +
    txt(x + 44, y - 15, lab(name)) +
    (val ? txt(x + 44, y + 26, val, 'middle', 'val') : '');
}

/** Rezystor pionowo między y1 a y2 (środek), opis po prawej (side='r') lub lewej. */
export function resV(x, y1, y2, name, val, side = 'r', cls = '') {
  const c = (y1 + y2) / 2, tx = side === 'r' ? x + 15 : x - 15, an = side === 'r' ? 'start' : 'end';
  return wire([[x, y1], [x, c - 22]]) +
    `<rect class="r ${cls}" x="${x - 8}" y="${c - 22}" width="16" height="44" rx="1"/>` +
    wire([[x, c + 22], [x, y2]]) +
    txt(tx, c - 3, lab(name), an) + (val ? txt(tx, c + 15, val, an, 'val') : '');
}

/** Ogniwo pionowo między y1 (góra, +) a y2 (dół). */
export function batV(x, y1, y2, name, val, side = 'r') {
  const c = (y1 + y2) / 2, tx = side === 'r' ? x + 20 : x - 20, an = side === 'r' ? 'start' : 'end';
  return wire([[x, y1], [x, c - 5]]) + wire([[x, c + 5], [x, y2]]) +
    `<line class="w" x1="${x - 15}" y1="${c - 5}" x2="${x + 15}" y2="${c - 5}"/>` +
    `<line class="w thick" x1="${x - 8}" y1="${c + 5}" x2="${x + 8}" y2="${c + 5}"/>` +
    txt(side === 'r' ? x - 12 : x + 12, c - 11, '+', 'middle', 'pm') +
    txt(tx, c - 2, lab(name), an) + (val ? txt(tx, c + 16, val, an, 'val') : '');
}

/** Dioda LED pionowo, anoda na górze (prąd w dół). */
export function ledV(x, y1, y2, name, val, side = 'r') {
  const c = (y1 + y2) / 2, tx = side === 'r' ? x + 38 : x - 38, an = side === 'r' ? 'start' : 'end';
  return wire([[x, y1], [x, c - 10]]) + wire([[x, c + 10], [x, y2]]) +
    `<polygon class="diode" points="${x - 11},${c - 10} ${x + 11},${c - 10} ${x},${c + 9}"/>` +
    `<line class="w" x1="${x - 11}" y1="${c + 10}" x2="${x + 11}" y2="${c + 10}"/>` +
    `<path class="w thin" d="M${x + 14} ${c - 4} l10 -8 M${x + 18} ${c + 3} l10 -8"/>` +
    `<path class="ah" d="M${x + 24} ${c - 12} l-5 1 l3 3z M${x + 28} ${c - 5} l-5 1 l3 3z"/>` +
    txt(tx, c - 2, lab(name), an) + (val ? txt(tx, c + 16, val, an, 'val') : '');
}

/** Strzałka kierunku prądu na przewodzie: dir r|l|u|d */
export function arrow(x, y, dir, label) {
  const p = { r: `${x - 5},${y - 5} ${x + 5},${y} ${x - 5},${y + 5}`, l: `${x + 5},${y - 5} ${x - 5},${y} ${x + 5},${y + 5}`,
    d: `${x - 5},${y - 5} ${x},${y + 5} ${x + 5},${y - 5}`, u: `${x - 5},${y + 5} ${x},${y - 5} ${x + 5},${y + 5}` }[dir];
  const lp = dir === 'r' || dir === 'l' ? [x, y - 10, 'middle'] : [x + 10, y + 4, 'start'];
  return `<polygon class="ah cu" points="${p}"/>` + (label ? txt(lp[0], lp[1], lab(label), lp[2], 'cu') : '');
}

export function svg(w, h, body, title) {
  return `<svg class="sch" viewBox="0 0 ${w} ${h}" width="${w}" height="${h}" role="img" aria-label="${title}"><title>${title}</title>${body}</svg>`;
}

// ---- symbole Etapu 2–3 ----
const t2 = (x, y, s, an = 'start', cls = '') => `<text x="${x}" y="${y}" text-anchor="${an}"${cls ? ` class="${cls}"` : ''}>${s}</text>`;

/** Kondensator pionowo (okładki poziome). elko=true: elektrolityczny (biegunowy, + na górze). */
export function capV(x, y1, y2, name, val, side = 'r', elko = false) {
  const c = (y1 + y2) / 2, tx = side === 'r' ? x + 22 : x - 22, an = side === 'r' ? 'start' : 'end';
  return wire([[x, y1], [x, c - 5]]) + wire([[x, c + 5], [x, y2]]) +
    `<line class="w thick" x1="${x - 14}" y1="${c - 5}" x2="${x + 14}" y2="${c - 5}"/>` +
    (elko ? `<rect class="elko" x="${x - 14}" y="${c + 3}" width="28" height="5"/>` + t2(x - 20, c - 9, '+', 'middle', 'pm')
      : `<line class="w thick" x1="${x - 14}" y1="${c + 5}" x2="${x + 14}" y2="${c + 5}"/>`) +
    t2(tx, c - 2, lab(name), an) + (val ? t2(tx, c + 16, val, an, 'val') : '');
}

/** Masa (trzy kreski malejące) w punkcie (x,y). */
export const gnd = (x, y) => wire([[x, y], [x, y + 8]]) +
  `<path class="w" d="M${x - 12} ${y + 8}h24M${x - 7} ${y + 13}h14M${x - 3} ${y + 18}h6"/>`;

/** Tranzystor NPN: baza z lewej w (x-30,y), kolektor u góry (x+10,y-30), emiter na dole (x+10,y+30). */
export function npn(x, y, name = 'T1') {
  return `<circle class="w" cx="${x + 2}" cy="${y}" r="20"/>` +
    wire([[x - 30, y], [x - 8, y]]) + `<line class="w thick" x1="${x - 8}" y1="${y - 11}" x2="${x - 8}" y2="${y + 11}"/>` +
    wire([[x - 8, y - 5], [x + 10, y - 16], [x + 10, y - 30]]) + wire([[x - 8, y + 5], [x + 10, y + 16], [x + 10, y + 30]]) +
    `<polygon class="ah" points="${x + 10},${y + 16} ${x + 1},${y + 15} ${x + 5},${y + 8}"/>` +
    t2(x + 28, y + 4, lab(name));
}

/** MOSFET N wzbogacany: bramka z lewej (x-30,y), dren u góry (x+12,y-30), źródło na dole (x+12,y+30). */
export function nmos(x, y, name = 'Q1') {
  return wire([[x - 30, y], [x - 8, y]]) + `<line class="w" x1="${x - 8}" y1="${y - 14}" x2="${x - 8}" y2="${y + 14}"/>` +
    [-12, 0, 12].map((d) => `<line class="w thick" x1="${x - 2}" y1="${y + d - 5}" x2="${x - 2}" y2="${y + d + 5}"/>`).join('') +
    wire([[x - 2, y - 12], [x + 12, y - 12], [x + 12, y - 30]]) + wire([[x - 2, y + 12], [x + 12, y + 12], [x + 12, y + 30]]) +
    wire([[x - 2, y], [x + 12, y], [x + 12, y + 12]]) + `<polygon class="ah" points="${x - 1},${y} ${x + 7},${y - 4} ${x + 7},${y + 4}"/>` +
    t2(x + 22, y + 4, lab(name));
}

/** Dioda pionowo (anoda u góry). zener=true: dioda Zenera. */
export function diodeV(x, y1, y2, name, val, side = 'r', zener = false, up = false) {
  const c = (y1 + y2) / 2, tx = side === 'r' ? x + 20 : x - 20, an = side === 'r' ? 'start' : 'end', d = up ? -1 : 1;
  return wire([[x, y1], [x, c - 9]]) + wire([[x, c + 9], [x, y2]]) +
    `<polygon class="dio" points="${x - 10},${c - 9 * d} ${x + 10},${c - 9 * d} ${x},${c + 8 * d}"/>` +
    (zener ? `<path class="w" d="M${x - 14} ${c + 9 * d + 4 * d} l4 ${-4 * d} h20 l4 ${-4 * d}"/>` : `<line class="w" x1="${x - 10}" y1="${c + 9 * d}" x2="${x + 10}" y2="${c + 9 * d}"/>`) +
    t2(tx, c - 2, lab(name), an) + (val ? t2(tx, c + 16, val, an, 'val') : '');
}

/** Łącznik zwierny poziomo x..x+60 na wysokości y. closed=true rysuje zamknięty. */
export function switchH(x, y, name = 'S1', closed = false, push = false) {
  return wire([[x, y], [x + 16, y]]) + wire([[x + 44, y], [x + 60, y]]) +
    `<circle class="term" cx="${x + 16}" cy="${y}" r="3"/><circle class="term" cx="${x + 44}" cy="${y}" r="3"/>` +
    (push ? `<path class="w" d="M${x + 14} ${y - (closed ? 3 : 10)}h32M${x + 30} ${y - (closed ? 3 : 10)}v-10M${x + 24} ${y - (closed ? 13 : 20)}h12"/>`
      : `<line class="w" x1="${x + 16}" y1="${y}" x2="${x + 44}" y2="${y - (closed ? 0 : 14)}"/>`) +
    t2(x + 30, y + 22, lab(name), 'middle');
}
