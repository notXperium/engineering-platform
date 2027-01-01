# Bericht AP1c Speicher der Stilprüfung

| | |
| --- | --- |
| Zweig | `ap/v0.1b/01c-stilpruefung` |
| Geprüfter Commit | `fef0359` (danach nur noch dieser Bericht) |
| Basis | `stufe-v0.1b` bei `99a299e` |
| Runde | 0 |
| Modell | Opus 5.6, hoch |

## 1. Ergebnis

Fertig, bis auf die Läufe bei GitHub (Punkt 1), die erst mit dem Pull Request möglich sind. Die Stilprüfung läuft jetzt in Teilen (Weg 1), heute vier, jeder in einem eigenen Prozess mit höchstens 2.048 MB. Sie prüft dieselben Dateien mit denselben Regeln und gibt bei Verstößen dieselbe Ausgabe Byte für Byte; `pnpm check` dauert auf diesem Rechner nicht länger als vorher.

## 2. Abnahmepunkte

| Nr. | Punkt, in Stichworten | Test (Datei und Name) | Stand |
| --- | --- | --- | --- |
| 1 | `pnpm check` besteht bei GitHub auf Linux, Windows, Mac; danach mit AP4b | Lauf des Pull Requests. Hier nachgestellt: Messungen 4 bis 9 in Abschnitt 11 | offen (GitHub), hier erfüllt |
| 2 | Dieselben Dateien, dieselben Regeln | `tools/checks/lint-parts.test.ts` › `checks every file that the settings of ESLint apply to, each in one part`, `keeps every part small enough for one process`; `tools/checks/check.test.ts` unverändert; Gegenproben in Abschnitt 11 | erfüllt |
| 3 | Speicher und Dauer vorher und nachher, Begründung | Abschnitte 5 und 11 | erfüllt |
| 4 | `pnpm check` und `pnpm test` sauber | Abschnitt 3 | erfüllt |

Punkt 1: Ich starte keine Läufe bei GitHub. Der Pull Request braucht die Etiketten `regeln` und `voll`.

## 3. Prüfbefehle

Ausgeführt auf Commit `fef0359`, 14:51 bis 14:56 UTC, beide Ausgang 0:

    $ pnpm check
    ok     types (preload) (3.2 s)
    ok     imports (8.0 s)
    ok     types (pure) (11.0 s)
    ok     types (node) (15.7 s)
    ok     types (web) (21.0 s)
    ok     format (27.1 s)
    ok     types (test) (31.7 s)
    ok     lint (61.6 s)

    $ pnpm test
     Test Files  179 passed (179)
          Tests  5706 passed (5706)
       Duration  236.24s (tests 90%, import 5%, transform 3%, environment 2%)
    51 bestanden, 0 fehlgeschlagen.
    Ergebnis: gueltig, in deterministischer Schreibweise.
    passed: 52, failed: 0

Der Test der Prüfregeln (`check.test.ts`, Frist je Test 600 s, unverändert) brauchte darin 72,1 s und 76,3 s, zusammen 148,6 s. Vorher waren es in fünf vollen Läufen auf diesem Rechner (Protokolle der Leitung: AP1b, Stufe, AP3, AP4b, AP4a) 134, 169, 209, 239 und 352 s, je nach Last.

## 4. Was gebaut wurde

- `tools/checks/lint.ts`: sucht die Dateien, verteilt sie auf Teile, startet je Teil einen Prozess, setzt die Ergebnisse in der alten Reihenfolge zusammen und gibt sie aus. Fehlt zu einer Datei das Ergebnis oder endet ein Teil ohne Antwort, scheitert der Schritt.
- `tools/checks/lint-part.ts` (neu): prüft einen Teil. Die zwei Zusatzregeln stehen jetzt hier, inhaltlich unverändert.
- `tools/checks/lint-parts.ts` (neu): `filesToLint(folder)` liefert die Dateien, die ESLint selbst bei `.` findet (seine eigene Suche, ohne Regeln und ohne Typen, rund 1 s). `inParts(files)` teilt sie auf.
- `tools/checks/lint-parts.test.ts` (neu): zwei Tests, zusammen rund 2 s. Der erste fragt ESLint für jede Datei, die Git kennt, einzeln, ob Einstellungen für sie gelten, und vergleicht das mit den Teilen. Er benutzt die Suche von `lint.ts` also nicht.
- `tools/checks/check.ts` ist unverändert.

## 5. Entscheidungen

