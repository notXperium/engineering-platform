# Messwerte v0.1a

Eine Zeile je Arbeitspaket, eingetragen beim Zusammenführen, ergänzt, wenn später ein Fehler auf das Paket zurückgeht. Was die Spalten bedeuten: `docs/arbeitsweise/README.md`, Abschnitt 14.1. Was sich nicht messen lässt, steht als „nicht messbar“ mit Grund da. Eine Schätzung steht nur mit dem Wort „geschätzt“ und ihrer Grundlage da.

| AP | Besetzung | Gleichzeitig | Arbeitszeit | Tokens Bauen | Tokens Prüfen | Tokens Manager | Runden | Befunde muss / sollte, davon Architektur | Später gefunden | Konflikte | Nutzungsgrenze (Zahl, verlorene Zeit) | Testlauf | GitHub (Minuten, US-Dollar) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 Fundament | ein Bau-Agent (Opus 5.6, `high`), ein Prüf-Agent (Fable 5.2, `high`) | 1 | 2 h 02 min (20:59 bis 23:01 UTC; davon Bauen 41 min, Korrekturen 17 und 13 min, Prüfen 20, 13 und 5 min) | 498.738 (nach dem Bau 366.126, nach Runde 1 472.557) | 367.713 (erste Prüfung 234.722, nach der ersten Nachprüfung 333.372) | – | 2 | 6 / 20, davon Architektur 0 (erste Prüfung 5 / 14, Nachprüfung 1 / 6, zweite Nachprüfung 0 / 0) | – | 0 | 0, 0 min | 25,9 s (247 Tests, `9a862ab`), 24,9 s (309 Tests, `05a38b1`) | 28 Läufe mit Proben und drei Bauten der Testversion: Linux 37, Windows 22, macOS 24 min; 1,93 US-Dollar zu Privatpreisen, berechnet 0 |
| 2 Kern: Modell | ein Bau-Agent (Opus 5.6, `high`), ein Prüf-Agent (Fable 5.2, `high`) | 1 | 1 h 19 min (21.12., 23:04 bis 22.12., 00:23 UTC; davon Bauen 36 min, Korrektur 13 min, Prüfen 14 und 7 min) | 466.695 (nach dem Bau 370.896, nach Runde 1 461.614) | 372.407 (erste Prüfung 283.940) | – | 1 | 3 / 7, davon Architektur 0 (erste Prüfung 3 / 6, Nachprüfung 0 / 1) | – | 0 | 0, 0 min | 36,6 s (531 Tests, `a7f463c`), 32,9 s (579 Tests, `c35ece3`) | 18 Läufe: Linux 25, Windows 11, macOS 9 min; 0,82 US-Dollar zu Privatpreisen, berechnet 0 (Unterschied zum Stand nach AP1) |
| 3 Kern: Befehle | ein Bau-Agent (Opus 5.6, `xhigh`), ein Prüf-Agent (Fable 5.2, `high`) | 2 (AP3 und AP5) | 2 h 04 min (22.12., 00:26 bis 02:30 UTC; davon Bauen 53 min, Korrektur 27 min, Prüfen 21 und 14 min) | 702.794 (nach dem Bau 604.918) | 361.878 (erste Prüfung 274.003) | – | 1 | 1 / 9, davon Architektur 0 (erste Prüfung 1 / 6, Nachprüfung 0 / 3) | – | 0 | 0, 0 min | 55,0 s (883 Tests, `b8d8d9b`), 55,4 s (913 Tests, `941ab82`), beide mit dem Bau-Agenten von AP5 daneben | mit AP5 zusammen bis 02:33 UTC: 38 Läufe, Linux 59, Windows 41, macOS 71 min; 5,16 US-Dollar zu Privatpreisen, berechnet 0. Getrennt nach Paket nicht gemessen: das Skript rechnet nur den Monat |
| 4 Module | ein Bau-Agent (Opus 5.6, `high`), ein Prüf-Agent (Fable 5.2, `high`) | 2 bis 3 (AP4 und AP6a im Bau, AP5 in Runde 1) | 1 h 25 min (22.12., 02:34 bis 03:59 UTC; davon Bauen 27 min, Korrektur 23 min, Prüfen 17 und 9 min) | 471.091 (nach dem Bau 400.800) | 358.136 (erste Prüfung 298.045) | – | 1 | 1 / 6, davon Architektur 0 (erste Prüfung 1 / 4, Nachprüfung 0 / 2; drei der „sollte“ betreffen andere Pakete) | – | 0 | 0, 0 min | 128,6 s (1.210 Tests, `82cf1f0`), 82,9 s (1.255 Tests, `e4606ac`), 152,9 s (Stufen-Zweig `89c6a12`), alle unter Last | mit AP5 Runde 1 und AP6a zusammen seit 02:33 UTC: 40 Läufe, Linux 66, Windows 50, macOS 40 min; 3,38 US-Dollar zu Privatpreisen, berechnet 0 |

