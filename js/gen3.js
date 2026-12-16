// Generatory zadań dodatku „Technika cyfrowa”. Odpowiedź tekstowa (bin/hex) ma pole str.
import { fmt, pick } from './lib/num.js';

const bin = (n, w = 0) => n.toString(2).padStart(w, '0');
const hex = (n) => n.toString(16).toUpperCase();
const ri = (a, b) => a + Math.floor(Math.random() * (b - a + 1));

// ---------------------------------------------------------------------------
const binarne = {
  id: 'binarne', title: 'Liczby binarne i szesnastkowe', desc: 'Zamiana między systemem dziesiętnym, dwójkowym i szesnastkowym.',
  make() {
    const mode = pick(['d2b', 'b2d', 'h2d', 'd2h']), n = ri(5, 255);
    const pos = (s, base) => s.split('').reverse().map((c, i) => [parseInt(c, base), base ** i]).filter(([d]) => d).reverse();
    if (mode === 'd2b') {
      const rows = []; for (let x = n; x > 0; x = Math.floor(x / 2)) rows.push(`${x} : 2 = ${Math.floor(x / 2)} reszta <b>${x % 2}</b>`);
      return { prompt: `Zapisz liczbę <b>${n}</b> w systemie dwójkowym.`, ans: [{ label: 'binarnie', str: bin(n), u: '(bin)' }],
        steps: [`Dziel przez 2 i zapisuj reszty:<br>${rows.join('<br>')}`, `Reszty czytane <b>od dołu</b> dają wynik: <b>${bin(n)}</b> (w bajcie: ${bin(n, 8)}).`] };
    }
    if (mode === 'b2d') { const s = bin(n, 8);
      return { prompt: `Ile wynosi liczba binarna <b>${s}</b> w systemie dziesiętnym?`, ans: [{ label: 'dziesiętnie', base: '', value: n, u: '(dec)', mul: 1 }],
        steps: [`Każdy bit ma wagę potęgi dwójki: od prawej 1, 2, 4, 8, 16, 32, 64, 128.`, `Sumujesz wagi bitów równych 1: ${pos(s, 2).map(([, w]) => w).join(' + ')} = <b>${n}</b>`] }; }
    if (mode === 'h2d') { const h = hex(n).padStart(2, '0');
      return { prompt: `Ile wynosi <b>0x${h}</b> w systemie dziesiętnym?`, ans: [{ label: 'dziesiętnie', base: '', value: n, u: '(dec)', mul: 1 }],
        steps: [`Cyfry szesnastkowe: 0–9, potem A = 10, B = 11, C = 12, D = 13, E = 14, F = 15.`, `0x${h} = ${parseInt(h[0], 16)} · 16 + ${parseInt(h[1], 16)} = <b>${n}</b>`,
          `Jedna cyfra szesnastkowa to dokładnie 4 bity, dlatego 0x${h} = ${bin(parseInt(h[0], 16), 4)} ${bin(parseInt(h[1], 16), 4)} binarnie.`] }; }
    return { prompt: `Zapisz liczbę <b>${n}</b> w systemie szesnastkowym.`, ans: [{ label: 'szesnastkowo', str: hex(n), u: '(hex)' }],
      steps: [`${n} : 16 = ${Math.floor(n / 16)} reszta ${n % 16} → cyfry ${hex(Math.floor(n / 16))} i ${hex(n % 16)}`, `Wynik: <b>0x${hex(n).padStart(2, '0')}</b>. Możesz też przejść przez binarny: ${bin(n, 8).slice(0, 4)} ${bin(n, 8).slice(4)} → ${hex(n).padStart(2, '0')}.`] };
  },
};

