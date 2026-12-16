// Symulator płytki stykowej: łączy otwory w węzły, buduje netlistę i rozwiązuje ją solverem MNA.
// Diody LED modelowane odcinkowo-liniowo: wyłączona = przerwa, włączona = U0 + Rs·I (iteracja stanów).
import { solve } from './lib/solver.js';

export const COLS = 16;
export const ROWS_T = ['a', 'b', 'c', 'd', 'e'], ROWS_B = ['f', 'g', 'h', 'i', 'j'];
export const LED_COLORS = [['czerwona', 2.0, '#e5322d'], ['żółta', 2.1, '#f2c014'], ['zielona', 2.1, '#2fae4e'], ['niebieska', 3.0, '#2f6fe0'], ['biała', 3.0, '#eef2f7']];
export const LED_RS = 12;          // Ω — przy 10 mA daje dokładnie U_f z tabeli
export const LED_WARN = 0.02, LED_BURN = 0.05;
const R_WIRE = 0.01, R_BAT = 0.5, R_OFF = 1e9;

/** Otwór 'c-5' → węzeł: pasek górny T5, dolny B5 albo szyna TP/TN/BP/BN. */
export function nodeOf(h) {
  const [r, c] = h.split('-');
  if (ROWS_T.includes(r)) return 'T' + c;
  if (ROWS_B.includes(r)) return 'B' + c;
  return r.toUpperCase();
}

const conducts = (p) => p.t === 'W' || (p.t === 'SW' && p.on) || (p.t === 'BTN' && p.pressed);

/**
 * board = {U: napięcie baterii, parts: [{id, t:'R'|'LED'|'W'|'SW'|'BTN', a, b, v?, c?, on?, pressed?, burnt?}]}
 * Zwraca {V: {węzeł: napięcie względem TN}, p: {id: {U, I, P, st}}, Ibat, short}
 */
export function simulate(board) {
  const names = new Map([['TN', 0], ['BAT', 1], ['TP', 2]]);
  const idx = (n) => { if (!names.has(n)) names.set(n, names.size); return names.get(n); };
  for (const p of board.parts) { idx(nodeOf(p.a)); idx(nodeOf(p.b)); }
  ['BP', 'BN'].forEach(idx);
  const base = [{ t: 'V', a: 1, b: 0, v: board.U }, { t: 'R', a: 1, b: 2, v: R_BAT }];
  for (let i = 1; i < names.size; i++) base.push({ t: 'R', a: i, b: 0, v: 1e9 }); // gmin: węzły „w powietrzu”
  const leds = board.parts.filter((p) => p.t === 'LED' && !p.burnt);
  const on = new Map(leds.map((p) => [p.id, false]));
  let res;
  for (let it = 0; it < 40; it++) {
    const els = [...base];
    for (const p of board.parts) {
      const a = idx(nodeOf(p.a)), b = idx(nodeOf(p.b));
      if (p.t === 'R') els.push({ t: 'R', a, b, v: p.v });
      else if (conducts(p)) els.push({ t: 'R', a, b, v: R_WIRE });
      else if (p.t === 'LED' && on.get(p.id)) {
        const U0 = LED_COLORS[p.c][1] - LED_RS * 0.01;
        els.push({ t: 'R', a, b, v: LED_RS }, { t: 'I', a: b, b: a, v: U0 / LED_RS });
      }
    }
    res = solve(names.size, els);
    let changed = false;
    for (const p of leds) {
      const Vak = res.V[idx(nodeOf(p.a))] - res.V[idx(nodeOf(p.b))], U0 = LED_COLORS[p.c][1] - LED_RS * 0.01;
      if (!on.get(p.id) && Vak > U0 + 1e-9) { on.set(p.id, true); changed = true; }
      else if (on.get(p.id) && Vak < U0 - 1e-9) { on.set(p.id, false); changed = true; }
    }
    if (!changed) break;
  }
  const V = {};
  for (const [n, i] of names) V[n] = res.V[i];
  const out = {};
  for (const p of board.parts) {
    const U = V[nodeOf(p.a)] - V[nodeOf(p.b)];
    let I = 0;
    if (p.t === 'R') I = U / p.v;
    else if (conducts(p)) I = U / R_WIRE;
    else if (p.t === 'LED' && on.get(p.id)) I = (U - (LED_COLORS[p.c][1] - LED_RS * 0.01)) / LED_RS;
    out[p.id] = { U, I, P: p.t === 'LED' ? U * I : Math.abs(U * I), same: nodeOf(p.a) === nodeOf(p.b) };
  }
  const Ibat = (V.BAT - V.TP) / R_BAT;
  return { V, p: out, Ibat, short: Ibat > 3 };
}

/** Stan opisowy elementu po symulacji. */
export function status(p, r) {
  if (r.same) return 'oba końce w tym samym pasku — element jest zwarty i nic nie robi';
  if (p.t === 'LED') {
    if (p.burnt) return 'przepalona';
    if (r.I <= 1e-6) return r.U < -0.5 ? 'odwrotnie spolaryzowana — nie świeci' : 'nie świeci';
    if (r.I > LED_WARN) return 'prąd powyżej 20 mA — zbyt jasno, dioda szybko się zużyje';
    return 'świeci';
  }
  if (p.t === 'R' && r.P > 0.25) return 'moc powyżej 0,25 W — rezystor się przegrzewa';
  if (p.t === 'SW') return p.on ? 'zamknięty (przewodzi)' : 'otwarty';
  if (p.t === 'BTN') return p.pressed ? 'wciśnięty' : 'puszczony (naciśnij i przytrzymaj)';
  return '';
}
