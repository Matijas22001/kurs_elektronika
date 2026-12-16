// Generatory zadań Etapów 2–3. Ten sam format co generators.js.
import { fmt, num, pick, randE, e12Up, e12Near } from './lib/num.js';
import * as G from './lib/svg.js';

const Ω = (v) => fmt(v, 'Ω');
const F = (v) => fmt(v, 'F');
const s = (v) => fmt(v, 's');
const r2 = (v) => +v.toPrecision(2);
const CAPS = [1e-6, 2.2e-6, 4.7e-6, 10e-6, 22e-6, 47e-6, 100e-6, 220e-6, 470e-6, 1000e-6];

/** Mały schemat RC: źródło, R, C do masy. */
export function rcSvg(R, C, U, label = 'u<tspan dy="4" font-size="10">C</tspan>') {
  const o = G.batV(40, 30, 170, 'U', U) + G.wire([[40, 30], [80, 30]]) + G.resH(80, 30, 'R', R) + G.wire([[168, 30], [230, 30]]) +
    G.capV(230, 30, 170, 'C', C) + G.wire([[230, 170], [40, 170]]) + G.dot(230, 30) +
    `<circle class="term" cx="300" cy="30" r="4.5"/><circle class="term" cx="300" cy="170" r="4.5"/>` + G.wire([[230, 30], [300, 30]]) + G.wire([[230, 170], [300, 170]]) +
    `<text x="306" y="104" class="b">${label}</text>`;
  return G.svg(360, 186, o, 'Obwód RC: źródło napięcia, rezystor i kondensator');
}