// ---------------------------------------------------------------------------
export const GATES = {
  AND: { f: (a, b) => a & b, sym: '&', neg: false, d: 'jedynka tylko, gdy wszystkie wejścia są 1' },
  OR: { f: (a, b) => a | b, sym: '≥1', neg: false, d: 'jedynka, gdy choć jedno wejście jest 1' },
  NAND: { f: (a, b) => 1 - (a & b), sym: '&', neg: true, d: 'zero tylko, gdy wszystkie wejścia są 1' },
  NOR: { f: (a, b) => 1 - (a | b), sym: '≥1', neg: true, d: 'jedynka tylko, gdy wszystkie wejścia są 0' },
  XOR: { f: (a, b) => a ^ b, sym: '=1', neg: false, d: 'jedynka, gdy wejścia są różne' },
  NOT: { f: (a) => 1 - a, sym: '1', neg: true, d: 'odwraca stan wejścia', one: true },
};
const EXPR = [
  { t: '(A · B) + C', f: (A, B, C) => (A & B) | C, s: (A, B, C) => [`A · B = ${A & B}`, `${A & B} + C = ${A & B} + ${C} = ${(A & B) | C}`] },
  { t: '¬(A + B) · C', f: (A, B, C) => (1 - (A | B)) & C, s: (A, B, C) => [`A + B = ${A | B}`, `¬(A + B) = ${1 - (A | B)}`, `${1 - (A | B)} · C = ${(1 - (A | B)) & C}`] },
  { t: '(A + B) · ¬C', f: (A, B, C) => (A | B) & (1 - C), s: (A, B, C) => [`A + B = ${A | B}`, `¬C = ${1 - C}`, `${A | B} · ${1 - C} = ${(A | B) & (1 - C)}`] },
  { t: '¬(A · B · C)', f: (A, B, C) => 1 - (A & B & C), s: (A, B, C) => [`A · B · C = ${A & B & C}`, `negacja: ${1 - (A & B & C)} (to trójwejściowy NAND)`] },
  { t: 'A ⊕ B ⊕ C', f: (A, B, C) => A ^ B ^ C, s: (A, B, C) => [`A ⊕ B = ${A ^ B}`, `${A ^ B} ⊕ C = ${A ^ B ^ C}`, `Wynik to 1, gdy jedynek jest nieparzyście wiele (tak działa bit parzystości).`] },
  { t: 'A · ¬B + ¬A · B', f: (A, B) => (A & (1 - B)) | ((1 - A) & B), s: (A, B) => [`A · ¬B = ${A & (1 - B)}`, `¬A · B = ${(1 - A) & B}`, `suma: ${(A & (1 - B)) | ((1 - A) & B)} — to rozpisany XOR A ⊕ B`] },
];
const bramki = {
  id: 'bramki', title: 'Bramki i wyrażenia logiczne', desc: 'Wyjście bramki i wartość wyrażenia dla zadanych wejść.',
  make() {
    if (pick([0, 1])) {
      const g = pick(Object.keys(GATES)), G = GATES[g], A = ri(0, 1), B = ri(0, 1), Y = G.one ? G.f(A) : G.f(A, B);
      return { prompt: `Bramka <b>${g}</b>, wejścia: A = ${A}${G.one ? '' : `, B = ${B}`}. Jaki jest stan wyjścia <b>Y</b>?`,
        ans: [{ label: 'Y', base: '', value: Y, u: '(0 lub 1)', mul: 1 }],
        steps: [`${g}: ${G.d}.`, `Dla A = ${A}${G.one ? '' : `, B = ${B}`} wyjście Y = <b>${Y}</b>.`, G.neg && !G.one ? `Kółko na wyjściu symbolu oznacza negację: ${g} to ${g === 'NAND' ? 'AND' : 'OR'} z odwróconym wynikiem.` : ''].filter(Boolean) };
    }
    const e = pick(EXPR), A = ri(0, 1), B = ri(0, 1), C = ri(0, 1), Y = e.f(A, B, C);
    return { prompt: `Oblicz <b>Y = ${e.t}</b> dla A = ${A}, B = ${B}${e.t.includes('C') ? `, C = ${C}` : ''}. (· to AND, + to OR, ¬ to NOT, ⊕ to XOR)`,
      ans: [{ label: 'Y', base: '', value: Y, u: '(0 lub 1)', mul: 1 }],
      steps: [`Licz od nawiasów i negacji, potem iloczyny (·), na końcu sumy (+) — jak w zwykłej arytmetyce.`, ...e.s(A, B, C), `Y = <b>${Y}</b>`] };
  },
};

