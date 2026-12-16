// Liczby: formatowanie z przedrostkami SI (przecinek dziesiętny), parsowanie wpisów użytkownika, szereg E12.

const PREF = [[1e9, 'G'], [1e6, 'M'], [1e3, 'k'], [1, ''], [1e-3, 'm'], [1e-6, 'µ'], [1e-9, 'n'], [1e-12, 'p']];
const MUL = { G: 1e9, M: 1e6, k: 1e3, K: 1e3, m: 1e-3, u: 1e-6, 'µ': 1e-6, n: 1e-9, p: 1e-12 };

const comma = (x) => String(x).replace('.', ',');

/** Liczba bez jednostki, z przecinkiem, sig cyfr znaczących. */
export function num(v, sig = 4) {
  if (!isFinite(v)) return '—';
  const s = comma(+v.toPrecision(sig)).replace('-', '−');
  if (/e/.test(s)) return s;
  const [i, f] = s.split(',');
  const gi = i.replace(/\d(?=(\d{3})+$)/g, (d) => d + ' ');
  return (i.replace('−', '').length > 4 ? gi : i) + (f ? ',' + f : '');
}

/** Wybór przedrostka dla wartości: zwraca [mnożnik, przedrostek]. */
export function prefixFor(v, allowed = PREF) {
  const a = Math.abs(v);
  if (a === 0) return [1, ''];
  for (const p of allowed) if (a >= p[0] * 0.99995) return p;
  return allowed[allowed.length - 1];
}

/** 0.0047, 'A' -> "4,7 mA" */
export function fmt(v, unit = '', sig = 3) {
  if (!isFinite(v)) return '—';
  if (v === 0) return '0 ' + unit;
  let [m, p] = prefixFor(v);
  let x = +(v / m).toPrecision(sig);
  if (Math.abs(x) >= 1000 && m < 1e9) { const i = PREF.findIndex((q) => q[0] === m); [m, p] = PREF[i - 1]; x = +(v / m).toPrecision(sig); }
  return num(x, sig) + ' ' + p + unit;
}

/** Wartość w zadanej jednostce z przedrostkiem: fmtIn(0.047,1e-3,'mA') -> "47 mA" */
export function fmtIn(v, mul, unit, sig = 6) {
  return num(v / mul, sig) + ' ' + unit;
}

/** Jednostka do pola odpowiedzi dobrana do wartości: {u:'mA', mul:1e-3} */
export function unitFor(v, base) {
  const [m, p] = prefixFor(v);
  return { u: p + base, mul: m };
}

/**
 * Parsuje wpis: "4,7k", "4k7", "4R7", "0.0047", "2,2 mA", "1e-3", "100 Ω".
 * Zwraca {v, pref}; pref=false gdy nie podano przedrostka (wtedy liczba jest w jednostce pola).
 */
export function parse(str) {
  if (str == null) return { v: NaN, pref: false };
  const s = String(str).trim().replace(/\(.*\)\s*$/, '').replace(/(B\/s|\/min)\s*$/, '').replace(/\s+/g, '').replace(/,/g, '.').replace('μ', 'µ').replace('−', '-');
  if (!s) return { v: NaN, pref: false };
  let m = s.match(/^([+-]?\d+)([pnuµmkKMGR])(\d+)([A-Za-zΩ]*)$/);
  if (m) {
    const val = parseFloat(m[1] + '.' + m[3]);
    return m[2] === 'R' ? { v: val, pref: true, mulIsOne: true } : { v: val * MUL[m[2]], pref: true };
  }
  m = s.match(/^([+-]?(?:\d+\.?\d*|\.\d+)(?:[eE][+-]?\d+)?)([pnuµmkKMG]?)([A-Za-zΩ%°]*)$/);
  if (!m) return { v: NaN, pref: false };
  const val = parseFloat(m[1]);
  // "ohm"/"om" zaczyna się od litery, która nie jest przedrostkiem, więc tu trafia do m[3]
  if (m[2]) return { v: val * MUL[m[2]], pref: true };
  // jednostka bez przedrostka ("120 V") oznacza jednostkę podstawową
  if (/^(V|A|W|Ω|ohm|om|F|S|s|C|J|Hz)$/i.test(m[3])) return { v: val, pref: true };
  return { v: val, pref: false };
}

/** Wartość w SI z wpisu; liczba bez przedrostka jest w jednostce pola (mul). */
export function parseIn(str, mul = 1) {
  const r = parse(str);
  if (!isFinite(r.v)) return NaN;
  if (r.mulIsOne) return r.v; // 4R7 = 4,7 Ω
  return r.pref ? r.v : r.v * mul;
}

export function close(a, b, rel = 0.02) {
  if (!isFinite(a)) return false;
  return Math.abs(a - b) <= Math.max(rel * Math.abs(b), 1e-12);
}

// ---- szereg E12 i losowanie ----
export const E12 = [1, 1.2, 1.5, 1.8, 2.2, 2.7, 3.3, 3.9, 4.7, 5.6, 6.8, 8.2];

/** Wszystkie wartości E12 w przedziale [min, max]. */
export function eRange(min, max) {
  const out = [];
  for (let d = -2; d <= 7; d++) for (const e of E12) {
    const v = +(e * 10 ** d).toPrecision(3);
    if (v >= min * 0.999 && v <= max * 1.001) out.push(v);
  }
  return out;
}

/** Najbliższa wartość E12 nie mniejsza niż v. */
export function e12Up(v) {
  const d = Math.floor(Math.log10(v));
  for (let k = d - 1; k <= d + 1; k++) for (const e of E12) {
    const x = +(e * 10 ** k).toPrecision(3);
    if (x >= v * 0.9999) return x;
  }
  return v;
}

/** Najbliższa (logarytmicznie) wartość E12. */
export function e12Near(v) {
  const d = Math.floor(Math.log10(v));
  let best = v, bd = Infinity;
  for (let k = d - 1; k <= d + 1; k++) for (const e of E12) {
    const x = +(e * 10 ** k).toPrecision(3);
    const dd = Math.abs(Math.log(x / v));
    if (dd < bd) { bd = dd; best = x; }
  }
  return best;
}

export const pick = (a) => a[Math.floor(Math.random() * a.length)];
export const rnd = (a, b) => a + Math.random() * (b - a);
export const randE = (min, max) => pick(eRange(min, max));
