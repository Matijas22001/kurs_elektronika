// Komponenty: zadanie z generatora, quiz. Postęp zapisywany lokalnie w przeglądarce.
import { fmtIn, unitFor, parseIn, close } from './lib/num.js';
import { GENS as G1 } from './generators.js';
import { GENS2 } from './gen2.js';
import { GENS3 } from './gen3.js';

export const GENS = { ...G1, ...GENS2, ...GENS3 };

/** Normalizacja odpowiedzi tekstowej (binarna/szesnastkowa): bez spacji, prefiksów i zer wiodących. */
const norm = (x) => String(x).trim().toUpperCase().replace(/\s+/g, '').replace(/^0[BX]/, '').replace(/^0+(?=.)/, '');

const KEY = 'elektronika-od-zera-v1';
export const store = { done: {}, solved: {}, quiz: {}, att: {}, log: {}, srs: {}, srsNew: {}, labs: {}, bb: null, bbDone: {} };
try { Object.assign(store, JSON.parse(localStorage.getItem(KEY) || '{}')); } catch (e) { /* brak pamięci — działamy bez zapisu */ }
export function save() { try { localStorage.setItem(KEY, JSON.stringify(store)); } catch (e) { /* ignoruj */ } }

/** Dzisiejsza data lokalna YYYY-MM-DD. */
export function today(off = 0) {
  const d = new Date(); d.setDate(d.getDate() + off);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}
/** Zapisuje jedną aktywność w dzienniku (do serii dni i wykresu). */
export function log() { const t = today(); store.log[t] = (store.log[t] || 0) + 1; save(); }

let uid = 0;

/** Zadanie z generatora: poziomy, pola odpowiedzi, sprawdzanie, rozwiązanie krok po kroku. */
export function mountTask(el, genId, level) {
  const g = GENS[genId], me = ++uid;
  let lv = level ?? g.levels?.[0], t, counted, checked;
  const render = () => {
    t = g.make(lv); counted = false; checked = false;
    t.ans.forEach((a) => { if (!a.u) Object.assign(a, unitFor(a.value, a.base)); });
    el.innerHTML = `<div class="task">
      <div class="task-h"><span class="tag">${g.title}</span>
        ${g.levels ? `<span class="lv" role="group" aria-label="Poziom trudności">${g.levels.map((l) => `<button type="button" class="lvb" data-lv="${l}" aria-pressed="${l === lv}">Poziom ${l}</button>`).join('')}</span>` : ''}
        <span class="cnt">Rozwiązane: <b>${store.solved[genId] || 0}</b></span></div>
      <p class="q">${t.prompt}</p>
      ${t.fig ? `<div class="fig scroll">${t.fig}</div>` : ''}
      <form class="ans-f" novalidate>
        <div class="ans">${t.ans.map((a, i) => `<label for="t${me}-${i}"><span>${a.label}</span><span class="in"><input id="t${me}-${i}" inputmode="${a.str ? (a.u === '(hex)' ? 'text' : 'numeric') : a.signed ? 'text' : 'decimal'}" autocapitalize="${a.u === '(hex)' ? 'characters' : 'off'}" autocomplete="off" spellcheck="false"><em>${a.u}</em></span><span class="mark" id="t${me}-${i}-m"></span></label>`).join('')}</div>
        <p class="hint">Liczba bez przedrostka jest w jednostce obok pola. Możesz też wpisać np. <i>4,7k</i>, <i>4k7</i>, <i>2,5 mA</i>. Tolerancja ±2%.</p>
        <div class="acts"><button class="btn pri">Sprawdź</button><button type="button" class="btn" data-act="sol">Pokaż rozwiązanie</button><button type="button" class="btn" data-act="new">Nowe zadanie</button></div>
        <p class="res" aria-live="polite"></p>
      </form>
      <div class="sol" hidden><h4>Rozwiązanie krok po kroku</h4><ol>${t.steps.map((s) => `<li>${s}</li>`).join('')}</ol></div>
    </div>`;
  };
  const reveal = () => {
    el.querySelector('.sol').hidden = false;
    t.ans.forEach((a, i) => { const m = el.querySelector(`#t${me}-${i}-m`); if (!m.classList.contains('ok')) { m.className = 'mark show'; m.textContent = a.str ?? fmtIn(a.value, a.mul, a.u, 4); } });
  };
  el.addEventListener('submit', (e) => {
    e.preventDefault();
    let all = true, any = false;
    t.ans.forEach((a, i) => {
      const inp = el.querySelector(`#t${me}-${i}`), m = el.querySelector(`#t${me}-${i}-m`), v = a.str ? NaN : parseIn(inp.value, a.mul);
      if (inp.value.trim()) any = true;
      const ok = a.str ? norm(inp.value) === norm(a.str) : close(v, a.value);
      all = all && ok;
      m.className = 'mark ' + (ok ? 'ok' : inp.value.trim() ? 'no' : '');
      m.textContent = ok ? 'dobrze' : inp.value.trim() ? (a.str || isFinite(v) ? 'jeszcze nie' : 'nie rozumiem wpisu') : '';
      inp.setAttribute('aria-invalid', String(!ok && !!inp.value.trim()));
    });
    const res = el.querySelector('.res');
    if (!any) { res.textContent = 'Wpisz odpowiedź.'; return; }
    const a = (store.att[genId] ||= { n: 0, first: 0 });
    const firstCheck = !checked && el.querySelector('.sol').hidden;
    if (!checked) { checked = true; a.n++; }
    if (all) {
      res.innerHTML = '<b>Wszystko się zgadza.</b> Zerknij na rozwiązanie, jeśli liczyłeś inną drogą, albo weź nowe zadanie.';
      const peeked = !el.querySelector('.sol').hidden;
      if (peeked && !counted) { counted = true; save(); res.innerHTML = '<b>Zgadza się.</b> Rozwiązanie było odkryte, więc to zadanie nie liczy się do statystyk — weź nowe i spróbuj samodzielnie.'; }
      if (!counted) { counted = true; if (firstCheck) a.first++; store.solved[genId] = (store.solved[genId] || 0) + 1; log(); el.querySelector('.cnt b').textContent = store.solved[genId]; }
      else save();
    } else { save(); res.textContent = 'Część odpowiedzi się nie zgadza. Spróbuj jeszcze raz albo podejrzyj rozwiązanie.'; }
  });
  el.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b || b.type === 'submit') return;
    if (b.dataset.lv) { lv = +b.dataset.lv; render(); }
    else if (b.dataset.act === 'new') { render(); el.querySelector('input')?.focus(); }
    else if (b.dataset.act === 'sol') reveal();
  });
  render();
}

/** Quiz jednokrotnego wyboru. q = {id, q, o:[...], c, why} */
export function mountQuiz(el, q) {
  el.innerHTML = `<div class="quiz"><p class="q">${q.q}</p>
    <div class="opts">${q.o.map((o, i) => `<button type="button" class="opt" data-i="${i}">${o}</button>`).join('')}</div>
    <p class="why" aria-live="polite"></p></div>`;
  el.addEventListener('click', (e) => {
    const b = e.target.closest('.opt'); if (!b) return;
    const i = +b.dataset.i, ok = i === q.c;
    el.querySelectorAll('.opt').forEach((x) => x.classList.remove('ok', 'no'));
    b.classList.add(ok ? 'ok' : 'no');
    if (ok && !store.quiz[q.id]) { store.quiz[q.id] = true; log(); }
    el.querySelector('.why').innerHTML = (ok ? '<b>Tak.</b> ' : '<b>Nie tym razem.</b> ') + (ok ? q.why : 'Spróbuj jeszcze raz.');
  });
}
