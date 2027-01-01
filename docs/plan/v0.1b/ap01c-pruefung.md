# Prüfung AP1c Speicher der Stilprüfung

| | |
| --- | --- |
| Geprüfter Commit | `afaaae2` (Code `fef0359`) im Zweig `ap/v0.1b/01c-stilpruefung` |
| Verglichen mit | `stufe-v0.1b` bei `99a299e`; dazu AP4b `ff472e6`, ohne Commit zusammengeführt mit `99a299e` (vorher) und mit `afaaae2` (nachher) |
| Modell, Zeit, Rechner | Fable 5.2; 01.01.2027, 14:58 bis 15:36 UTC; 16 GB, 4 Kerne, Node 22.24.0 (festgelegt ist 22.23.5); Last 6 bis 15 durch andere Sitzungen und meine eigenen Läufe |

## 1. Urteil

**Bestanden mit Auflagen.** Die Aufteilung prüft dieselben Dateien mit denselben Regeln und demselben Ausgang; kein Befund der Stufe „muss“, nichts hindert das Zusammenführen. Offen bleibt Punkt 1 (Läufe bei GitHub, vor allem Mac und Windows), dazu vier Befunde „sollte“.

## 2. Abnahmepunkte

| Nr. | Urteil | Beleg | Bemerkung |
| --- | --- | --- | --- |
| 1 | nicht prüfbar | Lauf des Pull Requests Nr. 28, danach Nr. 27 | Hier nachgestellt (7 GB gemeldet, `CI=true`): `pnpm check` Ausgang 0, Stufe und AP4b |
| 2 | erfüllt | `tools/checks/lint-parts.test.ts` (beide Tests), `check.test.ts` unverändert, Gegenproben unten | Der Test fragt ESLint je Datei, die Git kennt; das ist unabhängig von der Suche in `lint.ts` |
| 3 | erfüllt | Bericht, Abschnitte 5 und 11; eigene Messung unten | Zahlen stimmen in der Größenordnung; Rohdaten nur als Tabelle (Befund 1) |
| 4 | erfüllt | `pnpm check`: Ausgang 0, 8 Schritte ok, 84,6 s. `pnpm test`: Ausgang 0, 179 Dateien, 5.706 Tests, 582 s (15:20 bis 15:30, neben eigenen Messungen) | wie im Bericht |

## 3. Antworten auf die fünf Fragen

1. **Dasselbe geprüft: ja.** Dateien: alte Suche (`lintFiles(['.'])`) und neue liefern auf einer Kopie mit 18 zusätzlichen Dateien dieselben 680 Namen, keiner doppelt, Teile 318 + 133 + 145 + 84; ohne Zusätze 662 (308 + 128 + 142 + 84). Eingebaut: `.ts`, `.mjs`, `.cjs` ganz oben, neuer Ordner oben, neues Paket `packages/neu`, `.tsx`, Testdatei, `e2e`, `tools/dev`, `tools/checks`, Namen mit `[ ] ( )` und Leerzeichen. Alle 17 Dateien mit Verstoß gemeldet, alt wie neu (21 Fehler, 3 Warnungen). Typen: Jeder Teil lädt die Programme aus `tsconfig/` ganz, nicht nur seine Dateien; Befunde über Dateigrenzen kommen an (nicht abgewartetes Versprechen aus `@platform/store` in `host`; unvollständiges `switch` in einer Testdatei über einen Typ aus einer Datei eines anderen Teils). Zusatzregeln: wörtlich verschoben (`diff` alt `lint.ts` 19–35, 43–63 gegen `lint-part.ts` 24–40, 45–65: gleich), beide melden. Ausgabe: alt mit `CI=true` gegen neu Byte für Byte gleich; alt ohne `CI` weicht in einer Meldung ab (Befund 2). Ausgang 1 bei: nur einer Warnung; Teil mit `SIGKILL` beendet; Teil wirft; Teil endet mit 0 ohne Antwort; Teil ohne Speicher (`SIGABRT`).
2. **Der Test hält die Menge fest: ja.** Sechs Gegenproben, alle rot (Abschnitt 4). Nicht vom Test, sondern vom Lauf selbst gehalten: ein höheres `largestPart` (dann scheitert der Teil an 2.048 MB, auf jedem Rechner) und ein verlorenes Ergebnis (`lint.ts:25`, „was not checked“).
3. **Speicher: Zahlen des Berichts bestätigt, mit einer Einschränkung.** Eigene Messung (Summe aller Prozesse, alle 0,1 s):

