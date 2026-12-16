// Widżety dodatku „Technika cyfrowa”: bity, bramki, przerzutniki, liczniki.
import { GATES } from './gen3.js';
import * as G from './lib/svg.js';
import { num } from './lib/num.js';

const $ = (el, s) => el.querySelector(s);
const led = (on, label) => `<span class="dl${on ? ' on' : ''}"><i></i>${label}</span>`;

/** Symbol bramki w normie IEC: prostokąt z oznaczeniem, kółko = negacja. */
export function gateSvg(name, a, b, y) {
  const g = GATES[name], one = g.one, col = (v) => (v ? 'hi1' : 'lo0');
  const ins = one ? [[60, a, 'A']] : [[38, a, 'A'], [82, b, 'B']];
  return G.svg(300, 120,
    ins.map(([yy, v, n]) => `<line class="w ${col(v)}" x1="20" y1="${yy}" x2="100" y2="${yy}"/><text x="12" y="${yy + 5}" text-anchor="end" class="b">${n}</text><text x="60" y="${yy - 6}" text-anchor="middle" class="lv ${col(v)}">${v}</text>`).join('') +
    `<rect class="gate" x="100" y="16" width="80" height="88" rx="3"/><text x="140" y="66" text-anchor="middle" class="gs">${g.sym}</text>` +
    (g.neg ? `<circle class="gate" cx="187" cy="60" r="7"/>` : '') +
    `<line class="w ${col(y)}" x1="${g.neg ? 194 : 180}" y1="60" x2="250" y2="60"/><text x="258" y="65" class="b">Y</text><text x="222" y="52" text-anchor="middle" class="lv ${col(y)}">${y}</text>`,
    `Symbol bramki ${name} w normie IEC`);
}

// ---------------------------------------------------------------------------
function bity(el) {
  let v = 0b00101010;
  const draw = () => {
    el.innerHTML = `<div class="wg wide"><div class="ctl">
      <p class="mute">Dotykaj bitów, żeby je przełączać.</p>
      <div class="bits tap">${Array.from({ length: 8 }, (_, i) => { const k = 7 - i, on = (v >> k) & 1; return `<button type="button" class="${on ? 'on' : ''}" data-b="${k}" aria-pressed="${!!on}" aria-label="bit ${k}, waga ${2 ** k}"><b>${on}</b><small>${2 ** k}</small></button>`; }).join('')}</div>
      </div><div class="big tri"><div><small>dziesiętnie</small><b>${v}</b></div><div><small>szesnastkowo</small><b>0x${v.toString(16).toUpperCase().padStart(2, '0')}</b></div><div><small>znak ASCII</small><b>${v >= 33 && v <= 126 ? String.fromCharCode(v).replace('<', '&lt;').replace('&', '&amp;') : '—'}</b></div></div></div>
      <p class="eq">${v} = ${[...Array(8)].map((_, i) => 7 - i).filter((k) => (v >> k) & 1).map((k) => 2 ** k).join(' + ') || '0'}. Bajt (8 bitów) mieści liczby 0–255, czyli 0x00–0xFF.</p>`;
  };
  el.addEventListener('click', (e) => { const b = e.target.closest('[data-b]'); if (b) { v ^= 1 << +b.dataset.b; draw(); el.querySelector(`[data-b="${b.dataset.b}"]`).focus(); } });
  draw();
}

// ---------------------------------------------------------------------------
function bramki(el) {
  let g = 'NAND', a = 1, b = 1;
  const draw = () => {
    const G2 = GATES[g], y = G2.one ? G2.f(a) : G2.f(a, b);
    const rows = G2.one ? [[0], [1]] : [[0, 0], [0, 1], [1, 0], [1, 1]];
    el.innerHTML = `<div class="wg wide"><div class="ctl">
      <div class="seg" role="group" aria-label="Rodzaj bramki">${Object.keys(GATES).map((k) => `<button type="button" data-g="${k}" aria-pressed="${k === g}">${k}</button>`).join('')}</div>
      <div class="acts"><button type="button" class="btn ${a ? 'pri' : ''}" data-in="a">A = ${a}</button>${G2.one ? '' : `<button type="button" class="btn ${b ? 'pri' : ''}" data-in="b">B = ${b}</button>`}</div>
      <div class="blink">${led(y, `Y = ${y}`)}</div>
      <p class="eq">${g}: ${G2.d}.</p></div>
      <div><div class="fig">${gateSvg(g, a, b, y)}</div>
      <div class="scroll"><table class="tt"><thead><tr><th>A</th>${G2.one ? '' : '<th>B</th>'}<th>Y</th></tr></thead><tbody>${rows.map((r) => { const yy = G2.one ? G2.f(r[0]) : G2.f(r[0], r[1]); const cur = r[0] === a && (G2.one || r[1] === b); return `<tr class="${cur ? 'cur' : ''}">${r.map((x) => `<td>${x}</td>`).join('')}<td><b>${yy}</b></td></tr>`; }).join('')}</tbody></table></div></div></div>`;
  };
  el.addEventListener('click', (e) => {
    const t = e.target.closest('button'); if (!t) return;
    if (t.dataset.g) g = t.dataset.g;
    if (t.dataset.in === 'a') a ^= 1;
    if (t.dataset.in === 'b') b ^= 1;
    draw();
  });
  draw();
}

