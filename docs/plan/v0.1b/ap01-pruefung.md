# Prüfung AP1 Werkzeuge der Sitzung

| | |
| --- | --- |
| Geprüfter Commit | `32d96f0` im Zweig `ap/v0.1b/01-werkzeuge` (Code zuletzt in `d76f218`) |
| Verglichen mit | `stufe-v0.1b` bei `86b57af`, Abzweig bei `e5a7662` |
| Modell | Fable 5.2 (`claude-fable-5-2`), Denkstufe mir nicht bekannt |

## 1. Urteil

**Nicht bestanden.** Sperre, feste Grenzen bei GitHub und Untergrenze halten jeder Gegenprobe stand, und `pnpm check` und `pnpm test` sind sauber. Drei Befunde verhindern das Zusammenführen: Der Grenztest der Oberfläche ist an einer Stelle schwächer als vorher, die Eichung lässt beim Schreiben einen Messtest bestehen, der scheitern müsste, und kein Test schützt den Ausgang bei einem Abbruch durch ein Signal.

## 2. Abnahmepunkte

| Nr. | Urteil | Test, der es belegt | Bemerkung |
| --- | --- | --- | --- |
| 1 Zwei Läufe nacheinander | erfüllt | `tools/dev/full-run.test.ts`, „makes two runs that start at the same time run one after the other“ | Zusätzlich echt gesehen, aus zwei Arbeitsverzeichnissen: Mein `pnpm test` wartete 584 s auf `pnpm test:app` aus `/home/user/pruefstand` und lief danach durch (Zeile im Protokoll) |
| 2 Bestehen unter Last, Scheitern mit verlangsamtem Code | nicht erfüllt | Messreihen in `ap01-messwerte.md`, Abschnitte 3, 4, 6 (gelesen, nicht wiederholt) | Befund 2: Eine Verlangsamung, die neben dem Schreiben herläuft, besteht auf dem ruhigen Rechner. Beim Zeichnen hielt meine Probe |
| 3 Bei GitHub die festen Grenzen | erfüllt | `time-limits.test.ts`, „are exactly the same at GitHub, however slow the computer is“, „are those of the document“ | Eigener Lauf der drei Messtests mit `GITHUB_ACTIONS=true`: 21 bestanden, in keiner Zeile `here`. Zahlen in `graph-speed` (1500; 33,4; 50,5; 2000; 20) und `table-speed` (20; 50) laut Unterschied unverändert und gleich `05-teststrategie.md`, Abschnitt 6. Diese sieben Zahlen hält wie bisher kein Test fest |
| 4 Dokumente | – | – | Leitung |
| Festlegung 3 Untergrenze | erfüllt | „allow a command at a view more time … from 667 on“ | |
| Festlegung 4 Grenztest | nicht erfüllt | 16 neue Beispiele „is found as a field in“ | Beide Lücken sind zu, aber Befund 1 |
| `pnpm check`, `pnpm test` | erfüllt | eigener Lauf | check: 8 Schritte ok. test: 154 Dateien, 5.122 Tests, Beispielprojekt gültig, Schutzvorrichtungen 52 bestanden, Ausgang 0 |

## 3. Gegenproben

| Abnahmepunkt | Was ich im Code verändert habe | Ergebnis |
| --- | --- | --- |
| 1 Sperre | `isLocked = false` | 4 Tests der Sperre scheitern |
| 1 Sperre | Sperre gilt auch bei `GITHUB_ACTIONS=true` | „nothing waits in the runs at GitHub“ scheitert |
| 1 Obergrenze | Nach der Wartezeit trotzdem loslaufen | „gives up after the longest time …“ scheitert |
| 1 Verwaiste Sperre | Der Befehl bekommt die Sperre nicht mit | „is taken over from a run that was killed …“ scheitert |
| 1 Protokoll | Keine Zeile für den, der nicht drankam; Sperrdatei am Ende nicht geleert | je mindestens ein Test scheitert |
| 1 Ausgang | Ausgang immer 0 | „ends as its command ends“ scheitert (beide Fassungen) |
| 1 Ausgang bei Signal | `end(code ?? 0)` statt 128 + Signal | **kein Test scheitert** (Befund 3) |
| 1 Abbruch | SIGTERM und SIGHUP nicht an den Befehl weitergeben | **kein Test scheitert** (Befund 3) |
| 3 GitHub | Die Zeile für `GITHUB_ACTIONS` in `limitHere` entfernt | 3 Tests scheitern |
| 3 Grenzen | `open: 2000`; außerhalb von GitHub nur nennen | „are those of the document“; 4 Tests |
| 2 Eichung | Faktor ohne `Math.max(1, …)`; nie überlastet | je ein bzw. zwei Tests scheitern |
| 2 Eichung | `TOO_BUSY = 40`; `usual.calculating = 1.8` | kein Test scheitert. Erwartet: Beide Zahlen stehen nur über die Rohdaten fest (Befunde 6, 7) |
| Untergrenze | alte Rechnung; 20 statt 15 ms | „… from 667 on“ scheitert beide Male |
| Grenztest | alte Erkennung, neue Beispiele | 16 „is found“ scheitern (die Lücken waren offen) |
| Grenztest | In `notes-section.tsx`: Konstante, `Object.entries(…).find`, `Object.keys(…).includes`, gespeicherte Liste | „read no field of a module by its name“ scheitert je; mit dem alten Test gehen alle vier durch |
| Grenztest | In `notes-section.tsx`: `Object.keys(other.props['date'] ?? {})` | **neuer Test: 79 bestanden; alter Test scheitert** (Befund 1) |
| 2 Schreiben | In `packages/host/src/host.ts`: Nach `element.create` bleiben 60 Stücke Arbeit von 12 ms, alle 2 ms | **Test besteht hier, scheitert mit `GITHUB_ACTIONS=true`** (Befund 2) |
| 2 Zeichnen | In `surface.tsx`: Die Seite zeichnet mit jedem Bild alle Linien neu | Test scheitert richtig; der Vergleich blieb bei 1,36 bis 1,42 (ohne Probe 1,24 bis 1,40), einmal 1,74 |