| Code | Lauf | Ausgang | Dauer | Spitze gesamt | größter Prozess | Last davor |
| --- | --- | --- | --- | --- | --- | --- |
| Stufe | Stilprüfung alt | 0 | 83,8 s | 3.224 MB | 3.224 MB | 9,1 |
| Stufe | Stilprüfung neu | 0 | 86,2 s | 3.433 MB | 1.808 MB | 8,4 |
| Stufe | `pnpm check` alt | 0 | 105,5 s | 3.564 MB | 3.365 MB | 10,5 |
| Stufe | `pnpm check` neu | 0 | 84,6 s | 3.710 MB | 1.806 MB | 8,1 |
| Stufe | `pnpm check` neu, wie Mac | 0 | 156,9 s | 2.842 MB | 1.832 MB | 7,6 |
| AP4b | `pnpm check` alt | 0 | 102,3 s | 4.439 MB | 4.240 MB | 6,8 |
| AP4b | `pnpm check` neu | 0 | 137,9 s | 3.944 MB | 1.687 MB | 7,3 |
| AP4b | `pnpm check` neu, wie Mac | 0 | 157,0 s | 2.895 MB | 1.831 MB | 10,5 |
| AP4b | Stilprüfung alt, 2.048 MB | −6 (Speicher aus) | 180,4 s | 2.278 MB | 2.278 MB | 6,4 |
| Stufe | Stilprüfung alt, 2.048 MB | 0 | 198,6 s | 2.272 MB | 2.272 MB | 10,4 |

   „Vorher rund 4 GB“: bei mir 3,2 bis 4,2 GB. „Ganzes `pnpm check` höchstens 3,9 GB“: 3,71 und 3,94 GB. „Mac-Einstellung 2,9 GB“: 2,84 und 2,90 GB. „Höchstens 1,86 GB je Prozess“ ist keine Obergrenze (Befund 3). **Erkennung:** `lint.ts:15`, `totalmem() > 8 * 1024 ** 3`, also der Arbeitsspeicher, den das Betriebssystem meldet. Nachgestellt mit einem Vorspann, der 7 GB meldet, am unveränderten Code: ein Teil nach dem anderen. Auf `macos-15` bei GitHub ist das der Speicher der Maschine, also zuverlässig; läge die Erkennung falsch, bräuchten zwei Teile rund 4,5 GB von 7. In einem Linux-Behälter mit eigener Speichergrenze meldet Node den Speicher des Wirts; bei GitHub ohne Belang. **Luft:** Belegt nach der Bereinigung heute 893 MB fest je Testteil (eine einzige Testdatei), größter Teil 1.196 MB (mit AP4b 907 und 1.207 MB) bei 2.048 MB Grenze. Der feste Anteil wächst um rund 58 MB je MB Quelltext (zwei Kopien von `packages/ui/src` eingebaut: 893, 987, 1.080 MB). Mit 0,3 bis 0,4 GB je Teil reicht es bis etwa zum Vierfachen des heutigen Quelltexts (rund 15 statt 3,9 MB); linear hochgerechnet, nicht gemessen. Eine auf das 1,8-fache vergrößerte Kopie (1.124 Dateien, 7 Teile) besteht in Mac-Einstellung (225,5 s, größter Prozess 1.913 MB). Enger als der Speicher wird die Zeit (Befund 4).
4. **Dauer:** `pnpm check` auf der Stufe vorher 105,5 s, nachher 84,6 s; nicht langsamer. Die Zeile „AP4b neu“ (137,9 s) lief neben meinen Speichermessungen und zählt nicht als Vergleich. In Mac-Einstellung rund 157 s, das 1,5-fache von vorher, ebenfalls neben anderer eigener Last. Test der Prüfregeln allein, 15:32 UTC, Last 4 bis 7: 80,0 s und 76,1 s (Bericht: 72,1 und 76,3 s); im vollen Lauf neben eigener Last 191,3 s und 164,4 s. Frist je Test 600 s, unverändert.
5. **Sonst:** Geändert sind genau die fünf Dateien (`git diff --name-status 99a299e afaaae2`). Kein Test gelöscht, geändert oder übersprungen, keine Regel und keine Grenze gelockert, `eslint.config.mjs`, `check.ts`, `.github/` und `package.json` unverändert, keine neue Abhängigkeit. Windows, am Code gelesen: Die Dateien gehen als Nachricht an den Teil, nicht über die Befehlszeile (keine Längengrenze); `fork` ohne Shell; Trenner in `lint-parts.ts:45` für beide Schreibweisen; die Ergebnisse werden über die Pfade zugeordnet, die ESLint in beiden Prozessen selbst bildet; der Test nimmt `git ls-files -z` und `path.join`. Ich sehe dort keinen Fehler; gelaufen ist es bei mir nur auf Linux.