// ---------------------------------------------------------------------------
function przerzutnik(el) {
  // Zatrzask SR z dwóch bramek NAND: wejścia aktywne stanem niskim. Q = NAND(S̄, Q̄), Q̄ = NAND(R̄, Q).
  let S = 1, R = 1, Q = 0, Qn = 1, D = 0, Qd = 0, clk = 0;
  const settle = () => { for (let i = 0; i < 4; i++) { const q = 1 - (S & Qn), qn = 1 - (R & q); Q = q; Qn = qn; } };
  const draw = () => {
    settle();
    const bad = !S && !R;
    el.innerHTML = `<div class="wg"><div class="ctl">
      <h3>Zatrzask SR z dwóch bramek NAND</h3>
      <p class="mute">Wejścia S̄ i R̄ są aktywne stanem <b>niskim</b> — przytrzymaj przycisk, żeby podać 0.</p>
      <div class="acts"><button type="button" class="btn hold" data-h="S">S̄ (ustaw): ${S}</button><button type="button" class="btn hold" data-h="R">R̄ (kasuj): ${R}</button></div>
      <div class="blink">${led(Q, `Q = ${Q}`)}${led(Qn, `Q̄ = ${Qn}`)}</div>
      <p class="eq ${bad ? 'warn' : ''}">${bad ? 'S̄ = R̄ = 0 to stan zabroniony: oba wyjścia są 1 (Q̄ przestaje być negacją Q), a po jednoczesnym puszczeniu stan końcowy jest nieprzewidywalny.' : S && R ? 'Oba wejścia w spoczynku (1): zatrzask <b>pamięta</b> ostatni stan.' : !S ? 'S̄ = 0 ustawia Q = 1.' : 'R̄ = 0 kasuje Q do 0.'}</p></div>
      <div class="ctl"><h3>Przerzutnik D (np. 74HC74)</h3>
      <p class="mute">Na zboczu narastającym zegara wyjście Q przepisuje stan wejścia D. Poza zboczem zmiany D nic nie robią.</p>
      <div class="acts"><button type="button" class="btn ${D ? 'pri' : ''}" data-d>D = ${D}</button><button type="button" class="btn" data-clk>Impuls zegara ↑</button></div>
      <div class="blink">${led(Qd, `Q = ${Qd}`)}<span class="mute">impulsów: ${clk}</span></div>
      <p class="eq">Gdy połączysz Q̄ z D, każdy impuls zmienia stan na przeciwny — przerzutnik dzieli częstotliwość przez 2.</p></div></div>`;
  };
  const press = (e, v) => { const t = e.target.closest('[data-h]'); if (!t) return; if (v === 0) e.preventDefault(); if (t.dataset.h === 'S') S = v; else R = v; draw(); };
  el.addEventListener('pointerdown', (e) => press(e, 0));
  ['pointerup', 'pointercancel', 'pointerleave'].forEach((ev) => el.addEventListener(ev, () => { if (!S || !R) { S = 1; R = 1; draw(); } }));
  el.addEventListener('keydown', (e) => { const t = e.target.closest('[data-h]'); if (t && (e.key === ' ' || e.key === 'Enter') && !e.repeat) { e.preventDefault(); press(e, 0); } });
  el.addEventListener('keyup', (e) => { if (e.target.closest('[data-h]')) { S = 1; R = 1; draw(); } });
  el.addEventListener('click', (e) => {
    if (e.target.closest('[data-d]')) { D ^= 1; draw(); }
    if (e.target.closest('[data-clk]')) { Qd = D; clk++; draw(); }
  });
  draw();
}

// ---------------------------------------------------------------------------
function licznik(el) {
  let n = 0, timer = null, f = 2;
  const draw = () => {
    const b = n % 16, d = n % 10;
    el.innerHTML = `<div class="wg wide"><div class="ctl">
      <div class="acts"><button type="button" class="btn pri" data-k="tick">Impuls zegara ↑</button><button type="button" class="btn" data-k="auto">${timer ? 'Zatrzymaj zegar' : 'Zegar automatyczny'}</button><button type="button" class="btn" data-k="reset">Reset</button></div>
      <label class="sl" for="lz-f"><span>Częstotliwość zegara</span><b>${num(f, 3)} Hz</b><input type="range" id="lz-f" min="0.5" max="8" step="0.5" value="${f}"></label>
      <p class="mute">Impulsów od resetu: <b>${n}</b></p></div>
      <div><h3>Licznik binarny 4-bitowy</h3>
      <div class="blink">${[3, 2, 1, 0].map((k) => led((b >> k) & 1, `Q${k}`)).join('')}<span class="mute">= ${b}</span></div>
      <p class="eq">Q0 zmienia się z częstotliwością ${num(f / 2, 3)} Hz, Q1 — ${num(f / 4, 3)} Hz, Q2 — ${num(f / 8, 3)} Hz, Q3 — ${num(f / 16, 3)} Hz (każde wyjście dzieli przez 2).</p>
      <h3>CD4017 — licznik dziesiętny</h3>
      <div class="blink run">${Array.from({ length: 10 }, (_, k) => led(k === d, `Q${k}`)).join('')}</div></div></div>`;
  };
  const stop = () => { clearInterval(timer); timer = null; };
  const start = () => { stop(); timer = setInterval(() => { if (!el.isConnected) return stop(); n++; draw(); }, 1000 / f); };
  el.addEventListener('click', (e) => {
    const k = e.target.closest('[data-k]')?.dataset.k;
    if (k === 'tick') { n++; draw(); }
    if (k === 'reset') { n = 0; draw(); }
    if (k === 'auto') { if (timer) stop(); else start(); draw(); }
  });
  el.addEventListener('change', (e) => { if (e.target.id === 'lz-f') { f = +e.target.value; if (timer) start(); draw(); } });
  draw();
}

export const WIDGETS3 = { bity, bramki, przerzutnik, licznik };
