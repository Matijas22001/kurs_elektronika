// Interaktywne widżety: suwaki na żywych schematach.
import { fmt, num, eRange, e12Up } from './lib/num.js';
import * as G from './lib/svg.js';
import { dividerSvg, ledSvg, resistorSvg, COLORS, MULTS, TOLS } from './lib/figs.js';
import { LEDS } from './generators.js';

const RS = eRange(10, 100000), RS2 = eRange(100, 100000);
const slider = (id, label, min, max, step, val) =>
  `<label class="sl" for="${id}"><span>${label}</span><b id="${id}-o"></b><input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${val}"></label>`;
const $ = (el, s) => el.querySelector(s);

// ---------------------------------------------------------------------------
function ohm(el) {
  el.innerHTML = `<div class="wg">
    <div class="fig" id="ow-fig"></div>
    <div class="ctl">${slider('ow-u', 'Napięcie U', 0, 24, 0.5, 9)}${slider('ow-r', 'Rezystancja R', 0, RS.length - 1, 1, RS.indexOf(1000))}
    <div class="big"><div><small>Prąd I</small><b id="ow-i"></b></div><div><small>Moc P</small><b id="ow-p"></b></div></div>
    <p class="eq" id="ow-eq"></p><p class="warn" id="ow-w" hidden></p></div></div>`;
  const draw = () => {
    const U = +$(el, '#ow-u').value, R = RS[+$(el, '#ow-r').value], I = U / R, P = U * I;
    $(el, '#ow-u-o').textContent = fmt(U, 'V'); $(el, '#ow-r-o').textContent = fmt(R, 'Ω');
    $(el, '#ow-i').textContent = fmt(I, 'A'); $(el, '#ow-p').textContent = fmt(P, 'W');
    $(el, '#ow-eq').innerHTML = `I = U / R = ${fmt(U, 'V')} / ${fmt(R, 'Ω')} = <b>${fmt(I, 'A')}</b>`;
    const w = $(el, '#ow-w');
    w.hidden = P <= 0.25;
    w.textContent = P > 0.25 ? `${fmt(P, 'W')} to za dużo dla typowego rezystora 0,25 W — będzie parzył i może się spalić. Zwiększ R albo użyj rezystora o większej mocy.` : '';
    const dur = I > 0 ? Math.max(0.25, Math.min(8, 0.6 / Math.sqrt(I * 1000 / 10))) : 0;
    const loop = 'M40 150 L40 30 L300 30 L300 150 Z';
    $(el, '#ow-fig').innerHTML = G.svg(360, 190,
      `<path d="${loop}" class="flow" style="animation-duration:${dur}s;${I === 0 ? 'opacity:0' : ''};stroke-width:${2 + Math.min(6, I * 1000 / 15)}"/>` +
      G.batV(40, 30, 150, 'U', fmt(U, 'V')) + G.wire([[40, 30], [126, 30]]) + G.resH(126, 30, 'R', fmt(R, 'Ω'), P > 0.25 ? 'hot' : '') +
      G.wire([[214, 30], [300, 30], [300, 150], [40, 150]]) + G.arrow(90, 30, 'r', 'I'),
      'Obwód: źródło napięcia i rezystor; animacja pokazuje przepływ prądu');
  };
  el.addEventListener('input', draw); draw();
}

