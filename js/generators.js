// Generatory zadań. Każdy make(level) zwraca:
// {prompt, fig?, ans:[{label, base, value, u?, mul?}], steps:[html], note?}
import { fmt, fmtIn, num, pick, randE, e12Up, e12Near, unitFor, eRange } from './lib/num.js';
import { R, S, P, number, req, reduceSteps, solveTree, backSteps, powerCheck, schematic, leaves } from './lib/networks.js';
import { dividerSvg, ledSvg, kirchSvg, resistorSvg, toBands, COLORS, MULTS, TOLS } from './lib/figs.js';
import { solve } from './lib/solver.js';
import { sub } from './lib/svg.js';

const Ω = (v) => fmt(v, 'Ω');
const r = () => randE(100, 10000);

// ---------------------------------------------------------------------------
const jednostki = {
  id: 'jednostki', title: 'Przedrostki i jednostki', desc: 'mA, µA, kΩ, MΩ, nF… Zamiana w obie strony.',
  make() {
    const sets = {
      A: [[1, 'A'], [1e-3, 'mA'], [1e-6, 'µA']], V: [[1, 'V'], [1e-3, 'mV'], [1e3, 'kV']],
      Ω: [[1, 'Ω'], [1e3, 'kΩ'], [1e6, 'MΩ']], F: [[1e-6, 'µF'], [1e-9, 'nF'], [1e-12, 'pF']], W: [[1, 'W'], [1e-3, 'mW']],
    };
    const base = pick(Object.keys(sets)), list = sets[base];
    let a = pick(list), b = pick(list.filter((x) => x !== a));
    const mant = pick([1, 1.5, 2.2, 3.3, 4.7, 6.8, 10, 12, 22, 33, 47, 100, 150, 220, 330, 470, 680]);
    const v = mant * a[0] * pick([1, 1, 0.1, 10]);
    const f = a[0] / b[0], fs = f >= 1 ? `pomnóż przez ${num(f)}` : `podziel przez ${num(1 / f)}`;
    return {
      prompt: `Zamień <b>${fmtIn(v, a[0], a[1])}</b> na <b>${b[1]}</b>.`,
      ans: [{ label: 'Wynik', base, value: v, u: b[1], mul: b[0] }],
      steps: [`1 ${a[1]} = ${num(f)} ${b[1]}, więc ${fs}: ${fmtIn(v, a[0], a[1])} = <b>${fmtIn(v, b[0], b[1])}</b>.`,
        `Zasada: każdy krok przedrostka (k → bez → m → µ → n → p) to czynnik 1000. W stronę mniejszej jednostki liczba rośnie.`],
    };
  },
};

// ---------------------------------------------------------------------------
const ohm = {
  id: 'ohm', title: 'Prawo Ohma i moc', desc: 'Dwie wielkości dane, trzecia i moc do policzenia.',
  make() {
    const mode = pick(['I', 'R', 'U']);
    let U, I, Rv;
    if (mode === 'I') { U = pick([1.5, 3, 3.3, 4.5, 5, 9, 12, 24]); Rv = randE(10, 47000); I = U / Rv; }
    if (mode === 'R') { U = pick([3, 3.3, 5, 9, 12, 24]); I = pick([0.5, 1, 2, 2.5, 5, 10, 15, 20, 25, 50, 100]) * 1e-3; Rv = U / I; }
    if (mode === 'U') { I = pick([0.5, 1, 2, 5, 10, 20, 50]) * 1e-3; Rv = randE(47, 10000); U = I * Rv; }
    const Pw = U * I;
    const given = { I: [`U = ${fmt(U, 'V')}`, `R = ${Ω(Rv)}`], R: [`U = ${fmt(U, 'V')}`, `I = ${fmt(I, 'A')}`], U: [`I = ${fmt(I, 'A')}`, `R = ${Ω(Rv)}`] }[mode];
    const want = { I: ['I', 'A', I], R: ['R', 'Ω', Rv], U: ['U', 'V', U] }[mode];
    const law = { I: `I = U / R = ${fmt(U, 'V')} / ${Ω(Rv)} = <b>${fmt(I, 'A')}</b>`, R: `R = U / I = ${fmt(U, 'V')} / ${fmt(I, 'A')} = <b>${Ω(Rv)}</b>`, U: `U = I · R = ${fmt(I, 'A')} · ${Ω(Rv)} = <b>${fmt(U, 'V')}</b>` }[mode];
    const tree = number(R(Rv));
    return {
      prompt: `Dane: ${given.join(', ')}. Oblicz <b>${want[0]}</b> oraz moc <b>P</b> wydzielaną w rezystorze.`,
      fig: schematic(tree, { mode: 'src', U: mode === 'U' ? '?' : fmt(U, 'V'), val: () => (mode === 'R' ? '?' : Ω(Rv)) }),
      ans: [{ label: want[0], base: want[1], value: want[2] }, { label: 'P', base: 'W', value: Pw }],
      steps: [`Prawo Ohma: U = I · R. Przekształć je tak, by szukana była po lewej.`, law,
        `P = U · I = ${fmt(U, 'V')} · ${fmt(I, 'A')} = <b>${fmt(Pw, 'W')}</b>`,
        Pw > 0.25 ? `Uwaga praktyczna: to więcej niż 0,25 W — zwykły mały rezystor przewlekany by się przegrzał. Potrzebny rezystor ${Pw > 0.5 ? '1 W lub mocniejszy' : '0,5 W'}.`
          : `Typowy rezystor 0,25 W wystarczy (zapas ${num(0.25 / Pw, 2)}×).`],
    };
  },
};