- **Weg 1, in Teilen.** Der belegte Speicher nach der Prüfung von allem liegt bei 2.070 MB, genau an der Grenze des Mac. Davon sind rund 940 MB fest: So viel kostet schon die Prüfung einer einzigen Testdatei, weil dafür alle fünf Programme aus `tsconfig/` geladen werden. Der Rest wächst mit der Zahl der geprüften Dateien, und den begrenzt die Aufteilung. Ein fester, höherer Speicherwert hätte das Problem nur verschoben.
- **Geteilt wird nach Menge des Quelltexts (höchstens 1,2 MB je Teil), nicht nach Paket.** `packages/ui` enthält allein 231 von 659 Dateien und braucht allein schon 1.469 MB; nach Paketen wäre es der nächste zu große Teil. So kommen mit dem Repository Teile dazu, und kein Teil wird größer. Ändern: `largestPart` in `lint-parts.ts`.
- **Tests stehen in eigenen Teilen**, weil nur sie alle fünf Programme brauchen. Landet eine Datei auf der falschen Seite, kostet das nur Zeit.
- **2.048 MB je Teil gelten überall**, nicht nur am Mac. Wird ein Teil zu groß, fällt es auf jedem Rechner auf, nicht erst am Mac.
- **Zwei Teile zugleich; auf Rechnern mit bis zu 8 GB einer nach dem anderen.** Am Mac laufen daneben die anderen Schritte von `pnpm check` und im Test der Prüfregeln auch andere Tests. Ändern: `partsAtOnce` in `lint.ts`.
- **Die Teile lesen die Typen einmal (`TSESTREE_SINGLE_RUN=true`).** Bei GitHub ist das schon immer so (dort wegen `CI=true`), auf dem Rechner einer Sitzung war es bisher anders. Die Ausgabe ist gegen beide Arten verglichen und gleich.

Reserve: Mit dem Code von AP4b bestehen alle Teile auch mit 1.536 und mit 1.280 MB. Mit dem Repository wächst nur noch der feste Anteil (die Typen des ganzen Repositorys). Bei welcher Größe er allein zu viel wird, habe ich nicht gemessen; es bleiben mindestens 768 MB.

## 6. Abweichungen von docs/architecture/

Keine.

## 7. Neue Abhängigkeiten

Keine.

## 8. Nicht geprüft

- Mac und Windows. Die Einstellung des Mac (ein Teil nach dem anderen, 2.048 MB, `CI=true`) ist hier auf Linux nachgestellt, dafür war `partsAtOnce` vorübergehend auf 1 gesetzt.
- Auf diesem Rechner läuft Node 22.24.0, `.node-version` nennt 22.23.5.
- Der Rechner war bei keiner Messung ruhig; die Last steht bei jeder Zeile. Die Dauern schwanken deshalb, der Vergleich der Dauer ist nur grob.
- Wie lange der Test der Prüfregeln am Mac braucht.

## 9. Für die Nachbarn

- Meldet `pnpm check` „a part of the style check ended early“, steht der Grund darüber. Bei „heap out of memory“: `largestPart` verkleinern. Hilft das nicht, ist der feste Anteil zu groß geworden (Abschnitt 5).
- Die Zusatzregeln für ESLint stehen jetzt in `lint-part.ts`, nicht mehr in `lint.ts`.

## 10. Stand

- 14:16 Zweig angelegt, erste Messungen
- 14:34 `fef0359` Aufteilung und Test gebaut, hochgeladen
- 14:38 Ausgabe alt gegen neu verglichen: gleich
- 14:51 Messungen mit AP4b und Gegenproben fertig, voller Lauf gestartet
- 14:56 `pnpm check` und `pnpm test` sauber auf `fef0359`; Bericht fertig. Offen: die Läufe bei GitHub

## 11. Rohdaten

Gemessen am 01.01.2027 auf dem Rechner der Sitzung (16 GB, 4 Kerne), „Spitze“ als Summe aller zugleich laufenden Prozesse, alle 0,1 s abgelesen. Das ist mehr als der Speicher, den `--max-old-space-size` begrenzt, denn Node selbst kommt dazu. Die Last ist der Wert vor dem Start.

### `pnpm check`, vorher und nachher

