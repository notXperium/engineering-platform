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
