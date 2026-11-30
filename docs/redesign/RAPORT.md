# MasterPlan — redesign v2 (30.11.2026)

## Co zrobione
- **Kolory i typografia (jedno źródło prawdy: zmienne CSS w `.mp-root`)**: tło #0A0F0D, karty #121A16 / #18221D, szmaragd #10B981 jako primary, złoto #D4A537 (`--prize`) tylko na serię i rekordy, czerwień #EF4444, bursztyn #F59E0B, akcenty modułów (`--sleep`, `--train`, `--food`, `--biz`, `--mind`). Inter z cyframi tabularnymi, nagłówki semibold/700.
- **Nawigacja 5 sekcji**: Dziś · Plan · Ciało · Biznes · Głowa + centralny przycisk „+” (szybkie dodanie: posiłek, trening, notatka, raport dnia). Sekcje z kilkoma ekranami mają podzakładki (pigułki) u góry.
  - Plan: Plan dnia, Kalendarz, Zadania · Ciało: Trening, Żywienie, Sen · Biznes: BiznesPlan, Finanse, Trading · Głowa: Nawyki, Druga Głowa, Odporność, Medytacja · Rozwój (6. sekcja, od v117): Rozwój, Ścieżka, Książki, Charyzma, Głos i postawa.
  - Pozostałe ekrany (Generator zmian, Alarmy, Książki, Odporność, Przegląd tygodnia…) — jak dotąd przez Rozwój, a teraz też przez **Ctrl+K**.
- **Desktop**: boczne menu z podświetleniem aktywnej sekcji, przycisk „Dodaj”, wyszukiwarka Ctrl+K.
- **Dziś (nowy ekran)**: pierścień „wynik dnia” (% odhaczonego planu, licznik animowany), seria dni z planem ≥ 80% na złoto (od „świeżego startu”, rekord serii = złoty glow), typ zmiany, karta „Teraz / Następne” z odliczaniem i przyciskiem „Zrobione” (odhacza zadanie / blok / posiłek, wibracja, pierścień rośnie), czerwony pasek „X po czasie”, 3 mini-KPI: Sen, Trening, Makro.
- **Plan**: dotychczasowy pulpit 1:1 (oś czasu dnia, raport, dziennik, waga, ustawienia) — wszystkie funkcje zostały.
- **Sen (nowy ekran)**: ostatni sen + trend vs średnia 7 dni, pobudka plan vs fakt, słupki 7 nocy, dziennik snu (ten sam zapis co w Diecie), nienegocjowalne pory snu.
- Bottom sheet „Szybko dodaj”, `prefers-reduced-motion` respektowane, przyciski ≥ 44–48 px, safe-area iOS.

## Etap 2 (30.11 wieczór)
- Wszystkie kategorie z poprzedniej wersji widoczne jako podzakładki sekcji (Plan: +Zmiany, Alarmy, Przegląd tygodnia · Ciało: +Zdrowie, Looksmax, Testosteron · Biznes: +SaaS, Cel, Brama wyjścia, Narzędzia AI · Głowa: +Odporność, Medytacja, Charyzma, Głos i postawa, Książki, Ścieżka).
- Ekran blokady `?blokada=1`: pełny ekran z rzeczami po czasie, „Zrobione” przy każdej, „Odkładam” zapisuje się w dniu (`blk`) i trafia do raportu.

## Bezpieczeństwo danych
- Zero zmian kluczy localStorage, struktur zapisu i synchronizacji. Nowe ekrany czytają i zapisują te same pola (`mp_daily_v4.*.rt.b`, `mplan`, `mp_tasks_v1`).

## Kontrola jakości
- Walidacja 3 warstw: esbuild (składnia) → TypeScript `--jsx preserve` (bez błędów) → wykonanie modułu ES ze stubami (`planScore`, `dayItems`, `sectionOf` na danych z 30.11).
- Playwright: wszystkie 29 ekranów × 390 px i 1440 px — 0 błędów JS, 0 poziomego przewijania.
- Scenariusz: Dziś → „Zrobione” (wynik 43% → 50%, zapis `rt.b.train`) → Szybko dodaj → Raport dnia → Ciało/Sen → Żywienie → Ctrl+K „trad” → Trading.
- Zrzuty przed/po: `docs/redesign/zrzuty/` (`before_*` / `final_*`, m = telefon, d = laptop).

## Decyzje podjęte samodzielnie
- „Wynik dnia” = % punktów planu dnia odhaczonych (zadania, bloki, posiłki, rutyny). „Forma dnia” (nawyki/sen/dieta/trening) została w Planie.
- Seria = dni z rzędu z wynikiem ≥ 80%, liczona od „świeżego startu” (27.11).
- Kolor `--gold` w starych ekranach przemapowany na szmaragd (akcje), prawdziwe złoto tylko jako `--prize`.
- Emoji w tytułach zadań to Twoje dane — nie kasowałem ich; na ekranie Dziś są ukrywane w wyświetlaniu.

## Znane problemy / następny krok
- Oś czasu w Planie ma jeszcze stary układ (checkboxy) — kolejny krok: karty „teraz / następne / zrobione”.
- Raport dnia nadal z polami tekstowymi — kolejny krok: chipy/suwaki + odpowiedź Drugiej Głowy jako karta.
- Trening (PR na złoto, wykres e1RM), Żywienie (pierścienie makro) i BiznesPlan — na razie tylko nowe kolory.
- Stała drzemka 15:30–17:00 przed nocką nie daje się pominąć (świeci kolizją).

## TOP 10 do sprawdzenia na iPhonie
1. Dolny pasek i „+” nad paskiem gestów (safe-area).
2. „Zrobione” na Dziś — wibracja i wzrost pierścienia.
3. Odliczanie „za X min / zostało X min” po kilku minutach.
4. Podzakładki w Ciało/Biznes/Głowa — przewijanie w poziomie.
5. Szybko dodaj → Raport dnia → zapis po północy trafia na właściwy dzień.
6. Sen: wpis pobudki i wagi zapisuje się tak samo jak w Diecie.
7. Czytelność w słońcu (kontrast szarych napisów).
8. Ikona i pasek statusu (ciemne tło #0A0F0D).
9. Synchronizacja z laptopem po odhaczeniu na telefonie.
10. Płynność przejść między sekcjami.

## Jak cofnąć
`git checkout pre-redesign` (gałąź z dokładnym stanem sprzed redesignu, v113) albo `git revert` commitu scalenia na `main`.
