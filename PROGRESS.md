# MasterPlan → JARVIS — postęp przebudowy

Ostatnia aktualizacja: 03.12.2026 (sesja nocna)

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
