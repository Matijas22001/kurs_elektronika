// Widżety Etapów 2–3 z wykresami: RC, tranzystor jako klucz, NE555, PWM, ADC.
import { fmt, num, eRange } from './lib/num.js';
import * as G from './lib/svg.js';
import { chart } from './lib/plot.js';
import { rcSvg } from './gen2.js';

const $ = (el, s) => el.querySelector(s);
const slider = (id, label, min, max, step, val) =>
  `<label class="sl" for="${id}"><span>${label}</span><b id="${id}-o"></b><input type="range" id="${id}" min="${min}" max="${max}" step="${step}" value="${val}"></label>`;
const CAPS = [1e-6, 2.2e-6, 4.7e-6, 10e-6, 22e-6, 47e-6, 100e-6, 220e-6, 470e-6, 1000e-6];
const RK = eRange(1000, 1e6);
const tf = (v) => fmt(v, 's', 2);

// ---------------------------------------------------------------------------
function rc(el) {
  el.innerHTML = `<div class="wg wide">
    <div class="ctl">${slider('rw-r', 'R', 0, RK.length - 1, 1, RK.indexOf(10000))}${slider('rw-c', 'C', 0, CAPS.length - 1, 1, 6)}${slider('rw-u', 'U', 1, 12, 0.5, 5)}
      <div class="seg" role="group" aria-label="Tryb"><button type="button" data-m="up" aria-pressed="true">Ładowanie</button><button type="button" data-m="down" aria-pressed="false">Rozładowanie</button></div>
      ${slider('rw-t', 'Chwila t', 0, 100, 1, 20)}
      <div class="big"><div><small>τ = RC</small><b id="rw-tau"></b></div><div><small>u<sub>C</sub>(t)</small><b id="rw-uc"></b></div></div>
      <p class="eq" id="rw-eq"></p></div>
    <div><div class="fig" id="rw-sch"></div><div class="chartbox" id="rw-ch"></div></div></div>`;
  let mode = 'up';
  const draw = () => {
    const R = RK[+$(el, '#rw-r').value], C = CAPS[+$(el, '#rw-c').value], U = +$(el, '#rw-u').value, tau = R * C, tmax = 5 * tau, t = +$(el, '#rw-t').value / 100 * tmax;
    const f = (x) => (mode === 'up' ? U * (1 - Math.exp(-x / tau)) : U * Math.exp(-x / tau)), uc = f(t);
    $(el, '#rw-r-o').textContent = fmt(R, 'Ω'); $(el, '#rw-c-o').textContent = fmt(C, 'F'); $(el, '#rw-u-o').textContent = fmt(U, 'V'); $(el, '#rw-t-o').textContent = `${tf(t)} (${num(t / tau, 2)} τ)`;
    $(el, '#rw-tau').textContent = tf(tau); $(el, '#rw-uc').textContent = fmt(uc, 'V');
    $(el, '#rw-eq').innerHTML = mode === 'up' ? `u<sub>C</sub> = U(1 − e<sup>−t/τ</sup>) = ${fmt(U, 'V')} · (1 − e<sup>−${num(t / tau, 2)}</sup>) = <b>${fmt(uc, 'V')}</b>. Prąd ładowania maleje od U/R = ${fmt(U / R, 'A')} do zera.`
      : `u<sub>C</sub> = U · e<sup>−t/τ</sup> = <b>${fmt(uc, 'V')}</b>. Po τ zostaje 36,8%, po 5τ poniżej 1%.`;
    $(el, '#rw-sch').innerHTML = rcSvg(fmt(R, 'Ω'), fmt(C, 'F'), fmt(U, 'V'));
    const pts = Array.from({ length: 121 }, (_, i) => { const x = i / 120 * tmax; return [x, f(x)]; });
    chart($(el, '#rw-ch'), { h: 220, x: [0, tmax], y: [0, U * 1.05], xf: tf, yf: (v) => num(v, 2) + ' V', xl: 'czas', title: 'Napięcie kondensatora w czasie',
      series: [{ pts }], hl: [{ y: U * (mode === 'up' ? 0.632 : 0.368), label: mode === 'up' ? '63,2%' : '36,8%' }], vl: [{ x: tau, label: 'τ' }], dots: [{ x: t, y: uc, label: fmt(uc, 'V') }] });
  };
  el.addEventListener('input', draw);
  el.addEventListener('click', (e) => { const b = e.target.closest('[data-m]'); if (b) { mode = b.dataset.m; el.querySelectorAll('[data-m]').forEach((x) => x.setAttribute('aria-pressed', String(x === b))); draw(); } });
  draw();
}