// ---------------------------------------------------------------------------
const rc = {
  id: 'rc', title: 'Stała czasowa RC', desc: 'τ = RC, ładowanie i rozładowanie kondensatora, czas do zadanego napięcia.',
  make() {
    let R, C;
    do { R = randE(1000, 1e6); C = pick(CAPS); } while (R * C > 60 || R * C < 1e-3);
    const tau = R * C, U = pick([5, 9, 12]), mode = pick(['tau', 'up', 'down', 'time']);
    const base = { fig: rcSvg(Ω(R), F(C), fmt(U, 'V')) };
    const tauStep = `τ = R · C = ${Ω(R)} · ${F(C)} = <b>${s(tau)}</b>`;
    if (mode === 'tau') return { ...base,
      prompt: `Kondensator ładuje się przez rezystor. Oblicz stałą czasową <b>τ</b> i czas <b>t<sub>5τ</sub></b>, po którym można uznać, że kondensator jest naładowany (5τ).`,
      ans: [{ label: 'τ', base: 's', value: tau }, { label: 't<sub>5τ</sub>', base: 's', value: 5 * tau }],
      steps: [tauStep, `Po 5τ napięcie osiąga 99,3% wartości końcowej: 5 · ${s(tau)} = <b>${s(5 * tau)}</b>`, `Sprawdź jednostki: Ω · F = s. Przydatne pary: 1 kΩ · 1 µF = 1 ms, 1 MΩ · 1 µF = 1 s.`] };
    const k = pick([0.5, 1, 1.5, 2, 3]), t = r2(k * tau);
    if (mode === 'up') { const u = U * (1 - Math.exp(-t / tau)); return { ...base,
      prompt: `Rozładowany kondensator w chwili t = 0 podłączono przez R do źródła U = ${fmt(U, 'V')}. Jakie napięcie <b>u<sub>C</sub></b> będzie na nim po czasie t = ${s(t)}?`,
      ans: [{ label: 'u<sub>C</sub>', base: 'V', value: u }],
      steps: [tauStep, `Ładowanie: u<sub>C</sub>(t) = U · (1 − e<sup>−t/τ</sup>)`, `t/τ = ${s(t)} / ${s(tau)} = ${num(t / tau, 3)}; e<sup>−${num(t / tau, 3)}</sup> = ${num(Math.exp(-t / tau), 3)}`,
        `u<sub>C</sub> = ${fmt(U, 'V')} · (1 − ${num(Math.exp(-t / tau), 3)}) = <b>${fmt(u, 'V')}</b> (to ${num(u / U * 100, 3)}% napięcia źródła)`] }; }
    if (mode === 'down') { const u = U * Math.exp(-t / tau); return { ...base,
      prompt: `Kondensator naładowany do ${fmt(U, 'V')} rozładowuje się przez rezystor R (źródło odłączone). Jakie napięcie <b>u<sub>C</sub></b> zostanie po t = ${s(t)}?`,
      ans: [{ label: 'u<sub>C</sub>', base: 'V', value: u }],
      steps: [tauStep, `Rozładowanie: u<sub>C</sub>(t) = U<sub>0</sub> · e<sup>−t/τ</sup>`, `u<sub>C</sub> = ${fmt(U, 'V')} · e<sup>−${num(t / tau, 3)}</sup> = ${fmt(U, 'V')} · ${num(Math.exp(-t / tau), 3)} = <b>${fmt(u, 'V')}</b>`,
        `Po jednym τ zostaje 36,8% napięcia, po 5τ — poniżej 1%.`] }; }
    const frac = pick([0.5, 0.6, 0.75, 0.9, 0.95]), uT = U * frac, tt = -tau * Math.log(1 - frac);
    return { ...base,
      prompt: `Po jakim czasie <b>t</b> rozładowany kondensator, ładowany przez R ze źródła ${fmt(U, 'V')}, osiągnie ${fmt(uT, 'V')}?`,
      ans: [{ label: 't', base: 's', value: tt }],
      steps: [tauStep, `Z równania ładowania: u = U(1 − e<sup>−t/τ</sup>) → t = −τ · ln(1 − u/U)`,
        `u/U = ${num(frac, 3)}; ln(1 − ${num(frac, 3)}) = ${num(Math.log(1 - frac), 4)}`, `t = ${s(tau)} · ${num(-Math.log(1 - frac), 4)} = <b>${s(tt)}</b>`,
        frac === 0.5 ? `Warto zapamiętać: do połowy napięcia potrzeba ln 2 ≈ 0,693 τ.` : `Dla porównania: do połowy napięcia potrzeba 0,693 τ, do 63,2% dokładnie τ.`] };
  },
};

// ---------------------------------------------------------------------------
const kondensatory = {
  id: 'kondensatory', title: 'Kondensatory: łączenie, ładunek, energia', desc: 'C równolegle i szeregowo, Q = CU, E = ½CU².',
  make() {
    const mode = pick(['par', 'ser', 'q', 'e']), C1 = pick(CAPS.slice(0, 7)), C2 = pick(CAPS.slice(0, 7)), U = pick([5, 9, 12, 16, 25]);
    if (mode === 'par') return { prompt: `Kondensatory ${F(C1)} i ${F(C2)} połączono <b>równolegle</b>. Ile wynosi pojemność zastępcza?`,
      ans: [{ label: 'C<sub>z</sub>', base: 'F', value: C1 + C2 }],
      steps: [`Równolegle pojemności się <b>sumują</b> (odwrotnie niż rezystory) — to tak, jakby powiększyć powierzchnię okładek.`, `C<sub>z</sub> = ${F(C1)} + ${F(C2)} = <b>${F(C1 + C2)}</b>`] };
    if (mode === 'ser') { const c = C1 * C2 / (C1 + C2); return { prompt: `Kondensatory ${F(C1)} i ${F(C2)} połączono <b>szeregowo</b>. Ile wynosi pojemność zastępcza?`,
      ans: [{ label: 'C<sub>z</sub>', base: 'F', value: c }],
      steps: [`Szeregowo sumują się odwrotności: 1/C<sub>z</sub> = 1/C1 + 1/C2, dla dwóch: C<sub>z</sub> = C1·C2 / (C1 + C2).`, `C<sub>z</sub> = ${F(C1)}·${F(C2)} / (${F(C1)} + ${F(C2)}) = <b>${F(c)}</b>`, `Wynik jest mniejszy od mniejszej pojemności — dokładnie jak rezystory równolegle.`] }; }
    if (mode === 'q') return { prompt: `Kondensator ${F(C1)} naładowano do ${fmt(U, 'V')}. Jaki ładunek <b>Q</b> zgromadził?`,
      ans: [{ label: 'Q', base: 'C', value: C1 * U }],
      steps: [`Q = C · U = ${F(C1)} · ${fmt(U, 'V')} = <b>${fmt(C1 * U, 'C')}</b> (kulomb, C — nie mylić z symbolem pojemności).`] };
    const E = 0.5 * C1 * U * U;
    return { prompt: `Jaka energia <b>E</b> jest zgromadzona w kondensatorze ${F(C1)} naładowanym do ${fmt(U, 'V')}?`,
      ans: [{ label: 'E', base: 'J', value: E }],
      steps: [`E = ½ · C · U² = 0,5 · ${F(C1)} · (${fmt(U, 'V')})² = <b>${fmt(E, 'J')}</b>`, `Energia rośnie z kwadratem napięcia: dwa razy wyższe napięcie to cztery razy więcej energii.`] };
  },
};