// ---------------------------------------------------------------------------
const TEMPL = {
  1: [() => S(r(), r()), () => P(r(), r()), () => S(r(), r(), r()), () => P(r(), r(), r())],
  2: [() => S(r(), P(r(), r())), () => P(S(r(), r()), r()), () => S(P(r(), r()), P(r(), r())), () => S(r(), P(r(), r()), r())],
  3: [() => S(r(), P(r(), S(r(), r()))), () => P(S(r(), P(r(), r())), r()), () => S(r(), P(S(r(), r()), r()), r()), () => S(P(S(r(), r()), S(r(), r())), r())],
};
// szablony podają same liczby — opakowujemy je w liście R(...)
function wrap(n) { return typeof n === 'number' ? R(n) : (n.k = n.k.map(wrap), n); }
function tree(lv) { return number(wrap(pick(TEMPL[lv])())); }

const rz = {
  id: 'rz', title: 'Rezystancja zastępcza', desc: 'Zwijanie sieci rezystorów między zaciskami A i B.', levels: [1, 2, 3],
  make(lv = 1) {
    const t = tree(lv);
    return {
      prompt: `Oblicz rezystancję zastępczą <b>R<sub>z</sub></b> widzianą między zaciskami A i B.`,
      fig: schematic(t, { mode: 'AB' }),
      ans: [{ label: 'R<sub>z</sub>', base: 'Ω', value: req(t) }],
      steps: [`Szukaj najgłębiej zagnieżdżonej grupy, którą da się zastąpić jednym rezystorem, i zwijaj obwód od środka.`, ...reduceSteps(t),
        `Kontrola zdrowego rozsądku: R<sub>z</sub> musi być mniejsza od sumy wszystkich rezystorów (${Ω(leaves(t).reduce((s, l) => s + l.v, 0))}).`],
    };
  },
};

const analiza = {
  id: 'analiza', title: 'Pełna analiza obwodu', desc: 'R<sub>z</sub>, prąd źródła, napięcie i prąd wybranego rezystora.', levels: [1, 2, 3],
  make(lv = 2) {
    const t = tree(lv), U = pick([5, 9, 12, 24]);
    solveTree(t, U);
    const tg = pick(leaves(t));
    return {
      prompt: `Źródło U = ${fmt(U, 'V')}. Oblicz <b>R<sub>z</sub></b>, prąd źródła <b>I</b> oraz napięcie <b>U<sub>${tg.id}</sub></b> i prąd <b>I<sub>${tg.id}</sub></b> rezystora R<sub>${tg.id}</sub> (zaznaczony).`,
      fig: schematic(t, { mode: 'src', U: fmt(U, 'V'), hi: tg }),
      ans: [{ label: 'R<sub>z</sub>', base: 'Ω', value: req(t) }, { label: 'I', base: 'A', value: t.I },
        { label: `U<sub>${tg.id}</sub>`, base: 'V', value: tg.U }, { label: `I<sub>${tg.id}</sub>`, base: 'A', value: tg.I }],
      steps: [`<b>Krok 1 — zwijanie.</b>`, ...reduceSteps(t), `<b>Krok 2 — prąd źródła i rozwijanie.</b> Wracaj tą samą drogą: w gałęzi szeregowej przenosisz prąd, w równoległej napięcie.`,
        ...backSteps(t, tg, U), powerCheck(t, U)],
    };
  },
};