## 4. Befunde

| Nr. | Stufe | Ort | Befund | Beleg |
| --- | --- | --- | --- | --- |
| 1 | muss | `packages/ui/src/inspector/boundaries.test.ts:199-205` | Der Test findet ein Feld nicht mehr, das direkt in `Object.keys(…)` oder `Object.entries(…)` beim Namen gelesen wird. `follow()` kehrt bei `keys` und `entries` zurück, bevor es liest, was hinter `props` steht. Die Beispiele sind unverändert, aber keines deckt diese Form ab | Alte Erkennung findet `date`, neue nichts: `Object.keys(other.props.date)`, `Object.entries(propsOf(other).date)`, `Object.keys(propsOf(other)['date'])`, `const places = Object.keys(propsOf(other).date);`, `Object.keys((propsOf(other) as Note).date)`, `Object.fromEntries(Object.entries(other.props))['date']`. In echtem Code: letzte Zeile „Grenztest“ oben |
| 2 | muss | `apps/desktop/e2e/service-speed.test.ts:96-102, 149`; `computer-speed.ts:95-115` | Die Vergleichsarbeit für die Zeilen des Dienstes läuft im selben Prozess und Faden wie der gemessene Dienst. Arbeit, die der Dienst nebenher tut, bremst den Vergleich „writing“ mit und hebt die Grenze. Das ist der Fehler, den der Bericht (Abschnitt 4) beim Fenster selbst nennt und dort mit einem eigenen Fenster vermeidet. Der Satz „nichts mit der Anwendung zu tun“ stimmt für diese Zeilen nicht | Ruhiger Rechner, mit der Probe: „writing takes 145.6 ms, 3.39 times“, zugleich „calculating … 1.52 times“; „large project: write, median 200.5 ms, limit 100 ms, here 338.6 ms“: bestanden. Mit `GITHUB_ACTIONS=true`: „Over the limit: write: median 181.4 ms, limit 100 ms“. Ohne Probe: 60,6 ms. Nach der alten Regel (über dem Doppelten) wäre der Lauf hier gescheitert |
| 3 | muss | `tools/dev/full-run.ts:163-168, 184`; `tools/dev/full-run.test.ts:185-191` | Kein Test deckt den Abbruch ab. Zählte ein durch Signal beendeter Lauf als 0, bliebe alles grün, für `pnpm test` und `pnpm test:app` zugleich | Zwei Gegenproben oben. Das Verhalten heute stimmt, von Hand geprüft: SIGTERM an das Skript ergibt 143, ein mit SIGKILL beendeter Befehl 137, jeweils mit Zeile im Protokoll |
| 4 | sollte | `tools/dev/full-run.ts:170-177` | Bekommt das Skript mit `--shell` ein SIGTERM, läuft der Befehl dahinter weiter und hält die Sperre. Das Protokoll sagt aber „beendet“, und die Sperrdatei wird geleert. Der Nächste sagt dann nur „waiting for another full run“, ohne wer und seit wann. Dasselbe gilt für jeden Prozess, den ein Lauf zurücklässt, bis zu 60 Minuten lang | `--shell "sleep 31 && echo second"`, SIGTERM: Ausgang 143, `"ranSeconds":1.443`, `sleep 31` lebt. Der nächste Lauf wartete 29 s auf „another full run“ |
| 5 | sollte | `tools/dev/full-run.test.ts:16, 22-30, 87-97` | Scheitert ein Test der Sperre, bleiben seine Stellvertreter-Programme für immer: `afterEach` beendet nur das Skript, löscht den Ordner, und das Programm fragt alle 10 ms nach `go`. Zeile 16 sagt das Gegenteil | Nach meinen Gegenproben: drei Prozesse `node -e … appendFileSync('events', …`, Elternprozess 1, Ordner `/tmp/full-run-… (deleted)`, 15 und 18 Minuten alt. Von mir beendet |
| 6 | sollte | `apps/desktop/e2e/time-limits.ts:31` | `TOO_BUSY = 4` liegt mitten in dem Band, das die Rohdaten als unzuverlässig zeigen. Gemessen ist: stabil bis 2,8 (acht Prozesse), bei zwölf 3,47 bis 4,78. Dazwischen fehlt eine Messung; die Daten stützen eher 3 | `ap01-messwerte.md`, Zeilen 527-539. Im Lauf `final-12-a` gelten Grenzen mit 3,98 und 3,41 (Zeilen 563-579) |
| 7 | sollte | `apps/desktop/e2e/computer-speed.ts:26-31`; Bericht, Abschnitt 5 | „Ohne Last lag der Faktor zwischen 0,85 und 1,3“ gilt nur für den Morgen. `calculating: 18` liegt nicht „nahe der Mitte“, sondern am unteren Rand (17,6 bis 19,8, Median 18,8); das macht den Faktor größer | Meine Läufe allein über die Sperre, 11:33 bis 11:41 UTC, Last 0,7 bis 1,7: Faktoren 1,19 bis 1,64, Grenzen also bis 64 % über den festen. Laden dabei 229 bis 292 ms gegen 195 bis 204 im Bericht |
| 8 | sollte | `packages/ui/src/inspector/boundaries.test.ts:147-149` | Die Liste dessen, was der Test nicht sieht, ist unvollständig | Nicht gefunden: `const all = Object.entries(other.props); for (const [key] of all) if (key === 'date')`; `.find((entry) => entry[0] === 'date')`; `function ([key]) {…}`; `let DATE = 'date'`; `FIELDS.moment`; `new Map(Object.entries(…)).get('date')` |

