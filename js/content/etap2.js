// Etap 2 — Elementy: kondensatory, RC, diody, tranzystory, przyciski, NE555.
import * as G from '../lib/svg.js';

const pullupSvg = G.svg(330, 210,
  `<text x="120" y="18" text-anchor="middle" class="b">+5 V</text>` + G.wire([[120, 24], [120, 34]]) + G.resV(120, 34, 104, 'R', '10 kΩ') +
  G.wire([[120, 104], [250, 104]]) + G.dot(120, 104) + `<circle class="term" cx="250" cy="104" r="4.5"/><text x="260" y="108">pin (wejście)</text>` +
  G.wire([[120, 104], [120, 120]]) + `<g transform="rotate(90 120 150)">${G.switchH(90, 150, '', false, true)}</g>` + G.wire([[120, 180], [120, 184]]) + G.gnd(120, 184) +
  `<text x="150" y="156" class="mute">przycisk</text>`, 'Rezystor podciągający: pin połączony przez 10 kΩ z +5 V, przycisk zwiera pin do masy');

const flybackSvg = G.svg(300, 220,
  `<text x="120" y="18" text-anchor="middle" class="b">+12 V</text>` + G.wire([[120, 24], [120, 40], [200, 40], [200, 60]]) + G.wire([[120, 40], [120, 64]]) +
  `<rect class="r" x="108" y="64" width="24" height="52" rx="2"/><text x="96" y="94" text-anchor="end">cewka / silnik</text>` + G.wire([[120, 116], [120, 140], [200, 140], [200, 116]]) +
  G.diodeV(200, 60, 116, 'D', '', 'r', false, true) + G.wire([[120, 140], [120, 150]]) + `<text x="128" y="166" class="mute">do klucza (tranzystora)</text>`,
  'Dioda gasząca równolegle do cewki, katodą do plusa');

