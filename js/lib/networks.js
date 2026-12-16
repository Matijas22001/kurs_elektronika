// Sieci szeregowo-równoległe: drzewo {t:'R'|'S'|'P'}, rezystancja zastępcza, rozwiązanie krok po kroku,
// rysowanie schematu i weryfikacja ogólnym solverem MNA.
import { fmt } from './num.js';
import * as G from './svg.js';
import { solve as mna } from './solver.js';

export const R = (v) => ({ t: 'R', v });
export const S = (...k) => ({ t: 'S', k });
export const P = (...k) => ({ t: 'P', k });

export const leaves = (n) => (n.t === 'R' ? [n] : n.k.flatMap(leaves));
export function number(root) { leaves(root).forEach((l, i) => (l.id = i + 1)); return root; }
export const req = (n) => n.t === 'R' ? n.v : n.t === 'S' ? n.k.reduce((s, c) => s + req(c), 0) : 1 / n.k.reduce((s, c) => s + 1 / req(c), 0);
const ids = (n) => leaves(n).map((l) => l.id).join('');
const Ω = (v) => fmt(v, 'Ω');

/** Etykieta HTML: R₁, R₂₃ albo Rz dla całości. */
export const hl = (n, root, sym = 'R') => `${sym}<sub>${n === root ? 'z' : ids(n)}</sub>`;
const hs = (n, sym) => `${sym}<sub>${ids(n)}</sub>`;

/** Kroki zwijania obwodu do Rz. */
export function reduceSteps(root) {
  const out = [];
  (function w(n) {
    if (n.t === 'R') return;
    n.k.forEach(w);
    const L = hl(n, root), ks = n.k, names = ks.map((c) => hl(c, root)).join(', '), v = req(n);
    if (n.t === 'S') {
      out.push(`${names} — połączenie <b>szeregowe</b>, rezystancje się sumują:<br>` +
        `${L} = ${ks.map((c) => hl(c, root)).join(' + ')} = ${ks.map((c) => Ω(req(c))).join(' + ')} = <b>${Ω(v)}</b>`);
    } else if (ks.length === 2) {
      const [a, b] = ks;
      out.push(`${names} — połączenie <b>równoległe</b>:<br>` +
        `${L} = ${hl(a, root)}·${hl(b, root)} / (${hl(a, root)} + ${hl(b, root)}) = ${Ω(req(a))}·${Ω(req(b))} / (${Ω(req(a))} + ${Ω(req(b))}) = <b>${Ω(v)}</b>`);
    } else {
      out.push(`${names} — połączenie <b>równoległe</b>, sumują się odwrotności:<br>` +
        `1/${L} = ${ks.map((c) => '1/' + hl(c, root)).join(' + ')} &nbsp;→&nbsp; ${L} = <b>${Ω(v)}</b>`);
    }
  })(root);
  return out;
}

/** Rozpływ prądów: ustawia .U i .I w każdym węźle drzewa. */
export function solveTree(root, U) {
  (function w(n, u, i) {
    n.U = u; n.I = i;
    if (n.t === 'S') n.k.forEach((c) => w(c, i * req(c), i));
    if (n.t === 'P') n.k.forEach((c) => w(c, u, u / req(c)));
  })(root, U, U / req(root));
  return root;
}

function pathTo(n, target) {
  if (n === target) return [n];
  if (n.t === 'R') return null;
  for (const c of n.k) { const p = pathTo(c, target); if (p) return [n, ...p]; }
  return null;
}

/** Kroki „rozwijania” od źródła do wybranego rezystora (po solveTree). */
export function backSteps(root, target, U) {
  const out = [`Prąd pobierany ze źródła: I = U / R<sub>z</sub> = ${fmt(U, 'V')} / ${Ω(req(root))} = <b>${fmt(root.I, 'A')}</b>`];
  const p = pathTo(root, target);
  for (let i = 0; i < p.length - 1; i++) {
    const par = p[i], ch = p[i + 1], PL = hl(par, root), CL = hl(ch, root);
    const Ul = par === root ? 'U' : hs(par, 'U'), Il = par === root ? 'I' : hs(par, 'I');
    if (par.t === 'S') {
      out.push(`${CL} jest w szeregu wewnątrz ${PL}, więc płynie przez nie ten sam prąd ${Il} = ${fmt(par.I, 'A')}.<br>` +
        `${hs(ch, 'U')} = ${Il} · ${CL} = ${fmt(par.I, 'A')} · ${Ω(req(ch))} = <b>${fmt(ch.U, 'V')}</b>`);
    } else {
      out.push(`${CL} to jedna z gałęzi równoległych ${PL}, więc jest na niej to samo napięcie ${Ul} = ${fmt(par.U, 'V')}.<br>` +
        `${hs(ch, 'I')} = ${Ul} / ${CL} = ${fmt(par.U, 'V')} / ${Ω(req(ch))} = <b>${fmt(ch.I, 'A')}</b>`);
    }
  }
  const t = p[p.length - 1];
  out.push(`Wynik dla ${hl(t, root)}: ${hs(t, 'U')} = <b>${fmt(t.U, 'V')}</b>, ${hs(t, 'I')} = <b>${fmt(t.I, 'A')}</b> ` +
    `(kontrola z prawa Ohma: ${hs(t, 'U')} / ${hs(t, 'I')} = ${Ω(t.U / t.I)}).`);
  return out;
}