// ---------------------------------------------------------------------------
const dzielnik = {
  id: 'dzielnik', title: 'Dzielnik napięcia', desc: 'Napięcie wyjściowe, wpływ obciążenia i dobór rezystora.',
  make() {
    const mode = pick(['a', 'a', 'b', 'c']), Uin = pick([5, 9, 12, 24]);
    if (mode === 'c') {
      const Uout = pick([1.1, 2.5, 3.3, 1.8].filter((x) => x < Uin)), R1 = randE(1000, 22000), R2 = R1 * Uout / (Uin - Uout), Rn = e12Near(R2);
      return {
        prompt: `Zaprojektuj dzielnik: z U<sub>we</sub> = ${fmt(Uin, 'V')} chcesz uzyskać U<sub>wy</sub> = ${fmt(Uout, 'V')} (bez obciążenia). R1 = ${Ω(R1)}. Ile musi wynosić <b>R2</b>?`,
        fig: dividerSvg({ Uin: fmt(Uin, 'V'), R1: Ω(R1), R2: '?', out: fmt(Uout, 'V') }),
        ans: [{ label: 'R2', base: 'Ω', value: R2 }],
        steps: [`Z wzoru U<sub>wy</sub> = U<sub>we</sub> · R2 / (R1 + R2) wyznacz R2: R2 = R1 · U<sub>wy</sub> / (U<sub>we</sub> − U<sub>wy</sub>).`,
          `R2 = ${Ω(R1)} · ${fmt(Uout, 'V')} / (${fmt(Uin, 'V')} − ${fmt(Uout, 'V')}) = <b>${Ω(R2)}</b>`,
          `W praktyce bierzesz najbliższą wartość z szeregu E12: ${Ω(Rn)}. Wtedy U<sub>wy</sub> = ${fmt(Uin * Rn / (R1 + Rn), 'V')} — błąd ${num(Math.abs(Uin * Rn / (R1 + Rn) - Uout) / Uout * 100, 2)}%.`],
      };
    }
    const R1 = randE(1000, 10000), R2 = randE(1000, 10000);
    if (mode === 'a') {
      const Uout = Uin * R2 / (R1 + R2), I = Uin / (R1 + R2);
      return {
        prompt: `Oblicz napięcie wyjściowe <b>U<sub>wy</sub></b> dzielnika bez obciążenia oraz prąd <b>I</b> płynący przez dzielnik.`,
        fig: dividerSvg({ Uin: fmt(Uin, 'V'), R1: Ω(R1), R2: Ω(R2) }),
        ans: [{ label: 'U<sub>wy</sub>', base: 'V', value: Uout }, { label: 'I', base: 'A', value: I }],
        steps: [`R1 i R2 są połączone szeregowo, więc płynie przez nie ten sam prąd: I = U<sub>we</sub> / (R1 + R2) = ${fmt(Uin, 'V')} / ${Ω(R1 + R2)} = <b>${fmt(I, 'A')}</b>`,
          `U<sub>wy</sub> to napięcie na R2: U<sub>wy</sub> = I · R2 = ${fmt(I, 'A')} · ${Ω(R2)} = <b>${fmt(Uout, 'V')}</b>`,
          `To samo daje wzór dzielnika: U<sub>wy</sub> = U<sub>we</sub> · R2 / (R1 + R2) = ${fmt(Uin, 'V')} · ${num(R2 / (R1 + R2), 3)}.`],
      };
    }
    const RL = randE(1000, 22000), R2L = (R2 * RL) / (R2 + RL), U0 = Uin * R2 / (R1 + R2), Uout = Uin * R2L / (R1 + R2L);
    return {
      prompt: `Do wyjścia dzielnika podłączono obciążenie R<sub>L</sub> = ${Ω(RL)}. Oblicz <b>U<sub>wy</sub></b> z obciążeniem.`,
      fig: dividerSvg({ Uin: fmt(Uin, 'V'), R1: Ω(R1), R2: Ω(R2), RL: Ω(RL) }),
      ans: [{ label: 'U<sub>wy</sub>', base: 'V', value: Uout }],
      steps: [`R<sub>L</sub> jest podłączone równolegle do R2. Zastąp je jednym rezystorem: R2 ∥ R<sub>L</sub> = ${Ω(R2)}·${Ω(RL)} / (${Ω(R2)} + ${Ω(RL)}) = <b>${Ω(R2L)}</b>`,
        `U<sub>wy</sub> = U<sub>we</sub> · R<sub>2L</sub> / (R1 + R<sub>2L</sub>) = ${fmt(Uin, 'V')} · ${Ω(R2L)} / ${Ω(R1 + R2L)} = <b>${fmt(Uout, 'V')}</b>`,
        `Bez obciążenia byłoby ${fmt(U0, 'V')}, więc napięcie spadło o ${num((1 - Uout / U0) * 100, 2)}%. Im mniejsze R<sub>L</sub> względem R2, tym większy spadek.`],
    };
  },
};