Zu den Fragen der Leitung, soweit oben nicht beantwortet:

- **Frage 1, geschützte Dateien.** Hinter `test` und `test:app` stehen dieselben Befehle wie vorher, Zeichen für Zeichen; angehängte Argumente landen wie bisher am letzten Befehl. Der Ausgang wird durchgereicht (auch 127, selbst gesehen). Nichts unter `tools/checks/` und `.github/` ist geändert, keine Datei außerhalb des erlaubten Bereichs.
- **Frage 3, fehlender Vergleich.** Zählt nie still als schnell: Eine leere Messreihe ergibt NaN und außerhalb von GitHub die Meldung „too busy“ (Test „say nothing … or without a comparison“; Gegenprobe oben). Die Schwäche „unter Last gröber“ ist richtig beschrieben und folgt aus „Grenze mal Faktor“ im Auftrag. Zu ergänzen ist: Zwischen dem Zwei- und dem Vierfachen erlaubt die neue Regel mehr als die alte, die über dem Doppelten immer scheiterte.
- **Frage 4, `time-limits.test.ts`.** Der Test zur Untergrenze war nach `05-teststrategie.md` unvollständig; der neue prüft zusätzlich 501, 666 und 667. Die beiden Tests zu „erst über dem Doppelten“ sind nach dem Auftrag überholt; die neuen sind auf dem ruhigen Rechner strenger. In `boundaries.test.ts` kamen nur Beispiele dazu.
- **Frage 5, andere Systeme.** Gelesen, nicht ausgeführt: Außerhalb von Linux braucht der Test nur Node und die Shell des Systems (`exit 3`, `exit 0 && exit 4`). `flock` wird nur auf Linux ohne `GITHUB_ACTIONS` aufgerufen.
- **Frage 6, Fehlalarme.** Keine: Alte und neue Erkennung finden über alle Dateien der Oberfläche dieselben 17 Stellen.

## 5. Aussagen des Berichts, nachgeprüft

| Aussage | Stimmt? | Wie geprüft |
| --- | --- | --- |
| `pnpm test`: 154 Dateien, 5.122 Tests, 52 bestanden | ja | eigener Lauf, 235 s nach 584 s Warten |
| Dauern und Wartezeit der vollen Läufe (168, 306, 854, 1.188 s; 163 s gewartet) | ja | Zeilen in `/tmp/platform-full-runs.jsonl` auf dem Rechner, gleich mit `ap01-messwerte.md`, Abschnitt 10 |
| 60 Minuten reichen für drei Läufe von `pnpm test:app` | ja, knapp | 3 × 1.188 s = 3.564 s unter Last |
| Werte bei GitHub (198; 287; 229; 743) | ja | `docs/plan/v0.1a/zeitgrenzen.md`, Zeilen 36, 53, 54, 99 |
| `usual` 13,5; 43; 29 liegen in den gemessenen Bereichen | ja | Rohdaten, Abschnitte 2 und 3; zu 18 siehe Befund 7 |
| „Alle zehn Tests scheitern“, mit und ohne Last | ja | `slow-0-b` 10 von 10; `slow-4-b` und `sserv-4-a` zusammen 10. Die Verlangsamungen lagen aber beim Zwei- bis Dreifachen der Grenze |
| Alte Fassung: 16 neue Beispiele scheitern; 17 Stellen in beiden Fassungen | ja | nachgestellt |
| „`boundaries.test.ts`: nur Beispiele dazu, keines geändert“ | für die Beispiele ja | Unterschied gelesen; die Erkennung selbst verlor eine Form (Befund 1) |
| Faktor ohne Last 0,85 bis 1,3 | nur am Morgen | Befund 7 |

## 6. Nicht geprüft

- **Mac und Windows, die Läufe bei GitHub (Pull Request 21).** Nur gelesen; fragt die Leitung ab. Dort zu sehen wäre auch, ob das zweite Fenster Bilder bekommt: Ohne Bild dauert jedes Zeichnen 15 s.
- **Messtests unter künstlicher Last.** Nicht wiederholt, um die Läufe der Leitung nicht zu stören; die Rohdaten dazu habe ich gelesen.
- **Der ganze Lauf `pnpm test:app` und `pnpm app:self-test`.** Fährt die Leitung. Ich habe `pnpm app:build` und die drei Messtests mit `time-limits` gefahren: 21 bestanden, hier und mit `GITHUB_ACTIONS=true`.
- **Ob das Rechnen als Vergleich ebenfalls vom Dienst gebremst werden kann** (gemeinsamer Speicher). Meine Probe traf nur „writing“; „calculating“ blieb unberührt.
- **Oberfläche.** Das Paket hat keine.

Hinweis: Ein voller Lauf, der in einem vollen Lauf gestartet wird (`full-run.ts --shell "pnpm test:app …"`), wartet bis zu 60 Minuten auf sich selbst. Das ist mir bei einer Probe passiert; ich hielt die Sperre dadurch von 11:41 bis 11:52 UTC, habe den Lauf beendet und die Sperre ist frei.

Mein Arbeitsverzeichnis `/home/user/engineering-platform/.claude/worktrees/agent-ad40559d614ce74d7` steht unverändert auf `32d96f0`; das zweite Verzeichnis für die Gegenproben ist entfernt, es läuft kein Prozess von mir mehr. Ausgaben meiner Läufe liegen in `/tmp/claude-0/s/217207265439/scratchpad/`:

- `/tmp/claude-0/s/217207265439/scratchpad/check.log` und `/tmp/claude-0/s/217207265439/scratchpad/test.log`
- `/tmp/claude-0/s/217207265439/scratchpad/speed-here.log` und `/tmp/claude-0/s/217207265439/scratchpad/speed-github.log`
- `/tmp/claude-0/s/217207265439/scratchpad/e1.diff` (die Probe zu Befund 2)
- `/tmp/claude-0/s/217207265439/scratchpad/e2-here.log` (die Probe zum Zeichnen)
- `/tmp/claude-0/s/217207265439/scratchpad/probe2.txt` (die Schreibweisen zu Befund 1)

---

# Nachprüfung, Runde 1 (31.12.2026)

| | |
| --- | --- |
| Geprüfter Commit | `95b720b` im Zweig `ap/v0.1b/01-werkzeuge` (Code zuletzt in `38548e7`) |
| Verglichen mit | meinem Stand vom Vormittag `32d96f0`; Zweig der Stufe, Abzweig bei `e5a7662` |
| Geprüft | 14:27 bis 15:08 UTC, auf dem Rechner der Sitzung (Linux) |
| Modell | Fable 5.2 (`claude-fable-5-2`), Denkstufe mir nicht bekannt |

## 1. Urteil

**Bestanden mit Auflagen.** Alle drei Pflichtbefunde und die Befunde 4 und 5 sind behoben; jede meiner Gegenproben vom Vormittag scheitert jetzt an einem Test, und `pnpm check` und `pnpm test` sind sauber. Eine Auflage vor dem Zusammenführen: Der übliche Wert fürs Zeichnen (26 statt 29) ist eine Lockerung nach einem roten Lauf, die die Messwerte nicht tragen, und ihre Begründung im Bericht ist falsch herum (Befund N1).

## 2. Stand der Befunde vom Vormittag

| Befund | Stand | Beleg (eigene Probe) |
| --- | --- | --- |
| 1 Grenztest, Feld in `Object.keys(…)` | behoben | Alle sechs Schreibweisen werden gefunden; in `notes-section.tsx` eingebaut scheitert „read no field of a module by its name“. Eigener Erzeuger, 96.444 Schreibweisen, alte Fassung (`e5a7662`) gegen neue: 1.620 gehen verloren, alle nur das Feld `filter` in `Object.keys/entries(…).filter(`, ein Fehlalarm der alten. Kein `date` geht verloren; Runde 0 hatte 56.852 verloren. Die Aussage des Bau-Agenten stimmt |
| 8 Liste des Nichtgesehenen | zum größten Teil | Gespeicherte Liste in der Schleife, `entry[0]`, `function ([key])`, `let` werden jetzt gefunden. `FIELDS.date`, `new Map(…)`, `in`, `Object.hasOwn`, `Reflect.get`, `startsWith`, `map` stehen am Test. Rest: N6 |
| 2 Vergleich vom Dienst gebremst | behoben | Meine Probe `e1.diff`, ruhig: alle vier Projekte scheitern an „write“ (145,8 bis 169,2 ms; Grenze 100 bis 113); der Vergleich bleibt bei 0,93 bis 1,13. Neben vier Prozessen: drei von vier scheitern. Ohne Probe: bestanden, ruhig und unter Last |
| 3 Ausgang bei einem Signal | behoben | `end(code ?? 0)`: vier Tests scheitern. Signale nicht weitergeben: zehn Tests scheitern |
| 4 Signal am Skript, Wahrheit in Sperrdatei und Protokoll | behoben | Von Hand: SIGTERM an `--shell "sleep 31 && echo second"`: Ausgang 143, `sleep` weg, ein fremder `sleep` daneben lebt, Sperrdatei mit `ended`, der nächste Lauf startet ohne Meldung. SIGINT: 130 |
| 5 Stellvertreter bleiben liegen | behoben | Nach zehn gescheiterten Tests und nach einem abgebrochenen Testlauf: kein Prozess übrig |
| 6 `TOO_BUSY` | Abweichung, siehe 5a | |
| 7 `usual` | Abweichung, siehe 5b | Der Satz „Faktor 0,85 bis 1,3“ ist berichtigt |
| Lauf im Lauf | behoben | Von Hand: läuft ohne Warten, im Protokoll `"inside":true`. Eine alte Marke wartet (Ausgang 75) |
| Mac | bei GitHub grün | Protokolle der Läufe auf `38548e7` und `95b720b` gelesen: alle drei Systeme grün, in keiner Zeile `here` |

## 3. Abnahmepunkte

| Nr. | Urteil | Test, der es belegt | Bemerkung |
| --- | --- | --- | --- |
| 1 Zwei Läufe nacheinander | erfüllt | `full-run.test.ts`, „makes two runs that start at the same time run one after the other“ | Echt gesehen, über zwei Arbeitsverzeichnisse: Mein `pnpm test` wartete 809 s auf `pnpm test:app` aus `/home/user/pruefstand` und lief dann durch |
| 2 Bestehen unter Last, Scheitern mit verlangsamtem Code | erfüllt | eigene Läufe; `comparison.test.ts` | Messtests ruhig 25 bestanden, neben vier Prozessen 25 bestanden (Faktoren 1,5 bis 2,1). Meine Probe scheitert ruhig und unter Last. Offen ist nur die Zahl aus N1 |
| 3 Bei GitHub die festen Grenzen | erfüllt | `time-limits.test.ts`, „are exactly the same at GitHub …“, „are those of the document“ | Eigener Lauf mit `GITHUB_ACTIONS=true`: 25 bestanden, keine Zeile `here`. Protokolle von GitHub, zwei Läufe, drei Systeme: keine angehobene Grenze. Keine Zahl einer Grenze ist geändert; `time-limits.test.ts` ist seit dem Vormittag unverändert |
| Festlegung 3 | erfüllt | unverändert seit dem Vormittag | |
| Festlegung 4 | erfüllt | 32 Beispiele „is found“, elf „is not seen“ | siehe Befund 1 |
| `pnpm check`, `pnpm test` | erfüllt | eigener Lauf | check: acht Schritte ok. test: 154 Dateien, 5.160 Tests, Beispielprojekt gültig, 52 bestanden, Ausgang 0 |