// ---------------------------------------------------------------------------
function dzielnik(el) {
  el.innerHTML = `<div class="wg">
    <div class="fig" id="dw-fig"></div>
    <div class="ctl">${slider('dw-u', 'U<sub>we</sub>', 1, 24, 0.5, 12)}${slider('dw-r1', 'R1', 0, RS2.length - 1, 1, RS2.indexOf(10000))}${slider('dw-r2', 'R2', 0, RS2.length - 1, 1, RS2.indexOf(4700))}
    <label class="chk"><input type="checkbox" id="dw-l"><span>Podłącz obciążenie R<sub>L</sub></span></label>
    <div id="dw-lw" hidden>${slider('dw-rl', 'R<sub>L</sub>', 0, RS2.length - 1, 1, RS2.indexOf(10000))}</div>
    <div class="big"><div><small>U<sub>wy</sub> bez obciążenia</small><b id="dw-o0"></b></div><div id="dw-ob"><small>U<sub>wy</sub> z obciążeniem</small><b id="dw-o1"></b></div></div>
    <p class="eq" id="dw-eq"></p></div></div>`;
  const draw = () => {
    const U = +$(el, '#dw-u').value, R1 = RS2[+$(el, '#dw-r1').value], R2 = RS2[+$(el, '#dw-r2').value], on = $(el, '#dw-l').checked, RL = RS2[+$(el, '#dw-rl').value];
    $(el, '#dw-u-o').textContent = fmt(U, 'V'); $(el, '#dw-r1-o').textContent = fmt(R1, 'Ω'); $(el, '#dw-r2-o').textContent = fmt(R2, 'Ω'); $(el, '#dw-rl-o').textContent = fmt(RL, 'Ω');
    $(el, '#dw-lw').hidden = !on; $(el, '#dw-ob').hidden = !on;
    const U0 = U * R2 / (R1 + R2), R2L = R2 * RL / (R2 + RL), U1 = U * R2L / (R1 + R2L);
    $(el, '#dw-o0').textContent = fmt(U0, 'V'); $(el, '#dw-o1').textContent = fmt(U1, 'V');
    $(el, '#dw-eq').innerHTML = on
      ? `R<sub>L</sub> równolegle z R2 daje ${fmt(R2L, 'Ω')}, więc U<sub>wy</sub> spada o <b>${num((1 - U1 / U0) * 100, 2)}%</b>. ${RL >= 10 * R2 ? 'R<sub>L</sub> ≥ 10·R2 — dzielnik trzyma napięcie całkiem dobrze.' : 'R<sub>L</sub> jest porównywalne z R2 — dzielnik „siada”.'}`
      : `U<sub>wy</sub> = U<sub>we</sub> · R2 / (R1 + R2) = ${fmt(U, 'V')} · ${num(R2 / (R1 + R2), 3)} = <b>${fmt(U0, 'V')}</b>`;
    $(el, '#dw-fig').innerHTML = dividerSvg({ Uin: fmt(U, 'V'), R1: fmt(R1, 'Ω'), R2: fmt(R2, 'Ω'), RL: on ? fmt(RL, 'Ω') : null, out: fmt(on ? U1 : U0, 'V') });
  };
  el.addEventListener('input', draw); el.addEventListener('change', draw); draw();
}

