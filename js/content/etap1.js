// Treść Etapu 1. Każda lekcja to lista sekcji: [typ, dane].
// Typy: p (akapit HTML), h (śródtytuł), tip (ramka), defs, table, fig (SVG), w (widżet), g ([generator, poziom]), quiz, lab.
import { R, S, P, number, schematic } from '../lib/networks.js';
import { COLORS, MULTS } from '../lib/figs.js';

const fig = (t, mode = 'AB') => schematic(number(t), { mode });

export const LESSONS1 = [
  {
    id: 'podstawy', title: 'Napięcie, prąd i rezystancja', lead: 'Trzy wielkości, którymi opiszesz każdy obwód. Bez nich nic dalej nie zadziała.',
    body: [
      ['p', 'Obwód elektryczny to zamknięta droga, po której krążą ładunki. Jeśli gdziekolwiek ją przerwiesz, prąd przestaje płynąć w całym obwodzie — dlatego wyłącznik działa w dowolnym miejscu pętli.'],
      ['defs', [
        ['Napięcie', 'U, wolt [V]', 'Różnica „ciśnienia elektrycznego” między <b>dwoma punktami</b>. To ono wypycha ładunki. Napięcie zawsze mierzysz między dwoma miejscami — „napięcie w punkcie” oznacza napięcie względem masy (0 V).'],
        ['Prąd', 'I, amper [A]', 'Ile ładunku przepływa w ciągu sekundy przez przekrój przewodu. W obwodzie bez rozgałęzień prąd jest wszędzie taki sam.'],
        ['Rezystancja', 'R, om [Ω]', 'Jak bardzo element utrudnia przepływ. Rezystor to element zrobiony specjalnie po to, by mieć określoną rezystancję.'],
      ]],
      ['tip', '<b>Analogia wodna.</b> Bateria to pompa, napięcie to różnica ciśnień, prąd to ilość wody przepływająca na sekundę, rezystor to zwężenie rury. Analogia dobrze działa dla obwodów z tego etapu; przy kondensatorach i cewkach zacznie zawodzić.'],
      ['h', 'Kierunek prądu'],
      ['p', 'Umownie prąd płynie na zewnątrz źródła od plusa do minusa. Elektrony płyną w przeciwną stronę, ale wszystkie schematy i wzory używają kierunku umownego — trzymaj się go i nie przejmuj elektronami.'],
      ['h', 'Przedrostki, które spotkasz codziennie'],
      ['table', { head: ['Przedrostek', 'Mnożnik', 'Przykład'], rows: [
        ['M (mega)', '1 000 000', 'rezystor 1 MΩ'], ['k (kilo)', '1 000', 'rezystor 4,7 kΩ'], ['m (mili)', '0,001', 'LED świeci przy 10 mA'],
        ['µ (mikro)', '0,000 001', 'kondensator 100 µF; uśpiony mikrokontroler pobiera kilka µA'], ['n (nano)', '10⁻⁹', 'kondensator 100 nF'], ['p (piko)', '10⁻¹²', 'kondensator 22 pF przy kwarcu'],
      ] }],
      ['p', 'Typowe wartości, które warto mieć w głowie: ogniwo AA ma 1,5 V, akumulator Li-ion 3,7 V (od ok. 4,2 V naładowany do ok. 3 V rozładowany), USB daje 5 V, większość nowych mikrokontrolerów pracuje przy 3,3 V. Pin Arduino Uno bezpiecznie daje do ok. 20 mA.'],
      ['g', ['jednostki']],
      ['quiz', { id: 'q-pomiar-u', q: 'Multimetrem mierzysz napięcie na rezystorze w działającym obwodzie. Jak przykładasz sondy?', o: ['Po jednej sondzie na każdą nóżkę rezystora (równolegle)', 'Rozłączam obwód i wstawiam miernik w przerwę (szeregowo)', 'Jedną sondę do rezystora, drugą gdziekolwiek'], c: 0, why: 'Napięcie to różnica między dwoma punktami, więc mierzysz je „w poprzek” elementu. Szeregowo wpina się miernik tylko przy pomiarze prądu.' }],
      ['quiz', { id: 'q-025', q: 'Ile to 0,25 A?', o: ['25 mA', '250 mA', '2500 mA'], c: 1, why: '1 A = 1000 mA, więc 0,25 · 1000 = 250 mA.' }],
      ['quiz', { id: 'q-2r', q: 'Przy tym samym napięciu zwiększasz rezystancję dwukrotnie. Co z prądem?', o: ['Rośnie dwa razy', 'Maleje dwa razy', 'Nie zmienia się'], c: 1, why: 'I = U / R — przy stałym U prąd jest odwrotnie proporcjonalny do R.' }],
    ],
  },
  {
    id: 'prawo-ohma', title: 'Prawo Ohma i moc', lead: 'Najważniejszy wzór w elektronice i to, co z niego wynika dla grzejących się elementów.',
    body: [
      ['p', 'Prawo Ohma mówi, że prąd płynący przez rezystor jest proporcjonalny do napięcia na nim: <b>U = I · R</b>. Z tego jednego wzoru masz trzy: I = U / R oraz R = U / I.'],
      ['w', 'ohm'],
      ['p', 'Przesuń napięcie do 24 V przy małej rezystancji — zobaczysz ostrzeżenie o mocy. Rezystor zamienia energię elektryczną w ciepło.'],
      ['h', 'Moc'],
      ['p', 'Moc to energia na sekundę: <b>P = U · I</b>, w watach [W]. Podstawiając prawo Ohma dostajesz dwie wygodne wersje: <b>P = I² · R</b> (gdy znasz prąd) i <b>P = U² / R</b> (gdy znasz napięcie).'],
      ['tip', 'Małe rezystory przewlekane z zestawów mają zwykle moc znamionową <b>0,25 W</b>. Dobieraj z zapasem — co najmniej dwukrotnym. Rezystor pracujący na granicy mocy będzie gorący i z czasem zmieni wartość.'],
      ['g', ['ohm']],
      ['lab', 'lab-ohm'],
      ['quiz', { id: 'q-moc', q: 'Rezystor 100 Ω podłączasz do 9 V. Czy wystarczy zwykły rezystor 0,25 W?', o: ['Tak, z zapasem', 'Nie — wydzieli się ok. 0,81 W', 'To zależy od koloru pasków'], c: 1, why: 'P = U² / R = 81 / 100 = 0,81 W, ponad trzy razy więcej niż 0,25 W. Potrzebny rezystor 1 W albo większa rezystancja.' }],
    ],
  },
  {
    id: 'szereg-rownolegle', title: 'Połączenia szeregowe i równoległe', lead: 'Jak zastąpić kilka rezystorów jednym — pierwszy krok do analizy każdego obwodu.',
    body: [
      ['h', 'Szeregowo: jedna droga'],
      ['p', 'Rezystory połączone szeregowo leżą jeden za drugim, bez rozgałęzień. Płynie przez nie <b>ten sam prąd</b>, a napięcie dzieli się między nie. Rezystancje się sumują: <b>R<sub>z</sub> = R1 + R2 + …</b>'],
      ['fig', fig(S(R(1000), R(2200)))],
      ['h', 'Równolegle: wiele dróg między tymi samymi węzłami'],
      ['p', 'Rezystory połączone równolegle mają oba końce w tych samych dwóch węzłach. Jest na nich <b>to samo napięcie</b>, a prąd się rozdziela. Sumują się odwrotności: <b>1/R<sub>z</sub> = 1/R1 + 1/R2 + …</b>, a dla dwóch rezystorów wygodniej: <b>R<sub>z</sub> = R1·R2 / (R1 + R2)</b>.'],
      ['fig', fig(P(R(1000), R(2200)))],
      ['tip', '<b>Kontrola w pamięci:</b> szeregowo R<sub>z</sub> jest większa od największego rezystora; równolegle — mniejsza od najmniejszego. Dwa jednakowe równolegle to połowa, n jednakowych to R / n.'],
      ['h', 'Jak to rozpoznać na schemacie'],
      ['p', 'Nie patrz na to, jak elementy są narysowane, tylko na <b>węzły</b> (kropki, gdzie łączą się co najmniej trzy przewody). Dwa elementy są równoległe, gdy oba ich końce łączą się z tymi samymi dwoma węzłami. Są szeregowe, gdy łączy je punkt, do którego nic więcej nie jest podłączone.'],
      ['g', ['rz', 1]],
      ['quiz', { id: 'q-3x33', q: 'Trzy rezystory po 3,3 kΩ połączone równolegle. Ile wynosi R<sub>z</sub>?', o: ['9,9 kΩ', '3,3 kΩ', '1,1 kΩ'], c: 2, why: 'n jednakowych równolegle: R / n = 3,3 kΩ / 3 = 1,1 kΩ.' }],
    ],
  },
  {
    id: 'analiza', title: 'Analiza obwodu krok po kroku', lead: 'Metoda, którą rozwiążesz każdy obwód złożony z połączeń szeregowych i równoległych.',
    body: [
      ['p', 'Analiza ma dwa kierunki. Najpierw <b>zwijasz</b> obwód do jednego rezystora, potem <b>rozwijasz</b> go z powrotem, niosąc ze sobą prądy i napięcia.'],
      ['defs', [
        ['1. Zwijanie', 'od środka na zewnątrz', 'Szukaj grup, które są czysto szeregowe albo czysto równoległe, i zastępuj je jednym rezystorem. Powtarzaj, aż zostanie R<sub>z</sub>. Zapisuj pośrednie wyniki — będą potrzebne.'],
        ['2. Prąd źródła', 'I = U / R<sub>z</sub>', 'Z punktu widzenia źródła cały obwód to jeden rezystor R<sub>z</sub>.'],
        ['3. Rozwijanie', 'z zewnątrz do środka', 'Wracaj tą samą drogą. W połączeniu szeregowym przenosisz <b>prąd</b> (ten sam) i liczysz napięcie z prawa Ohma. W równoległym przenosisz <b>napięcie</b> (to samo) i liczysz prąd.'],
      ]],
      ['fig', schematic(number(S(R(1000), P(R(2200), S(R(1000), R(1500))), R(330))), { mode: 'src', U: '12 V' })],
      ['p', 'Przykład: R3 i R4 są szeregowo (R<sub>34</sub> = 2,5 kΩ), R<sub>34</sub> jest równolegle z R2 (R<sub>234</sub> ≈ 1,17 kΩ), a całość szeregowo z R1 i R5: R<sub>z</sub> ≈ 2,5 kΩ, I = 4,8 mA. Generator poniżej rozpisuje takie obliczenia w całości.'],
      ['tip', '<b>Sprawdź bilans mocy.</b> Suma mocy wydzielanych na wszystkich rezystorach musi równać się mocy oddanej przez źródło (U · I). Jeśli się nie zgadza, gdzieś jest błąd.'],
      ['g', ['rz', 2]],
      ['g', ['analiza', 2]],
      ['p', 'Nie każdy obwód da się zwinąć — na przykład taki z dwoma źródłami albo mostek. Wtedy potrzebne są prawa Kirchhoffa (lekcja 6).'],
    ],
  },
  {
    id: 'dzielnik', title: 'Dzielnik napięcia', lead: 'Dwa rezystory, które robią z większego napięcia mniejsze — i pułapka, w którą wpada prawie każdy.',
    body: [
      ['p', 'Dwa rezystory szeregowo dzielą napięcie w stosunku swoich rezystancji. Napięcie wyjściowe bierzemy z punktu między nimi: <b>U<sub>wy</sub> = U<sub>we</sub> · R2 / (R1 + R2)</b>. To po prostu prawo Ohma: ten sam prąd płynie przez oba rezystory, więc większy „zabiera” więcej napięcia.'],
      ['w', 'dzielnik'],
      ['h', 'Pułapka: obciążenie'],
      ['p', 'Wzór działa tylko wtedy, gdy z wyjścia nic nie pobiera prądu. Podłączone obciążenie R<sub>L</sub> jest <b>równolegle z R2</b>, więc zmniejsza dolną część dzielnika i U<sub>wy</sub> spada. Zaznacz „Podłącz obciążenie” w widżecie i porównaj. Zasada praktyczna: jeśli R<sub>L</sub> jest co najmniej 10 razy większe od R2, błąd wynosi kilka procent.'],
      ['tip', 'Dlatego dzielnikiem <b>nie zasila się</b> układów — do tego służą stabilizatory (Etap 4). Dzielnik jest świetny tam, gdzie wyjście prawie nie pobiera prądu: obniżenie 12 V do zakresu wejścia analogowego mikrokontrolera, potencjometr, czujnik rezystancyjny (np. fotorezystor) z drugim rezystorem.'],
      ['g', ['dzielnik']],
      ['lab', 'lab-dzielnik'],
      ['quiz', { id: 'q-potencjometr', q: 'Potencjometr z trzema nóżkami podłączony skrajnymi nóżkami do zasilania to…', o: ['Regulowany dzielnik napięcia — suwak dzieli ścieżkę na R1 i R2', 'Zmienny kondensator', 'Rezystor o stałej wartości'], c: 0, why: 'Suwak dzieli ścieżkę oporową na dwie części, których suma jest stała. Środkowa nóżka to wyjście dzielnika.' }],
    ],
  },
  {
    id: 'kirchhoff', title: 'Prawa Kirchhoffa', lead: 'Dwa prawa, z których wynika wszystko, czego nauczyłeś się do tej pory — i które rozwiążą obwody nie do zwinięcia.',
    body: [
      ['defs', [
        ['I prawo (prądowe)', 'dla węzła', 'Suma prądów wpływających do węzła równa się sumie prądów z niego wypływających. Ładunek nie znika i nie gromadzi się w przewodzie.'],
        ['II prawo (napięciowe)', 'dla oczka', 'W każdej zamkniętej pętli suma napięć, liczona ze znakami, wynosi zero. Ile źródła „podnoszą”, tyle rezystory „zużywają”.'],
      ]],
      ['p', 'Wzór na połączenie szeregowe to II prawo, a na równoległe — I prawo, w obu przypadkach razem z prawem Ohma. Gdy obwodu nie da się zwinąć, stosujesz je bezpośrednio.'],
      ['h', 'Metoda węzłowa'],
      ['p', 'Tak liczą symulatory w rodzaju SPICE czy Falstad, i tak sprawdzane są zadania w tej aplikacji. 1) Wybierz masę (0 V). 2) Nieznanymi są napięcia pozostałych węzłów. 3) Dla każdego węzła zapisz I prawo, a każdy prąd wyraź z prawa Ohma jako (różnica napięć) / R. 4) Rozwiąż układ równań. Dla obwodu poniżej jest tylko jedna niewiadoma: napięcie węzła A.'],
      ['g', ['kirchhoff']],
      ['tip', 'Strzałki prądów rysujesz na początku dowolnie. Jeśli wynik wyjdzie ujemny, to nie błąd — prąd płynie po prostu w drugą stronę.'],
      ['quiz', { id: 'q-wezel', q: 'Do węzła wpływają prądy 30 mA i 12 mA. Wypływa jedną gałęzią 25 mA. Ile wypływa drugą?', o: ['17 mA', '67 mA', '43 mA'], c: 0, why: '30 + 12 = 42 mA wpływa, więc 42 − 25 = 17 mA musi wypłynąć drugą gałęzią.' }],
    ],
  },
  {
    id: 'led', title: 'Dioda LED i rezystor', lead: 'Pierwszy prawdziwy element półprzewodnikowy — i powód, dla którego bez rezystora się spali.',
    body: [
      ['p', 'Dioda przewodzi prąd tylko w jedną stronę: od <b>anody</b> (+) do <b>katody</b> (−). W LED dłuższa nóżka to anoda, a katoda jest od strony ściętej krawędzi obudowy.'],
      ['p', 'Gdy dioda przewodzi, odkłada się na niej prawie stałe napięcie przewodzenia <b>U<sub>f</sub></b>: dla czerwonej ok. 1,8–2,1 V, dla niebieskiej i białej ok. 2,8–3,3 V. Powyżej tego progu prąd rośnie bardzo gwałtownie — dlatego dioda podłączona bezpośrednio do 5 V przepali się. Rezystor szeregowy ogranicza prąd: <b>R = (U − U<sub>f</sub>) / I</b>.'],
      ['w', 'led'],
      ['p', 'Widżet zakłada stałe U<sub>f</sub> — to dobre przybliżenie do obliczeń. W rzeczywistości U<sub>f</sub> rośnie lekko wraz z prądem, a jego dokładna wartość jest w nocie katalogowej diody.'],
      ['tip', 'Wybieraj najbliższą <b>większą</b> wartość z szeregu E12 — prąd będzie odrobinę mniejszy, czyli bezpieczniejszy. Współczesne diody świecą wyraźnie już przy 2–5 mA, nie trzeba im dawać 20 mA.'],
      ['g', ['led']],
      ['lab', 'lab-led'],
      ['quiz', { id: 'q-led', q: 'Czerwona dioda (U<sub>f</sub> = 2 V), zasilanie 5 V, chcesz 15 mA. Jaki rezystor?', o: ['133 Ω', '200 Ω, w praktyce 220 Ω', '333 Ω'], c: 1, why: 'R = (5 − 2) / 0,015 = 200 Ω. Najbliższa większa wartość E12 to 220 Ω, co daje ok. 13,6 mA.' }],
    ],
  },
  {
    id: 'kod-paskowy', title: 'Kod paskowy i szereg E12', lead: 'Jak odczytać rezystor z szuflady i dlaczego nie ma rezystora 5 kΩ.',
    body: [
      ['p', 'Rezystory przewlekane oznacza się kolorowymi paskami. W wersji 4-paskowej: dwie pierwsze cyfry, mnożnik (liczba zer), tolerancja. Czytasz od strony przeciwnej do paska tolerancji — złoty albo srebrny jest zwykle po prawej i odsunięty od reszty.'],
      ['table', { head: ['Kolor', 'Cyfra', 'Mnożnik'], rows: COLORS.map((c, i) => [`<i class="sw" style="background:${c[1]}"></i>${c[0]}`, String(i), i < 7 ? '×' + MULTS[i][2].toLocaleString('pl-PL') : `×10<sup>${i}</sup> (rzadko spotykany)`]).concat([['<i class="sw" style="background:#c8a13a"></i>złoty', '—', '×0,1 (tolerancja ±5%)'], ['<i class="sw" style="background:#bfc3c8"></i>srebrny', '—', '×0,01 (tolerancja ±10%)']]) }],
      ['w', 'kolory'],
      ['h', 'Szereg E12'],
      ['p', 'Rezystory produkuje się w znormalizowanych wartościach. W szeregu E12 jest ich 12 na dekadę: <b>1,0 · 1,2 · 1,5 · 1,8 · 2,2 · 2,7 · 3,3 · 3,9 · 4,7 · 5,6 · 6,8 · 8,2</b> (razy 1, 10, 100…). Kolejne wartości różnią się o ok. 20%, więc przy tolerancji ±10% pokrywają cały zakres. Stąd 4,7 kΩ w każdym zestawie i brak 5 kΩ.'],
      ['g', ['kolory']],
      ['tip', 'W praktyce zanim wepniesz rezystor, <b>zmierz go multimetrem</b>. Brązowy, czerwony i pomarańczowy łatwo pomylić przy słabym świetle, a pomiar trwa trzy sekundy.'],
    ],
  },
];
