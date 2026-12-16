// Spis etapów kursu. Lekcje etapu = treść z plików etapN.js.
import { LESSONS1 } from './etap1.js';
import { LESSONS2 } from './etap2.js';
import { LESSONS3 } from './etap3.js';
import { LESSONS_C } from './cyfrowa.js';

export const STAGES = [
  { n: 1, title: 'Fundamenty', sum: 'Napięcie, prąd, prawo Ohma, analiza obwodów, Kirchhoff, LED, kod paskowy.', lessons: LESSONS1 },
  { n: 2, title: 'Elementy', sum: 'Kondensatory i stała RC, diody, tranzystory BJT i MOSFET, przyciski, NE555.', lessons: LESSONS2 },
  { n: 7, label: 'Dodatek', title: 'Technika cyfrowa', sum: 'Liczby binarne, bramki logiczne, układy 74HC i CD4000, przerzutniki, liczniki, biegnący punkt na CD4017. Zrób przed Etapem 3 albo równolegle.', lessons: LESSONS_C },
  { n: 3, title: 'Mikrokontrolery', sum: 'Arduino: wejścia, wyjścia, PWM, ADC, UART / I²C / SPI. 3,3 V vs 5 V. ESP32 z BLE i Flutterem.', lessons: LESSONS3 },
  { n: 4, title: 'Lutowanie i zasilanie', sum: 'Płytka uniwersalna, stabilizatory LDO, przetwornice, akumulatory Li-ion, analizator stanów logicznych.', lessons: [] },
  { n: 5, title: 'Projektowanie PCB', sum: 'KiCad: schemat, footprinty, ścieżki, DRC, zamawianie płytek, lutowanie SMD.', lessons: [] },
  { n: 6, title: 'Zaawansowane', sum: 'STM32 na rejestrach, FreeRTOS, PCB 4-warstwowe, EMC, niski pobór mocy.', lessons: [] },
];

/** Wszystkie lekcje z numerem etapu i pozycją. */
export const stageName = (s) => s.label || `Etap ${s.n}`;
export const ALL = STAGES.flatMap((s) => s.lessons.map((l, i) => ({ ...l, stage: s.n, stageLabel: stageName(s), idx: i, count: s.lessons.length })));
