// Dodatek — Technika cyfrowa: liczby binarne, bramki, układy CMOS w praktyce, przerzutniki, liczniki.
import { gateSvg } from '../widgets3.js';
import * as G from '../lib/svg.js';

const gatesRow = ['AND', 'OR', 'NOT', 'NAND', 'NOR', 'XOR'].map((g) => `<figure class="gcard"><div>${gateSvg(g, 0, 0, 0).replace(/class="(lv|w) (lo0|hi1)"/g, 'class="$1"').replace(/<text[^>]*class="lv"[^>]*>\d<\/text>/g, '')}</div><figcaption>${g}</figcaption></figure>`).join('');

const run4017 = G.svg(420, 210,
  `<rect class="r" x="40" y="30" width="80" height="120" rx="3"/><text x="80" y="26" text-anchor="middle" class="b">NE555</text><text x="80" y="95" text-anchor="middle" class="mute">astabilny</text>` +
  `<text x="126" y="94" class="mute">3</text>` + G.wire([[120, 90], [200, 90]]) + G.arrow(170, 90, 'r', 'zegar') +
  `<rect class="r" x="200" y="30" width="90" height="150" rx="3"/><text x="245" y="26" text-anchor="middle" class="b">CD4017</text>` +
  `<text x="208" y="94">CLK 14</text><text x="208" y="134">INH 13</text><text x="208" y="168">RST 15</text>` + G.wire([[200, 130], [186, 130], [186, 190]]) + G.wire([[200, 164], [186, 164]]) + G.gnd(186, 190) +
  [0, 1, 2, 3, 4].map((k) => G.wire([[290, 46 + k * 26], [330, 46 + k * 26]]) + `<text x="284" y="${50 + k * 26}" text-anchor="end">Q${k}</text><circle cx="342" cy="${46 + k * 26}" r="8" class="ledc"/>`).join('') +
  `<text x="370" y="170" class="mute">… Q9</text><text x="240" y="204" class="mute">katody LED → 1 kΩ → masa</text>`,
  'Biegnący punkt: NE555 taktuje licznik CD4017, którego wyjścia zapalają kolejne diody');