## Änderungen der Besetzung

- 22.12., 03:05 UTC: höchstens drei Bau-Agenten zugleich statt vier. Grund: Zeichen 2 (`docs/arbeitsweise/README.md`, Abschnitt 7.1): `pnpm test` dauerte bei der Eingangskontrolle von AP4 128,6 s, der letzte Lauf mit einem Bau-Agenten daneben 52,5 s. Einschränkung: Die beiden Läufe haben verschieden viele Tests (1.210 und 913), und neben dem langsamen Lauf liefen auch ein Prüf-Agent und eine zweite Kontrolle der Leitung.

Hinweis zu den Tokens: Die Sitzung nennt zu jedem Agenten eine Zahl, die bei einer Fortsetzung weiterzählt. Eingetragen ist der letzte Stand; die Zwischenstände stehen in Klammern.

## Vergleichsläufe

Dauer eines vollen `pnpm test` auf dem Prüfstand, allein und in einer Besetzung (`docs/arbeitsweise/README.md`, Abschnitt 7.1, Zeichen 2).

| Datum | Commit | Besetzung | Dauer |
| --- | --- | --- | --- |
| 21.12. | `9a862ab` (247 Tests) | allein, kein Bau-Agent lief | 25,9 s |
| 21.12. | `1d348d3` (309 Tests, Stufen-Zweig) | allein, kein Bau-Agent lief | 28,6 s |
| 22.12. | `eeb16eb` (579 Tests, Stufen-Zweig) | allein, kein Bau-Agent lief | 32,9 s |
| 22.12. | `b8d8d9b` (883 Tests, AP3) | ein Bau-Agent (AP5, `xhigh`) arbeitete daneben | 55,0 s |
| 22.12. | `13a6f91` (832 Tests, AP5) | ein Prüf-Agent (AP3) arbeitete daneben | 60,4 s |
| 22.12. | `766c753` (913 Tests, Stufen-Zweig) | ein Bau-Agent (AP5, `xhigh`) arbeitete daneben | 52,5 s |
| 22.12. | `9418383` (2.313 Tests, AP6a) | zwei Bau-Agenten (AP4, AP5) arbeiteten daneben | 68,9 s |
| 22.12. | `82cf1f0` (1.210 Tests, AP4) | ein Bau-Agent (AP5), ein Prüf-Agent (AP6a) und die Kontrolle der Leitung für AP6a liefen daneben | 128,6 s |
| 22.12. | `efb1b80` (1.245 Tests, AP5 Runde 1) | zwei Bau-Agenten (AP4, AP6a, beide Runde 1) arbeiteten daneben | 132,1 s |
| 22.12. | `e4606ac` (1.255 Tests, AP4 Runde 1) | ein Bau-Agent (AP6a) und ein Prüf-Agent (AP5) arbeiteten daneben | 82,9 s |
| 22.12. | `cc3c600` (2.556 Tests, AP6a Runde 1) | kein Bau-Agent, drei Prüf-Agenten (AP5, AP4, AP6a) arbeiteten daneben | 174,2 s |
| 22.12. | `89c6a12` (1.255 Tests, Stufen-Zweig mit AP4) | zwei Bau-Agenten (AP5, AP6a, beide Runde 2) und anfangs zwei Prüf-Agenten arbeiteten daneben | 152,9 s |
