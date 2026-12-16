// Tryb laboratorium: zrób na płytce stykowej, wpisz wartości obliczone i zmierzone, porównaj.
import { fmt, num, parseIn } from './lib/num.js';
import { store, log } from './ui.js';

const LABS = {
  'lab-ohm': {
    title: 'Na płytce: zmierz prąd i sprawdź prawo Ohma',
    need: 'bateria 9 V (lub zasilacz 5 V), rezystor 1 kΩ, multimetr, płytka stykowa, przewody',
    steps: [
      'Zmierz napięcie baterii: multimetr na V DC, sondy na biegunach. Wpisz wynik poniżej — świeża „9 V” często ma 9,3–9,6 V.',
      'Zmierz rezystor multimetrem (tryb Ω), <b>zanim</b> wepniesz go w obwód. Wpisz wynik.',
      'Zbuduj obwód: bateria → rezystor → z powrotem do baterii.',
      'Pomiar prądu: przestaw multimetr na mA, czerwoną sondę przełóż do gniazda mA. Rozłącz obwód w jednym miejscu i wstaw multimetr <b>szeregowo</b> w przerwę.',
      'Nigdy nie przykładaj multimetru w trybie prądowym bezpośrednio do baterii — to zwarcie przez miernik, przepala się bezpiecznik.',
    ],
    inputs: [['U', 'Napięcie baterii', 'V', 1], ['R', 'Rezystancja zmierzona', 'kΩ', 1e3]],
    expect: (v) => ({ label: 'I', unit: 'mA', mul: 1e-3, value: v.U / v.R, how: `I = U / R = ${fmt(v.U, 'V')} / ${fmt(v.R, 'Ω')}` }),
    hints: ['Czy multimetr jest w szeregu, a nie równolegle?', 'Czy czerwona sonda jest w gnieździe mA (nie V/Ω)?', 'Bateria pod obciążeniem ma trochę niższe napięcie niż bez — zmierz ją ponownie w działającym obwodzie.'],
  },
  'lab-dzielnik': {
    title: 'Na płytce: dzielnik napięcia',
    need: 'zasilanie 5–9 V, dwa rezystory (np. 10 kΩ i 4,7 kΩ), trzeci do obciążenia, multimetr',
    steps: [
      'Zmierz napięcie zasilania i obie rezystancje. Wpisz wyniki.',
      'Wepnij R1 i R2 szeregowo między + a − zasilania.',
      'Zmierz napięcie na R2 (między punktem środkowym a minusem). Wpisz jako wynik pomiaru.',
      'Eksperyment: dołóż trzeci rezystor równolegle do R2 i zmierz jeszcze raz. Sprawdź w widżecie powyżej, czy spadek się zgadza.',
    ],
    inputs: [['U', 'U<sub>we</sub>', 'V', 1], ['R1', 'R1 zmierzone', 'kΩ', 1e3], ['R2', 'R2 zmierzone', 'kΩ', 1e3]],
    expect: (v) => ({ label: 'U<sub>wy</sub>', unit: 'V', mul: 1, value: v.U * v.R2 / (v.R1 + v.R2), how: `U<sub>wy</sub> = ${fmt(v.U, 'V')} · ${fmt(v.R2, 'Ω')} / (${fmt(v.R1, 'Ω')} + ${fmt(v.R2, 'Ω')})` }),
    hints: ['Multimetr sam ma rezystancję wejściową (zwykle ok. 10 MΩ). Przy rezystorach rzędu MΩ zaczyna działać jak obciążenie dzielnika.', 'Sprawdź, czy mierzysz na R2, a nie na R1.'],
  },
  'lab-led': {
    title: 'Na płytce: LED i pomiar prądu bez amperomierza',
    need: 'zasilanie 5 V (np. z USB lub Arduino), czerwona dioda LED, rezystor 220–330 Ω, multimetr',
    steps: [
      'Dłuższa nóżka LED to anoda (+). Katoda (−) jest od strony ściętej krawędzi obudowy.',
      'Zbuduj: + zasilania → rezystor → anoda LED → katoda → − zasilania.',
      'Zmierz napięcie na rezystorze (U<sub>R</sub>) i na diodzie (U<sub>f</sub>). Wpisz.',
      'Sztuczka: prąd policzysz z napięcia na znanym rezystorze, I = U<sub>R</sub> / R. Nie trzeba przepinać miernika na tryb prądowy.',
    ],
    inputs: [['U', 'Zasilanie', 'V', 1], ['R', 'Rezystor zmierzony', 'Ω', 1], ['Uf', 'U<sub>f</sub> diody zmierzone', 'V', 1]],
    expect: (v) => ({ label: 'U<sub>R</sub>', unit: 'V', mul: 1, value: v.U - v.Uf, how: `II prawo Kirchhoffa: U<sub>R</sub> = U − U<sub>f</sub> = ${fmt(v.U, 'V')} − ${fmt(v.Uf, 'V')}`, after: `Prąd diody z napięcia na rezystorze: I = U<sub>R</sub> / R = ${fmt((v.U - v.Uf) / v.R, 'A')}.` }),
    hints: ['Jeśli dioda nie świeci, odwróć ją — to najczęstszy błąd.', 'Napięcia na diodzie i rezystorze muszą sumować się do napięcia zasilania. Jeśli nie, mierzysz w złych punktach.'],
  },
  'lab-rc': {
    title: 'Na płytce: zmierz stałą czasową stoperem',
    need: 'kondensator elektrolityczny 100 µF (min. 16 V), rezystor 100 kΩ, bateria 9 V, multimetr, stoper w telefonie',
    steps: [
      'Rozładuj kondensator: zwierz jego nóżki przewodem na kilka sekund (przy tych wartościach jest to bezpieczne).',
      'Zbuduj: + baterii → rezystor 100 kΩ → plus kondensatora (dłuższa nóżka); minus kondensatora → − baterii. Jeszcze nie podłączaj ostatniego przewodu.',
      'Multimetr (V DC) na nóżkach kondensatora. Policz 63,2% napięcia baterii.',
      'Podłącz ostatni przewód i jednocześnie startuj stoper. Zatrzymaj, gdy multimetr pokaże te 63,2%. Wpisz zmierzony czas.',
    ],
    inputs: [['R', 'R', 'kΩ', 1e3], ['C', 'C (nominalnie)', 'µF', 1e-6]],
    expect: (v) => ({ label: 'τ', unit: 's', mul: 1, value: v.R * v.C, how: `τ = R · C = ${fmt(v.R, 'Ω')} · ${fmt(v.C, 'F')}` }),
    hints: ['Elektrolity mają tolerancję nawet ±20% — różnica kilkunastu procent jest normalna.', 'Multimetr ma rezystancję wejściową ok. 10 MΩ, która przy 100 kΩ zmienia wynik tylko o ok. 1%.', 'Sprawdź, czy kondensator był rozładowany na starcie.'],
  },
  'lab-bjt': {
    title: 'Na płytce: tranzystor włącza diodę',
    need: 'tranzystor BC547 (lub 2N2222), czerwona LED, rezystory 330 Ω i 10 kΩ, zasilanie 5 V, multimetr',
    steps: [
      'Sprawdź w nocie kolejność nóżek tranzystora (C, B, E).',
      'Emiter do masy. Kolektor → katoda LED, anoda LED → 330 Ω → +5 V.',
      'Baza przez 10 kΩ do przewodu, którym dotykasz +5 V (włączenie) albo masy (wyłączenie).',
      'Przy włączonym tranzystorze zmierz napięcie na rezystorze 330 Ω i U<sub>CE</sub> (kolektor–emiter).',
    ],
    inputs: [['U', 'Zasilanie', 'V', 1], ['Uf', 'U<sub>f</sub> diody (zmierz)', 'V', 1]],
    expect: (v) => ({ label: 'U<sub>R</sub>', unit: 'V', mul: 1, value: v.U - v.Uf - 0.15, how: `U<sub>R</sub> ≈ U − U<sub>f</sub> − U<sub>CE(sat)</sub> = ${fmt(v.U, 'V')} − ${fmt(v.Uf, 'V')} − ok. 0,15 V`, after: 'Jeśli tranzystor jest w nasyceniu, U<sub>CE</sub> zmierzysz w okolicach 0,05–0,3 V.' }),
    hints: ['Jeśli U<sub>CE</sub> ma kilka woltów, tranzystor nie jest w nasyceniu — sprawdź rezystor bazy i kolejność nóżek.', 'Jeśli dioda świeci cały czas, baza „wisi” w powietrzu albo zamieniłeś kolektor z emiterem.'],
  },
  'lab-555': {
    title: 'Na płytce: migacz na NE555',
    need: 'NE555, R1 = 10 kΩ, R2 = 47 kΩ, C = 10 µF, 10 nF, LED z rezystorem 470 Ω, bateria 9 V',
    steps: [
      'Pin 1 do masy, pin 8 i pin 4 do +9 V, pin 5 przez 10 nF do masy.',
      'R1 między +9 V a pinem 7, R2 między pinem 7 a pinem 6. Połącz piny 6 i 2, a z nich kondensator do masy (minusem do masy).',
      'Wyjście (pin 3) → rezystor 470 Ω → anoda LED, katoda do masy.',
      'Policz mignięcia przez 60 sekund i wpisz wynik.',
    ],
    inputs: [['R1', 'R1', 'kΩ', 1e3], ['R2', 'R2', 'kΩ', 1e3], ['C', 'C', 'µF', 1e-6]],
    expect: (v) => ({ label: 'mignięć na minutę', unit: '', mul: 1, value: 60 * 1.44 / ((v.R1 + 2 * v.R2) * v.C), how: `60 s · 1,44 / ((R1 + 2·R2) · C)` }),
    hints: ['Tolerancja kondensatora elektrolitycznego (±20%) przenosi się wprost na częstotliwość.', 'Jeśli dioda w ogóle nie miga, sprawdź pin 4 (RESET) — musi być podłączony do plusa.'],
  },
  'lab-adc': {
    title: 'Na płytce: Arduino kontra multimetr',
    need: 'Arduino Uno, potencjometr 10 kΩ, multimetr, kabel USB',
    steps: [
      'Potencjometr: skrajne nóżki do 5V i GND, środkowa do A0. Wgraj szkic z odczytem potencjometru (wyżej) i otwórz monitor portu szeregowego (9600).',
      'Zmierz multimetrem napięcie między A0 a GND oraz napięcie między 5V a GND na płytce.',
      'Wpisz oba napięcia — aplikacja policzy, jaki odczyt powinien pokazać przetwornik. Porównaj z monitorem.',
    ],
    inputs: [['Ua', 'Napięcie na A0', 'V', 1], ['Vref', 'Napięcie 5V na płytce', 'V', 1]],
    expect: (v) => ({ label: 'odczyt analogRead', unit: '', mul: 1, value: Math.min(1023, Math.floor(v.Ua * 1024 / v.Vref)), how: `odczyt = U<sub>A0</sub> · 1024 / U<sub>ref</sub> = ${fmt(v.Ua, 'V')} · 1024 / ${fmt(v.Vref, 'V')}` }),
    hints: ['Odczyt ±2 jednostki to norma (szum).', 'Jeśli wynik jest przesunięty o kilka procent, zobacz, czy wpisałeś faktyczne napięcie 5V płytki — z USB rzadko jest dokładnie 5,00 V.'],
  },
  'lab-4017': {
    title: 'Na płytce: biegnący punkt NE555 + CD4017',
    need: 'NE555, CD4017, R1 = 10 kΩ, R2 = 47 kΩ, C = 10 µF, 10 nF, 10 diod LED, rezystor 1 kΩ, bateria 9 V, 2× 100 nF',
    steps: [
      'Zbuduj migacz NE555 z Etapu 2 (bez diody na wyjściu). Przy każdym układzie scalonym kondensator 100 nF między zasilaniem a masą.',
      'CD4017: nóżka 16 do +9 V, nóżka 8 do masy, nóżki 13 (CLK INH) i 15 (RESET) do masy, nóżka 14 (CLK) do wyjścia NE555 (nóżka 3).',
      'Anody diod do wyjść Q0–Q9 (nóżki 3, 2, 4, 7, 10, 1, 5, 6, 9, 11), katody połącz razem i przez 1 kΩ do masy.',
      'Policz, ile pełnych obiegów punktu (od Q0 z powrotem do Q0) widzisz w ciągu minuty.',
    ],
    inputs: [['R1', 'R1', 'kΩ', 1e3], ['R2', 'R2', 'kΩ', 1e3], ['C', 'C', 'µF', 1e-6]],
    expect: (v) => ({ label: 'obiegów na minutę', unit: '', mul: 1, value: 60 * 1.44 / ((v.R1 + 2 * v.R2) * v.C) / 10, how: `60 s · f / 10, gdzie f = 1,44 / ((R1 + 2·R2) · C)` }),
    hints: ['Jeśli punkt stoi, sprawdź nóżki 13 i 15 — muszą być na masie.', 'Jeśli punkt przeskakuje o kilka pozycji naraz, brakuje kondensatora 100 nF przy zasilaniu albo zbocza zegara są zakłócone.', 'Tolerancja kondensatora (±20%) przenosi się na tempo obiegów.'],
  },
};