// ---------------------------------------------------------------------------
const diody = {
  id: 'diody', title: 'Diody: spadek napięcia i dioda Zenera', desc: 'Dioda krzemowa w szeregu z rezystorem, rezystor dla diody Zenera.',
  make() {
    if (pick([0, 1])) {
      const U = pick([5, 9, 12]), R = randE(220, 4700), I = (U - 0.7) / R;
      return { prompt: `Dioda krzemowa (przyjmij U<sub>D</sub> = 0,7 V) połączona w kierunku przewodzenia szeregowo z R = ${Ω(R)} do źródła ${fmt(U, 'V')}. Oblicz prąd <b>I</b> i napięcie na rezystorze <b>U<sub>R</sub></b>.`,
        fig: G.svg(300, 190, G.batV(40, 30, 160, 'U', fmt(U, 'V')) + G.wire([[40, 30], [70, 30]]) + G.resH(70, 30, 'R', Ω(R)) + G.wire([[158, 30], [220, 30]]) + G.diodeV(220, 30, 160, 'D', '0,7 V') + G.wire([[220, 160], [40, 160]]), 'Dioda z rezystorem'),
        ans: [{ label: 'I', base: 'A', value: I }, { label: 'U<sub>R</sub>', base: 'V', value: U - 0.7 }],
        steps: [`II prawo Kirchhoffa: U = U<sub>R</sub> + U<sub>D</sub> → U<sub>R</sub> = ${fmt(U, 'V')} − 0,7 V = <b>${fmt(U - 0.7, 'V')}</b>`, `I = U<sub>R</sub> / R = ${fmt(U - 0.7, 'V')} / ${Ω(R)} = <b>${fmt(I, 'A')}</b>`,
          `Tak samo działa dioda zabezpieczająca przed odwrotną polaryzacją: układ dostaje napięcie mniejsze o ok. 0,7 V (dioda Schottky'ego traci mniej, ok. 0,2–0,45 V).`] };
    }
    const [Uz, Uin] = pick([[5.1, 9], [5.1, 12], [3.3, 5], [3.3, 9], [9.1, 12]]), Iz = pick([5, 10, 20]) * 1e-3, R = (Uin - Uz) / Iz, P = (Uin - Uz) * Iz;
    return { prompt: `Dioda Zenera ${fmt(Uz, 'V')} ma stabilizować napięcie z zasilania ${fmt(Uin, 'V')} przy prądzie I<sub>Z</sub> = ${fmt(Iz, 'A')} (bez obciążenia). Oblicz rezystor szeregowy <b>R</b> i moc w nim <b>P<sub>R</sub></b>.`,
      fig: G.svg(300, 190, G.batV(40, 30, 160, 'U', fmt(Uin, 'V')) + G.wire([[40, 30], [70, 30]]) + G.resH(70, 30, 'R', '?') + G.wire([[158, 30], [220, 30]]) + G.diodeV(220, 30, 160, '', '', 'r', true, true) + G.wire([[220, 160], [40, 160]]) + `<text x="236" y="100">D<tspan dy="4" font-size="10">Z</tspan></text>`, 'Dioda Zenera z rezystorem'),
      ans: [{ label: 'R', base: 'Ω', value: R }, { label: 'P<sub>R</sub>', base: 'W', value: P }],
      steps: [`Zener pracuje w kierunku <b>zaporowym</b> (katoda do plusa) i utrzymuje na sobie ok. U<sub>Z</sub>. Resztę napięcia przejmuje rezystor: U<sub>R</sub> = ${fmt(Uin, 'V')} − ${fmt(Uz, 'V')} = ${fmt(Uin - Uz, 'V')}`,
        `R = U<sub>R</sub> / I<sub>Z</sub> = ${fmt(Uin - Uz, 'V')} / ${fmt(Iz, 'A')} = <b>${Ω(R)}</b> (z szeregu E12 weź najbliższą wartość, np. ${Ω(e12Near(R))})`,
        `P<sub>R</sub> = U<sub>R</sub> · I<sub>Z</sub> = <b>${fmt(P, 'W')}</b>. Taki stabilizator nadaje się do małych prądów i napięć odniesienia, nie do zasilania układów — do tego służą stabilizatory LDO (Etap 4).`] };
  },
};

