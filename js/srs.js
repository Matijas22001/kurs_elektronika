// Fiszki z powtórkami rozłożonymi w czasie (uproszczony algorytm SM-2, interwały w dniach).
import { CARDS } from './content/fiszki.js';
import { store, save, today, log } from './ui.js';

const NEW_PER_DAY = 12;
const deckName = (d) => (d === 0 ? 'Wszystkie' : d === 4 ? 'Cyfrowa' : 'Etap ' + d);
const dayDiff = (a, b) => Math.round((new Date(a + 'T12:00') - new Date(b + 'T12:00')) / 864e5);
const addDays = (n) => today(n);

export function srsStats(deck = 0) {
  const cs = CARDS.filter((c) => !deck || c.e === deck), t = today();
  const due = cs.filter((c) => store.srs[c.id] && store.srs[c.id].due <= t).length;
  const fresh = cs.filter((c) => !store.srs[c.id]).length;
  const learned = cs.filter((c) => store.srs[c.id]?.n > 0).length;
  const mature = cs.filter((c) => store.srs[c.id]?.iv >= 21).length;
  const newLeft = Math.max(0, NEW_PER_DAY - (store.srsNew[t] || 0));
  return { total: cs.length, due, fresh, learned, mature, newLeft, todo: due + Math.min(fresh, newLeft) };
}

/** Następny interwał dla oceny q (0 nie pamiętam, 1 trudne, 2 dobrze, 3 łatwe). */
function next(st, q) {
  const s = { iv: 0, ef: 2.5, n: 0, lapses: 0, ...st };
  if (q === 0) return { ...s, n: 0, iv: 0, lapses: s.lapses + 1, ef: Math.max(1.3, s.ef - 0.2) };
  if (q === 1) return { ...s, n: s.n + 1, iv: s.n === 0 ? 1 : Math.max(1, Math.round(s.iv * 1.2)), ef: Math.max(1.3, s.ef - 0.15) };
  if (q === 2) return { ...s, n: s.n + 1, iv: s.n === 0 ? 1 : s.n === 1 ? 3 : Math.round(s.iv * s.ef) };
  return { ...s, n: s.n + 1, iv: s.n === 0 ? 3 : Math.round(Math.max(1, s.iv) * s.ef * 1.3), ef: s.ef + 0.15 };
}
const ivLabel = (iv) => (iv === 0 ? 'dziś' : iv === 1 ? '1 dzień' : iv < 30 ? `${iv} dni` : `${Math.round(iv / 30)} mies.`);

export function mountSrs(el) {
  let deck = 0, queue = [], cur = null, shown = false;
  const build = () => {
    const t = today(), cs = CARDS.filter((c) => !deck || c.e === deck);
    const due = cs.filter((c) => store.srs[c.id] && store.srs[c.id].due <= t).sort(() => Math.random() - 0.5);
    const newLeft = Math.max(0, NEW_PER_DAY - (store.srsNew[t] || 0));
    const fresh = cs.filter((c) => !store.srs[c.id]).slice(0, newLeft);
    queue = [...due, ...fresh];
  };
  const head = () => {
    const s = srsStats(deck);
    return `<div class="srs-h">
      <div class="seg" role="group" aria-label="Talia">${[0, 1, 2, 4, 3].map((d) => `<button type="button" data-deck="${d}" aria-pressed="${d === deck}">${deckName(d)}</button>`).join('')}</div>
      <div class="srs-n"><span><b>${s.due}</b> do powtórki</span><span><b>${Math.min(s.fresh, s.newLeft)}</b> nowych dziś</span><span><b>${s.learned}</b> z ${s.total} poznanych</span></div></div>`;
  };
  const render = () => {
    cur = queue[0]; shown = false;
    if (!cur) {
      const s = srsStats(deck);
      el.innerHTML = head() + `<div class="card-empty"><h3>Na dziś koniec</h3><p>${s.fresh ? `Zostało ${s.fresh} nowych fiszek — limit ${NEW_PER_DAY} nowych dziennie odnowi się jutro.` : 'Znasz już wszystkie fiszki z tej talii.'} Powtórki wracają w dniu, w którym zaczniesz je zapominać — zajrzyj jutro.</p></div>`;
      return;
    }
    const st = store.srs[cur.id];
    el.innerHTML = head() + `<div class="card" aria-live="polite">
      <p class="card-k">${deckName(cur.e)}${st ? '' : ' · nowa'}</p>
      ${cur.s ? `<div class="card-s">${cur.s}</div>` : ''}
      <p class="card-f">${cur.f}</p>
      <div class="card-b" hidden><p>${cur.b}</p></div>
      <div class="acts card-a"><button type="button" class="btn pri" id="srs-show">Pokaż odpowiedź</button></div>
      <p class="mute card-q">W kolejce: ${queue.length}</p></div>`;
  };
  const show = () => {
    shown = true;
    el.querySelector('.card-b').hidden = false;
    const st = store.srs[cur.id];
    el.querySelector('.card-a').innerHTML = [['Nie pamiętam', 0], ['Trudne', 1], ['Dobrze', 2], ['Łatwe', 3]]
      .map(([l, q]) => `<button type="button" class="btn rate r${q}" data-q="${q}">${l}<small>${ivLabel(next(st, q).iv)}</small></button>`).join('');
    el.querySelector('[data-q="2"]').focus();
  };
  const rate = (q) => {
    const t = today(), was = store.srs[cur.id], ns = next(was, q);
    if (!was) store.srsNew[t] = (store.srsNew[t] || 0) + 1;
    store.srs[cur.id] = { ...ns, due: addDays(ns.iv) };
    queue.shift();
    if (q === 0) queue.splice(Math.min(queue.length, 3), 0, cur); // wróci za chwilę w tej sesji
    log(); save(); render();
  };
  el.addEventListener('click', (e) => {
    const b = e.target.closest('button'); if (!b) return;
    if (b.dataset.deck) { deck = +b.dataset.deck; build(); render(); }
    else if (b.id === 'srs-show') show();
    else if (b.dataset.q) rate(+b.dataset.q);
  });
  el.addEventListener('keydown', (e) => {
    if (!cur) return;
    if (!shown && (e.key === ' ' || e.key === 'Enter') && e.target.id !== 'srs-show') { e.preventDefault(); show(); }
    else if (shown && '1234'.includes(e.key)) rate(+e.key - 1);
  });
  build(); render();
}

export { dayDiff };