export const LAB_IDS = Object.keys(LABS);

export function mountLab(el, id) {
  const L = LABS[id];
  el.innerHTML = `<div class="lab">
    <h3>${L.title}</h3><p class="mute">Potrzebujesz: ${L.need}</p>
    <ol class="chk-list">${L.steps.map((s, i) => `<li><label><input type="checkbox" id="${id}-s${i}"> <span>${s}</span></label></li>`).join('')}</ol>
    <form class="lab-f">
      <div class="ans">${L.inputs.map(([k, lb, u]) => `<label for="${id}-${k}"><span>${lb}</span><span class="in"><input id="${id}-${k}" inputmode="decimal" autocomplete="off"><em>${u}</em></span></label>`).join('')}</div>
      <div class="ans"><label for="${id}-m"><span>Pomiar: <i class="lab-lbl"></i></span><span class="in"><input id="${id}-m" inputmode="decimal" autocomplete="off"><em class="lab-u"></em></span></label></div>
      <div class="acts"><button class="btn pri">Porównaj</button></div>
      <div class="out" aria-live="polite"></div>
    </form></div>`;
  const f = el.querySelector('form'), out = el.querySelector('.out');
  const e0 = L.expect(Object.fromEntries(L.inputs.map(([k, , , m]) => [k, 1])));
  el.querySelector('.lab-lbl').innerHTML = e0.label; el.querySelector('.lab-u').textContent = e0.unit;
  f.addEventListener('submit', (ev) => {
    ev.preventDefault();
    const v = {};
    for (const [k, lb, , m] of L.inputs) { v[k] = parseIn(f.querySelector(`#${id}-${k}`).value, m); if (!isFinite(v[k]) || v[k] <= 0) { out.innerHTML = `<p class="bad">Wpisz wartość: ${lb}.</p>`; return; } }
    const e = L.expect(v), meas = parseIn(f.querySelector(`#${id}-m`).value, e.mul);
    const show = (x) => (e.unit ? fmt(x, e.unit.replace(/^[mkµ]/, '')) : num(x, 4));
    let h = `<p>Obliczone: ${e.how} = <b>${show(e.value)}</b>${e.after ? '. ' + e.after : ''}</p>`;
    if (isFinite(meas)) {
      const d = (meas - e.value) / e.value * 100, a = Math.abs(d);
      h += `<p class="${a <= 5 ? 'good' : a <= 15 ? 'meh' : 'bad'}">Zmierzone ${show(meas)}, różnica <b>${num(d, 2)}%</b>. ` +
        (a <= 5 ? 'Zgadza się w granicach tolerancji elementów i dokładności miernika.' : a <= 15 ? 'Blisko, ale warto sprawdzić:' : 'Za duża różnica — coś jest inaczej niż w obliczeniach:') + '</p>';
      if (!store.labs[id]) { store.labs[id] = true; log(); }
      if (a > 5) h += `<ul>${L.hints.map((x) => `<li>${x}</li>`).join('')}</ul>`;
    } else h += `<p class="mute">Wpisz też wynik pomiaru, żeby porównać.</p>`;
    out.innerHTML = h;
  });
}