// ---------------------------------------------------------------------------
export const TRANS = [
  { n: 'BC547B', bmin: 200, imax: 0.1, note: 'h<sub>FE</sub> min. 200 dla grupy B, mierzone przy 2 mA; I<sub>C</sub> maks. 100 mA' },
  { n: '2N2222A', bmin: 100, imax: 0.15, note: 'h<sub>FE</sub> min. 100 przy 150 mA i U<sub>CE</sub> = 10 V; I<sub>C</sub> maks. 600 mA' },
];
const bjt = {
  id: 'bjt', title: 'Tranzystor NPN jako klucz', desc: 'Prąd bazy z zapasem do nasycenia i rezystor bazy.',
  make() {
    const T = pick(TRANS), Ic = pick(T.n === 'BC547B' ? [20, 30, 50, 70] : [70, 100, 150]) * 1e-3, Us = pick([5, 3.3]), k = 3;
    const Ib = k * Ic / T.bmin, Rb = (Us - 0.7) / Ib;
    const lower = [...[1, 1.2, 1.5, 1.8, 2.2, 2.7, 3.3, 3.9, 4.7, 5.6, 6.8, 8.2]].flatMap((e) => [10, 100, 1000, 10000, 100000].map((d) => +(e * d).toPrecision(3))).filter((v) => v <= Rb * 1.0001).sort((a, b) => b - a)[0];
    return {
      prompt: `Pin mikrokontrolera (${fmt(Us, 'V')}) ma włączać obciążenie pobierające ${fmt(Ic, 'A')} przez tranzystor ${T.n} (${T.note}). Przyjmij U<sub>BE</sub> = 0,7 V i zapas ×${k} ponad minimalny prąd bazy. Oblicz <b>I<sub>B</sub></b> oraz <b>R<sub>B</sub></b>.`,
      fig: G.svg(300, 200, G.wire([[30, 110], [60, 110]]) + `<circle class="term" cx="30" cy="110" r="4.5"/><text x="18" y="96" class="mute">pin ${fmt(Us, 'V')}</text>` + G.resH(60, 110, 'RB', '?') +
        G.wire([[148, 110], [170, 110]]) + G.npn(200, 110, 'T') + G.wire([[210, 80], [210, 30]]) + G.resV(210, 22, 80, 'obc.', fmt(Ic, 'A')) + `<text x="210" y="14" text-anchor="middle" class="b">+V</text>` + G.gnd(210, 140), 'Tranzystor NPN jako klucz po stronie masy'),
      ans: [{ label: 'I<sub>B</sub>', base: 'A', value: Ib }, { label: 'R<sub>B</sub>', base: 'Ω', value: Rb }],
      steps: [`Minimalny prąd bazy, przy którym tranzystor przewodzi I<sub>C</sub>: I<sub>B,min</sub> = I<sub>C</sub> / β<sub>min</sub> = ${fmt(Ic, 'A')} / ${T.bmin} = ${fmt(Ic / T.bmin, 'A')}`,
        `β z noty jest mierzone w konkretnych warunkach; przy dużym prądzie i małym U<sub>CE</sub> (a tak pracuje klucz) jest wyraźnie mniejsze, a do tego rozrzuca się między egzemplarzami. Dlatego dajemy zapas, by tranzystor był <b>w nasyceniu</b> (klucz w pełni włączony): I<sub>B</sub> = ${k} · ${fmt(Ic / T.bmin, 'A')} = <b>${fmt(Ib, 'A')}</b>`,
        `Na rezystorze bazy jest napięcie pinu minus U<sub>BE</sub>: R<sub>B</sub> = (${fmt(Us, 'V')} − 0,7 V) / ${fmt(Ib, 'A')} = <b>${Ω(Rb)}</b>`,
        `Z szeregu E12 bierz wartość <b>mniejszą lub równą</b> (${Ω(lower)}) — większy prąd bazy to pewniejsze nasycenie. Prąd z pinu: ${fmt((Us - 0.7) / lower, 'A')}, daleko poniżej ok. 20 mA dopuszczalnych dla pinu.`,
        `Popularna reguła praktyczna daje podobny wynik: I<sub>B</sub> ≈ I<sub>C</sub>/10 … I<sub>C</sub>/20. W nasyceniu U<sub>CE</sub> ≈ 0,1–0,3 V, więc tranzystor prawie się nie grzeje: P ≈ 0,2 V · ${fmt(Ic, 'A')} = ${fmt(0.2 * Ic, 'W')}.`],
    };
  },
};