| Nr. | Code | Stilprüfung | Dauer `check` | Spitze Stilprüfung | größter Prozess | Spitze `check` | Last |
| --- | --- | --- | --- | --- | --- | --- | --- |
| 1 | Stufe | vorher | 76,5 s | 4.040 MB | 4.040 MB | 4.099 MB | 8,1 |
| 2 | Stufe | vorher, `CI=true` | 69,5 s | 4.434 MB | 4.434 MB | 4.493 MB | 8,3 |
| 3 | AP4b | vorher, `CI=true` | 64,6 s | 3.519 MB | 3.519 MB | 3.578 MB | 4,7 |
| 4 | Stufe | nachher, zwei zugleich | 53,9 s | 3.438 MB | 1.772 MB | 3.658 MB | 2,9 |
| 5 | Stufe | nachher, zwei zugleich, `CI=true` | 56,2 s | 3.519 MB | 1.847 MB | 3.676 MB | 6,0 |
| 6 | AP4b | nachher, zwei zugleich | 53,0 s | 3.634 MB | 1.765 MB | 3.742 MB | 7,4 |
| 7 | AP4b | nachher, zwei zugleich, `CI=true` | 53,5 s | 3.600 MB | 1.732 MB | 3.894 MB | 7,1 |
| 8 | Stufe | nachher, einer nach dem anderen, `CI=true` (wie am Mac) | 82,0 s | 2.018 MB | 1.857 MB | 2.718 MB | 3,8 |
| 9 | AP4b | nachher, einer nach dem anderen, `CI=true` (wie am Mac) | 83,7 s | 2.021 MB | 1.859 MB | 2.934 MB | 3,4 |

Die Zeilen 3 bis 9 endeten mit Ausgang 0. Die Zeilen 1 und 2 endeten mit Ausgang 1, nur wegen des Schritts „format“: `lint-part.ts` lag da schon im Ordner und war noch nicht formatiert. Die Stilprüfung bestand in beiden. Alle Zeilen „nachher“ liefen mit 2.048 MB je Teil. Dass die alte Stilprüfung mit 2.048 MB an AP4b scheitert, hat die Leitung gemessen (Auftrag, Abschnitt 2); ich habe es nicht wiederholt.

Nur `lint.ts`, AP4b, zwei zugleich, mit anderem Speicherwert:

    1536 MB: exit 0, 54.2 s, load before 3.8, style check together 3276 MB, its processes [198, 1532, 1080, 1569, 1564] MB
    1280 MB: exit 0, 61.7 s, load before 4.7, style check together 3048 MB, its processes [198, 1380, 1154, 1459, 1441] MB
     600 MB: exit 1,  9.5 s, "Reached heap limit", "a part of the style check ended early (SIGABRT)"

### Woher der Speicher kommt

Belegter Speicher nach der Bereinigung, `CI=true`, alte Art (ein Prozess, nur diese Dateien):

| Geprüft | Dateien | Belegt | Dauer |
| --- | --- | --- | --- |
| eine Datei aus `core` | 1 | 139 MB | 1,7 s |
| eine Datei aus `store` | 1 | 335 MB | 3,1 s |
| eine Datei aus `ui` | 1 | 444 MB | 3,9 s |
| die Datei `preload/index.ts` | 1 | 538 MB | 3,8 s |
| eine Testdatei aus `core` | 1 | 939 MB | 7,6 s |
| `packages/texts` | 28 | 961 MB | 7,0 s |
| `packages/core` | 93 | 1.156 MB | 15,2 s |
| `apps/desktop` | 103 | 1.265 MB | 14,7 s |
| `packages/ui` | 231 | 1.469 MB | 39,0 s |
| alles außer Tests | 430 | 1.176 MB | 37,0 s |
| alle Tests | 225 | 1.378 MB | 31,6 s |
| alles | 659 | 2.043 MB (ohne `CI`: 2.070 MB) | 53,2 s (45,4 s) |

### Dieselben Dateien, dieselbe Ausgabe

- Ein einziger Lauf über `.` und die neue Suche: je 662 Dateien (659 und die drei neuen), gleiche Namen in gleicher Reihenfolge. Teile: 308, 128, 142 und 84 Dateien, zusammen dieselbe Menge.
- Kopie des Repositorys mit den Verstößen aus `fixtures/violations` (ohne `module-imports-module.ts`, der nur die Importgrenzen betrifft) und 48 eingebauten Verstößen: in 23 Ordnern je einer im Code und einer in einer Testdatei (jeder Ordner von `apps/desktop`, jedes Paket, jedes Modul, `tools/checks`, `tools/dev`), dazu zwei Dateien ganz oben. Alte und neue Stilprüfung: beide Ausgang 1, je 233 Zeilen, Byte für Byte gleich, alle 48 gemeldet. Zweimal verglichen: die alte mit und ohne Einmal-Lesen der Typen.

### Gegenproben zu den Tests

| Eingebauter Fehler | Ergebnis |
| --- | --- |
| Suche nur in `packages`, `apps`, `tools` (Dateien ganz oben fehlen) | erster Test rot |
| Ordner `preload` fällt aus den Teilen | erster Test rot |
| Die erste Datei jedes Teils geht verloren | erster Test rot |
| Es wird nicht geteilt | zweiter Test rot |
| `lint.ts` verliert das Ergebnis einer Datei | `lint.ts` scheitert: „… was not checked“ |