// ---------------------------------------------------------------------------
const RB = eRange(100, 100000);
function bjt(el) {
  el.innerHTML = `<div class="wg">
    <div class="fig" id="bw-fig"></div>
    <div class="ctl">${slider('bw-u', 'Napięcie sterujące (pin)', 0, 5, 0.1, 5)}${slider('bw-rb', 'R<sub>B</sub>', 0, RB.length - 1, 1, RB.indexOf(4700))}${slider('bw-b', 'β tego egzemplarza', 50, 400, 10, 150)}
      <div class="big"><div><small>Stan</small><b id="bw-st" class="small"></b></div><div><small>I<sub>C</sub> (obciążenie 100 Ω z 9 V)</small><b id="bw-ic"></b></div></div>
      <p class="eq" id="bw-eq"></p></div></div>`;
  const Vcc = 9, RL = 100, Vsat = 0.2;
  const draw = () => {
    const U = +$(el, '#bw-u').value, Rb = RB[+$(el, '#bw-rb').value], b = +$(el, '#bw-b').value;
    const Ib = Math.max(0, (U - 0.7) / Rb), Isat = (Vcc - Vsat) / RL, Ic = Math.min(b * Ib, Isat), Vce = Vcc - Ic * RL, P = Vce * Ic;
    const st = Ib === 0 ? 'odcięcie' : b * Ib < Isat ? 'stan aktywny' : 'nasycenie';
    $(el, '#bw-u-o').textContent = fmt(U, 'V'); $(el, '#bw-rb-o').textContent = fmt(Rb, 'Ω'); $(el, '#bw-b-o').textContent = String(b);
    $(el, '#bw-st').textContent = st; $(el, '#bw-ic').textContent = fmt(Ic, 'A');
    const eq = $(el, '#bw-eq');
    eq.className = 'eq' + (st === 'stan aktywny' ? ' warn' : '');
    eq.innerHTML = st === 'odcięcie' ? `U<sub>BE</sub> poniżej ok. 0,7 V — prąd bazy nie płynie, klucz otwarty, obciążenie wyłączone.`
      : st === 'nasycenie' ? `I<sub>B</sub> = ${fmt(Ib, 'A')}, β·I<sub>B</sub> = ${fmt(b * Ib, 'A')} — więcej, niż obciążenie może pobrać (${fmt(Isat, 'A')}). Tranzystor jest w pełni włączony: U<sub>CE</sub> ≈ ${fmt(Vce, 'V')}, straty tylko ${fmt(P, 'W')}.`
        : `I<sub>B</sub> = ${fmt(Ib, 'A')}, I<sub>C</sub> = β·I<sub>B</sub> = ${fmt(Ic, 'A')}. Za mały prąd bazy: tranzystor „przymyka się”, U<sub>CE</sub> = ${fmt(Vce, 'V')} i grzeje się mocą <b>${fmt(P, 'W')}</b>. Zmień β — prąd obciążenia zależy od egzemplarza, a tego klucz nie powinien robić.`;
    $(el, '#bw-fig').innerHTML = G.svg(300, 230,
      `<circle class="term" cx="24" cy="140" r="4.5"/><text x="12" y="126" class="mute">${fmt(U, 'V')}</text>` + G.wire([[24, 140], [50, 140]]) + G.resH(50, 140, 'RB', fmt(Rb, 'Ω')) +
      G.wire([[138, 140], [170, 140]]) + G.npn(200, 140, 'T') + G.wire([[210, 110], [210, 96]]) + G.resV(210, 36, 96, 'RL', '100 Ω', 'r', st === 'stan aktywny' ? 'hot' : '') +
      `<text x="210" y="26" text-anchor="middle" class="b">+9 V</text>` + G.gnd(210, 170) + (Ic > 0.005 ? G.arrow(210, 103, 'd', '') : ''),
      'Tranzystor NPN jako klucz z obciążeniem w kolektorze');
  };
  el.addEventListener('input', draw); draw();
}