// ---------------------------------------------------------------------------
const mosfet = {
  id: 'mosfet', title: 'MOSFET: straty mocy', desc: 'P = I²·R<sub>DS(on)</sub> i nagrzewanie bez radiatora.',
  make() {
    const I = pick([1, 2, 3, 4, 5, 6, 8]), Rds = 0.025, Rth = 62, P = I * I * Rds, dT = P * Rth;
    return {
      prompt: `MOSFET IRLZ44N (obudowa TO-220, bez radiatora) włącza silnik pobierający ${fmt(I, 'A')}. Bramka sterowana z 5 V, dla którego nota podaje R<sub>DS(on)</sub> = 25 mΩ, a rezystancja termiczna złącze–otoczenie to 62 °C/W. Oblicz moc strat <b>P</b> i przyrost temperatury <b>ΔT</b>.`,
      ans: [{ label: 'P', base: 'W', value: P }, { label: 'ΔT', base: '°C', value: dT, u: '°C', mul: 1 }],
      steps: [`Włączony MOSFET zachowuje się jak mały rezystor R<sub>DS(on)</sub>: P = I² · R<sub>DS(on)</sub> = (${fmt(I, 'A')})² · 0,025 Ω = <b>${fmt(P, 'W')}</b>`,
        `ΔT = P · R<sub>thJA</sub> = ${fmt(P, 'W')} · 62 °C/W = <b>${num(dT, 3)} °C</b> → złącze ok. ${num(25 + dT, 3)} °C przy 25 °C otoczenia.`,
        dT > 75 ? `To za gorąco na długą pracę — potrzebny radiator albo tranzystor o mniejszym R<sub>DS(on)</sub>. (Maksimum z noty to 175 °C, ale w praktyce trzymaj się z daleka od granicy.)` : `Bez radiatora wytrzyma, choć będzie wyczuwalnie ciepły.`,
        `R<sub>DS(on)</sub> z noty podano dla złącza o temperaturze 25 °C; nagrzany tranzystor ma je wyższe (przy 100 °C ok. 1,5×), więc licz z zapasem.`,
        `Uwaga: R<sub>DS(on)</sub> zależy od U<sub>GS</sub>. IRF540N (nie „logic level”) ma R<sub>DS(on)</sub> podane dopiero przy 10 V — z pinu 5 V przewodziłby słabo i się grzał. Przy 3,3 V szukaj tranzystora, którego nota podaje R<sub>DS(on)</sub> przy 2,5 V lub 3,3 V.`],
    };
  },
};

