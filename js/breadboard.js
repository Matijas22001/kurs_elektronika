// Wirtualna płytka stykowa: dotykowe wstawianie elementów, symulacja na żywo, miernik i wyzwania.
import { simulate, status, nodeOf, COLS, ROWS_T, ROWS_B, LED_COLORS, LED_BURN } from './bbsim.js';
import { fmt, eRange } from './lib/num.js';
import { COLORS, MULTS, toBands } from './lib/figs.js';
import { store, save, log } from './ui.js';

const P = 26, X0 = 46;
const Y = { tp: 28, tn: 52, a: 96, b: 122, c: 148, d: 174, e: 200, f: 252, g: 278, h: 304, i: 330, j: 356, bp: 400, bn: 424 };
const W = X0 + (COLS - 1) * P + 34, H = 446;
const RV = eRange(10, 1e6);
const NAMES = { R: 'Rezystor', LED: 'Dioda LED', W: 'Przewód', SW: 'Przełącznik', BTN: 'Przycisk' };
const JUMP = ['#2a7de1', '#2fa84f', '#e8a317', '#8a4fd1', '#e5632d'];
const xy = (h) => { const [r, c] = h.split('-'); return [X0 + (c - 1) * P, Y[r]]; };
const ALL_HOLES = [...['tp', 'tn'], ...ROWS_T, ...ROWS_B, ...['bp', 'bn']].flatMap((r) => Array.from({ length: COLS }, (_, i) => `${r}-${i + 1}`));

const PRESETS = {
  led: { U: 5, parts: [{ t: 'W', a: 'tp-2', b: 'a-2' }, { t: 'R', a: 'c-2', b: 'c-6', v: 330 }, { t: 'LED', a: 'b-6', b: 'b-9', c: 0 }, { t: 'W', a: 'a-9', b: 'tn-9' }] },
  dzielnik: { U: 9, parts: [{ t: 'R', a: 'tp-3', b: 'a-3', v: 10000 }, { t: 'R', a: 'b-3', b: 'tn-3', v: 4700 }] },
  przelacznik: { U: 5, parts: [{ t: 'W', a: 'tp-2', b: 'a-2' }, { t: 'SW', a: 'b-2', b: 'b-5', on: false }, { t: 'R', a: 'c-5', b: 'c-9', v: 470 }, { t: 'LED', a: 'b-9', b: 'b-12', c: 2 }, { t: 'W', a: 'a-12', b: 'tn-12' }] },
  pusta: { U: 5, parts: [] },
};

const CH = [
  { id: 'led1', t: 'Pierwsza dioda', d: 'Zapal czerwoną diodę prądem 5–15 mA przy zasilaniu 5 V.', ok: (b, s) => b.U === 5 && lit(b, s, 0.005, 0.015).some((p) => p.c === 0) },
  { id: 'dwie', t: 'Dwie diody równolegle', d: 'Dwie diody świecą jednocześnie (każda 5–15 mA), każda w osobnej gałęzi z własnym rezystorem.', ok: (b, s) => { const l = lit(b, s, 0.005, 0.015); return new Set(l.map((p) => nodeOf(p.a))).size >= 2; } },
  { id: 'seria', t: 'Diody szeregowo', d: 'Zasilanie 9 V, dwie czerwone diody w szeregu z jednym rezystorem, prąd 5–15 mA.', ok: (b, s) => { const l = lit(b, s, 0.005, 0.015).filter((p) => p.c === 0); return b.U === 9 && l.some((x) => l.some((y) => x !== y && Math.abs(s.p[x.id].I - s.p[y.id].I) < 1e-6)); } },
  { id: 'dzielnik', t: 'Dzielnik napięcia', d: 'Przy zasilaniu 5 V zbuduj z dwóch rezystorów punkt, w którym jest 2,4–2,6 V. Sprawdź go miernikiem.', ok: (b, s) => b.U === 5 && Object.entries(s.V).some(([n, v]) => /^[TB]\d/.test(n) && v >= 2.4 && v <= 2.6 && b.parts.filter((p) => p.t === 'R' && (nodeOf(p.a) === n || nodeOf(p.b) === n)).length >= 2) },
  { id: 'wylacznik', t: 'Wyłącznik', d: 'Przełącznik włącza i wyłącza diodę (świeci 2–20 mA, po przełączeniu gaśnie).', ok: (b) => b.parts.some((sw) => sw.t === 'SW' && [true, false].map((on) => lit({ ...b, parts: b.parts.map((p) => (p === sw ? { ...p, on } : p)) }, simulate({ ...b, parts: b.parts.map((p) => (p === sw ? { ...p, on } : p)) }), 0.002, 0.02).length).filter(Boolean).length === 1) },
  { id: 'dolne', t: 'Dolne szyny', d: 'Przenieś zasilanie przewodami na dolne szyny i zapal diodę (5–15 mA) wpiętą w dolną połowę płytki (rzędy f–j).', ok: (b, s) => s.V.TP > 1 && Math.abs(s.V.BP - s.V.TP) < 0.05 && Math.abs(s.V.BN) < 0.05 && lit(b, s, 0.005, 0.015).some((p) => nodeOf(p.a).startsWith('B') || nodeOf(p.b).startsWith('B')) },
];
function lit(b, s, lo, hi) { return b.parts.filter((p) => p.t === 'LED' && !p.burnt && s.p[p.id] && s.p[p.id].I >= lo && s.p[p.id].I <= hi); }

