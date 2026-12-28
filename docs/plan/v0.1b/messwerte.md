# Messwerte v0.1b

Eine Zeile je Arbeitspaket, eingetragen beim Zusammenführen, ergänzt, wenn später ein Fehler auf das Paket zurückgeht. Was die Spalten bedeuten: `docs/arbeitsweise/README.md`, Abschnitt 14.1. Was sich nicht messen lässt, steht als „nicht messbar“ mit Grund da. Eine Schätzung steht nur mit dem Wort „geschätzt“ und ihrer Grundlage da. Der Zähler der Tokens je Agent zählt nach einer Zusammenfassung beim Agenten oder einem Neustart neu; deshalb steht der Zählerstand bei jeder Meldung eines Agenten da, und die Summe gilt als „mindestens“ (`docs/arbeitsweise/README.md`, Abschnitt 16).

| AP | Besetzung | Gleichzeitig | Arbeitszeit | Tokens Bauen | Tokens Prüfen | Tokens Manager | Runden | Befunde muss / sollte, davon Architektur | Später gefunden | Konflikte | Nutzungsgrenze (Zahl, verlorene Zeit) | Testlauf | GitHub (Minuten, US-Dollar) |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |

## Schritt 0 (kein Arbeitspaket, zur Einordnung)

| Agent | Aufgabe | Tokens (Zählerstand bei der Meldung) | Dauer |
| --- | --- | --- | --- |
| Skizzen-Agent `a934fcf09f171edd7` | Skizzen 1 bis 3, eine Korrekturrunde | 296.757 | 4 min 8 s und 26 s |
| Prüf-Agent `aaa6ad88580cb16d9` | Architektur für Dateien gegen Konzept und Code | 334.931 | 16 min 32 s |
| derselbe, fortgesetzt | Nachprüfung der Pflichtpunkte | 455.069 (Zählerstand, enthält den ersten Lauf) | 8 min 27 s |

## Änderungen der Besetzung

- 28.12.2026, 18:08 UTC: Beginn der Stufe mit einem Bau-Agenten zugleich (Entscheidung Nr. 90).

## Zeichen aus Abschnitt 7.1

Mit Uhrzeit: Nutzungsgrenze erreicht; Testläufe mehr als doppelt so lang wie allein oder an Zeitgrenzen gescheitert; mehr als zwei Pakete warten auf Prüfung.

- noch keine

## Die Probe mit zweien

Geplant: AP3 und AP5b (`docs/plan/v0.1b.md`, Abschnitt 4; bis zum 28.12. war AP5 der Partner, seit der Teilung der Pakete ist es AP5b). Hier stehen: Dauer der Testläufe allein und zu zweit auf demselben Commit, jedes Scheitern mit Uhrzeit und Last, die Wartezeiten an der Sperre.

- noch nicht begonnen