// ---------------------------------------------------------------------------
const ne555 = {
  id: 'ne555', title: 'NE555 w trybie astabilnym', desc: 'Częstotliwość, wypełnienie, czasy stanów.',
  make() {
    const R1 = randE(1000, 47000), R2 = randE(1000, 100000), C = pick([1e-6, 4.7e-6, 10e-6, 22e-6, 100e-9, 470e-9, 10e-9]);
    const tH = 0.693 * (R1 + R2) * C, tL = 0.693 * R2 * C, f = 1 / (tH + tL), D = tH / (tH + tL) * 100;
    if (pick([0, 0, 1])) return {
      prompt: `NE555 w układzie astabilnym: R1 = ${Ω(R1)}, R2 = ${Ω(R2)}, C = ${F(C)}. Oblicz częstotliwość <b>f</b>, wypełnienie <b>D</b> oraz czas stanu wysokiego <b>t<sub>H</sub></b>.`,
      ans: [{ label: 'f', base: 'Hz', value: f }, { label: 'D', base: '%', value: D, u: '%', mul: 1 }, { label: 't<sub>H</sub>', base: 's', value: tH }],
      steps: [`Kondensator ładuje się przez R1 + R2 (wyjście wysokie) i rozładowuje przez R2 (wyjście niskie), między 1/3 a 2/3 napięcia zasilania. ln 2 ≈ 0,693.`,
        `t<sub>H</sub> = 0,693 · (R1 + R2) · C = 0,693 · ${Ω(R1 + R2)} · ${F(C)} = <b>${s(tH)}</b>`, `t<sub>L</sub> = 0,693 · R2 · C = ${s(tL)}`,
        `f = 1 / (t<sub>H</sub> + t<sub>L</sub>) = 1,44 / ((R1 + 2R2) · C) = <b>${fmt(f, 'Hz')}</b>`, `D = t<sub>H</sub> / T = <b>${num(D, 3)}%</b> — w tym układzie zawsze powyżej 50%, bo t<sub>H</sub> zawiera R1.`] };
    const ft = pick([1, 2, 5, 10, 100, 1000]), Cn = 1.44 / ((R1 + 2 * R2) * ft);
    return { prompt: `NE555 astabilny z R1 = ${Ω(R1)} i R2 = ${Ω(R2)} ma migać z częstotliwością ${fmt(ft, 'Hz')}. Jaka powinna być pojemność <b>C</b>?`,
      ans: [{ label: 'C', base: 'F', value: Cn }],
      steps: [`f = 1,44 / ((R1 + 2R2) · C) → C = 1,44 / ((R1 + 2R2) · f)`, `C = 1,44 / (${Ω(R1 + 2 * R2)} · ${fmt(ft, 'Hz')}) = <b>${F(Cn)}</b>`, `Najbliższe typowe wartości: dobierz z szeregu i przelicz f ponownie — kondensatory mają tolerancję nawet ±20%, więc częstotliwość z 555 nigdy nie jest bardzo dokładna.`] };
  },
};

