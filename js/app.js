// Aplikacja: routing po #hash, ekran startowy, etapy, lekcje, trening, fiszki, płytka, postęp.
import { STAGES, ALL, stageName } from './content/index.js';
import { WIDGETS } from './widgets.js';
import { WIDGETS2 } from './widgets2.js';
import { WIDGETS3 } from './widgets3.js';
import { mountLab } from './labs.js';
import { mountTask, mountQuiz, store, save, log, GENS } from './ui.js';
import { mountSrs, srsStats } from './srs.js';
import { mountProgress } from './progress.js';
import { mountBoard } from './breadboard.js';

const W = { ...WIDGETS, ...WIDGETS2, ...WIDGETS3 };
const app = document.getElementById('app');
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const nextLesson = () => ALL.find((l) => !store.done[l.id]) || ALL[0];
const solvedTotal = () => Object.values(store.solved).reduce((a, b) => a + b, 0);
const doneIn = (s) => s.lessons.filter((l) => store.done[l.id]).length;

function stageCard(s) {
  const d = doneIn(s), n = s.lessons.length;
  return `<li class="${n ? 'on' : ''}"><a ${n ? `href="#etap-${s.n}"` : 'aria-disabled="true"'}><b>${s.label ? s.label + ': ' : `Etap ${s.n}. `}${s.title}</b><span>${s.sum}</span>
    ${n ? `<i class="pbar"><em style="width:${d / n * 100}%"></em></i><em class="ps">${d} z ${n} lekcji</em>` : '<em class="ps">w przygotowaniu</em>'}</a></li>`;
}

function home() {
  const nx = nextLesson(), started = Object.keys(store.done).length > 0 || solvedTotal() > 0, sr = srsStats(0);
  app.innerHTML = `
  <section class="band hero"><div class="wrap hero-g">
    <div class="hero-t">
      <h1>Elektronika od zera</h1>
      <p class="lead">Od prawa Ohma przez bramki logiczne do mikrokontrolerów z Bluetooth. Przesuwasz suwaki na żywych schematach, liczysz zadania, które się nie kończą, budujesz na wirtualnej płytce i sprawdzasz wszystko na prawdziwej.</p>
      <div class="acts"><a class="btn pri" href="#l-${nx.id}">${started ? 'Kontynuuj: ' + nx.title : 'Zacznij od lekcji 1'}</a><a class="btn" href="#fiszki">Powtórki${sr.todo ? ` (${sr.todo})` : ''}</a></div>
      <div class="stats"><div><b>${Object.keys(store.done).length}</b><small>z ${ALL.length} lekcji</small></div><div><b>${solvedTotal()}</b><small>rozwiązanych zadań</small></div><div><b>${sr.due}</b><small>fiszek do powtórki</small></div></div>
    </div>
    <div class="hero-w" id="hero-w"></div>
  </div></section>
  <section class="band"><div class="wrap">
    <h2>Etapy kursu</h2>
    <ol class="road">${STAGES.map(stageCard).join('')}</ol>
  </div></section>
  <section class="band alt"><div class="wrap two">
    <a class="feat" href="#plytka"><b>Wirtualna płytka stykowa</b><span>Wstawiaj rezystory, diody, przełączniki i przewody. Symulator liczy prądy na żywo, miernik pokazuje napięcia, a diody potrafią się przepalić. Sześć wyzwań do zaliczenia.</span></a>
    <a class="feat" href="#trening"><b>Trening zadań</b><span>${Object.keys(GENS).length} rodzajów zadań losowanych od nowa, sprawdzanych solverem, z rozwiązaniem krok po kroku.</span></a>
  </div></section>`;
  WIDGETS.led(document.getElementById('hero-w'), { hero: true });
}

function stage(n) {
  const s = STAGES.find((x) => x.n === n);
  if (!s || !s.lessons.length) return home();
  app.innerHTML = `<section class="band"><div class="wrap">
    <p class="crumb"><a href="#start">Kurs</a> · ${stageName(s)}</p>
    <h1 class="pt">${s.title}</h1><p class="lead">${s.sum}</p>
    <ol class="lessons">${s.lessons.map((l, i) => `<li class="${store.done[l.id] ? 'done' : ''}"><a href="#l-${l.id}"><span class="ln">Lekcja ${i + 1}</span><span class="lt">${l.title}</span><span class="ld">${l.lead}</span><span class="st">${store.done[l.id] ? 'ukończona' : ''}</span></a></li>`).join('')}</ol>
  </div></section>`;
}

function training(genId) {
  const g = GENS[genId];
  app.innerHTML = `<section class="band"><div class="wrap">
    <h1 class="pt">Trening zadań</h1>
    <p class="lead">Każde zadanie jest losowane od nowa. Rozwiązanie krok po kroku masz zawsze pod ręką — ale zadania rozwiązane po jego odkryciu nie liczą się do statystyk.</p>
    <nav class="gens scroll" aria-label="Rodzaje zadań">${Object.values(GENS).map((x) => `<a href="#t-${x.id}" class="${x.id === genId ? 'cur' : ''}"${x.id === genId ? ' aria-current="page"' : ''}>${x.title}<small>${store.solved[x.id] || 0}</small></a>`).join('')}</nav>
    <p class="gdesc">${g.desc}</p>
    <div id="tr"></div></div></section>`;
  mountTask(document.getElementById('tr'), genId, g.levels ? g.levels[Math.min(1, g.levels.length - 1)] : undefined);
  app.querySelector('.gens .cur')?.scrollIntoView({ block: 'nearest', inline: 'center' });
}