export const LESSONS_C = [
  {
    id: 'cyfrowe-liczby', title: 'Świat zer i jedynek', lead: 'Dlaczego układy cyfrowe znają tylko dwa stany i jak zapisać w nich liczby.',
    body: [
      ['p', 'W elektronice cyfrowej napięcie interpretuje się tylko jako jeden z dwóch stanów: <b>niski (0)</b> albo <b>wysoki (1)</b>. Każda rodzina układów ma swoje progi — znasz je już z Arduino: przy 5 V pewna jedynka to powyżej ok. 3 V, pewne zero poniżej ok. 1,5 V. Dzięki temu szum i niedokładne napięcia nie zmieniają wyniku, dopóki mieszczą się w progach.'],
      ['defs', [
        ['Bit', '0 lub 1', 'Najmniejsza porcja informacji — jeden przewód w stanie niskim lub wysokim.'],
        ['Bajt', '8 bitów', 'Liczby 0–255. Wagi bitów od prawej: 1, 2, 4, 8, 16, 32, 64, 128.'],
        ['Szesnastkowy', 'cyfry 0–9, A–F', 'Jedna cyfra to dokładnie 4 bity, więc bajt zapisujesz dwiema cyframi: 0b1111_1111 = 0xFF = 255. Stąd adresy I²C w postaci 0x3C.'],
      ]],
      ['w', 'bity'],
      ['g', ['binarne']],
      ['quiz', { id: 'qc-ff', q: 'Ile wynosi 0x80?', o: ['80', '128', '256'], c: 1, why: '8 · 16 + 0 = 128, binarnie 1000 0000 — ustawiony tylko najstarszy bit bajtu.' }],
    ],
  },
  {
    id: 'bramki', title: 'Bramki logiczne', lead: 'Sześć klocków, z których zbudowany jest każdy komputer.',
    body: [
      ['p', 'Bramka logiczna to układ, którego wyjście zależy tylko od aktualnych stanów wejść. Działanie opisuje <b>tabela prawdy</b>: wszystkie kombinacje wejść i odpowiadające im wyjście.'],
      ['html', `<div class="gates">${gatesRow}</div>`],
      ['p', 'Symbole powyżej są w normie IEC (prostokąt z oznaczeniem: & to AND, ≥1 to OR, =1 to XOR, 1 to bufor); kółko na wyjściu oznacza negację. W notach katalogowych z USA spotkasz też symbole „kształtne” — AND ma kształt litery D, OR przypomina grot strzały — ale tabele prawdy są te same.'],
      ['w', 'bramki'],
      ['tip', '<b>NAND jest uniwersalna:</b> z samych bramek NAND zbudujesz każdą inną. NOT to NAND ze zwartymi wejściami, AND to NAND z negatorem na wyjściu, OR to NAND z zanegowanymi wejściami (prawo De Morgana: ¬(A·B) = ¬A + ¬B). Dlatego w zestawach do nauki tak często jest 4011 albo 74HC00.'],
      ['g', ['bramki']],
      ['quiz', { id: 'qc-xor', q: 'Która bramka daje 1 tylko wtedy, gdy wejścia są różne?', o: ['OR', 'XOR', 'NAND'], c: 1, why: 'XOR (różnica symetryczna): 0⊕0 = 0, 0⊕1 = 1, 1⊕0 = 1, 1⊕1 = 0.' }],
      ['quiz', { id: 'qc-nand', q: 'Jak zrobić negator (NOT) z bramki NAND?', o: ['Zewrzeć oba wejścia i podać na nie sygnał', 'Jedno wejście zostawić niepodłączone', 'Nie da się'], c: 0, why: 'NAND(A, A) = ¬(A·A) = ¬A. Zostawienie wejścia CMOS niepodłączonego to błąd — o tym następna lekcja.' }],
    ],
  },
  {
    id: 'cmos-praktyka', title: 'Układy logiczne w praktyce', lead: 'Rodziny 74HC i CD4000, zasilanie, nieużywane wejścia i wejścia Schmitta.',
    body: [
      ['defs', [
        ['74HC…', 'zasilanie 2–6 V', 'Szybkie układy CMOS, typowo przy 5 V lub 3,3 V. 74HC00 to 4 bramki NAND, 74HC02 — 4 NOR, 74HC04 — 6 negatorów, 74HC08 — 4 AND, 74HC32 — 4 OR, 74HC86 — 4 XOR.'],
        ['CD4000 (40xx)', 'zasilanie ok. 3–15 V (maks. 18 V)', 'Starsza, wolniejsza rodzina CMOS o szerokim zakresie zasilania — wygodna z baterią 9 V. 4011 to 4 NAND, 4001 — 4 NOR, 4069 — 6 NOT, 4081 — 4 AND, 4071 — 4 OR, 4070 — 4 XOR.'],
        ['74HCT…', '5 V, wejścia „TTL”', 'Wersja z progami wejściowymi zgodnymi ze starą logiką TTL — przydaje się, gdy sygnał 3,3 V ma sterować układem 5 V.'],
      ]],
      ['p', 'W 14-nóżkowych układach z czterema bramkami (74HC00, 4011) zasilanie jest zwykle na <b>nóżce 14</b>, a masa na <b>nóżce 7</b>. Rozkład wejść i wyjść bramek różni się jednak między układami — zawsze sprawdź w nocie katalogowej. Nóżkę 1 wskazuje wycięcie lub kropka na obudowie.'],
      ['tip', '<b>Wejście CMOS nie może wisieć w powietrzu.</b> Ma ogromną rezystancję, więc „pływa” jak niepodłączony pin Arduino: łapie zakłócenia, a jeśli zatrzyma się w połowie napięcia zasilania, układ zaczyna pobierać sporo prądu i się grzać. Wejścia nieużywanych bramek podłącz do masy lub do plusa; wyjścia nieużywanych bramek zostaw wolne. Przy każdym układzie: kondensator 100 nF między zasilaniem a masą.'],
      ['p', 'Wyjście bramki może dać tylko kilka miliamperów (dla 74HC przy 5 V producent gwarantuje poziomy logiczne przy prądzie ok. 4 mA). Diodę LED podłączaj przez rezystor rzędu 1 kΩ albo przez tranzystor; silnika czy przekaźnika — zawsze przez tranzystor.'],
      ['h', 'Wejścia z przerzutnikiem Schmitta'],
      ['p', 'Wolno zmieniający się sygnał (np. napięcie na kondensatorze RC albo drgający przycisk z filtrem) długo przechodzi przez strefę między progami i zwykła bramka potrafi wtedy wielokrotnie przełączać wyjście. Wejście Schmitta ma <b>histerezę</b>: przełącza się w górę przy wyższym progu, a w dół przy niższym, więc daje jedno czyste zbocze. Układy: 74HC14 i 40106 (6 negatorów), 74HC132 i 4093 (4 NAND). Negator Schmitta z rezystorem i kondensatorem tworzy przy okazji najprostszy generator prostokąta.'],
      ['quiz', { id: 'qc-float', q: 'Używasz tylko 3 z 4 bramek NAND w układzie 4011. Co z wejściami czwartej?', o: ['Zostawiam wolne — bramka i tak nic nie robi', 'Podłączam je do masy lub do plusa', 'Podłączam je do wyjścia tej bramki'], c: 1, why: 'Wiszące wejścia CMOS zbierają zakłócenia i mogą zwiększyć pobór prądu. Wyjście nieużywanej bramki zostawiasz wolne.' }],
      ['quiz', { id: 'qc-fam', q: 'Masz baterię 9 V i chcesz zrobić prosty układ na bramkach bez stabilizatora. Która rodzina?', o: ['74HC', 'CD4000 (np. 4011)', 'Obojętne'], c: 1, why: '74HC znosi tylko do ok. 6 V, rodzina 4000 pracuje od ok. 3 do 15 V.' }],
    ],
  },
  {
    id: 'przerzutniki', title: 'Przerzutniki: układy, które pamiętają', lead: 'Z dwóch bramek NAND robi się 1 bit pamięci.',
    body: [
      ['p', 'Bramka nie ma pamięci — jej wyjście zależy tylko od bieżących wejść. Ale jeśli dwie bramki NAND połączysz tak, by wyjście każdej trafiało na wejście drugiej (sprzężenie zwrotne), układ zapamiętuje ostatni stan. To <b>zatrzask SR</b> (set–reset).'],
      ['w', 'przerzutnik'],
      ['defs', [
        ['Zatrzask SR', 'na bramkach NAND', 'Wejścia aktywne stanem niskim: krótkie 0 na S̄ ustawia Q = 1, krótkie 0 na R̄ kasuje Q = 0, oba w spoczynku (1) — pamięć. Oba naraz w 0 to stan zabroniony.'],
        ['Przerzutnik D', 'wyzwalany zboczem', 'Na zboczu narastającym zegara przepisuje D na Q i trzyma do następnego zbocza. Tak działają rejestry w procesorach. 74HC74 ma dwa takie przerzutniki.'],
        ['Przerzutnik T', 'D z Q̄ podanym na D', 'Każde zbocze zegara odwraca stan — wyjście ma dokładnie połowę częstotliwości zegara i wypełnienie 50%.'],
      ]],
      ['tip', 'Zatrzask SR to sprzętowa eliminacja drgań styków: przełącznik dwupozycyjny podaje 0 raz na S̄, raz na R̄. Pierwsze zetknięcie styku ustawia stan, a kolejne odbicia nic już nie zmieniają.'],
      ['quiz', { id: 'qc-sr', q: 'W zatrzasku SR na bramkach NAND oba wejścia S̄ i R̄ są w stanie 1. Co robi układ?', o: ['Kasuje wyjście', 'Pamięta poprzedni stan', 'Wchodzi w stan zabroniony'], c: 1, why: 'Wejścia są aktywne stanem niskim, więc 1 na obu oznacza „nic nie rób” — układ trzyma ostatni stan.' }],
      ['quiz', { id: 'qc-t', q: 'Łączysz 4 przerzutniki T jeden za drugim (wyjście jednego taktuje następny). Zegar ma 16 Hz. Co jest na wyjściu ostatniego?', o: ['4 Hz', '1 Hz', '64 Hz'], c: 1, why: 'Każdy przerzutnik dzieli przez 2: 16 → 8 → 4 → 2 → 1 Hz. Tak właśnie jest zbudowany licznik binarny.' }],
    ],
  },
  {
    id: 'liczniki', title: 'Liczniki i biegnący punkt', lead: 'Liczenie impulsów, dzielenie częstotliwości i klasyczny projekt NE555 + CD4017.',
    body: [
      ['p', 'Kilka przerzutników T połączonych łańcuchem to <b>licznik binarny</b>. Wyjścia Q0, Q1, Q2… tworzą liczbę binarną, która rośnie z każdym impulsem zegara, a po osiągnięciu maksimum (dla 4 bitów: 15) wraca do zera. Każde wyjście ma przy tym częstotliwość dwa razy mniejszą od poprzedniego. Przykłady: 74HC393 (dwa liczniki 4-bitowe), CD4040 (12 bitów), CD4060 (14 bitów z wbudowanym oscylatorem).'],
      ['w', 'licznik'],
      ['h', 'CD4017 — licznik dziesiętny z dziesięcioma wyjściami'],
      ['p', 'CD4017 ma 10 wyjść Q0–Q9, z których w danej chwili <b>tylko jedno</b> jest w stanie wysokim. Każde zbocze narastające zegara przesuwa „jedynkę” na następne wyjście. Podłącz go do migacza NE555 z Etapu 2 i dostajesz biegnący punkt.'],
      ['fig', run4017],
      ['table', { head: ['Nóżka CD4017', 'Funkcja', 'Podłączenie'], rows: [
        ['16', 'V<sub>DD</sub>', '+ zasilania (3–15 V, np. bateria 9 V)'], ['8', 'V<sub>SS</sub>', 'masa'], ['14', 'CLK', 'zegar — wyjście NE555 (nóżka 3)'],
        ['13', 'CLK INH (blokada zegara)', '<b>do masy</b> — stan wysoki blokuje zegar i licznik stoi'], ['15', 'RESET', 'do masy (stan wysoki zeruje licznik do Q0)'],
        ['3, 2, 4, 7, 10, 1, 5, 6, 9, 11', 'Q0 … Q9', 'do anod diod LED'], ['12', 'CO (przeniesienie)', 'wysoki przez Q0–Q4 — można nim taktować kolejny CD4017'],
      ] }],
      ['tip', 'Ponieważ świeci tylko jedna dioda naraz, katody wszystkich diod możesz połączyć i dać <b>jeden wspólny rezystor</b> do masy (np. 1 kΩ przy 9 V). Przy kilku świecących naraz każda dioda potrzebowałaby własnego rezystora.'],
      ['p', 'Sztuczka: połączenie wyjścia, np. Q4, z nóżką RESET skraca cykl — licznik liczy wtedy 0, 1, 2, 3 i od razu wraca do 0, czyli dzieli przez 4. Tak buduje się dzielniki przez dowolną liczbę od 2 do 10.'],
      ['g', ['liczniki']],
      ['lab', 'lab-4017'],
      ['quiz', { id: 'qc-ce', q: 'Zbudowałeś biegnący punkt, NE555 miga, a CD4017 stoi na Q0. Co sprawdzasz najpierw?', o: ['Czy nóżki 13 (CLK INH) i 15 (RESET) są podłączone do masy', 'Czy diody są niebieskie', 'Wartość kondensatora przy NE555'], c: 0, why: 'Wiszące albo wysokie CLK INH blokuje zegar, a wysoki RESET trzyma licznik na Q0 — to najczęstsze przyczyny.' }],
    ],
  },
];
