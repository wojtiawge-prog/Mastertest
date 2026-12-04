# MasterPlan → JARVIS — postęp przebudowy

Ostatnia aktualizacja: 03.12.2026 (sesja dzienna: Plan dnia = pilot)

## Zasady
- Nowa wersja powstaje w `next/` (obok produkcji). Główny adres bez zmian, dopóki `next/` nie przejdzie testów.
- Klucze mp_state bez zmian nazw; tylko nowe klucze: `mp_life_v1` (Historia życia), `mp_jarvis_v1` (pamięć JARVIS-a, odprawy, wybrany ekspert).
- Kopia danych: prywatny schemat `mp_backup` (tabela z datą 20261203), niewystawiony przez API.

## Fazy
- [x] Faza 0 — audyt kodu i danych, kopia w `mp_backup`.
- [x] Faza 1 — design system: istniejące tokeny (Inter, ciemny motyw) + akcent JARVIS (`--jv`), komponenty `jv-*`, prefers-reduced-motion.
- [x] Faza 2 — nawigacja: JARVIS / Plan / Ciało / Kasa / Głowa / Historia (+ Dodaj). Ekran startowy = JARVIS.
- [~] Faza 3 — sekcje: Trading przeniesiony do Kasy, „Dziś” → Plan › Wynik dnia. Pozostałe ekrany bez przebudowy wizualnej.
- [x] Faza 4 — JARVIS AI: persona mentora, 5 ekspertów (Dietetyk, Trader, Finansista, Mowa i charyzma, Spokój i wizualizacja), pamięć faktów synchronizowana do `mp_jarvis_v1`, odprawa LOCK IN i wieczorne rozliczenie (klucz AI jak dotąd — tylko na urządzeniu).
- [x] Faza 5 — Historia życia: oś tygodnie/miesiące/lata z danych, kamienie milowe, rozdziały, zdanie dnia, zdjęcia (IndexedDB, tylko na urządzeniu), rozdziały pisane przez JARVIS-a.
- [x] Faza 6 — promocja: JARVIS na głównym adresie (v125), poprzednia wersja w `old/`.
- [ ] Faza 7 — prawdziwy redesign wizualny (układ ekranów, nie tylko karty).

## Co dalej
1. Redesign układu ekranów (Plan, Finanse, Trening, Żywienie, Rozwój).
2. Przebudowa wizualna ekranów Ciało / Kasa / Głowa na komponenty `jv-*`.
3. Klucz AI po stronie serwera (Supabase Edge Function + Secret) zamiast klucza w przeglądarce.
4. Czat głosowy — dopiero po teście Web Speech API w Safari na iOS 18.

## Sesja dzienna 03.12 — Plan dnia jako pilot
Decyzje: pasek Dziś · Plan · Treningi · Kasa · Szuflada; Treningi = siłownia, Wim Hof/spokój, mentalność, wytrzymałość, charyzma i głos, czytanie; rytm tygodnia automatyczny (realny zestaw); oś pionowa; Zrobione = 1 stuknięcie + opcjonalna notatka; wdrożenie od razu na główny adres (poprzednia wersja w old/).
- [x] v127 Krok 1: karta TERAZ (stuknięcie wiersza), kwadrat 44 px odhacza bez otwierania, linia „teraz”, bieżący blok podświetlony, zrobione zwinięte, posiłek = 3 wyraźne przyciski, notatki w nowym polu `tn` dnia, naprawa przycisku „Wstałem” (pora snu po północy zapisana jako >1440).
- [x] v128 Krok 2: ekran Dziś (start): karta TERAZ/Następne/Zaległe, Otwórz + Zrobione, 3 KPI (bloki do wygranej, kcal, na dziś do wydania), chipy rytmu tygodnia, przycisk + (wydatek i posiłek otwierają formularz od razu, zadanie, zakup, Wstałem, trening).
- [x] v128 Krok 3: pasek Dziś · Plan · Treningi · Kasa · Szuflada; Treningi z licznikami i edycją „ile w tygodniu” (pole `rytm` w profilu); Szuflada z wyszukiwarką; rytm tygodnia wstawiany do planu jako bloki `ry_*` (rt.b, edycja godzin jak inne bloki); stary FAB „Dodaj” usunięty.
- [x] v129 Krok 4: Plan dnia = sama oś (3821 → 1725 px), karty wynik/cel/forma/nawyki/dziennik pod „Więcej o dniu” (logika bez zmian); podzakładki 44 px + podpowiedź przewijania; przycisk powrotu → Szuflada. Testy: 77 ekranów (390 i 1440 px), 0 błędów JS, brak poziomego przewijania; edycja godzin z karty TERAZ działa.

- [x] v130 Pobudka i jedzenie: faktyczna pobudka z dziennika snu liczy plan (sleepPlan), nic nie wisi przed pobudką (bloki i zadania z godziną idą za nią w pełnej długości), przespany czas zabierają przyjemności (spacer, czas z Karoliną) z notką „Kara za zaspanie”; jedzenie: 2 h po wstaniu i 2 h przed snem nic, poza ranką pierwszy posiłek po deep worku; nagłówek: wczorajszy sen z dziennika, dzisiejszy jako plan; spacery w szablonach 20 min.