`docs/architecture/` und `CLAUDE.md`: Nichts unter `packages/` außer dem Grenztest, nichts unter `apps/desktop/src/`, `tools/checks/` und `.github/` ist geändert. Die neuen Dateien liegen im erlaubten Ordner `apps/desktop/e2e/`. Kein `.skip`, kein `.only`.

## 4. Gegenproben

| Punkt | Was ich verändert habe | Ergebnis |
| --- | --- | --- |
| Signal | `end(code ?? 0)` | „that ends the command is no success“ scheitert viermal |
| Signal | Signale am Skript nicht weitergeben | zehn Tests scheitern (je nach 60 s) |
| Signal | Nach einem Signal der Ausgang des Befehls | zehn Tests scheitern |
| Befund 4 | Nur der Befehl selbst wird beendet | „ends everything that the command has started, also behind a shell“ scheitert |
| Befund 4 | Sperrdatei am Ende geleert | „names a run that has ended, but has left something behind“ scheitert |
| Lauf im Lauf | Wer sagt, er sei innen, dem wird geglaubt | „is waited for by a run that only says it was inside of one“ scheitert |
| Lauf im Lauf | Innen wartet wie jeder | „is not waited for by a run inside of the run that has it“ scheitert |
| Befund 2 | Der Vergleich schreibt wieder im Prozess des Tests | „calculating and writing are not slowed …“ scheitert (4.258 statt unter 1.000) |
| Mac | Das Fenster entsteht bei GitHub von Anfang an | „does not exist at GitHub before everything is measured“ scheitert |
| Mac | Das Fenster bleibt sichtbar | „is on the screen only while something is drawn in it“ scheitert |
| Befund 2 | `e1.diff`: 60 Stücke von 12 ms nach `element.create` | ruhig vier von vier, unter Last drei von vier Projekten scheitern |
| Frage 2 | Der Dienst zwingt nebenher 60 Dateien auf die Platte | keine Wirkung: Vergleich 1,12 (ohne 1,18), „write“ 63,2 ms |
| Befund 1 | sechs Schreibweisen und zwei in echtem Code | werden gefunden; der Test scheitert |

## 5. Die zwei Abweichungen

### 5a. `TOO_BUSY` bleibt 4: annehmen

- **Mit 3 hält Abnahmepunkt 2 nicht.** Neben den vereinbarten vier Prozessen erreicht der Vergleich auf diesem Rechner selbst die Schwelle: 3,09 in `r1-4-a`, 2,93 in `r1g-4-g`; in den Reihen aus Abschnitt 14 bis 2,92.
- **Die Messreihe trägt die 4 für Rechnen und Schreiben.** Ich habe die Tabelle aus Abschnitt 14 aus den Rohdaten nachgerechnet, mit demselben Ergebnis: zwischen 3 und 4 liegen 16 Zeilen, gemessen geteilt durch vorhergesagt 0,73 bis 1,21 (Mediane 0,98 und 1,00). Zwischen 2 und 3 sind es 64 Zeilen mit 0,70 bis 1,13. Der Vergleich sagt das Gemessene dort also nicht schlechter voraus.
- **Mein Maß vom Vormittag taugt nicht.** Wie weit kurze Reihen auseinanderliegen, unterscheidet nichts: Am Nachmittag waren es schon bei vier Prozessen 49 bis 57 %. Ich ziehe „unzuverlässig ab 3,5“ zurück.
- **Grenzen des Belegs:** Die 16 Zeilen stammen aus drei Läufen (acht, zehn und zwölf Prozesse) und nur aus den Zeilen des Dienstes. Fürs Zeichnen ist zwischen 3 und 4 nichts gemessen (unter vier Prozessen höchstens 2,47). Der Kommentar in `time-limits.ts:30-32` sollte das sagen (N4).

### 5b. `usual` fürs Zeichnen 26 statt 29: nicht annehmen, zurück auf 29

- **Die Richtung.** Die Grenze hier ist Grenze mal (jetzt geteilt durch `usual`). Ein kleineres `usual` macht jede Grenze fürs Zeichnen außerhalb von GitHub weiter, um 11,5 %. Der Bericht sagt das Gegenteil: „`usual` richtet sich nach den schnelleren; das macht die Grenzen hier strenger“ (Abschnitt 5; ebenso `ap01-messwerte.md`, Abschnitt 11). Sich nach den schnellsten Rechnern zu richten ist die großzügigste Wahl, nicht die strengste.
- **Was die Daten tragen.** Linux bei GitHub, vier Läufe, aus den Protokollen gelesen: 25,2 bis 26,5; 26,2 bis 26,7; 41,2 bis 42,9; 31,7 bis 33,3. Die Mitte der vier liegt bei rund 29, der alte Wert. 26 ist der untere Rand. Die festen Grenzen hielten bei GitHub auf allen vier; mit 26 bekäme der dritte Rechner außerhalb von GitHub das 1,6-Fache, der vierte das 1,25-Fache. Die drei anderen Werte (18; 13,5; 48) liegen in der Mitte ihrer Bereiche oder darüber. Nur das Zeichnen liegt am schnellen Rand, und nur dort gab es den roten Lauf.
- **Der Rechner der Sitzung, ruhig, in meinem Lauf:** Rechnen 0,86 bis 1,00, Schreiben 0,92 bis 0,98, aber Zeichnen 1,11 bis 1,36 (29,0 bis 35,4 ms). Mit 26 sind die Bildgrenzen hier also schon ohne jede Last 11 bis 36 % weiter, mit 29 0 bis 22 %.
- **Ist 29 mit Abnahmepunkt 2 vereinbar?** Weitgehend. Aus den Rohdaten nachgerechnet: Von 14 Läufen neben vier Prozessen (Runden 0 und 1) scheitert mit 29 genau einer an einer Bildgrenze, `r1-4-d`, um ein Bild (83,3 bei erlaubten 78,7); mit 26 keiner. Mein eigener Lauf unter Last besteht mit beiden Werten (Kasten 66,8; erlaubt 95,2 oder 85,3).
- **Empfehlung:** zurück auf 29, wie von der Leitung entschieden, und die beiden Sätze berichtigen. Will die Leitung den einen Fall von 14 nicht hinnehmen, liegt die saubere Stelle woanders: Bildzeiten fallen auf Vielfache von 16,7 ms; das Erlaubte ließe sich auf das nächste ganze Bild aufrunden. Das wäre eine offene Regel mit Eintrag in `05-teststrategie.md`, keine Zahl, die nach einem roten Lauf wandert. Bleibt es bei 26, dann als ausdrückliche Entscheidung der Leitung und im Bericht als Lockerung benannt.
- **Schreiben 48 statt 43:** annehmen. Strenger, und nahe der Mitte von GitHub (40,0 bis 45,6; 59,9 bis 63,2; 47,9 bis 50,4).

