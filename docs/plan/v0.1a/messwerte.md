# Messwerte v0.1a

Eine Zeile je Arbeitspaket, eingetragen beim Zusammenführen, ergänzt, wenn später ein Fehler auf das Paket zurückgeht. Was die Spalten bedeuten: `docs/arbeitsweise/README.md`, Abschnitt 14.1. Was sich nicht messen lässt, steht als „nicht messbar“ mit Grund da. Eine Schätzung steht nur mit dem Wort „geschätzt“ und ihrer Grundlage da.

| AP | Besetzung | Gleichzeitig | Arbeitszeit | Tokens Bauen | Tokens Prüfen | Tokens Manager | Runden | Befunde muss / sollte, davon Architektur | Später gefunden | Konflikte | Nutzungsgrenze (Zahl, verlorene Zeit) | Testlauf | GitHub (Minuten, US-Dollar) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 Fundament | ein Bau-Agent (Opus 5.6, `high`), ein Prüf-Agent (Fable 5.2, `high`) | 1 | 2 h 02 min (20:59 bis 23:01 UTC; davon Bauen 41 min, Korrekturen 17 und 13 min, Prüfen 20, 13 und 5 min) | 498.738 (nach dem Bau 366.126, nach Runde 1 472.557) | 367.713 (erste Prüfung 234.722, nach der ersten Nachprüfung 333.372) | – | 2 | 6 / 20, davon Architektur 0 (erste Prüfung 5 / 14, Nachprüfung 1 / 6, zweite Nachprüfung 0 / 0) | – | 0 | 0, 0 min | 25,9 s (247 Tests, `9a862ab`), 24,9 s (309 Tests, `05a38b1`) | 28 Läufe mit Proben und drei Bauten der Testversion: Linux 37, Windows 22, macOS 24 min; 1,93 US-Dollar zu Privatpreisen, berechnet 0 |

## Änderungen der Besetzung

Noch keine.

Hinweis zu den Tokens: Die Sitzung nennt zu jedem Agenten eine Zahl, die bei einer Fortsetzung weiterzählt. Eingetragen ist der letzte Stand; die Zwischenstände stehen in Klammern.

## Vergleichsläufe

Dauer eines vollen `pnpm test` auf dem Prüfstand, allein und in einer Besetzung (`docs/arbeitsweise/README.md`, Abschnitt 7.1, Zeichen 2).

| Datum | Commit | Besetzung | Dauer |
| --- | --- | --- | --- |
| 21.12. | `9a862ab` (247 Tests) | allein, kein Bau-Agent lief | 25,9 s |
| 21.12. | `1d348d3` (309 Tests, Stufen-Zweig) | allein, kein Bau-Agent lief | 28,6 s |
