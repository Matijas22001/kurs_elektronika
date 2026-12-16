// Etap 3 — Mikrokontrolery: Arduino Uno (R3), PWM, ADC, komunikacja, 3,3 V vs 5 V, ESP32 + BLE + Flutter.
const UNO = 'https://wokwi.com/projects/new/arduino-uno';
const ESP = 'https://wokwi.com/projects/new/esp32';

export const LESSONS3 = [
  {
    id: 'arduino-start', title: 'Arduino Uno: pierwszy program', lead: 'Piny, zasilanie, limity prądu i program, który miga diodą — na płytce albo w symulatorze.',
    body: [
      ['p', 'Arduino Uno R3 to płytka z mikrokontrolerem ATmega328P (16 MHz, logika <b>5 V</b>). Ma 14 pinów cyfrowych (0–13; sześć z nich, oznaczonych „~”, daje PWM) i 6 wejść analogowych A0–A5. Program (szkic) pisze się w C++ w Arduino IDE i wgrywa przez USB. Uwaga: nowsze Uno R4 ma inny mikrokontroler — opisane tu liczby dotyczą R3 i klonów.'],
      ['defs', [
        ['Prąd pinu', 'zalecane ≤ 20 mA', 'Maksimum bezwzględne z noty to 40 mA na pin, a łącznie dla całego układu ok. 200 mA. Silnik, przekaźnik, taśma LED — zawsze przez tranzystor (Etap 2).'],
        ['Piny 0 i 1', 'RX / TX', 'Używa ich port szeregowy i wgrywanie programu. Na początek zostaw je wolne.'],
        ['Zasilanie', 'USB 5 V lub gniazdo 7–12 V', 'Pin 5V da trochę prądu dla czujników, ale to nie jest zasilacz do silników.'],
      ]],
      ['p', 'Każdy szkic ma dwie funkcje: <code>setup()</code> wykonuje się raz po starcie, <code>loop()</code> w nieskończonej pętli. Pin 13 ma na płytce wbudowaną diodę „L”.'],
      ['code', { title: 'Miganie diodą', sim: UNO, code: `// Miganie wbudowaną diodą (pin 13)
void setup() {
  pinMode(13, OUTPUT);      // pin 13 jako wyjście
}

void loop() {
  digitalWrite(13, HIGH);   // 5 V na pinie
  delay(500);               // czekaj 500 ms
  digitalWrite(13, LOW);    // 0 V
  delay(500);
}` }],
      ['p', '<code>delay()</code> zatrzymuje cały program — w tym czasie nie odczytasz przycisku. Lepiej sprawdzać upływ czasu funkcją <code>millis()</code> (milisekundy od startu). Taki „nieblokujący” wzorzec to podstawa programów, które robią kilka rzeczy naraz.'],
      ['code', { title: 'Miganie bez delay()', sim: UNO, code: `unsigned long poprzednio = 0;
bool swieci = false;

void setup() {
  pinMode(13, OUTPUT);
}

void loop() {
  if (millis() - poprzednio >= 500) {   // minęło 500 ms?
    poprzednio += 500;
    swieci = !swieci;
    digitalWrite(13, swieci);
  }
  // tu możesz robić inne rzeczy — pętla się nie zatrzymuje
}` }],
      ['tip', 'Zapis <code>millis() - poprzednio >= 500</code> działa poprawnie także po przepełnieniu licznika (po ok. 49,7 dnia), bo odejmowanie liczb bez znaku „zawija się” tak samo. Nie zamieniaj go na <code>millis() >= poprzednio + 500</code>.'],
      ['quiz', { id: 'q3-pin', q: 'Chcesz włączyć z pinu Arduino silniczek pobierający 300 mA. Co robisz?', o: ['Podłączam bezpośrednio, Uno ma mocne piny', 'Steruję tranzystorem (np. MOSFET-em) z diodą gaszącą', 'Daję rezystor 10 Ω w szereg'], c: 1, why: 'Pin bezpiecznie daje ok. 20 mA. Silnik potrzebuje klucza tranzystorowego i diody na indukcyjne przepięcia.' }],
    ],
  },
  {
    id: 'arduino-wejscia', title: 'Wejścia cyfrowe i przycisk', lead: 'digitalRead, INPUT_PULLUP i programowe eliminowanie drgań styków.',
    body: [
      ['p', 'Wejście cyfrowe zwraca <code>HIGH</code> albo <code>LOW</code>. Dla ATmega328P zasilanej 5 V stan wysoki to napięcie powyżej 0,6·V<sub>CC</sub> = 3 V, niski — poniżej 0,3·V<sub>CC</sub> = 1,5 V. Pomiędzy wynik jest nieokreślony. Podłącz przycisk między pin a masę i włącz wewnętrzny pull-up (lekcja o przyciskach z Etapu 2).'],
      ['code', { title: 'Przycisk przełącza diodę (z eliminacją drgań)', sim: UNO, code: `const int PRZYCISK = 2, LED = 13;
bool ledWl = false;
int ostatniOdczyt = HIGH, stabilny = HIGH;
unsigned long czasZmiany = 0;

void setup() {
  pinMode(PRZYCISK, INPUT_PULLUP);   // puszczony = HIGH
  pinMode(LED, OUTPUT);
}

void loop() {
  int r = digitalRead(PRZYCISK);
  if (r != ostatniOdczyt) {          // zmiana — może to tylko drganie
    czasZmiany = millis();
    ostatniOdczyt = r;
  }
  if (millis() - czasZmiany > 30 && r != stabilny) {  // stabilnie od 30 ms
    stabilny = r;
    if (stabilny == LOW) {           // właśnie wciśnięto
      ledWl = !ledWl;
      digitalWrite(LED, ledWl);
    }
  }
}` }],
      ['p', 'W Wokwi dodaj element „Pushbutton”, połącz jeden styk z pinem 2, drugi z GND. Usuń na chwilę warunek z 30 ms, a zobaczysz, że jedno wciśnięcie czasem przełącza diodę kilka razy — symulator odtwarza drgania styków.'],
      ['quiz', { id: 'q3-vih', q: 'Uno zasilane 5 V. Na wejście podajesz 2,2 V. Co odczyta digitalRead?', o: ['Na pewno HIGH', 'Na pewno LOW', 'Nie wiadomo — to obszar nieokreślony (1,5–3 V)'], c: 2, why: 'Gwarantowany HIGH zaczyna się od 3 V, gwarantowany LOW kończy na 1,5 V.' }],
    ],
  },
  {
    id: 'arduino-pwm', title: 'PWM: „analogowe” wyjście', lead: 'Jak cyfrowy pin ściemnia diodę i reguluje obroty silnika.',
    body: [
      ['p', 'Mikrokontroler Uno nie ma wyjścia analogowego. <code>analogWrite(pin, wartość)</code> generuje <b>PWM</b> — przebieg prostokątny o stałej częstotliwości, w którym zmienia się wypełnienie, czyli jaką część okresu pin jest w stanie wysokim. Wartość 0–255 odpowiada wypełnieniu 0–100%.'],
      ['w', 'pwm'],
      ['p', 'Dioda miga z częstotliwością ok. 490 Hz, a oko uśrednia — widzisz jaśniej lub ciemniej. Silnik też uśrednia dzięki swojej bezwładności. Jeśli potrzebujesz prawdziwego napięcia stałego, przepuść PWM przez filtr RC (Etap 2) o stałej czasowej dużo dłuższej niż okres PWM. Oko odbiera jasność nieliniowo, więc zmiana z 10 na 20 jest dużo wyraźniejsza niż z 200 na 210.'],
      ['code', { title: 'Płynne rozjaśnianie i ściemnianie', sim: UNO, code: `const int LED = 9;   // pin z PWM (oznaczony ~): 3, 5, 6, 9, 10, 11

void setup() {
  pinMode(LED, OUTPUT);
}

void loop() {
  for (int v = 0; v <= 255; v++) { analogWrite(LED, v); delay(5); }
  for (int v = 255; v >= 0; v--) { analogWrite(LED, v); delay(5); }
}` }],
      ['g', ['pwm']],
      ['quiz', { id: 'q3-pwm', q: 'analogWrite(9, 128) przy 5 V. Co pokaże multimetr na pinie (tryb V DC)?', o: ['Około 2,5 V, bo uśrednia przebieg', 'Dokładnie 5 V', 'Dokładnie 0 V'], c: 0, why: 'Zwykły multimetr uśrednia szybki przebieg i pokaże ok. 2,5 V. Oscyloskop pokazałby prostokąt 0/5 V.' }],
    ],
  },
  {
    id: 'arduino-adc', title: 'Wejścia analogowe i ADC', lead: 'Zamiana napięcia na liczbę: potencjometry, czujniki, pomiar baterii.',
    body: [
      ['p', 'Przetwornik analogowo-cyfrowy Uno ma rozdzielczość <b>10 bitów</b>: dzieli zakres 0–5 V na 1024 poziomy. <code>analogRead(A0)</code> zwraca liczbę 0–1023. Jeden krok to 5 V / 1024 ≈ 4,88 mV.'],
      ['w', 'adc'],
      ['code', { title: 'Odczyt potencjometru i wysyłanie do komputera', sim: UNO, code: `void setup() {
  Serial.begin(9600);                 // monitor portu: 9600 bodów
}

void loop() {
  int n = analogRead(A0);             // 0–1023
  float u = n * 5.0 / 1024.0;         // napięcie w woltach
  Serial.print("odczyt: ");
  Serial.print(n);
  Serial.print("   U = ");
  Serial.print(u, 3);
  Serial.println(" V");
  delay(200);
}` }],
      ['p', 'Potencjometr podłącz skrajnymi nóżkami do 5V i GND, środkową do A0 — to dzielnik napięcia z Etapu 1. Napięć wyższych niż 5 V <b>nie podawaj</b> bezpośrednio: zmniejsz je dzielnikiem i przelicz w programie.'],
      ['tip', 'Dokładność pomiaru zależy od napięcia odniesienia. Przy zasilaniu z USB „5 V” bywa 4,7–5,1 V i o tyle samo procent przesuną się wyniki. Do dokładniejszych pomiarów jest wewnętrzne odniesienie 1,1 V (<code>analogReference(INTERNAL)</code>) albo zewnętrzne na pinie AREF.'],
      ['g', ['adc']],
      ['lab', 'lab-adc'],
    ],
  },
  {
    id: 'komunikacja', title: 'UART, I²C i SPI', lead: 'Trzy sposoby, w jakie mikrokontroler rozmawia z czujnikami, wyświetlaczami i komputerem.',
    body: [
      ['table', { head: ['', 'UART', 'I²C', 'SPI'], rows: [
        ['Linie', 'TX, RX (+ masa)', 'SDA, SCL (+ masa)', 'MOSI, MISO, SCK, CS'],
        ['Na Uno', 'piny 0 (RX), 1 (TX)', 'A4 (SDA), A5 (SCL)', '11, 12, 13, CS np. 10'],
        ['Urządzenia', 'dwa (punkt–punkt)', 'wiele, każde ma adres 7-bitowy', 'wiele, każde ma osobną linię CS'],
        ['Zegar', 'brak — obie strony znają prędkość', 'wspólny, zwykle 100 lub 400 kHz', 'wspólny, nawet kilkanaście MHz'],
        ['Typowo', 'komputer, GPS, moduły Bluetooth', 'czujniki, małe wyświetlacze OLED', 'karty SD, szybkie wyświetlacze'],
      ] }],
      ['defs', [
        ['UART', 'TX → RX krzyżowo', 'Nadajnik jednej strony łączy się z odbiornikiem drugiej. Bez wspólnej masy nie zadziała. Ramka 8N1: bit startu, 8 bitów danych, bit stopu — 10 bitów na bajt.'],
        ['I²C', 'pull-upy na SDA i SCL', 'Linie są typu „otwarty dren”: urządzenia tylko ściągają je do zera, a do stanu wysokiego podciągają rezystory (typowo 4,7 kΩ). Wiele modułów ma je już na płytce.'],
        ['SPI', 'CS aktywny niskim stanem', 'Mikrokontroler wybiera urządzenie, ustawiając jego CS w stan niski. Transmisja w obie strony jednocześnie.'],
      ]],
      ['code', { title: 'Skaner magistrali I²C', sim: UNO, code: `#include <Wire.h>

void setup() {
  Serial.begin(9600);
  Wire.begin();
  for (byte adres = 1; adres < 127; adres++) {
    Wire.beginTransmission(adres);
    if (Wire.endTransmission() == 0) {      // 0 = urządzenie odpowiedziało
      Serial.print("Znaleziono urządzenie: 0x");
      if (adres < 16) Serial.print('0');
      Serial.println(adres, HEX);
    }
  }
  Serial.println("Koniec skanowania");
}

void loop() {}` }],
      ['p', 'W Wokwi dodaj np. wyświetlacz SSD1306 (I²C) i połącz SDA z A4, SCL z A5 — skaner powinien znaleźć adres 0x3C.'],
      ['g', ['uart']],
      ['quiz', { id: 'q3-uart', q: 'Łączysz Arduino z modułem przez UART. Jak łączysz linie?', o: ['TX z TX, RX z RX', 'TX z RX, RX z TX i wspólna masa', 'Wystarczy jeden przewód TX'], c: 1, why: 'To, co jedna strona nadaje (TX), druga musi odbierać (RX). Napięcia są mierzone względem masy, więc masa musi być wspólna.' }],
    ],
  },
  {
    id: 'poziomy-logiczne', title: '3,3 V i 5 V w jednym układzie', lead: 'Jak nie spalić ESP32, podłączając go do Arduino albo modułu 5 V.',
    body: [
      ['p', 'Coraz więcej układów (ESP32, Raspberry Pi Pico, wiele czujników) pracuje przy <b>3,3 V</b>. Ich wejścia <b>nie są przystosowane do 5 V</b> — Espressif nie dopuszcza 5 V na pinach ESP32, a długotrwałe przekraczanie może uszkodzić układ.'],
      ['defs', [
        ['3,3 V → 5 V', 'zwykle działa', 'Uno uznaje za HIGH napięcie od 3 V, więc 3,3 V z ESP32 wystarczy — choć margines jest niewielki.'],
        ['5 V → 3,3 V', 'potrzebne obniżenie', 'Do jednokierunkowej linii (np. TX z Arduino do RX ESP32) wystarczy dzielnik, np. 1 kΩ i 2 kΩ: 5 V · 2/3 = 3,33 V. Do linii dwukierunkowych (I²C) użyj konwertera poziomów z tranzystorami MOSFET (popularne moduły z BSS138).'],
      ]],
      ['tip', 'Sprawdź, czym zasilasz moduł czujnika. Moduł zasilany z 5 V często ma pull-upy I²C do 5 V — wtedy linie SDA/SCL podłączone do ESP32 dostają 5 V, choć „przecież to tylko czujnik”.'],
      ['g', ['dzielnik']],
      ['quiz', { id: 'q3-lvl', q: 'TX Arduino Uno (5 V) do RX ESP32. Jak?', o: ['Bezpośrednio', 'Przez dzielnik, który daje ok. 3,3 V', 'Przez diodę LED'], c: 1, why: 'RX ESP32 nie może dostać 5 V. Jednokierunkowa linia — wystarczy dzielnik.' }],
    ],
  },
  {
    id: 'esp32-ble', title: 'ESP32, BLE i aplikacja we Flutterze', lead: 'Mikrokontroler z Bluetooth Low Energy wysyła pomiary do Twojej aplikacji mobilnej.',
    body: [
      ['p', 'ESP32 (np. moduł ESP32-WROOM-32 na płytce DevKit) ma dwa rdzenie do 240 MHz, Wi-Fi i Bluetooth, logikę <b>3,3 V</b> i ADC 12-bitowy (0–4095). Programujesz go w tym samym Arduino IDE po doinstalowaniu obsługi płytek ESP32.'],
      ['defs', [
        ['Piny tylko wejściowe', 'GPIO 34–39', 'Bez wyjścia i bez wewnętrznych pull-upów — dobre na wejścia analogowe.'],
        ['Piny konfiguracyjne', 'GPIO 0, 2, 12, 15', 'Ich stan przy starcie decyduje o trybie uruchomienia. Nie podłączaj do nich niczego, co wymusza stan przy włączeniu, dopóki nie wiesz, co robisz.'],
        ['ADC2 a Wi-Fi', 'używaj ADC1 (GPIO 32–39)', 'Gdy działa Wi-Fi, przetwornik ADC2 jest zajęty. ADC ESP32 jest też wyraźnie nieliniowy przy krańcach zakresu.'],
      ]],
      ['h', 'BLE w pigułce'],
      ['p', 'ESP32 działa jako <b>serwer GATT</b> (peryferium), telefon jako klient (central). Dane są uporządkowane w <b>usługi</b> (service), a te w <b>charakterystyki</b> (characteristic) — każda ma swój UUID i właściwości: READ (odczyt), WRITE (zapis), NOTIFY (urządzenie samo wysyła zmiany). Do pomiarów najwygodniejsze jest NOTIFY.'],
      ['code', { title: 'ESP32: wysyłanie odczytu ADC przez BLE (notify)', sim: null, code: `#include <BLEDevice.h>
#include <BLEServer.h>
#include <BLE2902.h>

#define SERVICE_UUID "4fafc201-1fb5-459e-8fcc-c5c9c331914b"
#define CHAR_UUID    "beb5483e-36e1-4688-b7f5-ea07361b26a8"

BLECharacteristic *ch;
bool polaczony = false;

class Zdarzenia : public BLEServerCallbacks {
  void onConnect(BLEServer *s) { polaczony = true; }
  void onDisconnect(BLEServer *s) { polaczony = false; s->startAdvertising(); }
};

void setup() {
  BLEDevice::init("ESP32-czujnik");
  BLEServer *serwer = BLEDevice::createServer();
  serwer->setCallbacks(new Zdarzenia());
  BLEService *usluga = serwer->createService(SERVICE_UUID);
  ch = usluga->createCharacteristic(CHAR_UUID,
         BLECharacteristic::PROPERTY_READ | BLECharacteristic::PROPERTY_NOTIFY);
  ch->addDescriptor(new BLE2902());   // pozwala klientowi włączyć powiadomienia
  usluga->start();
  BLEAdvertising *rek = BLEDevice::getAdvertising();
  rek->addServiceUUID(SERVICE_UUID);
  rek->setScanResponse(true);         // nazwa trafi do odpowiedzi na skanowanie
  BLEDevice::startAdvertising();
}

void loop() {
  if (polaczony) {
    int surowy = analogRead(34);      // GPIO34: ADC1, tylko wejście
    String tekst = String(surowy);
    ch->setValue(tekst.c_str());
    ch->notify();
  }
  delay(500);
}` }],
      ['p', 'Kod używa biblioteki BLE wbudowanej w rdzeń Arduino-ESP32 (wersje 2.x i 3.x). Jeśli w najnowszej wersji kompilator zgłosi, że <code>BLE2902</code> jest przestarzały, sprawdź przykład <i>BLE_notify</i> z menu Plik → Przykłady — API bywa tam poprawiane. Wokwi symuluje ESP32, ale <b>nie symuluje Bluetooth</b>: ten przykład sprawdzisz tylko na prawdziwej płytce.'],
      ['code', { title: 'Flutter: odbiór powiadomień (pakiet flutter_blue_plus)', sim: null, lang: 'dart', code: `import 'package:flutter_blue_plus/flutter_blue_plus.dart';

final uslugaId = Guid('4fafc201-1fb5-459e-8fcc-c5c9c331914b');
final charId   = Guid('beb5483e-36e1-4688-b7f5-ea07361b26a8');

Future<void> polacz(void Function(String) naPomiar) async {
  final sub = FlutterBluePlus.onScanResults.listen((wyniki) async {
    if (wyniki.isEmpty) return;
    await FlutterBluePlus.stopScan();
    final urz = wyniki.last.device;
    await urz.connect();
    final uslugi = await urz.discoverServices();
    final c = uslugi
        .firstWhere((s) => s.uuid == uslugaId)
        .characteristics
        .firstWhere((c) => c.uuid == charId);
    c.onValueReceived.listen((bajty) => naPomiar(String.fromCharCodes(bajty)));
    await c.setNotifyValue(true);
  });
  FlutterBluePlus.cancelWhenScanComplete(sub);
  await FlutterBluePlus.startScan(
      withServices: [uslugaId], timeout: const Duration(seconds: 10));
}` }],
      ['tip', 'Na iOS dodaj do <code>Info.plist</code> klucz <code>NSBluetoothAlwaysUsageDescription</code> z opisem, po co aplikacji Bluetooth — bez niego aplikacja zostanie zamknięta przy pierwszym użyciu BLE. API flutter_blue_plus zmieniało się między wersjami; powyższy kod odpowiada serii 1.3x — przy innej wersji porównaj z README pakietu.'],
      ['quiz', { id: 'q3-notify', q: 'ESP32 co pół sekundy mierzy temperaturę. Która właściwość charakterystyki pozwoli telefonowi dostawać pomiary bez ciągłego pytania?', o: ['WRITE', 'NOTIFY', 'Żadna — telefon musi czytać co chwilę'], c: 1, why: 'Przy NOTIFY serwer sam wysyła nową wartość do klienta, który włączył powiadomienia.' }],
    ],
  },
];