## 4. Gegenproben

| Punkt | Was ich verändert habe | Ergebnis |
| --- | --- | --- |
| 2 | `inParts` verliert die letzte Datei | `lint-parts.test.ts`, erster Test rot (661 statt 662) |
| 2 | Suche nur in `packages`, `apps`, `tools` | erster Test rot (659) |
| 2 | Dateien unter `e2e` fallen zwischen die zwei Seiten | erster Test rot (646) |
| 2 | Eine Datei steht in zwei Teilen | erster Test rot (663) |
| 2 | `.mjs` fällt aus der Suche | erster Test rot (659) |
| 2 | Es wird nicht geteilt | zweiter Test rot |
| 2, 4 | `lint.ts` endet trotz Befunden mit 0 | `check.test.ts` › `fails for every single broken rule` rot |

## 5. Befunde

| Nr. | Stufe | Ort | Befund | Beleg | Hindert das Zusammenführen? |
| --- | --- | --- | --- | --- | --- |
| 1 | sollte | `docs/plan/v0.1b/ap01c-bericht.md:97-140` | Die Messwerte stehen nur als Tabelle im Bericht. Eine Datei mit Rohdaten gibt es im Zweig nicht, und im Ordner des Bau-Agenten liegt nur die letzte Ausgabe (`tree.py` schreibt die Messzeile nicht in eine Datei) | Ordner `scratchpad/ap01c/` gelesen. Meine Rohdaten kann die Leitung ablegen: `/tmp/claude-0/s/217207265439/scratchpad/ap01c-pruefung-roh/roh/messungen.txt` | nein |
| 2 | sollte | `tools/checks/lint.ts:44`; Bericht Zeilen 13, 65, 145 | „Dieselbe Ausgabe Byte für Byte, mit und ohne Einmal-Lesen“ gilt nicht allgemein. Auf einem Rechner ohne `CI=true` lautet der Fehler für eine `.ts`-Datei, die in keinem `tsconfig` steht, jetzt anders: 2 Zeilen statt 11, ohne den Hinweis, was zu tun ist. Gemeldet wird er weiter, und bei GitHub stand er schon immer so da | `diff` von `probe-alt-lint.out` und `probe-neu-lint.out` im selben Ordner: nur diese Meldung, bei `oben.ts`, `neuer-ordner/x.ts`, `packages/neu/src/index.ts` | nein; der Satz im Bericht sollte berichtigt werden |
| 3 | sollte | Bericht Zeilen 103-113 | „Größter Prozess höchstens 1.859 MB“ ist ein Messwert, keine Grenze: mit den 18 Zusatzdateien 1.971 MB, in der vergrößerten Kopie 1.913 MB. Die Größe folgt der Speicherbereinigung bis zur Grenze von 2.048 MB plus dem Anteil von Node; gebraucht werden 1,2 GB | `messungen.txt`, Zeilen `probe-neu-lint`, `wachstum-neu-lint-mac`; `belegt-stufe.txt` | nein |
| 4 | sollte | `tools/checks/lint-parts.ts:5-10`; Bericht Zeile 67 | Der Bericht nennt nicht, ab wann es wieder nicht reicht. Speicher: siehe Frage 3. Zeit: Jeder Teil liest die Typen neu (hier 10 bis 13 s je Testteil; am Mac, nach den Schrittzeiten im Protokoll von AP4b, etwa das Doppelte), und am Mac laufen die Teile nacheinander. Mit 7 statt 4 Teilen dauerte die Stilprüfung in Mac-Einstellung 225 s statt 119 s. Der Test der Prüfregeln fährt sie zweimal, Frist je 600 s | `belegt-wachstum.txt`, `messungen.txt` | nein; die Leitung sollte die Dauer von `check.test.ts` am Mac im Lauf des Pull Requests ablesen und festhalten |

## 6. Nicht geprüft

- Läufe bei GitHub (Punkt 1): Ich starte keine. Damit auch nicht: Verhalten und Dauer auf dem Mac und unter Windows. Die Mac-Einstellung ist auf Linux nachgestellt.
- Dauern ohne fremde Last: Der Rechner war nie ruhig; die Vergleiche der Dauer sind grob. `pnpm test:app`: Das Paket ändert nichts an der Anwendung.
- Die Arbeitskopien sind entfernt; Rohdaten und Messwerkzeug liegen in `/tmp/claude-0/s/217207265439/scratchpad/ap01c-pruefung-roh/`.