// ---------------------------------------------------------------------------
const kirchhoff = {
  id: 'kirchhoff', title: 'Prawa Kirchhoffa — dwa źródła', desc: 'Obwód, którego nie da się zwinąć. Metoda węzłowa.',
  make() {
    const E1 = pick([5, 9, 12]), E2 = pick([3, 4.5, 5, 6, 9, 12]);
    const R1 = randE(100, 4700), R2 = randE(100, 4700), R3 = randE(100, 4700);
    const { V, I } = solve(4, [{ t: 'V', a: 1, b: 0, v: E1 }, { t: 'V', a: 3, b: 0, v: E2 }, { t: 'R', a: 1, b: 2, v: R1 }, { t: 'R', a: 3, b: 2, v: R2 }, { t: 'R', a: 2, b: 0, v: R3 }]);
    const UA = V[2], I1 = I[2], I2 = I[3], I3 = I[4];
    const G1 = 1 / R1, G2 = 1 / R2, G3 = 1 / R3;
    const sgn = (x, n) => x < 0 ? ` Wynik ujemny: prąd I<sub>${n}</sub> płynie naprawdę <b>przeciwnie</b> do strzałki${n === 1 ? ' — źródło E2 „wpycha” prąd w E1' : n === 2 ? ' — źródło E1 „wpycha” prąd w E2' : ''}.` : '';
    return {
      prompt: `E1 = ${fmt(E1, 'V')}, E2 = ${fmt(E2, 'V')}. Oblicz napięcie węzła <b>U<sub>A</sub></b> względem masy oraz prądy <b>I<sub>1</sub></b> i <b>I<sub>3</sub></b> (zwroty jak na strzałkach; prąd przeciwny wpisz z minusem).`,
      fig: kirchSvg({ E1: fmt(E1, 'V'), E2: fmt(E2, 'V'), R1: Ω(R1), R2: Ω(R2), R3: Ω(R3) }),
      ans: [{ label: 'U<sub>A</sub>', base: 'V', value: UA, signed: true }, { label: 'I<sub>1</sub>', base: 'A', value: I1, signed: true }, { label: 'I<sub>3</sub>', base: 'A', value: I3, signed: true }],
      steps: [`Tego obwodu nie zwiniesz szeregowo-równolegle (są dwa źródła). Jedyna niewiadoma to napięcie węzła A, bo masa ma 0 V.`,
        `Prądowe prawo Kirchhoffa dla węzła A — co wpływa, to wypływa: I<sub>1</sub> + I<sub>2</sub> = I<sub>3</sub>`,
        `Każdy prąd z prawa Ohma (napięcie na rezystorze / rezystancja): I<sub>1</sub> = (E1 − U<sub>A</sub>)/R1, I<sub>2</sub> = (E2 − U<sub>A</sub>)/R2, I<sub>3</sub> = U<sub>A</sub>/R3`,
        `Po podstawieniu i przekształceniu: U<sub>A</sub> = (E1/R1 + E2/R2) / (1/R1 + 1/R2 + 1/R3) = (${fmt(E1 * G1, 'A')} + ${fmt(E2 * G2, 'A')}) / (${fmt(G1 + G2 + G3, 'S')}) = <b>${fmt(UA, 'V')}</b>`,
        `I<sub>1</sub> = (${fmt(E1, 'V')} − ${fmt(UA, 'V')}) / ${Ω(R1)} = <b>${fmt(I1, 'A')}</b>.${sgn(I1, 1)}`,
        `I<sub>2</sub> = (${fmt(E2, 'V')} − ${fmt(UA, 'V')}) / ${Ω(R2)} = ${fmt(I2, 'A')}.${sgn(I2, 2)}`,
        `I<sub>3</sub> = ${fmt(UA, 'V')} / ${Ω(R3)} = <b>${fmt(I3, 'A')}</b>`,
        `Sprawdzenie PPK: I<sub>1</sub> + I<sub>2</sub> = ${fmt(I1 + I2, 'A')} = I<sub>3</sub>. Sprawdzenie NPK w oczku E1–R1–R3: E1 = I<sub>1</sub>·R1 + I<sub>3</sub>·R3 = ${fmt(I1 * R1, 'V')} + ${fmt(I3 * R3, 'V')} = ${fmt(I1 * R1 + I3 * R3, 'V')}.`,
        `Jednostka S (simens) to odwrotność oma: 1 S = 1/Ω. Te same wyniki daje wbudowany solver MNA, którym aplikacja sprawdza każde zadanie.`],
    };
  },
};