// ---------------------------------------------------------------------------
const pwm = {
  id: 'pwm', title: 'PWM w Arduino', desc: 'analogWrite, wypełnienie, napięcie średnie, czasy impulsu.',
  make() {
    const mode = pick(['avg', 'val', 'time']), f = 490, T = 1 / f;
    if (mode === 'avg') { const v = pick([32, 64, 100, 128, 191, 200, 230]), D = v / 255; return {
      prompt: `<code>analogWrite(9, ${v});</code> na Arduino Uno (5 V). Jakie jest wypełnienie <b>D</b> i napięcie średnie <b>U<sub>śr</sub></b> na pinie?`,
      ans: [{ label: 'D', base: '%', value: D * 100, u: '%', mul: 1 }, { label: 'U<sub>śr</sub>', base: 'V', value: 5 * D }],
      steps: [`analogWrite przyjmuje 0–255: 0 to zawsze stan niski, 255 to zawsze wysoki. D = ${v} / 255 = <b>${num(D * 100, 3)}%</b>`, `U<sub>śr</sub> = D · 5 V = <b>${fmt(5 * D, 'V')}</b>`, `Pin nie daje napięcia pośredniego — szybko przełącza 0 V i 5 V. „Średnie” napięcie zobaczysz po filtrze RC albo w bezwładnym obciążeniu (silnik, oko patrzące na LED).`] }; }
    if (mode === 'val') { const U = pick([1, 1.5, 2, 2.5, 3, 3.3, 4]), v = Math.round(U / 5 * 255); return {
      prompt: `Chcesz uzyskać średnio ${fmt(U, 'V')} z pinu PWM Arduino Uno (5 V). Jaką wartość wpiszesz do <code>analogWrite</code>?`,
      ans: [{ label: 'wartość', base: '', value: v, u: '(0–255)', mul: 1 }],
      steps: [`D = ${fmt(U, 'V')} / 5 V = ${num(U / 5, 3)}; wartość = D · 255 = ${num(U / 5 * 255, 4)} → <b>${v}</b> (liczba całkowita)`] }; }
    const v = pick([64, 128, 191]), D = v / 255;
    return { prompt: `PWM na pinie 9 Arduino Uno ma częstotliwość ok. 490 Hz. Ile trwa okres <b>T</b> i impuls wysoki <b>t<sub>on</sub></b> dla <code>analogWrite(9, ${v})</code>?`,
      ans: [{ label: 'T', base: 's', value: T }, { label: 't<sub>on</sub>', base: 's', value: D * T }],
      steps: [`T = 1 / f = 1 / 490 Hz = <b>${s(T)}</b>`, `t<sub>on</sub> = D · T = (${v}/255) · ${s(T)} = <b>${s(D * T)}</b>`, `Na Uno piny 5 i 6 mają PWM ok. 980 Hz, pozostałe (3, 9, 10, 11) ok. 490 Hz.`] };
  },
};

