// Wykresy liniowe SVG rysowane w szerokości kontenera (przerysowanie przy zmianie rozmiaru).
import { num } from './num.js';

function ticks(a, b, n = 5) {
  const span = b - a || 1, step0 = span / n, mag = 10 ** Math.floor(Math.log10(step0));
  const step = [1, 2, 2.5, 5, 10].map((m) => m * mag).find((s) => span / s <= n) || mag * 10;
  const out = [];
  for (let v = Math.ceil(a / step - 1e-9) * step; v <= b + 1e-9; v += step) out.push(+v.toPrecision(10));
  return out;
}

const charts = new Set();
const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver((es) => es.forEach((e) => render(e.target))) : null;

/**
 * spec: {h, x:[min,max], y:[min,max], xl, yl, xf(v)->tekst, yf(v)->tekst,
 *        series:[{pts:[[x,y]...], cls, label}], hl:[{y, label}], vl:[{x, label}], dots:[{x,y,label}]}
 */
export function chart(el, spec) {
  el._spec = spec;
  if (!charts.has(el)) { charts.add(el); ro?.observe(el); }
  render(el);
}

function render(el) {
  const s = el._spec; if (!s) return;
  const leg = s.series.filter((x) => x.label), nl = leg.length > 1 ? leg.length : 0;
  const W = Math.max(260, el.clientWidth || 480), H = (s.h || 220) + nl * 18, L = 48, Rr = 14, T = 14, B = 38 + nl * 18;
  const [x0, x1] = s.x, [y0, y1] = s.y;
  const X = (v) => L + (v - x0) / (x1 - x0) * (W - L - Rr), Y = (v) => T + (1 - (v - y0) / (y1 - y0)) * (H - T - B);
  const xf = s.xf || ((v) => num(v, 3)), yf = s.yf || ((v) => num(v, 3));
  const o = [];
  for (const t of ticks(y0, y1, 4)) o.push(`<line class="gl" x1="${L}" x2="${W - Rr}" y1="${Y(t)}" y2="${Y(t)}"/><text x="${L - 6}" y="${Y(t) + 4}" text-anchor="end">${yf(t)}</text>`);
  for (const t of ticks(x0, x1, Math.max(3, Math.floor(W / 90)))) o.push(`<text x="${X(t)}" y="${H - B + 18}" text-anchor="middle">${xf(t)}</text>`);
  o.push(`<line class="ax" x1="${L}" x2="${W - Rr}" y1="${Y(Math.max(y0, Math.min(y1, 0)))}" y2="${Y(Math.max(y0, Math.min(y1, 0)))}"/><line class="ax" x1="${L}" x2="${L}" y1="${T}" y2="${H - B}"/>`);
  for (const h of s.hl || []) o.push(`<line class="hl" x1="${L}" x2="${W - Rr}" y1="${Y(h.y)}" y2="${Y(h.y)}"/><text class="hlt" x="${W - Rr - 4}" y="${Y(h.y) - 5}" text-anchor="end">${h.label}</text>`);
  for (const v of s.vl || []) o.push(`<line class="hl" x1="${X(v.x)}" x2="${X(v.x)}" y1="${T}" y2="${H - B}"/><text class="hlt" x="${X(v.x) + 4}" y="${T + 12}">${v.label}</text>`);
  for (const se of s.series) o.push(`<polyline class="ln ${se.cls || ''}" points="${se.pts.map(([a, b]) => `${X(a).toFixed(1)},${Y(b).toFixed(1)}`).join(' ')}"/>`);
  for (const d of s.dots || []) o.push(`<circle class="pd" cx="${X(d.x)}" cy="${Y(d.y)}" r="4.5"/><text class="hlt" x="${X(d.x) + 8}" y="${Y(d.y) + 16}">${d.label}</text>`);
  if (s.xl && !nl) o.push(`<text class="axl" x="${W - Rr}" y="${H - 4}" text-anchor="end">${s.xl}</text>`);
  if (s.yl) o.push(`<text class="axl" x="${L}" y="${T - 2}" text-anchor="start" dx="4">${s.yl}</text>`);
  if (nl) o.push(leg.map((x, i) => `<text class="leg ${x.cls || ''}" x="${L}" y="${H - 6 - (nl - 1 - i) * 18}">— ${x.label}</text>`).join(''));
  el.innerHTML = `<svg class="chart" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}" role="img" aria-label="${s.title || 'Wykres'}"><title>${s.title || 'Wykres'}</title>${o.join('')}</svg>`;
}