// ---------------------------------------------------------------------------
const liczniki = {
  id: 'liczniki', title: 'Liczniki i dzielniki częstotliwości', desc: 'Stan licznika po N impulsach, dzielenie częstotliwości, CD4017.',
  make() {
    const mode = pick(['state', 'freq', '4017']);
    if (mode === 'state') { const N = ri(5, 60), s = N % 16;
      return { prompt: `4-bitowy licznik binarny (np. połowa 74HC393) startuje od 0 i liczy w górę. Jaki stan pokaże po <b>${N}</b> impulsach zegara? Podaj go dziesiętnie i binarnie (Q3 Q2 Q1 Q0).`,
        ans: [{ label: 'dziesiętnie', base: '', value: s, u: '(dec)', mul: 1 }, { label: 'Q3…Q0', str: bin(s, 4), u: '(bin)' }],
        steps: [`4 bity liczą od 0 do 15 (2<sup>4</sup> − 1), po 15 następuje przepełnienie i licznik wraca do 0.`, `Stan = N mod 16 = ${N} mod 16 = <b>${s}</b> → <b>${bin(s, 4)}</b>`] }; }
    if (mode === 'freq') { const f = pick([1, 2, 10, 32.768e3, 1e3, 16e6]), k = ri(0, 3), fq = f / 2 ** (k + 1);
      return { prompt: `Na wejście zegarowe licznika binarnego podano przebieg ${fmt(f, 'Hz')}. Jaka jest częstotliwość na wyjściu <b>Q${k}</b>?`,
        ans: [{ label: `f<sub>Q${k}</sub>`, base: 'Hz', value: fq }],
        steps: [`Wyjście Q0 zmienia stan przy każdym impulsie, więc ma połowę częstotliwości zegara. Każde następne wyjście dzieli przez 2 jeszcze raz.`, `f<sub>Q${k}</sub> = f / 2<sup>${k + 1}</sup> = ${fmt(f, 'Hz')} / ${2 ** (k + 1)} = <b>${fmt(fq, 'Hz')}</b>`,
          f === 32.768e3 ? `Dlatego zegarki używają kwarcu 32 768 Hz: to 2<sup>15</sup>, a 15 dzielników przez 2 daje dokładnie 1 Hz.` : `Licznik jako dzielnik przez potęgę dwójki daje zawsze wypełnienie 50%.`] }; }
    const N = ri(3, 45), out = N % 10, f = pick([1, 2, 5]);
    return { prompt: `CD4017 po resecie ma w stanie wysokim wyjście Q0. Które wyjście będzie wysokie po <b>${N}</b> impulsach? Ile pełnych obiegów (Q0 → Q9) zajmie biegnącemu punktowi minuta przy zegarze ${fmt(f, 'Hz')}?`,
      ans: [{ label: 'wyjście Q', base: '', value: out, u: '(0–9)', mul: 1 }, { label: 'obiegi na minutę', base: '', value: 60 * f / 10, u: '/min', mul: 1 }],
      steps: [`CD4017 to licznik dziesiętny: każde zbocze narastające zegara przesuwa stan wysoki o jedno wyjście, po Q9 wraca do Q0.`, `N mod 10 = ${N} mod 10 → <b>Q${out}</b>`,
        `Pełny obieg to 10 impulsów: ${fmt(f, 'Hz')} · 60 s / 10 = <b>${60 * f / 10}</b> obiegów na minutę.`] };
  },
};

export const GENS3 = { binarne, bramki, liczniki };