// ---------------------------------------------------------------------------
const adc = {
  id: 'adc', title: 'Przetwornik ADC', desc: 'Odczyt 10-bitowy ↔ napięcie, pomiar przez dzielnik.',
  make() {
    const mode = pick(['v2n', 'n2v', 'div']), step = 5 / 1024;
    if (mode === 'v2n') { const U = +(Math.random() * 4.8 + 0.1).toFixed(2), n = Math.floor(U / step); return {
      prompt: `Na wejście A0 Arduino Uno (ADC 10-bit, napięcie odniesienia 5 V) podano ${fmt(U, 'V')}. Jaką wartość zwróci <code>analogRead(A0)</code> (idealnie)?`,
      ans: [{ label: 'odczyt', base: '', value: n, u: '(0–1023)', mul: 1 }],
      steps: [`10 bitów to 2<sup>10</sup> = 1024 poziomy (0–1023). Jeden krok to 5 V / 1024 = ${fmt(step, 'V')}.`, `odczyt = U · 1024 / 5 V = ${num(U * 1024 / 5, 5)} → po obcięciu <b>${n}</b>`, `W praktyce wynik „pływa” o ±1–2 jednostki przez szum i tolerancję napięcia odniesienia.`] }; }
    if (mode === 'n2v') { const n = Math.floor(Math.random() * 1000) + 10, U = n * step; return {
      prompt: `<code>analogRead(A0)</code> zwrócił ${n}. Jakie napięcie jest na wejściu (Uno, odniesienie 5 V)?`,
      ans: [{ label: 'U', base: 'V', value: U }],
      steps: [`U = odczyt · 5 V / 1024 = ${n} · ${fmt(step, 'V')} = <b>${fmt(U, 'V')}</b>`, `W przykładach Arduino często dzieli się przez 1023 — różnica to ok. 0,1% i nie ma znaczenia przy dokładności tego przetwornika.`] }; }
    const R1 = pick([10000, 22000, 33000, 47000]), R2 = pick([10000, 4700, 6800]), Ub = pick([7.4, 9, 11.1, 12, 12.6]), Uadc = Ub * R2 / (R1 + R2);
    if (Uadc >= 5) return adc.make();
    const n = Math.floor(Uadc / step);
    return { prompt: `Mierzysz napięcie akumulatora przez dzielnik R1 = ${Ω(R1)} (do +), R2 = ${Ω(R2)} (do masy), środek do A0. <code>analogRead</code> zwraca ${n}. Ile wynosi napięcie akumulatora <b>U<sub>bat</sub></b>?`,
      ans: [{ label: 'U<sub>bat</sub>', base: 'V', value: n * step * (R1 + R2) / R2 }],
      steps: [`Napięcie na A0: U<sub>A0</sub> = ${n} · 5 V / 1024 = ${fmt(n * step, 'V')}`, `Dzielnik: U<sub>A0</sub> = U<sub>bat</sub> · R2 / (R1 + R2) → U<sub>bat</sub> = U<sub>A0</sub> · (R1 + R2) / R2 = ${fmt(n * step, 'V')} · ${num((R1 + R2) / R2, 4)} = <b>${fmt(n * step * (R1 + R2) / R2, 'V')}</b>`,
        `Dzielnik musi być dobrany tak, by przy maksymalnym napięciu akumulatora A0 nie przekroczyło 5 V. Duże rezystancje (dziesiątki kΩ) ograniczają prąd, który dzielnik stale pobiera z akumulatora.`] };
  },
};

// ---------------------------------------------------------------------------
const uart = {
  id: 'uart', title: 'UART: prędkość transmisji', desc: 'Bity na znak w ramce 8N1, czas wysłania danych.',
  make() {
    const baud = pick([9600, 19200, 38400, 57600, 115200]), N = pick([10, 64, 100, 256, 1000]), Bps = baud / 10, t = N * 10 / baud;
    return { prompt: `<code>Serial.begin(${baud});</code> — ramka 8N1. Ile bajtów na sekundę <b>B</b> da się przesłać i ile potrwa wysłanie <b>${N} bajtów</b>?`,
      ans: [{ label: 'B', base: 'B/s', value: Bps, u: 'B/s', mul: 1 }, { label: 't', base: 's', value: t }],
      steps: [`8N1 = 1 bit startu + 8 bitów danych + brak parzystości + 1 bit stopu = <b>10 bitów</b> na bajt.`, `B = ${baud} / 10 = <b>${num(Bps, 5)} B/s</b>`, `t = ${N} · 10 / ${baud} = <b>${s(t)}</b>`,
        `Obie strony muszą mieć ustawioną tę samą prędkość — inaczej w monitorze portu szeregowego widać „krzaczki”.`] };
  },
};

export const GENS2 = { rc, kondensatory, diody, bjt, mosfet, ne555, pwm, adc, uart };