## 6. Neue Befunde

| Nr. | Stufe | Ort | Befund | Beleg |
| --- | --- | --- | --- | --- |
| N1 | muss (Auflage) | `apps/desktop/e2e/computer-speed.ts:39` | `drawing: 26` lockert jede Bildgrenze außerhalb von GitHub um 11,5 %, nach einem roten Lauf, gegen die Entscheidung „`usual` bleibt“. Die Messwerte tragen 26 nur als schnellsten Rand | Abschnitt 5b |
| N2 | sollte | `docs/plan/v0.1b/ap01-bericht.md:113`; `ap01-messwerte.md:1426` | „Das macht die Grenzen hier strenger“ ist für das Zeichnen falsch herum | `limitHere` in `time-limits.ts`: `limit * Math.max(1, now / usual)` |
| N3 | sollte | `tools/dev/full-run.ts:191-193` | Fehlt `ps` oder scheitert es, bricht das Skript beim Signal mit einem Fehler ab: Ausgang 1 statt 143, keine Zeile im Protokoll, der Befehl läuft weiter. Am Vormittag erreichte das Signal den Befehl auch ohne `ps` | Von Hand mit einem Pfad ohne `ps`: „TypeError: Cannot read properties of undefined (reading 'trim')“, `sleep 35` lebt. Auf diesem Rechner und bei GitHub gibt es `ps` |
| N4 | sollte | `apps/desktop/e2e/time-limits.ts:30-32` | Der Kommentar sagt allgemein, der Vergleich wachse zwischen 3 und 4 wie das Gemessene. Gemessen ist das nur für Rechnen und Schreiben | Abschnitt 5a |
| N5 | sollte | `apps/desktop/e2e/service-speed.test.ts:237` | „Bei GitHub gibt es das zweite Fenster erst, wenn alles gemessen ist“ gilt für Graph und Tabelle, nicht hier: Für „the whole model …“ entsteht es auch bei GitHub vor der Messung und wird davor und danach gezeigt. Während der Messung ist es versteckt | `openBoard(app)` statt `compareDrawing`. Bei GitHub unkritisch: Mediane 37 bis 114 ms bei Grenze 300 |
| N6 | sollte | `packages/ui/src/inspector/boundaries.test.ts:152-163` | In der Liste fehlen noch: `Object.getOwnPropertyNames(x.props)`, `Reflect.ownKeys(x.props)`, `const { ...rest } = x.props; rest.date`, und ein Vergleich hinter einem Aufruf (`key.toLowerCase() === 'date'`) | Alle vier ergeben `[]` |

## 7. Fragen der Leitung

- **Kann `endAll` einen fremden Prozess treffen?** Praktisch nein. Es verfolgt nur, was unter dem Befehl hängt (über `ps`, Elternprozess), nie Geschwister oder Eltern des Skripts; ein fremder `sleep` daneben überlebte. Denkbar ist nur eine wiederverwendete Prozessnummer innerhalb der fünf Sekunden Frist; dafür müssten in dieser Zeit alle 32.768 Nummern durchlaufen. Umgekehrt entgeht ihm, was sich vor dem Signal vom Befehl gelöst hat (`setsid`): Das läuft weiter und hält die Sperre, und der Nächste sagt richtig „waiting for what … has left running“ (von Hand gesehen).
- **Lässt sich die Sperre mit einer Umgebungsvariable umgehen?** Mit einer alten nicht: Die Marke gilt nur, solange genau dieser Lauf (Prozess und Startzeit) die Sperre hält. Mit Absicht ja, auf drei Wegen: `GITHUB_ACTIONS=true` (schaltet die Sperre ab, wie am Vormittag), `PLATFORM_FULL_RUN_LOCK` auf eine andere Datei, oder die Marke aus der Sperrdatei abschreiben (von Hand gezeigt: Der zweite Lauf lief neben dem ersten). Für `CLAUDE.md`: Wer hier „wie bei GitHub“ misst, startet durch die Sperre und setzt `GITHUB_ACTIONS=true` erst dahinter.
- **Kann die Anwendung ihren Vergleich noch bremsen?** Für Rechnen und Schreiben nicht mehr über den Faden des Dienstes (Probe oben). Über die Platte sah ich keine Wirkung. Fürs Zeichnen hielt meine Probe vom Vormittag. Was bleibt, ist grundsätzlich: Belegt die Anwendung selbst alle Kerne, sieht das für den Vergleich aus wie fremde Last. Das fängt nur GitHub.
- **Ist bei GitHub etwas leichter geworden?** Nein. An den gemessenen Stellen ist nur die Prüfung „Fenster nicht zu sehen“ davor dazugekommen; Gesten, Dauer, Zahl der Messungen und alle Grenzen sind gleich. Mac auf `95b720b`: 36,5; 34,0; 33,1; 18,7 bei Grenze 50,5.
- **Geänderte und neue Tests.** In `full-run.test.ts` und `boundaries.test.ts` ist kein Beispiel und keine Erwartung entfernt; `time-limits.test.ts` ist unverändert. Die 14 Tests zu Signalen fehlen auf Windows begründet (dort beendet ein Signal ohne Rückfrage, das Skript kann nichts weitergeben), und die Datei druckt es: „Windows ends no program by a signal, so nothing is shown for it“ (im Protokoll von GitHub gesehen; 5.133 statt 5.147).