export const LESSONS2 = [
  {
    id: 'kondensator', title: 'Kondensator', lead: 'Element, który magazynuje ładunek — i dlatego w obwodach prądu stałego po chwili „znika”.',
    body: [
      ['p', 'Kondensator to dwie przewodzące okładki rozdzielone izolatorem (dielektrykiem). Po przyłożeniu napięcia na jednej okładce gromadzi się ładunek dodatni, na drugiej ujemny. Pojemność mówi, ile ładunku zmieści się na każdy wolt: <b>C = Q / U</b>, jednostka farad [F]. W praktyce używa się pF, nF i µF.'],
      ['defs', [
        ['Ceramiczny', 'pF … kilka µF', 'Mały, niebiegunowy. Klasyk to <b>100 nF przy nóżce zasilania każdego układu scalonego</b> (odsprzęganie): dostarcza krótkich impulsów prądu i tłumi zakłócenia. Uwaga: ceramiczne typu X5R/X7R tracą część pojemności przy wysokim napięciu stałym.'],
        ['Elektrolityczny', 'µF … mF', 'Duża pojemność w małej obudowie, ale <b>biegunowy</b>: minus jest oznaczony paskiem na obudowie, a dłuższa nóżka to plus. Odwrotne podłączenie lub przekroczenie napięcia znamionowego może skończyć się jego uszkodzeniem, nawet wybrzuszeniem i wyciekiem.'],
      ]],
      ['tip', 'Na kondensatorze zawsze sprawdź <b>napięcie znamionowe</b> i dobieraj z zapasem — dla elektrolitów często zaleca się 1,5–2× napięcie pracy. Kondensator 10 V w obwodzie 12 V to proszenie się o kłopoty.'],
      ['h', 'Łączenie — odwrotnie niż rezystory'],
      ['p', 'Równolegle pojemności się <b>sumują</b> (większa łączna powierzchnia okładek). Szeregowo sumują się <b>odwrotności</b>: 1/C<sub>z</sub> = 1/C1 + 1/C2. Energia zgromadzona w kondensatorze: <b>E = ½·C·U²</b>.'],
      ['p', 'W obwodzie prądu stałego, po naładowaniu, przez kondensator <b>prąd nie płynie</b> — zachowuje się jak przerwa. Ciekawie robi się w momentach zmian: o tym następna lekcja.'],
      ['g', ['kondensatory']],
      ['quiz', { id: 'q2-elko', q: 'Jak rozpoznasz minus kondensatora elektrolitycznego?', o: ['Po pasku na obudowie (często z minusami) i krótszej nóżce', 'Po dłuższej nóżce', 'Elektrolity nie mają biegunów'], c: 0, why: 'Pasek na obudowie oznacza minus, a nowy kondensator ma krótszą nóżkę minusową.' }],
      ['quiz', { id: 'q2-dc', q: 'Co płynie przez naładowany kondensator w obwodzie prądu stałego?', o: ['Prąd równy U/R', 'Praktycznie nic (pomijając mały prąd upływu)', 'Prąd rosnący w czasie'], c: 1, why: 'Między okładkami jest izolator. Prąd płynie tylko w trakcie ładowania i rozładowania.' }],
    ],
  },
  {
    id: 'rc', title: 'Stała czasowa RC', lead: 'Rezystor i kondensator razem tworzą zegar: opóźnienia, filtry, migacze.',
    body: [
      ['p', 'Gdy ładujesz kondensator przez rezystor, napięcie nie skacze od razu do wartości źródła. Na początku kondensator jest „pusty”, cały prąd U/R płynie i ładunek szybko przybywa. Im bardziej jest naładowany, tym mniejsze napięcie zostaje na rezystorze, prąd maleje i ładowanie zwalnia. Wychodzi krzywa wykładnicza.'],
      ['defs', [
        ['Stała czasowa', 'τ = R · C', 'Jednostka: om × farad = sekunda. 1 kΩ · 1 µF = 1 ms; 100 kΩ · 10 µF = 1 s.'],
        ['Ładowanie', 'u = U(1 − e<sup>−t/τ</sup>)', 'Po τ napięcie osiąga 63,2% wartości końcowej, po 3τ — 95%, po 5τ — 99,3% (praktycznie pełne).'],
        ['Rozładowanie', 'u = U<sub>0</sub>·e<sup>−t/τ</sup>', 'Po τ zostaje 36,8% napięcia początkowego, po 5τ poniżej 1%.'],
      ]],
      ['w', 'rc'],
      ['tip', 'Do zapamiętania: <b>do połowy napięcia</b> potrzeba 0,693·τ (to ln 2). Ten sam współczynnik zobaczysz we wzorach na NE555.'],
      ['g', ['rc']],
      ['lab', 'lab-rc'],
      ['p', 'Zastosowania: opóźnione włączenie (reset mikrokontrolera), filtr dolnoprzepustowy (wygładzanie PWM, ograniczanie szumu na wejściu ADC), sprzętowe eliminowanie drgań styków, generatory takie jak NE555.'],
      ['quiz', { id: 'q2-tau', q: 'R = 47 kΩ, C = 22 µF. Ile mniej więcej wynosi τ?', o: ['ok. 1 s', 'ok. 1 ms', 'ok. 10 s'], c: 0, why: '47 000 Ω · 0,000022 F = 1,034 s.' }],
    ],
  },
  {
    id: 'diody', title: 'Diody: prostownicza, Schottky\'ego, Zenera', lead: 'Zawór jednokierunkowy dla prądu i trzy zastosowania, które spotkasz w każdym projekcie.',
    body: [
      ['p', 'Dioda przewodzi od <b>anody</b> do <b>katody</b> (katoda oznaczona paskiem na obudowie). W kierunku przewodzenia odkłada się na niej prawie stałe napięcie: dla diody krzemowej ok. <b>0,6–0,7 V</b> przy małych prądach (przy prądzie znamionowym więcej — 1N4007 przy 1 A ma do ok. 1,1 V). Dioda Schottky\'ego (np. 1N5819) traci mniej, ok. 0,2–0,45 V. W kierunku zaporowym płynie tylko znikomy prąd upływu.'],
      ['defs', [
        ['Zabezpieczenie przed odwrotną polaryzacją', 'dioda w szeregu', 'Gdy ktoś odwrotnie podłączy baterię, dioda nie przewodzi i układ jest bezpieczny. Koszt: spadek 0,7 V (Schottky mniej). Lepsza, ale bardziej złożona metoda to tranzystor P-MOSFET.'],
        ['Dioda gasząca (flyback)', 'równolegle do cewki', 'Cewka przekaźnika czy silnik po nagłym wyłączeniu wytwarza wysokie napięcie, które może zniszczyć tranzystor. Dioda wpięta <b>katodą do plusa</b> daje temu prądowi bezpieczną drogę.'],
        ['Dioda Zenera', 'praca zaporowa', 'Przy napięciu Zenera U<sub>Z</sub> zaczyna przewodzić w kierunku zaporowym i utrzymuje na sobie prawie stałe napięcie. Z rezystorem szeregowym daje proste napięcie odniesienia.'],
      ]],
      ['fig', flybackSvg],
      ['g', ['diody']],
      ['quiz', { id: 'q2-flyback', q: 'Jak wpinasz diodę gaszącą równolegle do cewki przekaźnika?', o: ['Katodą do plusa zasilania, anodą do strony tranzystora', 'Anodą do plusa', 'Kierunek nie ma znaczenia'], c: 0, why: 'W normalnej pracy dioda jest zaporowo i nie przeszkadza. Po wyłączeniu cewka odwraca napięcie i prąd krąży przez diodę.' }],
    ],
  },
  {
    id: 'tranzystor-bjt', title: 'Tranzystor bipolarny jako klucz', lead: 'Mały prąd z pinu mikrokontrolera włącza duży prąd obciążenia.',
    body: [
      ['p', 'Tranzystor NPN ma trzy wyprowadzenia: <b>bazę</b> (B), <b>kolektor</b> (C) i <b>emiter</b> (E). Prąd płynący z bazy do emitera „otwiera” drogę z kolektora do emitera. W stanie aktywnym I<sub>C</sub> = β · I<sub>B</sub>, gdzie β (w notach: h<sub>FE</sub>) to wzmocnienie prądowe, zwykle 100–400.'],
      ['defs', [
        ['Odcięcie', 'U<sub>BE</sub> &lt; ok. 0,6 V', 'Prąd bazy nie płynie — klucz wyłączony.'],
        ['Stan aktywny', 'I<sub>C</sub> = β · I<sub>B</sub>', 'Wzmacniacz. Jako klucz — źle: na tranzystorze jest duże U<sub>CE</sub> i duża moc strat.'],
        ['Nasycenie', 'U<sub>CE</sub> ≈ 0,1–0,3 V', 'Prąd bazy jest większy, niż potrzeba. Klucz w pełni włączony, tranzystor się prawie nie grzeje. <b>Tu chcesz być.</b>'],
      ]],
      ['w', 'bjt'],
      ['p', 'W widżecie zmniejsz β albo zwiększ R<sub>B</sub> — tranzystor wypadnie z nasycenia i zacznie się grzać. Dlatego prąd bazy liczy się z <b>minimalnego</b> β z noty i z zapasem. Klucz montuje się po stronie masy (emiter do GND), obciążenie między plusem a kolektorem. Masa mikrokontrolera i obciążenia musi być wspólna.'],
      ['tip', 'Rozkład wyprowadzeń różni się między tranzystorami (BC547 i 2N2222 w obudowie TO-92 mają inne kolejności, zależne też od producenta). <b>Zawsze sprawdź w nocie katalogowej</b>, a wiele multimetrów ma tryb pomiaru h<sub>FE</sub>, który przy okazji pokaże, czy dobrze rozpoznałeś nóżki.'],
      ['g', ['bjt']],
      ['lab', 'lab-bjt'],
      ['quiz', { id: 'q2-sat', q: 'Dlaczego tranzystor-klucz projektuje się do pracy w nasyceniu?', o: ['Bo wtedy U<sub>CE</sub> jest małe i straty mocy są małe', 'Bo wtedy β jest największe', 'Bo wtedy prąd bazy jest najmniejszy'], c: 0, why: 'Moc strat to U<sub>CE</sub>·I<sub>C</sub>. W nasyceniu U<sub>CE</sub> to ułamek wolta, w stanie aktywnym nawet kilka woltów.' }],
    ],
  },
  {
    id: 'mosfet', title: 'MOSFET jako klucz', lead: 'Tranzystor sterowany napięciem — pierwszy wybór do silników, taśm LED i dużych prądów.',
    body: [
      ['p', 'MOSFET z kanałem N ma <b>bramkę</b> (G), <b>dren</b> (D) i <b>źródło</b> (S). Bramka jest odizolowana, więc w stanie ustalonym nie pobiera prądu — steruje napięcie U<sub>GS</sub>. Włączony tranzystor zachowuje się jak bardzo mały rezystor R<sub>DS(on)</sub> (miliomy), więc grzeje się mocą <b>P = I²·R<sub>DS(on)</sub></b>.'],
      ['tip', '<b>Pułapka nr 1:</b> U<sub>GS(th)</sub> (napięcie progowe) to napięcie, przy którym tranzystor <i>dopiero zaczyna</i> przewodzić (np. 250 µA), a nie napięcie pełnego włączenia. Patrz, przy jakim U<sub>GS</sub> nota podaje R<sub>DS(on)</sub>. Tranzystory „logic level” (np. IRLZ44N) mają je podane przy 4–5 V; zwykłe (np. IRF540N) dopiero przy 10 V.'],
      ['defs', [
        ['Rezystor bramki', 'ok. 100–220 Ω', 'Bramka to kondensator. Przy przełączaniu pin ładuje ją krótkim impulsem prądu — rezystor ten impuls ogranicza.'],
        ['Rezystor ściągający', '10–100 kΩ między G a S', 'Gdy mikrokontroler się resetuje, jego piny „wiszą”. Rezystor trzyma bramkę na 0 V, więc silnik nie ruszy przypadkiem.'],
        ['Dioda gasząca', 'przy obciążeniu indukcyjnym', 'Silnik, przekaźnik, elektrozawór — jak przy tranzystorze bipolarnym.'],
      ]],
      ['fig', G.svg(330, 220, `<circle class="term" cx="24" cy="140" r="4.5"/><text x="12" y="126" class="mute">pin</text>` + G.wire([[24, 140], [40, 140]]) + G.resH(40, 140, 'RG', '150 Ω') + G.wire([[128, 140], [170, 140]]) + G.dot(150, 140) + G.resV(150, 140, 200, 'RGS', '100 kΩ', 'l') + G.gnd(150, 200) + G.nmos(200, 140, 'Q') + G.wire([[212, 110], [212, 96]]) + `<rect class="r" x="200" y="44" width="24" height="52" rx="2"/><text x="232" y="74">silnik</text>` + G.wire([[212, 44], [212, 30]]) + `<text x="212" y="22" text-anchor="middle" class="b">+12 V</text>` + G.gnd(212, 170), 'MOSFET z kanałem N jako klucz po stronie masy, z rezystorem bramki i rezystorem ściągającym')],
      ['g', ['mosfet']],
      ['quiz', { id: 'q2-vth', q: 'Nota podaje U<sub>GS(th)</sub> = 2–4 V, a R<sub>DS(on)</sub> tylko przy U<sub>GS</sub> = 10 V. Czy włączysz go dobrze z pinu 3,3 V?', o: ['Tak, 3,3 V > 2 V', 'Nie — przy 3,3 V może ledwo przewodzić albo wcale', 'Tak, jeśli dodasz rezystor bramki'], c: 1, why: 'Próg to początek przewodzenia, a egzemplarz może mieć próg nawet 4 V. Potrzebny tranzystor z R<sub>DS(on)</sub> podanym przy napięciu, którym sterujesz.' }],
    ],
  },
  {
    id: 'przyciski', title: 'Przyciski, pull-up i drgania styków', lead: 'Dlaczego niepodłączone wejście „wariuje” i jak czytać przycisk niezawodnie.',
    body: [
      ['p', 'Wejście cyfrowe mikrokontrolera ma ogromną rezystancję. Jeśli nic go nie łączy z określonym napięciem (wejście „pływające”), łapie zakłócenia i odczyt skacze losowo między 0 a 1 — wystarczy zbliżyć rękę.'],
      ['p', 'Rozwiązanie: <b>rezystor podciągający</b> (pull-up, np. 10 kΩ do zasilania). Gdy przycisk jest puszczony, pin widzi stan wysoki. Wciśnięty przycisk zwiera pin do masy — stan niski. Prąd przez rezystor to tylko 5 V / 10 kΩ = 0,5 mA. Odwrotny wariant to pull-down (rezystor do masy, przycisk do plusa).'],
      ['fig', pullupSvg],
      ['tip', 'Arduino ma wbudowane rezystory podciągające (w ATmega328P 20–50 kΩ): <code>pinMode(2, INPUT_PULLUP);</code>. Logika jest wtedy odwrócona — wciśnięty przycisk daje <code>LOW</code>.'],
      ['h', 'Drgania styków'],
      ['p', 'Metalowe styki przy zwieraniu odbijają się przez kilka milisekund (zwykle poniżej 10 ms). Mikrokontroler jest na tyle szybki, że zobaczy kilka czy kilkanaście wciśnięć. Eliminuje się to programowo (zmianę stanu uznajesz dopiero, gdy jest stabilna przez 20–50 ms) albo sprzętowo (filtr RC, najlepiej z bramką Schmitta).'],
      ['quiz', { id: 'q2-pullup', q: 'Przycisk z INPUT_PULLUP, drugi styk do GND. Co zwraca digitalRead, gdy przycisk jest wciśnięty?', o: ['HIGH', 'LOW', 'Losowo'], c: 1, why: 'Wciśnięty przycisk łączy pin z masą, a rezystor podciągający tylko ogranicza prąd.' }],
      ['quiz', { id: 'q2-float', q: 'Wejście bez rezystora podciągającego, przycisk do masy, przycisk puszczony. Odczyt to…', o: ['Zawsze HIGH', 'Zawsze LOW', 'Nieokreślony — pin „pływa”'], c: 2, why: 'Niepodłączone wejście nie ma zdefiniowanego stanu.' }],
    ],
  },
  {
    id: 'ne555', title: 'Układ NE555', lead: 'Legendarny scalak-zegar: migacze, generatory, opóźnienia — bez programowania.',
    body: [
      ['p', 'NE555 porównuje napięcie na kondensatorze z progami <b>1/3</b> i <b>2/3</b> napięcia zasilania. W trybie astabilnym kondensator ładuje się przez R1 + R2 (wyjście wysokie), a po dojściu do 2/3 U rozładowuje przez R2 do 1/3 U (wyjście niskie), i tak w kółko.'],
      ['defs', [
        ['Czas stanu wysokiego', 't<sub>H</sub> = 0,693·(R1 + R2)·C', ''],
        ['Czas stanu niskiego', 't<sub>L</sub> = 0,693·R2·C', ''],
        ['Częstotliwość', 'f = 1,44 / ((R1 + 2·R2)·C)', 'Wypełnienie zawsze powyżej 50%. Bliżej 50% jest, gdy R2 ≫ R1.'],
      ]],
      ['w', 'ne555'],
      ['table', { head: ['Pin', 'Nazwa', 'W trybie astabilnym'], rows: [['1', 'GND', 'masa'], ['2', 'TRIG', 'połączony z pinem 6 i kondensatorem'], ['3', 'OUT', 'wyjście (np. LED przez rezystor)'], ['4', 'RESET', 'do + zasilania (inaczej układ stoi)'], ['5', 'CTRL', '10 nF do masy (stabilizuje progi)'], ['6', 'THR', 'połączony z pinem 2'], ['7', 'DIS', 'między R1 a R2'], ['8', 'VCC', '+ zasilania (NE555: 4,5–16 V)']] }],
      ['tip', 'R1 nie dawaj mniejszego niż ok. 1 kΩ — przy rozładowaniu pin 7 zwiera węzeł R1/R2 do masy i przez R1 płynie wtedy prąd U/R1. Wersja CMOS (np. TLC555, ICM7555) pobiera dużo mniej prądu i działa od niższych napięć.'],
      ['g', ['ne555']],
      ['lab', 'lab-555'],
      ['quiz', { id: 'q2-555', q: 'Chcesz migać 2 razy wolniej. Co zrobisz z kondensatorem?', o: ['Zmniejszę go 2 razy', 'Zwiększę go 2 razy', 'Kondensator nie wpływa na częstotliwość'], c: 1, why: 'f jest odwrotnie proporcjonalne do C, więc dwa razy większe C to dwa razy mniejsza częstotliwość.' }],
    ],
  },
];