// ---------------------------------------------------------------------------
const R555 = eRange(1000, 100000), C555 = [1e-6, 2.2e-6, 4.7e-6, 10e-6, 22e-6, 47e-6, 100e-6];
function ne555(el) {
  el.innerHTML = `<div class="wg wide">
    <div class="ctl">${slider('nw-r1', 'R1', 0, R555.length - 1, 1, R555.indexOf(10000))}${slider('nw-r2', 'R2', 0, R555.length - 1, 1, R555.indexOf(47000))}${slider('nw-c', 'C', 0, C555.length - 1, 1, 3)}
      <div class="big"><div><small>Częstotliwość</small><b id="nw-f"></b></div><div><small>Wypełnienie</small><b id="nw-d"></b></div></div>
      <div class="blink"><span class="ledb" id="nw-led" aria-hidden="true"></span><span id="nw-bt" class="mute"></span></div></div>
    <div class="chartbox" id="nw-ch"></div></div>`;
  let timer = null;
  const reduce = typeof matchMedia !== 'undefined' && matchMedia('(prefers-reduced-motion: reduce)').matches;
  const draw = () => {
    const R1 = R555[+$(el, '#nw-r1').value], R2 = R555[+$(el, '#nw-r2').value], C = C555[+$(el, '#nw-c').value];
    const tH = 0.693 * (R1 + R2) * C, tL = 0.693 * R2 * C, T = tH + tL, f = 1 / T, D = tH / T;
    $(el, '#nw-r1-o').textContent = fmt(R1, 'Ω'); $(el, '#nw-r2-o').textContent = fmt(R2, 'Ω'); $(el, '#nw-c-o').textContent = fmt(C, 'F');
    $(el, '#nw-f').textContent = fmt(f, 'Hz'); $(el, '#nw-d').textContent = num(D * 100, 3) + '%';
    // przebiegi: kondensator między 1/3 a 2/3 Vcc, wyjście prostokątne (Vcc = 9 V)
    const V = 9, pc = [], po = [];
    let t = 0, u = V / 3;
    for (let k = 0; k < 3; k++) {
      for (let i = 0; i <= 30; i++) { const x = i / 30 * tH; pc.push([t + x, V - (V - V / 3) * Math.exp(-x / ((R1 + R2) * C))]); }
      po.push([t, V], [t + tH, V], [t + tH, 0]); t += tH;
      for (let i = 0; i <= 30; i++) { const x = i / 30 * tL; pc.push([t + x, (2 * V / 3) * Math.exp(-x / (R2 * C))]); }
      po.push([t + tL, 0]); t += tL;
      po.push([t, V]);
    }
    po.pop();
    chart($(el, '#nw-ch'), { h: 230, x: [0, t], y: [0, 10], xf: tf, yf: (v) => num(v, 2) + ' V', xl: 'czas', title: 'Przebiegi NE555: wyjście i napięcie kondensatora',
      series: [{ pts: po, cls: 'sq', label: 'wyjście (pin 3)' }, { pts: pc, label: 'kondensator (piny 2, 6)' }], hl: [{ y: 6, label: '⅔ U' }, { y: 3, label: '⅓ U' }] });
    clearTimeout(timer);
    const led = $(el, '#nw-led'), bt = $(el, '#nw-bt');
    if (f > 15) { led.className = 'ledb on dim'; bt.textContent = 'powyżej ok. 15 Hz oko widzi ciągłe świecenie'; }
    else if (reduce) { led.className = 'ledb on'; bt.textContent = `miga ${num(f * 60, 3)} razy na minutę`; }
    else {
      bt.textContent = `miga ${num(f * 60, 3)} razy na minutę`;
      let on = true;
      const tick = () => { if (!el.isConnected) return; led.className = 'ledb' + (on ? ' on' : ''); timer = setTimeout(tick, (on ? tH : tL) * 1000); on = !on; };
      tick();
    }
  };
  el.addEventListener('input', draw); draw();
}

