# Elektronika od zera

Interaktywny kurs elektroniki od podstaw: 27 lekcji w 3 etapach i dodatku (fundamenty, elementy, technika cyfrowa, mikrokontrolery), żywe schematy i wykresy, 20 generatorów zadań sprawdzanych solverem, fiszki z powtórkami rozłożonymi w czasie, tryb laboratorium, wirtualna płytka stykowa z symulatorem i strona postępu. Działa jako PWA — na iPhonie: Safari → Udostępnij → Do ekranu początkowego.

Statyczna strona bez kroku budowania — działa na GitHub Pages od razu (Settings → Pages → branch `main`, folder `/`).
Lokalnie: `python3 -m http.server` w katalogu repo (moduły ES nie działają z `file://`).

## Struktura

```
index.html            szkielet strony
css/style.css         wygląd (jasny i ciemny motyw)
js/app.js             routing po #hash, ekran startowy, lekcje, trening
js/ui.js              komponenty: zadanie, quiz; postęp w localStorage
js/widgets.js         widżety z suwakami (Ohm, dzielnik, LED, kod paskowy)
js/labs.js            tryb laboratorium: obliczone vs zmierzone
js/generators.js      generatory zadań (jednostki, Ohm, Rz, analiza, dzielnik, Kirchhoff, LED, kolory)
js/content/index.js   spis etapów
js/content/etap1–3.js TREŚĆ lekcji — tu dopisujesz nowe lekcje
js/content/cyfrowa.js dodatek „Technika cyfrowa” (bramki, przerzutniki, liczniki)
js/content/fiszki.js  fiszki (talia na etap; talia 4 = technika cyfrowa)
js/gen3.js            generatory techniki cyfrowej (binarne/hex, bramki, liczniki)
js/widgets3.js        widżety: bity, bramki, przerzutniki, licznik + CD4017
js/gen2.js            generatory Etapów 2–3 (RC, kondensatory, diody, BJT, MOSFET, NE555, PWM, ADC, UART)
js/widgets2.js        widżety z wykresami (RC, tranzystor, NE555, PWM, ADC)
js/lib/plot.js        wykresy SVG
js/srs.js             fiszki — uproszczony SM-2
js/progress.js        strona postępu, kopia/wczytanie postępu
js/bbsim.js           symulator płytki stykowej (węzły z pasków, MNA, LED odcinkowo-liniowo)
js/breadboard.js      interfejs płytki i wyzwania
sw.js, manifest.webmanifest, icons/   PWA (offline, ikona na ekranie początkowym)
js/lib/num.js         formatowanie SI z przecinkiem, parsowanie wpisów (4k7, 2,2 mA), szereg E12
js/lib/solver.js      solver DC metodą węzłową (MNA)
js/lib/networks.js    sieci szeregowo-równoległe: Rz, rozwiązanie krok po kroku, rysowanie schematu
js/lib/svg.js         symbole IEC do schematów
js/lib/figs.js        gotowe rysunki (dzielnik, LED, dwa źródła, rezystor z paskami)
```

## Dodawanie lekcji

Lekcja w `js/content/etap1.js` to obiekt `{id, title, lead, body}`, gdzie `body` to lista sekcji `[typ, dane]`:
`p`, `h`, `tip`, `defs`, `table`, `fig`, `code` (`{title, code, sim}`), `w` (widżet), `g` (`[generator, poziom]`), `quiz`, `lab`.

Po zmianach podbij nazwę `CACHE` w `sw.js`, żeby zainstalowana aplikacja na pewno pobrała nową wersję.