export function mountBoard(root) {
  let board = store.bb ? JSON.parse(JSON.stringify(store.bb)) : { ...JSON.parse(JSON.stringify(PRESETS.led)), preset: true };
  board.parts.forEach((p, i) => (p.id ??= i + 1));
  let tool = 'sel', pending = null, sel = null, probe = [], focusNode = null, undo = [], sim = null, lastR = 330, lastC = 0, msg = '';
  const nid = () => Math.max(0, ...board.parts.map((p) => p.id)) + 1;
  const occupied = (h) => board.parts.some((p) => p.a === h || p.b === h);
  const commit = (fn) => { undo.push(JSON.stringify(board)); if (undo.length > 60) undo.shift(); fn(); board.preset = false; persist(); draw(); };
  const persist = () => { store.bb = board; save(); };

  root.innerHTML = `
    <div class="bb-tools" role="toolbar" aria-label="Narzędzia płytki">
      ${[['sel', 'Wybierz'], ['R', 'Rezystor'], ['LED', 'LED'], ['W', 'Przewód'], ['SW', 'Przełącznik'], ['BTN', 'Przycisk'], ['M', 'Miernik']].map(([k, l]) => `<button type="button" class="tool" data-tool="${k}" aria-pressed="${k === tool}">${l}</button>`).join('')}
    </div>
    <div class="bb-bar">
      <label for="bb-u">Bateria <select id="bb-u">${[3, 5, 9].map((u) => `<option value="${u}">${u} V</option>`).join('')}</select></label>
      <label for="bb-pre">Przykład <select id="bb-pre"><option value="">wybierz…</option><option value="led">Dioda z rezystorem</option><option value="dzielnik">Dzielnik napięcia</option><option value="przelacznik">Dioda z przełącznikiem</option><option value="pusta">Pusta płytka</option></select></label>
      <button type="button" class="btn sm" id="bb-undo">Cofnij</button>
    </div>
    <p class="bb-msg" id="bb-msg" aria-live="polite"></p>
    <div class="bb-wrap scroll"><svg id="bb" class="bb" viewBox="0 0 ${W} ${H}" width="${W}" height="${H}" role="application" aria-label="Płytka stykowa"></svg></div>
    <div class="bb-ins" id="bb-ins"></div>
    <h2>Wyzwania</h2><ol class="chal" id="bb-ch"></ol>`;
  const svg = root.querySelector('#bb');

  const hint = () => ({
    sel: 'Dotknij elementu, żeby zobaczyć prąd i napięcie. Dotknij otworu — podświetlą się otwory połączone z nim i pokaże się napięcie względem minusa.',
    R: 'Dotknij dwóch otworów: końce rezystora.', LED: 'Dotknij dwóch otworów: najpierw anoda (+, dłuższa nóżka), potem katoda.',
    W: 'Dotknij dwóch otworów, które chcesz połączyć przewodem.', SW: 'Dotknij dwóch otworów: końce przełącznika. Potem w trybie „Wybierz” przełączasz go dotknięciem.',
    BTN: 'Dotknij dwóch otworów. Przycisk przewodzi tylko, gdy go przytrzymujesz.', M: 'Dotknij otworu dla czerwonej sondy, potem dla czarnej. Miernik pokaże napięcie między nimi.',
  })[tool];

  function partSvg(p, r) {
    const [x1, y1] = xy(p.a), [x2, y2] = xy(p.b), mx = (x1 + x2) / 2, my = (y1 + y2) / 2, ang = Math.atan2(y2 - y1, x2 - x1) * 180 / Math.PI, len = Math.hypot(x2 - x1, y2 - y1);
    const s = sel === p.id ? ' sel' : '';
    const hit = `<line class="hit" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
    if (p.t === 'W') {
      const col = [p.a, p.b].some((h) => h.startsWith('tp') || h.startsWith('bp')) ? '#d42a22' : [p.a, p.b].some((h) => h.startsWith('tn') || h.startsWith('bn')) ? '#1d2229' : JUMP[p.id % JUMP.length];
      const nx = -(y2 - y1) / (len || 1), ny = (x2 - x1) / (len || 1), k = Math.min(30, len * 0.25);
      return `<g class="part${s}" data-id="${p.id}"><path class="jw" stroke="${col}" d="M${x1} ${y1} Q${mx + nx * k} ${my + ny * k} ${x2} ${y2}"/>${hit}</g>`;
    }
    const leads = `<line class="lead" x1="${x1}" y1="${y1}" x2="${x2}" y2="${y2}"/>`;
    const body = (inner) => `<g transform="translate(${mx} ${my}) rotate(${ang})">${inner}</g>`;
    if (p.t === 'R') {
      const bl = Math.min(40, len - 8), bd = toBands(p.v), cols = bd ? [COLORS[bd[0]][1], COLORS[bd[1]][1], MULTS[bd[2]][1], '#c8a13a'] : [];
      const hot = r && r.P > 0.25 ? ' hot' : '';
      return `<g class="part${s}" data-id="${p.id}">${leads}${body(`<rect class="rbody${hot}" x="${-bl / 2}" y="-6" width="${bl}" height="12" rx="5"/>${cols.map((c, i) => `<rect x="${-bl / 2 + 6 + i * (bl - 14) / 3 + (i === 3 ? 2 : 0)}" y="-6" width="3.5" height="12" fill="${c}"/>`).join('')}`)}${hit}</g>`;
    }
    if (p.t === 'LED') {
      const [, , col] = LED_COLORS[p.c], I = r ? r.I : 0, g = p.burnt ? 0 : Math.min(1, I / 0.012);
      return `<g class="part${s}" data-id="${p.id}">${leads}${g > 0.02 ? `<circle cx="${mx}" cy="${my}" r="${12 + 16 * g}" fill="${col}" opacity="${0.15 + 0.45 * g}" class="glow"/>` : ''}
        ${body(`<circle r="9" fill="${p.burnt ? '#3a3a3a' : col}" opacity="${p.burnt ? 1 : 0.45 + 0.55 * g}" class="ledb2"/><line x1="6" y1="-8" x2="6" y2="8" class="flat"/>${p.burnt ? '<path class="x" d="M-5 -5L5 5M5 -5L-5 5"/>' : ''}`)}
        <text class="pl" x="${x1 + (x2 - x1) * 0.12}" y="${y1 + (y2 - y1) * 0.12 - 7}" text-anchor="middle">+</text>${hit}</g>`;
    }
    if (p.t === 'SW') return `<g class="part${s}" data-id="${p.id}">${leads}${body(`<rect class="swb" x="-13" y="-8" width="26" height="16" rx="3"/><rect class="knob" x="${p.on ? 1 : -11}" y="-5" width="10" height="10" rx="2"/>`)}${hit}</g>`;
    return `<g class="part btn-p${s}" data-id="${p.id}">${leads}${body(`<rect class="swb" x="-10" y="-10" width="20" height="20" rx="3"/><circle class="knob" r="${p.pressed ? 4 : 6}"/>`)}${hit}</g>`;
  }

  function draw() {
    sim = simulate(board);
    for (const p of board.parts) if (p.t === 'LED' && !p.burnt && sim.p[p.id].I > LED_BURN) { p.burnt = true; msg = 'Dioda dostała ponad 50 mA i się przepaliła. Dodaj rezystor ograniczający prąd i wymień ją w panelu elementu.'; persist(); sim = simulate(board); }
    checkChallenges();
    const o = [];
    o.push(`<rect class="bbg" x="0" y="0" width="${W}" height="${H}" rx="10"/>`);
    o.push(`<rect class="chan" x="20" y="${(Y.e + Y.f) / 2 - 6}" width="${W - 40}" height="12" rx="3"/>`);
    for (const [r, cls] of [['tp', 'rp'], ['tn', 'rn'], ['bp', 'rp'], ['bn', 'rn']]) o.push(`<line class="${cls}" x1="${X0 - 14}" x2="${W - 20}" y1="${Y[r] + (r.endsWith('p') ? -12 : 12)}" y2="${Y[r] + (r.endsWith('p') ? -12 : 12)}"/><text class="rl" x="${W - 12}" y="${Y[r] + 4}" text-anchor="middle">${r.endsWith('p') ? '+' : '−'}</text>`);
    for (let c = 1; c <= COLS; c++) o.push(`<text class="cn" x="${X0 + (c - 1) * P}" y="${Y.a - 16}" text-anchor="middle">${c}</text><text class="cn" x="${X0 + (c - 1) * P}" y="${Y.j + 24}" text-anchor="middle">${c}</text>`);
    for (const r of [...ROWS_T, ...ROWS_B]) o.push(`<text class="cn" x="${X0 - 22}" y="${Y[r] + 4}" text-anchor="middle">${r}</text>`);
    // bateria: przewody do górnych szyn
    o.push(`<g class="batg"><rect x="4" y="${Y.tp - 10}" width="18" height="${Y.tn - Y.tp + 20}" rx="3"/><text x="13" y="${Y.tp + 2}" text-anchor="middle">+</text><text x="13" y="${Y.tn + 6}" text-anchor="middle">−</text></g>`);
    o.push(`<path class="jw" stroke="#d42a22" d="M22 ${Y.tp - 4} H${X0 - 14}"/><path class="jw" stroke="#1d2229" d="M22 ${Y.tn + 4} H${X0 - 14}"/>`);
    const hl = focusNode;
    for (const h of ALL_HOLES) {
      const [x, y] = xy(h), occ = occupied(h), on = hl && nodeOf(h) === hl;
      o.push(`<g class="hole${occ ? ' occ' : ''}${pending === h ? ' pend' : ''}${on ? ' node' : ''}" data-h="${h}"><circle class="hhit" cx="${x}" cy="${y}" r="12"/><rect x="${x - 4.5}" y="${y - 4.5}" width="9" height="9" rx="1.5"/></g>`);
    }
    for (const p of board.parts) o.push(partSvg(p, sim.p[p.id]));
    probe.forEach((h, i) => { const [x, y] = xy(h); o.push(`<circle class="probe ${i ? 'blk' : 'red'}" cx="${x}" cy="${y}" r="7"/>`); });
    svg.innerHTML = o.join('');
    svg.classList.toggle('placing', tool !== 'sel');
    root.querySelector('#bb-u').value = String(board.U);
    // komunikat
    const m = root.querySelector('#bb-msg');
    let line = sim.short ? `<b class="bad">Zwarcie!</b> Bateria oddaje ${fmt(sim.Ibat, 'A')} — plus i minus są połączone niemal bez oporu. W prawdziwym obwodzie przewody i bateria mocno by się nagrzały.` : `Prąd z baterii: <b>${sim.Ibat < 1e-6 ? '0 A' : fmt(sim.Ibat, 'A', 3)}</b>.`;
    if (probe.length === 2) line += ` Miernik: <b>U = ${fmt(sim.V[nodeOf(probe[0])] - sim.V[nodeOf(probe[1])], 'V', 3)}</b> (czerwona − czarna).`;
    else if (tool === 'M' && probe.length === 1) line += ' Teraz dotknij otworu dla czarnej sondy.';
    if (focusNode && tool === 'sel') line += ` Otwór w węźle ${focusNode.replace(/^T(\d+)/, 'pasek $1 (a–e)').replace(/^B(\d+)/, 'pasek $1 (f–j)').replace('TP', 'górna szyna +').replace('TN', 'górna szyna −').replace('BP', 'dolna szyna +').replace('BN', 'dolna szyna −')}: <b>${fmt(sim.V[focusNode] ?? 0, 'V', 3)}</b> względem górnej szyny −.`;
    m.innerHTML = (msg ? `<span class="${msg.startsWith('Wyzwanie') ? 'good' : 'warn'}">${msg}</span> ` : '') + line + `<br><span class="mute">${hint()}</span>`;
    inspector(); challenges();
  }

  function inspector() {
    const el = root.querySelector('#bb-ins'), p = board.parts.find((x) => x.id === sel);
    if (!p) { el.innerHTML = ''; return; }
    const r = sim.p[p.id], st = status(p, r);
    el.innerHTML = `<div class="ins">
      <h3>${NAMES[p.t]}${p.t === 'R' ? ' ' + fmt(p.v, 'Ω') : p.t === 'LED' ? ' ' + LED_COLORS[p.c][0] : ''}</h3>
      <div class="big"><div><small>Napięcie</small><b>${fmt(Math.abs(r.U) < 1e-6 ? 0 : r.U, 'V', 3)}</b></div><div><small>Prąd</small><b>${fmt(Math.abs(r.I) < 1e-7 ? 0 : Math.abs(r.I), 'A', 3)}</b></div>${p.t === 'R' || p.t === 'LED' ? `<div><small>Moc</small><b>${fmt(Math.abs(r.P) < 1e-9 ? 0 : r.P, 'W', 3)}</b></div>` : ''}</div>
      ${st ? `<p class="${/zwarty|przepal|powyżej|odwrotnie/.test(st) ? 'warn' : 'mute'}">${st}</p>` : ''}
      <div class="acts">
        ${p.t === 'R' ? `<label for="bb-rv" class="inl">Wartość <select id="bb-rv">${RV.map((v) => `<option value="${v}"${v === p.v ? ' selected' : ''}>${fmt(v, 'Ω')}</option>`).join('')}</select></label>` : ''}
        ${p.t === 'LED' ? `<label for="bb-lc" class="inl">Kolor <select id="bb-lc">${LED_COLORS.map((c, i) => `<option value="${i}"${i === p.c ? ' selected' : ''}>${c[0]} (${String(c[1]).replace('.', ',')} V)</option>`).join('')}</select></label><button type="button" class="btn sm" data-a="flip">Odwróć</button>${p.burnt ? '<button type="button" class="btn sm pri" data-a="fix">Wymień diodę</button>' : ''}` : ''}
        ${p.t === 'SW' ? `<button type="button" class="btn sm" data-a="tog">${p.on ? 'Otwórz' : 'Zamknij'}</button>` : ''}
        <button type="button" class="btn sm" data-a="del">Usuń</button>
      </div></div>`;
  }

  function checkChallenges() {
    for (const c of CH) {
      if (!board.preset && !store.bbDone[c.id]) { let ok = false; try { ok = c.ok(board, sim); } catch (e) { ok = false; } if (ok) { store.bbDone[c.id] = true; log(); msg = `Wyzwanie „${c.t}” zaliczone!`; } }
    }
  }
  function challenges() {
    const el = root.querySelector('#bb-ch');
    el.innerHTML = CH.map((c) => `<li class="${store.bbDone[c.id] ? 'done' : ''}"><b>${c.t}</b><span>${c.d}</span><em>${store.bbDone[c.id] ? 'zaliczone' : ''}</em></li>`).join('');
  }

  // ---- obsługa dotyku ----
  svg.addEventListener('click', (e) => {
    const part = e.target.closest('.part'), hole = e.target.closest('.hole');
    msg = '';
    if (tool === 'sel' && part) {
      const p = board.parts.find((x) => x.id === +part.dataset.id);
      if (p.t === 'SW' && sel === p.id) commit(() => (p.on = !p.on)); else { sel = p.id; focusNode = null; draw(); }
      return;
    }
    if (!hole) { if (tool === 'sel') { sel = null; focusNode = null; draw(); } return; }
    const h = hole.dataset.h;
    if (tool === 'sel') { sel = null; focusNode = nodeOf(h); draw(); return; }
    if (tool === 'M') { probe = probe.length >= 2 ? [h] : [...probe, h]; draw(); return; }
    if (occupied(h)) { msg = 'W tym otworze już jest nóżka elementu — wybierz wolny.'; draw(); return; }
    if (!pending) { pending = h; draw(); return; }
    if (pending === h) { pending = null; draw(); return; }
    const a = pending; pending = null;
    commit(() => {
      const p = { id: nid(), t: tool, a, b: h };
      if (tool === 'R') p.v = lastR;
      if (tool === 'LED') p.c = lastC;
      if (tool === 'SW') p.on = false;
      if (tool === 'BTN') p.pressed = false;
      board.parts.push(p); sel = p.id;
      if (nodeOf(a) === nodeOf(h)) msg = 'Oba końce trafiły do tego samego paska (albo szyny) — taki element jest zwarty. Paski a–e łączą się pionowo w jednej kolumnie.';
    });
  });
  const press = (e, v) => {
    const part = e.target.closest('.btn-p'); if (!part) return;
    const p = board.parts.find((x) => x.id === +part.dataset.id);
    if (p && p.pressed !== v) { p.pressed = v; if (v) { e.preventDefault(); sel = p.id; } draw(); }
  };
  svg.addEventListener('pointerdown', (e) => press(e, true));
  ['pointerup', 'pointercancel', 'pointerleave'].forEach((ev) => svg.addEventListener(ev, () => { const any = board.parts.some((p) => p.pressed); if (any) { board.parts.forEach((p) => (p.pressed = false)); draw(); } }));

  root.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.tool) { tool = b.dataset.tool; pending = null; if (tool !== 'M') probe = []; root.querySelectorAll('.tool').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); draw(); }
    if (b.id === 'bb-undo' && undo.length) { board = JSON.parse(undo.pop()); sel = null; persist(); draw(); }
    const p = board.parts.find((x) => x.id === sel);
    if (!p) return;
    if (b.dataset.a === 'del') commit(() => { board.parts = board.parts.filter((x) => x !== p); sel = null; });
    if (b.dataset.a === 'flip') commit(() => { [p.a, p.b] = [p.b, p.a]; });
    if (b.dataset.a === 'fix') commit(() => { p.burnt = false; });
    if (b.dataset.a === 'tog') commit(() => { p.on = !p.on; });
  });
  root.addEventListener('change', (e) => {
    const p = board.parts.find((x) => x.id === sel);
    if (e.target.id === 'bb-u') commit(() => (board.U = +e.target.value));
    if (e.target.id === 'bb-rv' && p) commit(() => { p.v = lastR = +e.target.value; });
    if (e.target.id === 'bb-lc' && p) commit(() => { p.c = lastC = +e.target.value; });
    if (e.target.id === 'bb-pre' && e.target.value) {
      const k = e.target.value;
      undo.push(JSON.stringify(board));
      board = JSON.parse(JSON.stringify(PRESETS[k])); board.parts.forEach((x, i) => (x.id = i + 1)); board.preset = k !== 'pusta';
      sel = null; probe = []; focusNode = null; e.target.value = ''; persist(); draw();
    }
  });
  draw();
}