// ---------------------------------------------------------------------------
function pwm(el) {
  el.innerHTML = `<div class="wg wide">
    <div class="ctl">${slider('pw-v', 'analogWrite(9, …)', 0, 255, 1, 64)}
      <div class="big"><div><small>Wypełnienie</small><b id="pw-d"></b></div><div><small>Napięcie średnie</small><b id="pw-u"></b></div></div>
      <div class="blink"><span class="ledb on" id="pw-led" aria-hidden="true"></span><span class="mute">jasność diody (oko uśrednia)</span></div>
      <p class="eq" id="pw-eq"></p></div>
    <div class="chartbox" id="pw-ch"></div></div>`;
  const draw = () => {
    const v = +$(el, '#pw-v').value, D = v / 255, T = 1 / 490, pts = [];
    for (let k = 0; k < 3; k++) {
      const t = k * T;
      if (D === 0) pts.push([t, 0], [t + T, 0]);
      else if (D === 1) pts.push([t, 5], [t + T, 5]);
      else pts.push([t, 0], [t, 5], [t + D * T, 5], [t + D * T, 0], [t + T, 0]);
    }
    $(el, '#pw-v-o').textContent = String(v); $(el, '#pw-d').textContent = num(D * 100, 3) + '%'; $(el, '#pw-u').textContent = fmt(5 * D, 'V');
    $(el, '#pw-led').style.opacity = String(0.08 + 0.92 * D);
    $(el, '#pw-eq').innerHTML = `D = ${v}/255; impuls trwa ${tf(D * T)} z okresu ${tf(T)} (490 Hz).`;
    chart($(el, '#pw-ch'), { h: 210, x: [0, 3 * T], y: [0, 5.6], xf: tf, yf: (v2) => num(v2, 2) + ' V', xl: 'czas', title: 'Przebieg PWM na pinie',
      series: [{ pts, cls: 'sq' }], hl: [{ y: 5 * D, label: `średnio ${fmt(5 * D, 'V')}` }] });
  };
  el.addEventListener('input', draw); draw();
}

// ---------------------------------------------------------------------------
function adc(el) {
  el.innerHTML = `<div class="wg">
    <div class="ctl">${slider('aw-u', 'Napięcie na A0', 0, 5, 0.01, 2.5)}
      <div class="big"><div><small>analogRead(A0)</small><b id="aw-n"></b></div><div><small>Napięcie odtworzone</small><b id="aw-b"></b></div></div>
      <p class="eq" id="aw-eq"></p></div>
    <div><p class="mute">10 bitów wyniku</p><div class="bits" id="aw-bits"></div></div></div>`;
  const draw = () => {
    const U = +$(el, '#aw-u').value, n = Math.min(1023, Math.floor(U * 1024 / 5));
    $(el, '#aw-u-o').textContent = fmt(U, 'V', 3); $(el, '#aw-n').textContent = String(n); $(el, '#aw-b').textContent = fmt(n * 5 / 1024, 'V', 4);
    $(el, '#aw-eq').innerHTML = `Krok przetwornika: 5 V / 1024 = 4,88 mV. Wszystko między ${fmt(n * 5 / 1024, 'V', 4)} a ${fmt((n + 1) * 5 / 1024, 'V', 4)} daje ten sam odczyt — to błąd kwantyzacji.`;
    $(el, '#aw-bits').innerHTML = n.toString(2).padStart(10, '0').split('').map((b, i) => `<span class="${b === '1' ? 'on' : ''}"><b>${b}</b><small>${2 ** (9 - i)}</small></span>`).join('');
  };
  el.addEventListener('input', draw); draw();
}

export const WIDGETS2 = { rc, bjt, ne555, pwm, adc };
