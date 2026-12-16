// Strona postępu: lekcje, zadania, skuteczność, seria dni, aktywność, eksport/import.
import { STAGES, stageName } from './content/index.js';
import { LAB_IDS } from './labs.js';
import { store, save, today, GENS } from './ui.js';
import { srsStats } from './srs.js';
import { num } from './lib/num.js';

function streak() {
  let n = 0, i = store.log[today()] ? 0 : -1;
  while (store.log[today(i)]) { n++; i--; }
  return n;
}

export function mountProgress(el) {
  const lessons = STAGES.flatMap((s) => s.lessons), done = lessons.filter((l) => store.done[l.id]).length;
  const solved = Object.values(store.solved).reduce((a, b) => a + b, 0);
  const att = Object.values(store.att).reduce((a, b) => ({ n: a.n + b.n, first: a.first + b.first }), { n: 0, first: 0 });
  const days = Array.from({ length: 28 }, (_, k) => { const d = today(k - 27); return [d, store.log[d] || 0]; });
  const max = Math.max(1, ...days.map((d) => d[1])), sr = srsStats(0);
  el.innerHTML = `
    <div class="kpis">
      <div><b>${done}</b><small>z ${lessons.length} lekcji</small></div>
      <div><b>${solved}</b><small>rozwiązanych zadań</small></div>
      <div><b>${att.n ? num(att.first / att.n * 100, 2) + '%' : '—'}</b><small>za pierwszym razem</small></div>
      <div><b>${streak()}</b><small>${streak() === 1 ? 'dzień' : 'dni'} z rzędu</small></div>
    </div>
    <h2>Ostatnie 4 tygodnie</h2>
    <div class="days" role="img" aria-label="Liczba aktywności dziennie w ostatnich 28 dniach">${days.map(([d, v]) => `<span title="${d}: ${v}" style="--h:${(v / max) * 100}%" class="${v ? 'on' : ''}${d === today() ? ' td' : ''}"></span>`).join('')}</div>
    <p class="mute small">Aktywność to rozwiązane zadanie, poprawny quiz, powtórzona fiszka, ukończona lekcja albo porównany pomiar.</p>
    <h2>Etapy</h2>
    <div class="bars">${STAGES.filter((s) => s.lessons.length).map((s) => { const d = s.lessons.filter((l) => store.done[l.id]).length; return `<div class="bar"><span>${stageName(s)}. ${s.title}</span><i><em style="width:${d / s.lessons.length * 100}%"></em></i><b>${d}/${s.lessons.length}</b></div>`; }).join('')}
      <div class="bar"><span>Fiszki poznane</span><i><em style="width:${sr.learned / sr.total * 100}%"></em></i><b>${sr.learned}/${sr.total}</b></div>
      <div class="bar"><span>Wyzwania na płytce</span><i><em style="width:${Object.keys(store.bbDone).length / 6 * 100}%"></em></i><b>${Object.keys(store.bbDone).length}/6</b></div>
      <div class="bar"><span>Pomiary w laboratorium</span><i><em style="width:${Object.keys(store.labs).length / LAB_IDS.length * 100}%"></em></i><b>${Object.keys(store.labs).length}/${LAB_IDS.length}</b></div></div>
    <h2>Zadania według rodzaju</h2>
    <div class="scroll"><table><thead><tr><th>Rodzaj</th><th>Rozwiązane</th><th>Za 1. razem</th></tr></thead><tbody>
      ${Object.values(GENS).map((g) => { const a = store.att[g.id]; return `<tr><td><a href="#t-${g.id}">${g.title}</a></td><td>${store.solved[g.id] || 0}</td><td>${a?.n ? num(a.first / a.n * 100, 2) + '%' : '—'}</td></tr>`; }).join('')}
    </tbody></table></div>
    <h2>Kopia postępu</h2>
    <p>Postęp jest zapisany tylko w tej przeglądarce. Skopiuj go, żeby przenieść na inne urządzenie albo zachować kopię (np. w notatce).</p>
    <div class="acts"><button type="button" class="btn" id="pg-copy">Kopiuj postęp</button><button type="button" class="btn" id="pg-imp">Wklej postęp…</button></div>
    <div id="pg-io" hidden><label for="pg-ta" class="mute">Wklej tekst skopiowany na innym urządzeniu:</label><textarea id="pg-ta" rows="4"></textarea>
      <div class="acts"><button type="button" class="btn pri" id="pg-load">Wczytaj</button></div></div>
    <p class="res" id="pg-msg" aria-live="polite"></p>
    <details class="danger"><summary>Zacznij od nowa</summary><p>Usuwa cały postęp z tej przeglądarki.</p><button type="button" class="btn" id="pg-reset">Tak, usuń postęp</button></details>`;
  const msg = (t) => (el.querySelector('#pg-msg').textContent = t);
  el.addEventListener('click', async (e) => {
    const id = e.target.closest('button')?.id;
    if (id === 'pg-copy') {
      const txt = JSON.stringify(store);
      try { await navigator.clipboard.writeText(txt); msg('Skopiowano do schowka.'); }
      catch { el.querySelector('#pg-io').hidden = false; el.querySelector('#pg-ta').value = txt; el.querySelector('#pg-ta').select(); msg('Schowek niedostępny — zaznaczyłem tekst w polu, skopiuj go ręcznie.'); }
    }
    if (id === 'pg-imp') { el.querySelector('#pg-io').hidden = false; el.querySelector('#pg-ta').value = ''; el.querySelector('#pg-ta').focus(); }
    if (id === 'pg-load') {
      try {
        const d = JSON.parse(el.querySelector('#pg-ta').value);
        if (typeof d !== 'object' || !d || !('done' in d)) throw new Error();
        for (const k of Object.keys(store)) if (k in d) store[k] = d[k];
        save(); mountProgress(el); el.querySelector('#pg-msg').textContent = 'Wczytano postęp.';
      } catch { msg('To nie wygląda na skopiowany postęp.'); }
    }
    if (id === 'pg-reset') {
      for (const k of Object.keys(store)) store[k] = k === 'bb' ? null : {};
      save(); mountProgress(el); el.querySelector('#pg-msg').textContent = 'Postęp usunięty.';
    }
  });
}