function codeBlock(d) {
  return `<figure class="code"><figcaption><b>${d.title}</b><span class="acts">
    <button type="button" class="btn sm" data-copy>Kopiuj kod</button>${d.sim ? `<a class="btn sm" href="${d.sim}" target="_blank" rel="noopener">Otwórz symulator Wokwi</a>` : ''}</span></figcaption>
    <pre><code>${esc(d.code)}</code></pre>${d.sim ? '<p class="mute small">W Wokwi wklej kod w miejsce domyślnego szkicu i kliknij start. Dodatkowe elementy dodasz przyciskiem „+”.</p>' : ''}</figure>`;
}

function lesson(id) {
  const L = ALL.find((l) => l.id === id);
  if (!L) return home();
  const i = ALL.indexOf(L), prev = ALL[i - 1], next = ALL[i + 1], mounts = [];
  const sec = ([t, d], k) => {
    switch (t) {
      case 'p': return `<p>${d}</p>`;
      case 'h': return `<h2>${d}</h2>`;
      case 'tip': return `<aside class="tip">${d}</aside>`;
      case 'fig': return `<div class="fig scroll">${d}</div>`;
      case 'code': return codeBlock(d);
      case 'html': return d;
      case 'defs': return `<dl class="defs">${d.map(([a, b, c]) => `<div><dt>${a}<small>${b}</small></dt><dd>${c}</dd></div>`).join('')}</dl>`;
      case 'table': return `<div class="scroll"><table><thead><tr>${d.head.map((h) => `<th>${h}</th>`).join('')}</tr></thead><tbody>${d.rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`;
      default: mounts.push([t, d, k]); return `<div class="slot slot-${t}" id="m${k}"></div>`;
    }
  };
  const done = !!store.done[L.id];
  app.innerHTML = `<article class="band"><div class="wrap narrow">
    <p class="crumb"><a href="#etap-${L.stage}">${L.stageLabel}</a> · Lekcja ${L.idx + 1} z ${L.count}</p>
    <h1 class="pt">${L.title}</h1><p class="lead">${L.lead}</p>
    ${L.body.map(sec).join('')}
    <div class="finish"><button type="button" class="btn ${done ? '' : 'pri'}" id="mark">${done ? 'Ukończona — cofnij' : 'Oznacz lekcję jako ukończoną'}</button></div>
    <nav class="pn">${prev ? `<a href="#l-${prev.id}">← ${prev.title}</a>` : '<span></span>'}${next ? `<a href="#l-${next.id}" class="nx">${next.title} →</a>` : '<a href="#plytka" class="nx">Płytka stykowa →</a>'}</nav>
  </div></article>`;
  for (const [t, d, k] of mounts) {
    const el = document.getElementById('m' + k);
    if (t === 'w') W[d](el);
    if (t === 'g') mountTask(el, d[0], d[1]);
    if (t === 'quiz') mountQuiz(el, d);
    if (t === 'lab') mountLab(el, d);
  }
  app.addEventListener('click', copyHandler);
  document.getElementById('mark').addEventListener('click', () => {
    if (store.done[L.id]) { delete store.done[L.id]; save(); } else { store.done[L.id] = true; log(); }
    if (store.done[L.id] && next) location.hash = 'l-' + next.id; else lesson(id);
  });
}

async function copyHandler(e) {
  const b = e.target.closest('[data-copy]'); if (!b) return;
  const code = b.closest('figure').querySelector('code').textContent;
  try { await navigator.clipboard.writeText(code); b.textContent = 'Skopiowano'; }
  catch { const r = document.createRange(); r.selectNodeContents(b.closest('figure').querySelector('code')); const s = getSelection(); s.removeAllRanges(); s.addRange(r); b.textContent = 'Zaznaczono — skopiuj'; }
  setTimeout(() => (b.textContent = 'Kopiuj kod'), 2000);
}

function page(title, lead, mount) {
  app.innerHTML = `<section class="band"><div class="wrap ${mount === mountBoard ? '' : 'narrow'}"><h1 class="pt">${title}</h1><p class="lead">${lead}</p><div id="pg"></div></div></section>`;
  mount(document.getElementById('pg'));
}

const TABS = { start: 'start', etap: 'start', l: 'start', trening: 'trening', t: 'trening', fiszki: 'fiszki', plytka: 'plytka', postep: 'postep' };
function route() {
  const h = location.hash.slice(1) || 'start', key = h.split('-')[0];
  document.querySelectorAll('[data-tab]').forEach((a) => (a.dataset.tab === TABS[key] ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')));
  app.removeEventListener('click', copyHandler);
  if (key === 'l') lesson(h.slice(2));
  else if (key === 'etap') stage(+h.slice(5));
  else if (h === 'trening') training('analiza');
  else if (key === 't' && GENS[h.slice(2)]) training(h.slice(2));
  else if (h === 'fiszki') page('Fiszki', 'Powtórki rozłożone w czasie: fiszka wraca w dniu, w którym zaczynasz ją zapominać. Oceniaj szczerze — „Nie pamiętam” to nie porażka, tylko sygnał dla algorytmu.', mountSrs);
  else if (h === 'plytka') page('Płytka stykowa', 'Wybierz narzędzie i dotykaj otworów. Paski a–e i f–j łączą się w kolumnach, szyny + i − biegną wzdłuż płytki. Bateria jest podłączona do górnych szyn.', mountBoard);
  else if (h === 'postep') page('Postęp', 'Co już umiesz i jak regularnie się uczysz.', mountProgress);
  else home();
  window.scrollTo(0, 0);
}
window.addEventListener('hashchange', route);
route();

// PWA: działa offline po instalacji (na GitHub Pages; w podglądzie claude.ai service worker jest niedostępny)
try { if ('serviceWorker' in navigator && location.protocol === 'https:' && !/claude|anthropic/.test(location.hostname)) navigator.serviceWorker.register('sw.js').catch(() => {}); } catch (e) { /* brak wsparcia */ }