// ---------------------------------------------------------------------------
export const LEDS = [['czerwona', 2.0, '#e5322d'], ['żółta', 2.1, '#f2c014'], ['zielona', 2.1, '#2fae4e'], ['niebieska', 3.0, '#2f6fe0'], ['biała', 3.0, '#e9eef5']];
const led = {
  id: 'led', title: 'Rezystor dla diody LED', desc: 'R = (U − U<sub>f</sub>) / I, wybór z E12 i moc.',
  make() {
    const [nm, Uf, col] = pick(LEDS), U = pick([3.3, 5, 9, 12].filter((u) => u > Uf + 0.2)), I = pick([2, 5, 10, 15, 20]) * 1e-3;
    const Rv = (U - Uf) / I, Re = e12Up(Rv), Ir = (U - Uf) / Re, Pw = (U - Uf) * I;
    return {
      prompt: `Dioda ${nm} (U<sub>f</sub> = ${fmt(Uf, 'V')}) ma świecić prądem ${fmt(I, 'A')} przy zasilaniu ${fmt(U, 'V')}. Oblicz <b>R</b> oraz moc <b>P<sub>R</sub></b> wydzielaną w rezystorze.`,
      fig: ledSvg({ U: fmt(U, 'V'), R: '?', color: col, glow: 0.4, Uf: sub('U', 'f', ' = ' + fmt(Uf, 'V')) }),
      ans: [{ label: 'R', base: 'Ω', value: Rv }, { label: 'P<sub>R</sub>', base: 'W', value: Pw }],
      steps: [`Na diodzie odkłada się prawie stałe U<sub>f</sub>, resztę napięcia „zabiera” rezystor: U<sub>R</sub> = ${fmt(U, 'V')} − ${fmt(Uf, 'V')} = ${fmt(U - Uf, 'V')}`,
        `Dioda i rezystor są w szeregu, więc płynie przez nie ten sam prąd: R = U<sub>R</sub> / I = ${fmt(U - Uf, 'V')} / ${fmt(I, 'A')} = <b>${Ω(Rv)}</b>`,
        `P<sub>R</sub> = U<sub>R</sub> · I = ${fmt(U - Uf, 'V')} · ${fmt(I, 'A')} = <b>${fmt(Pw, 'W')}</b>`,
        `W szufladzie: najbliższa <b>większa</b> wartość E12 to ${Ω(Re)} → prąd ${fmt(Ir, 'A')}, czyli odrobinę mniej i bezpieczniej.`],
    };
  },
};

// ---------------------------------------------------------------------------
const kolory = {
  id: 'kolory', title: 'Kod paskowy rezystorów', desc: 'Odczytaj wartość z 4 pasków.',
  make() {
    const v = randE(1, 1e6), [d1, d2, m] = toBands(v), tol = pick(TOLS);
    const svgStr = resistorSvg([COLORS[d1][1], COLORS[d2][1], MULTS[m][1], tol[1]]);
    return {
      prompt: `Jaką rezystancję ma ten rezystor? (Pasek tolerancji jest po prawej.) Możesz wpisać np. <i>4k7</i> albo <i>4700</i>.`,
      fig: svgStr,
      ans: [{ label: 'R', base: 'Ω', value: v, u: 'Ω', mul: 1 }],
      steps: [`Paski od lewej: ${COLORS[d1][0]} = ${d1}, ${COLORS[d2][0]} = ${d2}, mnożnik ${MULTS[m][0]} = ×${num(MULTS[m][2])}, tolerancja ${tol[0]} = ±${tol[2]}%.`,
        `${d1}${d2} × ${num(MULTS[m][2])} = <b>${Ω(v)}</b> ±${tol[2]}%`],
    };
  },
};

export const GENS = { jednostki, ohm, rz, analiza, dzielnik, kirchhoff, led, kolory };