## 8. Nicht geprüft

- **Mac und Windows:** nur aus den Protokollen der Leitung gelesen (`/tmp/claude-0/s/217207265439/scratchpad/ci/`), nichts selbst ausgeführt.
- **`pnpm test:app` ganz und `pnpm app:self-test`:** nicht von mir. Die Zeile der Leitung im Protokoll der Sperre zeigt 885 s, Ausgang 0. Ich fuhr `pnpm app:build` und die fünf Dateien `service-speed`, `graph-speed`, `table-speed`, `comparison`, `time-limits`: ruhig, neben vier Prozessen und mit `GITHUB_ACTIONS=true`, je 25 bestanden.
- **Volle Läufe unter Last:** nicht gefahren.
- **Die Probe über die Platte:** nur eine Stärke (60 Dateien); eine stärkere könnte wirken.
- **Die Zahl 3.672 des Bau-Agenten:** nicht nachgestellt, sein Erzeuger liegt nicht im Zweig. Geprüft mit einem eigenen, größeren.

Mein Arbeitsverzeichnis steht unverändert auf `95b720b`, die Probeverzeichnisse sind entfernt, es läuft kein Prozess von mir, die Sperre ist frei. Ausgaben meiner Läufe: `/tmp/claude-0/s/217207265439/scratchpad/r1/` (`check.log`, `test.log`, `speed-quiet.log`, `speed-load.log`, `speed-github.log`, `e1-quiet.log`, `e1-load.log`, `e1-none.log`, `e1-none-load.log`, `e3.diff`, `m7.log`, `band.js`, `draw.js`, `gen.txt`).

---

# Nachprüfung, Runde 2 (31.12.2026)

| | |
| --- | --- |
| Geprüfter Commit | `5a13696` im Zweig `ap/v0.1b/01-werkzeuge` (Code in `cbc0b72` und `a445bf4`) |
| Verglichen mit | meinem Stand der Runde 1, `95b720b`: acht Dateien, 134 Zeilen dazu, 59 weg |
| Geprüft | 15:39 bis 15:55 UTC, auf dem Rechner der Sitzung (Linux) |
| Modell | Fable 5.2 (`claude-fable-5-2`), Denkstufe mir nicht bekannt |

## 1. Urteil

**Bestanden.** Die Auflage N1 ist erfüllt und N2 bis N6 sind behoben; sonst ist nichts angefasst und keine Prüfung gelockert. Offen ist nur, was ich hier nicht sehen kann: der volle Lauf bei GitHub auf diesem Stand, vor allem der neue Weg unter Windows.

## 2. Stand N1 bis N6

| Nr. | Stand | Beleg |
| --- | --- | --- |
| N1 `usual.drawing` | behoben | `apps/desktop/e2e/computer-speed.ts`: `drawing: 29`; die drei anderen Zahlen (18; 13,5; 48) und `TOO_BUSY = 4` sind unverändert, in `time-limits.ts` ist nur der Kommentar geändert, `limitHere` nicht. Der Kommentar nennt die vier Läufe bei GitHub (25,2 bis 26,5; 26,2 bis 26,7; 41,2 bis 42,9; 31,7 bis 33,3), wie ich sie in Runde 1 aus den Protokollen gelesen habe, und sagt die Richtung richtig: „A smaller number here allows more on every other computer“ |
| N2 „strenger“ | behoben | `ap01-bericht.md`, Abschnitt 5, und `ap01-messwerte.md`, Abschnitt 11: „Ein kleinerer üblicher Wert erlaubt mehr“; 26 ist als Lockerung um 11,5 % benannt. Der eine Fall von 14 (`r1-4-d`, 83,3 bei erlaubten 78,7) steht oben im Bericht unter „Ein Fall bleibt offen“, mit dem Satz, dass die Leitung ihn hinnimmt. Die Läufe, die mit 26 gefahren wurden, sind als solche bezeichnet |
| N3 ohne `ps` | behoben | Von Hand, Pfad ohne `ps`: SIGTERM ergibt 143, der Befehl ist weg, Zeile im Protokoll; SIGINT 130. Mit einem `ps`, das scheitert, und einem Befehl, der SIGTERM überhört: nach der Frist erzwungen beendet, 143. Die vier neuen Tests scheitern bei jeder meiner drei Mutationen (Abschnitt 4) |
| N4 Kommentar an `TOO_BUSY` | behoben | `time-limits.ts`: gemessen an Rechnen und Schreiben des Dienstes; fürs Zeichnen nichts über dem Dreifachen |
| N5 zweites Fenster | behoben | Kommentar in `comparison-drawing.ts` und drei Stellen im Bericht: gilt für Graph und Tabelle; `service-speed` öffnet sein Fenster auch bei GitHub vor der Messung. Am gemessenen Weg ist nichts geändert: `service-speed.test.ts`, `graph-speed.test.ts`, `table-speed.test.ts` sind nicht im Unterschied |
| N6 Liste am Grenztest | behoben | `boundaries.test.ts`: nur Kommentarzeilen, alle vier Formen stehen da. Keine Zeile der Erkennung und kein Beispiel ist geändert |