- [x] v131 Szybszy start: własny moduł icons.js (48 ikon, 3,8 KB gzip zamiast lucide-react 176 KB), modulepreload app.js/icons.js/React, service worker: sieć maks. 1,5 s, potem pamięć (odświeżanie w tle). Fast 3G + CPU 4×: pierwsze wejście 5,6 → 4,7 s.

- [x] v132 Pola dotyku: Nawyki i suple — cały wiersz odhacza; Zadania — kwadrat i gwiazdka 44 px; Siłownia — presety przerwy 44 px, serie 48 px, przyciski timera 48×44, „Zapisz serie” 44 px; Książki — +/−/pole stron/Koniec/dodaj 44 px, usuwanie z potwierdzeniem; Żywienie — pola ilości 44 px i 16 px (bez zoomu iOS); przycisk powrotu i chipy rytmu 44 px. Małe pola: Książki 121→0, Zadania 113→6, Siłownia 50→7, Nawyki 12→3.

- [x] v133 Telefon i laptop: Supabase Edge Function `mp-push` (kod w supabase/functions/mp-push) + pg_cron co minutę. Tabele mp_push_subs / mp_push_queue / mp_cal / mp_push_keys (RLS bez polityk, tylko service_role). Klucze VAPID i sekret crona generowane i trzymane wyłącznie w bazie. Aplikacja: Szuflada › Telefon i laptop (instalacja, Włącz powiadomienia, test, kalendarz .ics, prywatny link alarmów dla automatyzacji MP Alarmy, skróty), baner na Dziś, harmonogram (5 min przed blokiem, „kop” 10 min po nieodhaczonym) wysyłany po każdej zmianie planu, push końca przerwy (odliczany na serwerze), stuknięcie w powiadomienie otwiera kartę TERAZ, Alt+1..5 na laptopie.

- [x] v134 Własny pasek: katalog kategorii (Dziś, Plan, Ciało, Treningi, Kasa, Biznes, Nawyki), wybór i kolejność w Szuflada › Ułóż pasek (pole `nav` w profilu, maks. 5 + Szuflada). Domyślnie wraca Ciało (Jedzenie: ile kcal zostało + szybkie dodanie, Sen, Pomiary, Wygląd, Testosteron, Zasady diety). Żywienie otwiera się na Jedzeniu.

- [x] v135 Ochrona przed nadpisaniem przez uśpione karty: 03.12 o 22:18 karta Safari z danymi sprzed 16:00 po stuknięciu nadpisała dzień (przywrócone ręcznie z kopii w mp_backup.mp_state_20261203c + znanych zapisów). Teraz: znacznik `mp_rev` w localStorage — karta wracająca z tła, gdy inna zapisała dane, przeładowuje się przed zapisem; scalanie bez znanej bazy oddaje spory chmurze. Do zrobienia za zgodą: wyzwalacz historii zmian mp_state (mp_backup.mp_state_history).

## Sprint stron 04–23.12 (v136)
- [x] Tryb sprintu (`profile.sprint`, tylko nowe pole): w dniach 04–23.12 bloki deep / marketing / trading / nauka / strategia / sprzedaż mają treść pod strony WWW (demo → kontakt → follow-up → lejek → rozmowa); stare tytuły z planowania przed sprintem ustępują, tytuły o stronach zostają. SkupOS w grudniu na pauzie (bloki sk2/mid ukryte w sprincie), pilotaż przesunięty na 11.01.2027.
- [x] Karta TERAZ dla bloków sprintu: kroki, cel i dni do końca.
- [x] Karta „Sprint” na Dziś: euro / cel, pasek, kontakty dziś vs cel (10 w dzień pracy, 25 w wolny), +1 kontakt / +1 rozmowa / zaliczka, kopiowanie wiadomości do firm, cennik.
- Test: data podstawiona na 04.12, 79 ekranów, 0 błędów JS.

## Następna sesja
- Wydajność dalej: timer przerwy poza App (rerender 2×/s), zapisy przez debounce zamiast useLayoutEffect, cache lsJSON/sleepPlan/shiftOfDate, synchronizacja co 3–5 min, wspólny zegar minutowy, lazy import rzadkich ekranów.
- Pola dotyku: Nawyki (cały wiersz), Zadania (44 px, filtr Dziś), Siłownia (timer/serie), Książki (Cofnij przy usuwaniu), Żywienie (pola 44 px), min. font 12 px.
- Spójny wygląd wnętrz szuflad (Finanse, Żywienie, Zadania, Książki: ściany tekstu i małe pola dotyku).
- Treść posiłku na karcie TERAZ (produkty i makro z planu posiłków).
- Nadrabianie rytmu: zaległa sesja przesuwa się na kolejny wolny slot w tygodniu.
- Nawyki: większe pola dotyku i odhaczanie całej karty.