/** Bilans mocy jako sprawdzenie. */
export function powerCheck(root, U) {
  const ps = leaves(root).map((l) => l.U * l.I), sum = ps.reduce((a, b) => a + b, 0);
  return `Sprawdzenie bilansem mocy: źródło oddaje P = U·I = ${fmt(U, 'V')} · ${fmt(root.I, 'A')} = ${fmt(U * root.I, 'W')}; ` +
    `rezystory pobierają ${leaves(root).map((l) => fmt(l.U * l.I, 'W')).join(' + ')} = ${fmt(sum, 'W')}. Zgadza się.`;
}

/** Netlista do solvera MNA: źródło U między węzłem 1 (+) a masą. */
export function toNet(root, U) {
  const els = [{ t: 'V', a: 1, b: 0, v: U }];
  let next = 2;
  (function w(n, a, b) {
    if (n.t === 'R') return els.push({ t: 'R', a, b, v: n.v, id: n.id });
    if (n.t === 'P') return n.k.forEach((c) => w(c, a, b));
    let cur = a;
    n.k.forEach((c, i) => { const nb = i === n.k.length - 1 ? b : next++; w(c, cur, nb); cur = nb; });
  })(root, 1, 0);
  return { nodes: next, els };
}

/** Niezależna weryfikacja: maksymalny błąd względny prądów drzewa vs MNA. */
export function verify(root, U) {
  const { nodes, els } = toNet(root, U), r = mna(nodes, els);
  let err = 0;
  els.forEach((e, i) => { if (e.t === 'R') { const l = leaves(root).find((x) => x.id === e.id); err = Math.max(err, Math.abs(Math.abs(r.I[i]) - l.I) / l.I); } });
  return err;
}

// ---- rysowanie ----
const CW = 88, CH = 62, CA = 30, GAP = 12, PAD = 22;
function lay(n) {
  if (n.t === 'R') return Object.assign(n, { w: CW, hh: CH, a: CA });
  n.k.forEach(lay);
  if (n.t === 'S') {
    n.a = Math.max(...n.k.map((c) => c.a));
    n.w = n.k.reduce((s, c) => s + c.w, 0);
    n.hh = n.a + Math.max(...n.k.map((c) => c.hh - c.a));
  } else {
    n.w = Math.max(...n.k.map((c) => c.w)) + 2 * PAD;
    n.hh = n.k.reduce((s, c) => s + c.hh, 0) + GAP * (n.k.length - 1);
    n.a = n.k[0].a;
  }
  return n;
}
function draw(n, x, y, o, val, hi) {
  if (n.t === 'R') return o.push(G.resH(x, y + n.a, 'R' + n.id, val(n), n === hi ? 'hi' : ''));
  if (n.t === 'S') { let cx = x; for (const c of n.k) { draw(c, cx, y + n.a - c.a, o, val, hi); cx += c.w; } return; }
  let cy = y; const ys = [];
  for (const c of n.k) {
    draw(c, x + PAD, cy, o, val, hi);
    const ay = cy + c.a; ys.push(ay);
    o.push(G.wire([[x, ay], [x + PAD, ay]]), G.wire([[x + PAD + c.w, ay], [x + n.w, ay]]));
    cy += c.hh + GAP;
  }
  o.push(G.wire([[x, ys[0]], [x, ys[ys.length - 1]]]), G.wire([[x + n.w, ys[0]], [x + n.w, ys[ys.length - 1]]]));
  ys.slice(0, -1).forEach((ay) => o.push(G.dot(x, ay), G.dot(x + n.w, ay)));
}

/**
 * Schemat. opts.mode: 'AB' (zaciski A-B) lub 'src' (ze źródłem U).
 * opts.val(leaf) -> tekst wartości; opts.U -> tekst przy źródle; opts.hi -> podświetlony rezystor.
 */
export function schematic(root, opts = {}) {
  lay(root);
  const o = [], val = opts.val || ((l) => Ω(l.v));
  if (opts.mode === 'AB') {
    const ox = 46, oy = 12, ay = oy + root.a;
    draw(root, ox, oy, o, val, opts.hi);
    o.push(G.wire([[ox - 28, ay], [ox, ay]]), G.wire([[ox + root.w, ay], [ox + root.w + 28, ay]]),
      G.term(ox - 28, ay, 'A', 'l'), G.term(ox + root.w + 28, ay, 'B', 'r'));
    return G.svg(ox + root.w + 56, oy + root.hh + 6, o.join(''), opts.title || 'Schemat połączenia rezystorów między zaciskami A i B');
  }
  const ox = 118, oy = 14, ay = oy + root.a, xr = ox + root.w + 26, yb = Math.max(oy + root.hh + 18, ay + 96), bx = 36;
  draw(root, ox, oy, o, val, opts.hi);
  o.push(G.wire([[ox + root.w, ay], [xr, ay], [xr, yb], [bx, yb]]), G.wire([[bx, ay], [ox, ay]]),
    G.batV(bx, ay, yb, 'U', opts.U ?? ''), G.arrow((bx + ox) / 2 + 14, ay, 'r', 'I'));
  return G.svg(xr + 14, yb + 12, o.join(''), opts.title || 'Schemat obwodu ze źródłem napięcia');
}