### Zu N3 im Einzelnen

- **Mit `ps` ist nichts anders als auf `95b720b`.** `runningBelow` gibt nur dann nichts zurück, wenn `ps` nicht mit 0 endet; sonst läuft dieselbe Schleife, und `endAlone` wird nicht erreicht (eine leere Menge gilt als fertig). Von Hand: SIGTERM an `--shell "sleep 41 && echo second"` ergibt 143, `sleep` ist weg, wie in Runde 1. Die 31 Tests von vorher bestehen unverändert.
- **Ohne `ps` hinter einer Shell** bekommt nur die Shell das Signal; was sie gestartet hat, läuft weiter und hält die Sperre. Die Sperrdatei sagt das richtig („waiting for what … has left running“, von Hand gesehen). So steht es im Bericht.
- **Windows: Ich sehe keinen Weg, auf dem das Skript hängen bleibt.** Vorher rief es `command.kill(signal)` und wartete dann ohnehin auf das Ende des Befehls, bevor es selbst endete. Jetzt tut `endAlone` dasselbe und wartet ausdrücklich: Ist der Befehl schon zu Ende, kehrt es sofort zurück; sonst hängt es sich an dessen Ende, bevor es das Signal schickt, und Windows beendet einen Prozess bei `kill` ohne Rückfrage. Der zweite Versuch nach der Frist ändert dort nichts. Das ist gelesen, nicht ausgeführt (Abschnitt 5).

## 3. Sonst etwas angefasst? Eine Prüfung gelockert?

Nein. Der Unterschied besteht aus acht Dateien:

- `computer-speed.ts`: die eine Zahl und ihr Kommentar.
- `time-limits.ts`, `comparison-drawing.ts`, `boundaries.test.ts`: nur Kommentare.
- `full-run.ts`: nur `runningBelow`, `endAlone` und `endAll`.
- `full-run.test.ts`: ein neuer Test in zwei Fassungen und zwei Umgebungen, dazu zwei Importe; kein Test und keine Erwartung entfernt.
- Bericht und Rohdaten.

Nichts unter `tools/checks/`, `.github/`, `apps/desktop/src/` und sonst nichts unter `packages/`. Die einzige geänderte Zahl macht die Grenzen außerhalb von GitHub strenger als auf `95b720b`.

## 4. Was ich laufen ließ, und Gegenproben

| Was | Ergebnis |
| --- | --- |
| `pnpm check` | acht Schritte ok, Ausgang 0 |
| `pnpm test`, durch die Sperre | 154 Dateien, 5.164 Tests, Beispielprojekt gültig, 52 bestanden, Ausgang 0 |
| `pnpm app:build`, dann `service-speed`, `graph-speed`, `table-speed`, `comparison`, `time-limits`, ruhig (15:52 bis 15:54) | 25 bestanden. Zeichnen 31,0 bis 37,5 ms, also das 1,07- bis 1,29-Fache von 29; Rechnen 0,95 bis 1,01; Schreiben 0,99 bis 1,20. „500 boxes“, 95 % der Bilder: 33,3; 16,7; 33,4; 16,8 |
| dieselben fünf Dateien, während daneben meine Mutationsläufe an der Sperre liefen (15:44 bis 15:47) | 25 bestanden, Faktoren 1,06 bis 1,44 |
| `tools/dev/full-run.test.ts` allein | 35 bestanden |
| Mutation: ohne `ps` beendet niemand den Befehl (`if (!left) await endAlone(…)` entfernt) | „reaches the command itself when "ps" is missing“ und „… fails“ scheitern, je in beiden Umgebungen: vier Tests |
| Mutation: einem `ps`, das scheitert, wird geglaubt (`if (status !== 0) return undefined` entfernt) | dieselben vier Tests scheitern |
| Mutation: `endAlone` erzwingt das Ende nach der Frist nicht | dieselben vier Tests scheitern |
| Nach den drei Mutationsläufen | kein Stellvertreter-Prozess übrig |

## 5. Neue Befunde

Keine.

## 6. Nicht geprüft

- **GitHub auf `5a13696`** (Lauf 52991451355 wartete noch auf Rechner). Damit fehlt mir für diesen Stand jeder Beleg von Mac und Windows. Das betrifft vor allem den geänderten Weg unter Windows in `endAll`: Dort gibt es keinen Test dafür (die Tests zu Signalen laufen auf Windows begründet nicht), ich habe ihn nur gelesen.
- **Der Mac ohne `ps`:** Die vier neuen Tests laufen dort mit; ob sie bestehen, zeigt erst der Lauf bei GitHub. Auf Linux setzen sie `/usr/bin/flock` voraus; auf diesem Rechner liegt es dort.
- **`pnpm test:app` ganz und `pnpm app:self-test`:** nicht von mir, nur die fünf Messdateien.
- **Bildzeiten neben vier rechnenden Prozessen mit 29:** nicht neu gemessen. Aus den Rohdaten gilt weiter: einer von 14 scheitert um ein Bild.

Mein Arbeitsverzeichnis steht unverändert auf `5a13696`, das Probeverzeichnis ist entfernt, es läuft kein Prozess von mir, die Sperre ist frei. Ausgaben: `/tmp/claude-0/s/217207265439/scratchpad/r2/` (`check.log`, `test.log`, `speed-quiet.log`, `speed-quiet-2.log`).