// ---------------------------------------------------------------------------
const RL_LED = eRange(22, 10000);
function led(el, opts = {}) {
  el.innerHTML = `<div class="wg ${opts.hero ? 'hero-wg' : ''}">
    <div class="fig" id="lw-fig"></div>
    <div class="ctl">
    <div class="chips" role="radiogroup" aria-label="Kolor diody">${LEDS.map((l, i) => `<button type="button" class="chip" data-i="${i}" aria-pressed="${i === 0}"><i style="background:${l[2]}"></i>${l[0]}</button>`).join('')}</div>
    ${slider('lw-u', 'Zasilanie U', 1.5, 12, 0.1, 5)}${slider('lw-r', 'Rezystor R', 0, RL_LED.length - 1, 1, RL_LED.indexOf(330))}
    <div class="big"><div><small>Prąd diody</small><b id="lw-i"></b></div><div><small>Moc w R</small><b id="lw-p"></b></div></div>
    <p class="eq" id="lw-st"></p>
    <button type="button" class="btn" id="lw-fix">Dobierz R dla 10 mA</button></div></div>`;
  let ci = 0;
  const draw = () => {
    const [nm, Uf, col] = LEDS[ci], U = +$(el, '#lw-u').value, R = RL_LED[+$(el, '#lw-r').value];
    const I = Math.max(0, (U - Uf) / R), P = I * I * R;
    $(el, '#lw-u-o').textContent = fmt(U, 'V'); $(el, '#lw-r-o').textContent = fmt(R, 'Ω');
    $(el, '#lw-i').textContent = I > 0 ? fmt(I, 'A') : '0 A'; $(el, '#lw-p').textContent = I > 0 ? fmt(P, 'W') : '0 W';
    const st = $(el, '#lw-st');
    st.className = 'eq';
    if (U <= Uf) st.innerHTML = `Zasilanie ${fmt(U, 'V')} nie przekracza napięcia przewodzenia diody (${fmt(Uf, 'V')}) — <b>dioda nie świeci</b>.`;
    else if (I > 0.02) { st.className = 'eq warn'; st.innerHTML = `I = (${fmt(U, 'V')} − ${fmt(Uf, 'V')}) / ${fmt(R, 'Ω')} = <b>${fmt(I, 'A')}</b> — powyżej 20 mA zwykła dioda szybko się zużywa lub przepala.`; }
    else if (I < 0.001) st.innerHTML = `I = <b>${fmt(I, 'A')}</b> — ledwo się żarzy. Zmniejsz R.`;
    else st.innerHTML = `I = (U − U<sub>f</sub>) / R = (${fmt(U, 'V')} − ${fmt(Uf, 'V')}) / ${fmt(R, 'Ω')} = <b>${fmt(I, 'A')}</b> — świeci bezpiecznie.`;
    $(el, '#lw-fig').innerHTML = ledSvg({ U: fmt(U, 'V'), R: fmt(R, 'Ω'), color: col, glow: Math.min(1.25, I / 0.016), Uf: G.sub('U', 'f', ' = ' + fmt(Uf, 'V')) });
    el.querySelectorAll('.chip').forEach((b) => b.setAttribute('aria-pressed', String(+b.dataset.i === ci)));
  };
  el.addEventListener('input', draw);
  el.addEventListener('click', (e) => {
    const c = e.target.closest('.chip');
    if (c) { ci = +c.dataset.i; draw(); }
    if (e.target.closest('#lw-fix')) {
      const U = +$(el, '#lw-u').value, Uf = LEDS[ci][1];
      if (U > Uf) { const R = e12Up((U - Uf) / 0.01); const i = RL_LED.findIndex((x) => x >= R); $(el, '#lw-r').value = i < 0 ? RL_LED.length - 1 : i; draw(); }
    }
  });
  draw();
}

// ---------------------------------------------------------------------------
function kolory(el) {
  const opt = (arr, sel) => arr.map((c, i) => `<option value="${i}"${i === sel ? ' selected' : ''}>${c[0]}</option>`).join('');
  el.innerHTML = `<div class="wg">
    <div class="fig" id="kw-fig"></div>
    <div class="ctl">
      <div class="sels">
        <label for="kw-1">1. cyfra<select id="kw-1">${opt(COLORS.slice(1), 3)}</select></label>
        <label for="kw-2">2. cyfra<select id="kw-2">${opt(COLORS, 7)}</select></label>
        <label for="kw-m">Mnożnik<select id="kw-m">${opt(MULTS.map((m) => [`${m[0]} ×${num(m[2])}`]), 2)}</select></label>
        <label for="kw-t">Tolerancja<select id="kw-t">${opt(TOLS.map((t) => [`${t[0]} ±${t[2]}%`]), 0)}</select></label>
      </div>
      <div class="big"><div><small>Wartość</small><b id="kw-v"></b></div><div><small>Zakres z tolerancją</small><b id="kw-r" class="small"></b></div></div>
    </div></div>`;
  const draw = () => {
    const d1 = +$(el, '#kw-1').value + 1, d2 = +$(el, '#kw-2').value, m = +$(el, '#kw-m').value, t = +$(el, '#kw-t').value;
    const v = (d1 * 10 + d2) * MULTS[m][2], tol = TOLS[t][2];
    $(el, '#kw-v').textContent = fmt(v, 'Ω', 4);
    $(el, '#kw-r').textContent = `${fmt(v * (1 - tol / 100), 'Ω', 4)} … ${fmt(v * (1 + tol / 100), 'Ω', 4)}`;
    $(el, '#kw-fig').innerHTML = resistorSvg([COLORS[d1][1], COLORS[d2][1], MULTS[m][1], TOLS[t][1]]);
  };
  el.addEventListener('change', draw); draw();
}

export const WIDGETS = { ohm, dzielnik, led, kolory };
