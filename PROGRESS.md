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

## Następna sesja
- Spójny wygląd wnętrz szuflad (Finanse, Żywienie, Zadania, Książki: ściany tekstu i małe pola dotyku).
- Treść posiłku na karcie TERAZ (produkty i makro z planu posiłków).
- Nadrabianie rytmu: zaległa sesja przesuwa się na kolejny wolny slot w tygodniu.
- Nawyki: większe pola dotyku i odhaczanie całej karty.
