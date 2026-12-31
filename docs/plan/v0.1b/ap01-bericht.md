# Bericht AP1 Werkzeuge der Sitzung

| | |
| --- | --- |
| Zweig | `ap/v0.1b/01-werkzeuge` |
| Geprüfter Commit | `a445bf4` (danach nur noch dieser Bericht und die Rohdaten) |
| Basis | `stufe-v0.1b` bei `e5a7662` |
| Runde | 2 |
| Modell | Claude Opus 5.6 (`claude-opus-5-6`); Denkstufe laut Auftrag hoch, von mir nicht nachprüfbar |

## 1. Ergebnis

Fertig, auch die Korrekturen aus den Runden 1 und 2. Volle Testläufe laufen auf einem Rechner nacheinander, die Messtests eichen sich an fester Vergleichsarbeit, die von der Anwendung getrennt ist, die Untergrenze ist berichtigt, und beide Lücken im Grenztest sind geschlossen. Alle fünf Befehle sind auf `a445bf4` sauber; bei GitHub ist dieser Stand noch nicht gelaufen (Abschnitt 8).

**Ein Fall bleibt offen:** Von 14 Läufen der Bildzeiten neben vier rechnenden Prozessen scheitert einer um ein Bild (`r1-4-d`, Kasten ziehen, 95 % der Bilder: 83,3 ms bei erlaubten 78,7). Die leitende Sitzung nimmt das hin.

## Runde 2: was sich geändert hat

| Punkt | Was geändert | Test oder Beleg |
| --- | --- | --- |
| N1 `usual` fürs Zeichnen | Zurück auf 29. Der Kommentar nennt die vier Läufe bei GitHub; 29 ist ihre Mitte. `limitHere` und alle anderen Zahlen sind unverändert | `ap01-messwerte.md`, Abschnitt 11. Aus den Rohdaten der 14 Läufe nachgerechnet: mit 29 scheitert einer, mit 26 keiner |
| N2 „strenger“ | Berichtigt in Abschnitt 5 und in `ap01-messwerte.md`, Abschnitt 11: Ein kleinerer üblicher Wert erlaubt mehr. 26 war eine Lockerung um 11,5 %, keine strengere Wahl | die beiden Stellen |
| N3 ohne `ps` | Fehlt `ps` oder scheitert es, bekommt der Befehl selbst das Signal; nach fünf Sekunden wird er erzwungen beendet. Das Skript wartet auf sein Ende, endet mit 128 plus Nummer und schreibt seine Zeile. Was der Befehl gestartet hat, kann dann weiterlaufen; die Sperrdatei nennt es | `full-run.test.ts`: „reaches the command itself when "ps" is missing“ und „… fails“, je mit und ohne Sperre. Alle vier scheiterten vorher |
| N4 Kommentar an `TOO_BUSY` | Gemessen ist die 4 an Rechnen und Schreiben; fürs Zeichnen ist über dem Dreifachen nichts gemessen | `time-limits.ts` |
| N5 zweites Fenster | Kein Code. „Bei GitHub erst nach allen Messungen“ gilt für Graph und Tabelle. In `service-speed` entsteht das Fenster auch dort vor der Messung von „the whole model …“; während der Messung ist es versteckt | Kommentar in `comparison-drawing.ts`; berichtigt in „Runde 1“ und in den Abschnitten 4 und 5 |
| N6 Liste am Grenztest | Vier Formen ergänzt: `Object.getOwnPropertyNames`, `Reflect.ownKeys`, `{ ...rest }`, ein Vergleich hinter einem Aufruf. Die Erkennung ist unverändert | `boundaries.test.ts`, nur der Kommentar |

## Runde 1: was sich geändert hat

| Punkt der Korrektur | Was geändert | Test oder Beleg |
| --- | --- | --- |
| 1 Grenztest (Befund 1) | Ein Feld, das in `Object.keys(…)` oder `Object.entries(…)` beim Namen gelesen wird, wird wieder gefunden | `boundaries.test.ts`: zwölf neue Beispiele unter „The names of what is in a field“ und „An object made of the list again“; zehn davon scheiterten auf `32d96f0`, `for … in` und `Object.values` nicht. Alte und neue Erkennung über alle 91 Beispiele und 3.672 erzeugte Schreibweisen: Verloren geht nur der Fehlalarm der alten, das Feld `filter` in `Object.entries(…).filter(…)`. Runde 0 hatte 2.016 der 3.672 verloren |
| 1 Liste des Nichtgesehenen (Befund 8) | Geschlossen: gespeicherte Liste in einer Schleife, `entry[0]`, `function ([key])`, `let`. Nicht geschlossen und am Test aufgeführt: `FIELDS.date`, `new Map(…).get('date')`, `in`, `Object.hasOwn`, `Reflect.get`, `startsWith` und weitere | vier Beispiele „is found“, drei „is not seen“. Über alle 197 Dateien der Oberfläche weiter dieselben 17 Stellen |
| 2 Eichung des Dienstes (Befund 2) | Rechnen und Schreiben laufen in einem eigenen Prozess (`comparison-process.ts`), auch beim Anordnen | `comparison.test.ts`: „calculating and writing are not slowed by the process of the test …“ (mit dem Schreiben im alten Prozess: 3.957 statt unter 1.000). Mit der Probe des Prüf-Agenten scheitert `service-speed` in allen sieben Läufen: allein alle vier Projekte, unter Last eines bis drei der vier (`ap01-messwerte.md`, Abschnitt 15) |
| 3 Ausgang bei einem Signal (Befund 3) | Immer 128 plus Nummer | `full-run.test.ts`: „that ends the command is no success“ (SIGKILL, SIGTERM), „to the script reaches the command“ (SIGHUP, SIGINT, SIGTERM). Die beiden Gegenproben des Prüf-Agenten: vier und zehn Tests scheitern. Windows kennt solche Signale nicht; dort laufen diese 14 Tests nicht, und der Test sagt es. Deshalb sind es auf Windows 14 weniger als auf dem Mac (5.133 statt 5.147) |
| 4 Mac | Bei GitHub gibt es das zweite Fenster in den Tests für Graph und Tabelle erst, wenn alles gemessen ist: nichts zu sehen, kein Zeichnen davor, kein Aufräumen danach. Auf anderen Rechnern ist es nur beim Zeichnen zu sehen; danach verschwindet es, und es vergehen 300 ms. Vor jeder Geste prüft der Test, dass es nicht zu sehen ist | `comparison.test.ts`: „is on the screen only while something is drawn in it“, „does not exist at GitHub before everything is measured“. Mac: Lauf 52975890473 auf `38548e7`, grün. 95 % der Bilder: verschieben 31,4, zoomen 34,6, Kasten 36,2, Subsystem 20,3 (vorher bis 65,9; in v0.1a 17,9 bis 38,1). Der Kasten liegt 1,4 über den vier Werten aus v0.1a (33,3 bis 34,8), die Grenze ist 50,5 |
| Befund 4 | Ein Signal am Skript beendet den Befehl mit allem, was er gestartet hat; was nach fünf Sekunden noch läuft, wird erzwungen beendet. Erst danach endet das Skript und schreibt das Protokoll. Die Sperrdatei nennt auch den, der etwas laufen ließ | „ends everything that the command has started, also behind a shell“, „ends also what does not listen to it“, „names a run that has ended, but has left something behind“, „is not waited for any longer by a run that was ended meanwhile“. Echt gesehen: `timeout 30 pnpm test:app graph-speed` und SIGTERM an `pnpm test`; nichts blieb laufen, Ausgang 143 im Protokoll |
| Befund 5 | Die Stellvertreter enden, sobald ihr Test samt Ordner weg ist, spätestens nach zwei Minuten | „a command of these tests ends when the test has gone, whatever went wrong“. Nach allen Gegenproben blieb keiner übrig |
| Befund 6, `TOO_BUSY` | Bleibt 4 statt 3, mit der dafür verlangten Messreihe; von der leitenden Sitzung angenommen | Abschnitt 5 und `ap01-messwerte.md`, Abschnitt 14 |
| Befund 7, `usual` | Schreiben 48 statt 43 (neu gemessen, strenger; angenommen). Zeichnen 26 statt 29: nicht angenommen, in Runde 2 zurück auf 29 | Abschnitt 5 und `ap01-messwerte.md`, Abschnitt 11 |
| Lauf in einem Lauf | Läuft, ohne zu warten; im Protokoll steht `"inside":true`. Wer es nur behauptet, wartet | „is not waited for by a run inside of the run that has it“, „is waited for by a run that only says it was inside of one“ |

**Berichtigte Aussagen aus Runde 0:** „Ohne Last lag der Faktor zwischen 0,85 und 1,3“ galt nur am Morgen; der Prüf-Agent maß allein 1,19 bis 1,64, ich am Nachmittag 0,88 bis 1,6. „Bis zu acht Prozessen liegen die Messreihen höchstens 11 % auseinander“ galt auch nur am Morgen; am Nachmittag waren es schon bei vier Prozessen bis zu 57 %. „Nichts mit der Anwendung zu tun“ stimmte für die Zeilen des Dienstes nicht; jetzt stimmt es.

## 2. Abnahmepunkte

| Nr. | Punkt, in Stichworten | Test (Datei und Name) oder Beleg | Stand |
| --- | --- | --- | --- |
| 1 | Zwei zugleich gestartete volle Läufe laufen nacheinander | `tools/dev/full-run.test.ts`: „makes two runs that start at the same time run one after the other“, „lets the second one say for whom it waits, and since when that one runs“, „gives up after the longest time, says so and does not run“, „is taken over from a run that was killed, but only when its command has ended“, „ends as its command ends“, „leaves one line in the log“, „both full runs of the repository start through it“, dazu die Tests zu Signalen (Runde 1). Mit den echten Befehlen: Abschnitt 3 | erfüllt |
| 2 | Messtests bestehen unter Last und scheitern mit verlangsamtem Code | Messreihen: `ap01-messwerte.md`, Abschnitte 12, 13, 15 und 16. Die Rechnung: `apps/desktop/e2e/time-limits.test.ts`, „allow as much more on any other computer as it is slower, and never less“, „fails on every computer, and says which“, „say nothing on a computer that is too busy, or without a comparison“. Unabhängig von der Anwendung: `comparison.test.ts` | erfüllt |
| 3 | Bei GitHub genau die festen Grenzen | `time-limits.test.ts`: „are exactly the same at GitHub, however slow the computer is“, „are those of the document“. Bei GitHub gesehen: In keiner Zeile steht `here` (Lauf 52975890473, alle drei Systeme grün) | erfüllt |
| 4 | `CLAUDE.md` und `docs/arbeitsweise/README.md` nennen die Sperre | trägt die leitende Sitzung nach; was dort stehen muss: Abschnitt 9 | – |
| Festlegung 3 | Untergrenze 10 ms bis 666 Lagen | `time-limits.test.ts`: „allow a command at a view more time with each place it has stored, from 667 on“ | erfüllt |
| Festlegung 4 | Grenztest: Feldname als Konstante; `Object.entries`, `Object.keys` | `packages/ui/src/inspector/boundaries.test.ts`: 32 neue Schreibweisen unter „is found as a field in“, elf unter „is not seen as a field in“ | erfüllt |

## 3. Prüfbefehle

Alles auf Commit `a445bf4`:

    $ pnpm check
    ok     types (preload) (2.9 s)
    ok     imports (7.3 s)
    ok     types (pure) (9.7 s)
    ok     types (node) (13.4 s)
    ok     types (web) (16.2 s)
    ok     format (20.1 s)
    ok     types (test) (24.2 s)
    ok     lint (59.4 s)

    $ pnpm test
    Test Files  154 passed (154)
         Tests  5164 passed (5164)
      Duration  180.22s
    … passed: 52, failed: 0

    $ pnpm app:build && pnpm app:self-test
    SELF-TEST-OK electron=45.8.2 platform=linux arch=x64 picture=yes …

    $ pnpm test:app
    Test Files  30 passed (30)
         Tests  387 passed (387)
      Duration  925.08s

| Befehl | ruhig, `a445bf4` | Runde 0, ruhig | Runde 0, neben vier rechnenden Prozessen |
| --- | --- | --- | --- |
| `pnpm check` | 60 s | 50 und 60 s | nicht gemessen |
| `pnpm test` | 184 s | 168 und 175 s | 306 s, alle bestanden |
| `pnpm app:build` | 5 s | 5 s | – |
| `pnpm app:self-test` | 2 s | 1 s | – |
| `pnpm test:app` | 925 s | 854 s | 1.188 s, alle bestanden |

In Runde 0 war `pnpm test:app` fünf Sekunden nach `pnpm test` gestartet und wartete 163 Sekunden auf ihn; beide bestanden. Der Prüf-Agent sah dasselbe aus zwei Arbeitsverzeichnissen (584 Sekunden gewartet).

## 4. Was gebaut wurde

**Die Sperre, `tools/dev/full-run.ts`.** `pnpm test` und `pnpm test:app` starten durch dieses Skript. Es nimmt eine Sperre des Betriebssystems auf `/tmp/platform-full-run.lock` (`flock`, wie `git-remote.sh`), führt den Befehl aus und gibt dessen Ausgang weiter.

- Ein Signal am Skript (SIGTERM, SIGHUP, SIGINT) beendet den Befehl mit allem, was er gestartet hat.
- Der zweite Lauf sagt, auf wen er wartet: Befehl, Arbeitsverzeichnis, Prozess, seit wann. Nach 60 Minuten scheitert er mit Ausgang 75 und „NOT RUN“; die Zeit reicht für drei volle Läufe von `pnpm test:app` hintereinander. Mit `PLATFORM_FULL_RUN_WAIT` (Sekunden) lässt sie sich für einen Aufruf ändern.
- Die Sperre hält der Befehl zusammen mit dem Skript. Wird nur das Skript abgebrochen und laufen die Tests weiter, bleibt sie, bis auch sie enden. Danach übernimmt sie der nächste und sagt es. Eine Sperre kann nicht liegen bleiben: Das Betriebssystem gibt sie frei.
- Jeder Lauf schreibt eine Zeile nach `/tmp/platform-full-runs.jsonl`, auch einer, der nicht drankam. Für einen abgebrochenen trägt der nächste die Zeile nach (`"exit":"broken off"`).
- Auf macOS und Windows und bei `GITHUB_ACTIONS=true` tut die Sperre ausdrücklich nichts: Agenten arbeiten nur auf Linux, und bei GitHub hat jeder Lauf seinen eigenen Rechner. Das Protokoll und der Ausgang funktionieren überall gleich.

**Die Eichung, `apps/desktop/e2e/computer-speed.ts` und `time-limits.ts`.** Vier feste Arbeiten, die nichts mit der Anwendung zu tun haben: Rechnen und Schreiben in einem eigenen Prozess (`comparison-process.ts`), Rechnen und Zeichnen in einem eigenen Fenster (`comparison-drawing.ts`). `limitHere(Grenze, Tempo)` gibt bei GitHub die Grenze selbst, sonst Grenze mal Faktor, nie weniger als die Grenze. `FAR_OVER` ist weg.

**Der Grenztest** löst jetzt Konstanten derselben Datei auf und verfolgt, welches Feld in ihnen gelesen wird und womit die Namen aus `Object.entries(…)`, `Object.keys(…)` und `for … in` verglichen werden.

### Warum die Vergleichsgröße dem Tempo des Rechners folgt

| Gemessen | Verglichen mit | Wann |
| --- | --- | --- |
| Laden, Befehle, Suche | Rechnen: Zeilen erzeugen, ordnen, in die Schreibweise und zurück; ein Faden, viel Speicher, wie im Dienst | vor jeder einzelnen Messung |
| Schreiben | dasselbe Rechnen, dann Prüfsumme, Schreiben, auf die Platte zwingen, umbenennen; so viele Bytes wie beim gemessenen Schreiben | vor jeder einzelnen Messung |
| Modell ins Fenster | dasselbe Rechnen in einem eigenen Fenster | neunmal davor, neunmal danach |
| Bildzeiten, erste Darstellung | Zeichnen: 2.500 Kästen und Linien, je Bild bewegen sich zwischen keinem und allen; Mittel der Bildabstände | direkt davor und direkt danach; in den Tests für Graph und Tabelle bei GitHub erst am Ende |
| Anordnen (rechnet im Arbeiter) | Rechnen | neunmal davor, neunmal danach |

- **Sie sagt das Gemessene voraus, bis zum Vierfachen.** Jede Zeile des Dienstes über 15 ms, geteilt durch ihren Vergleich und bezogen auf das Verhältnis ohne Last: 0,70 bis 1,13 zwischen dem Zwei- und Dreifachen (51 Zeilen), 0,73 bis 1,21 zwischen dem Drei- und Vierfachen (16 Zeilen). 1,00 wäre genau; meist erlaubt der Vergleich etwas zu viel.
- **Sie steigt mit der Last wie das Gemessene.** Runde 0, neben vier rechnenden Prozessen (Mediane, `ap01-messwerte.md`, Abschnitte 3 und 4): Laden wird 1,6- bis 2,0-mal so lang, das Rechnen 1,8- bis 2,2-mal; Schreiben 1,9- bis 2,1-mal, sein Vergleich 1,9- bis 2,2-mal; erste Darstellung 1,7- bis 1,9-mal, das Zeichnen 1,4- bis 2,3-mal; Anordnen 2,0- bis 2,6-mal, das Rechnen dabei 1,9- bis 2,6-mal.
- **Kurze Befehle sind die Ausnahme.** Was unter rund 4 ms dauert, wird unter dieser Last nicht langsamer (0,7 bis 1,5 ms wie allein), das Rechnen schon. Dort erlaubt die Eichung unter Last mehr, als nötig wäre.
- **Beim Zeichnen reicht der Median nicht.** Bildabstände fallen auf Vielfache von 16,7. Weil im Vergleich mit jedem Bild verschieden viel zu tun ist, sind immer einige Bilder knapp; ihr Mittel wächst gleichmäßig mit dem Aufwand.
- **Der Vergleich ist von der Anwendung getrennt.** In ihrem Prozess oder Fenster hätte alles, was sie dauernd beschäftigt, auch den Vergleich gebremst und die Grenze mit angehoben. Gemeinsam bleiben Prozessor und Platte, beim Zeichnen auch der Zeichenprozess von Electron. Probe: Die Seite der Anwendung rechnete 40 ms je Bild, der Vergleich blieb gleich (vorher 22,9 bis 27,1, dabei 23,8 bis 26,2, mit 1.500 statt 2.500 Kästen).

## 5. Entscheidungen

- **Der übliche Wert der Vergleichsarbeit** (`usual`: Rechnen 18, in einem Fenster 13,5, Schreiben 48, Zeichnen 29 ms). Erlaubt ist die Grenze mal (gemessen geteilt durch üblich): Ein kleinerer üblicher Wert erlaubt mehr. Die Linux-Rechner bei GitHub streuen selbst um rund das 1,6-Fache. In vier Läufen brauchten sie fürs Rechnen 16,0 bis 24,8, in einem Fenster 12,2 bis 20,2, fürs Schreiben 40,0 bis 63,2, fürs Zeichnen 25,2 bis 42,9. Die gewählten Werte liegen in diesen Bereichen.
  - Schreiben: Der Ort der Arbeit hat sich geändert, deshalb neu gemessen: 46,3 bis 49,2. Im selben Augenblick dauert die Arbeit im eigenen Prozess so lange wie im alten. 48 statt 43 erlaubt weniger, ist also strenger.
  - Zeichnen: 29 liegt in der Mitte der vier Läufe bei GitHub. In Runde 1 hatte ich nach einem roten Lauf 26 gewählt und das hier als strenger bezeichnet. Das war falsch herum: 26 ist der schnelle Rand und machte jede Bildgrenze außerhalb von GitHub um 11,5 % weiter. Mit 29 bleibt der eine Fall von 14 aus Abschnitt 1.
- **Überlastet heißt: mehr als viermal so lang wie üblich** (`TOO_BUSY`). Mit 3 scheiterte einer von drei Läufen neben den vereinbarten vier Prozessen mit 3,09 (am Nachmittag war der Rechner langsamer). Die Messreihe dazwischen: Das Schwanken einzelner Reihen taugt nicht als Maß, es ist schon bei vier Prozessen groß. Ob das Gemessene genauso viel langsamer wird, taugt: Das gilt zwischen drei und vier so gut wie zwischen zwei und drei. Darüber gibt es kaum Messungen. Das ist an Rechnen und Schreiben gemessen; fürs Zeichnen kam höchstens rund das 2,5-Fache vor. Wird der Test überlastet, sagt er: „This computer is too busy to measure anything … This says nothing about the application.“ Das gilt auch, wenn der gemessene Wert die feste Grenze hielte, wie im Auftrag verlangt.
- **Grenztest als Test am Text, nicht als Regel am Syntaxbaum.** Beide Lücken ließen sich am Text schließen. Über allen Dateien der Oberfläche finden die alte und die neue Fassung dieselben 17 Stellen, alle außerhalb der geprüften Orte; es kam kein Fehlalarm dazu. Eine Regel in `pnpm check` hätte die ganze vorhandene Erkennung neu bauen müssen. Gegenprobe: Mit der alten Fassung scheitern sechzehn der neuen Beispiele, und jede der drei Schreibweisen aus der Prüfung von AP11, in `notes-section.tsx` eingebaut, lässt „read no field of a module by its name“ scheitern. Was der Test weiter nicht sieht, steht vollständig am Test.
- **Die Vergleichsarbeit läuft auch bei GitHub** und wird dort nur gedruckt (`[computer]`), das Zeichnen für Graph und Tabelle erst nach allen Messungen. Das Fenster, in dem für „the whole model …“ gerechnet wird, gibt es auch dort schon davor; während der Messung ist es versteckt. So lässt sich an jedem Lauf sehen, ob die üblichen Werte noch stimmen. Kommt dort kein Bild, endet das Zeichnen nach 15 Sekunden ohne Folgen.
- **Ein Teil-Lauf wie `pnpm test:app graph-speed` nimmt die Sperre auch.** Ein Messtest braucht Ruhe. Einzelne Dateien über `vitest run <Datei>` laufen ohne Sperre.
- **`check.test.ts` behält seine 180 s.** Je Test 51 bis 55 s allein, 84 bis 101 s unter Last, in `pnpm test` unter Last 120 und 133 s. Auf einem anderthalbmal so langsamen Rechner wie am 23.12. könnte das unter Last knapp werden; das ist gerechnet, nicht gemessen.

### Die Gegenprobe

| Was | Wie verlangsamt (zusätzliche Rechenarbeit in ms, auf dem ruhigen Rechner) | allein | unter Last |
| --- | --- | --- | --- |
| Laden | 2.000 dazu | scheitert | scheitert |
| Befehle | 22 dazu, `view.setNodes` 95 | scheitert | scheitert |
| Schreiben | 170 dazu | scheitert | scheitert |
| Suche | 110 dazu | scheitert | scheitert |
| Modell ins Fenster | 700 dazu | scheitert | scheitert |
| Bilder in Graph und Tabelle | 80 je Bild | scheitert | scheitert |
| Erste Darstellung | 3.500 dazu | scheitert | scheitert |
| Anordnen | neunmal statt einmal | scheitert | scheitert |

In Runde 1 mit dem neuen Vergleich wiederholt: Alle zehn Tests scheitern, jeder an seiner Grenze. Die Tabelle scheiterte unter Last zuerst an einem Klick nach 10 Sekunden, weil auch der Graph davor verlangsamt war; allein verlangsamt scheitert sie an ihrer Grenze. Die Änderungen stehen als Unterschied in `ap01-messwerte.md`, Abschnitt 6; sie sind zurückgenommen.

**Was die Eichung nicht leistet.** Unter Last wird der Test gröber. Zwischen dem Zwei- und dem Vierfachen erlaubt er mehr als die alte Regel, die über dem Doppelten immer scheiterte. Mit einer knappen Verlangsamung (40 je Bild, 1.800 beim ersten Bild) scheitern allein alle zehn Tests, unter Last nur acht (Runde 0): Die erste Darstellung mit 2.495 und das Modell ins Fenster mit 437 blieben unter dem, was dort erlaubt war (das zweite damals noch mit einem gröberen Vergleich). Das folgt aus „Grenze mal Faktor“. Reine Rechenarbeit im Fenster bremst die Last zudem kaum, weil das Betriebssystem das Fenster bevorzugt; das Zeichnen als Ganzes wird langsamer. Kleine Verschlechterungen zeigt nur ein ruhiger Rechner oder GitHub.

### Geänderte bestehende Tests

- `time-limits.test.ts`: Der Test zur Untergrenze beschrieb die alte Rechnung (bis 500 Lagen 10 ms, dann 15 je 1.000) und widersprach `05-teststrategie.md`, Abschnitt 6. Zwei Tests beschrieben „außerhalb von GitHub erst über dem Doppelten“; diese Regel entfällt nach dem Auftrag. An ihre Stelle treten strengere: Über der Grenze scheitert es überall.
- `service-speed`, `graph-speed`, `table-speed`: Jede Zahl einer Grenze ist unverändert; sie geht jetzt durch `limitHere`.
- `boundaries.test.ts`: nur Beispiele dazu, keines geändert. Die Erkennung selbst ist umgebaut; verloren geht nur der Fehlalarm `filter`.

### Geschützte Dateien

| Datei | Warum |
| --- | --- |
| `package.json` | `test` startet durch die Sperre; die Befehle dahinter sind dieselben |
| `tools/dev/full-run.ts` (neu) | die Sperre |
| `tools/dev/full-run.test.ts` (neu) | ihr Test |

`apps/desktop/package.json` (Skript `test:app`) steht nicht auf der Schutzliste, ist aber von derselben Art. An `tools/checks/` ist nichts geändert.

## 6. Abweichungen von docs/architecture/

Keine. `05-teststrategie.md`, Abschnitt 6, beschreibt noch den alten Stand (Abschnitt 9).

## 7. Neue Abhängigkeiten

Keine.

## 8. Nicht geprüft

- **GitHub auf dem letzten Stand.** `a445bf4` ist dort noch nicht gelaufen; das Hochladen dieses Berichts startet den vollen Lauf. Auf `95b720b` war er auf Linux, Windows und Mac grün (Lauf 52980739665, von der leitenden Sitzung gemeldet; Mac, „500 boxes“, 95 % der Bilder: 36,5; 34,0; 33,1; 18,7). Selbst auf einem Mac gesehen habe ich nichts. Das Warten und Übernehmen der Sperre prüft der Test nur auf Linux, weil es sie nur dort gibt.
- **Bildzeiten unter Last nach Runde 2.** Nicht neu gemessen; mit 29 aus den Rohdaten nachgerechnet.
- **Woran es auf dem Mac genau lag:** am sichtbaren Fenster, am Zeichnen davor oder am Aufräumen. Alle drei sind bei GitHub weg; welches es war, habe ich nicht untersucht. Auf einem Mac außerhalb von GitHub bleibt das Zeichnen kurz vor der Geste.
- **Ein langsamerer Rechner** wie am 23.12. Am Nachmittag war dieser hier rund 1,3-mal so langsam wie am Morgen; langsamer habe ich ihn nicht gesehen.
- **Echte Last durch einen zweiten Bau-Agenten.** Näher dran war `pnpm check` in einer Schleife daneben (mit einer früheren Fassung des Vergleichs): Faktoren bis 1,9, alle zehn Tests bestanden.
- **Volle Läufe unter Last nach der Korrektur.** `pnpm test` und `pnpm test:app` ganz neben vier Prozessen habe ich nur in Runde 0 gefahren; die drei Messtests auch in Runde 1.

## 9. Für die Nachbarn

**Für `CLAUDE.md`, Abschnitt 5:** `pnpm test` und `pnpm test:app` laufen auf dem Rechner der Sitzung nie zugleich, gleich aus welchem Arbeitsverzeichnis. Der zweite wartet, bis zu 60 Minuten, und sagt auf wen; danach scheitert er mit „NOT RUN“ (Ausgang 75). Wird ein Lauf abgebrochen, endet alles, was er gestartet hat. Wer sie startet, startet sie im Hintergrund und mit genug Zeit: Ein Aufruf im Vordergrund endet nach höchstens 10 Minuten, im Hintergrund ohne eigene Angabe nach 30, und das Warten zählt mit. Protokoll: `/tmp/platform-full-runs.jsonl`.

**Für `docs/arbeitsweise/README.md`, Abschnitt 7.1:** Die Sperre ist da (`tools/dev/full-run.ts`). Je Lauf eine Zeile JSON: `start` (wann aufgerufen), `waitedSeconds`, `ranSeconds`, `name`, `command`, `folder`, `exit`, bei einem Lauf in einem Lauf auch `inside`. Das sind die Wartezeiten und Dauern für die Probe mit zweien. Die Datei liegt im temporären Verzeichnis und überlebt einen Neustart nicht sicher; für `messwerte.md` rechtzeitig abschreiben. `pnpm check` und einzelne Testdateien laufen ohne Sperre.

**Für `05-teststrategie.md`, Abschnitt 6, „Wo die Grenzen geprüft werden“:** Bei GitHub gelten die festen Grenzen. Auf jedem anderen Rechner gilt für alle Zeilen, auch die Bildzeiten, die Grenze mal dem Faktor, um den feste Vergleichsarbeit im selben Lauf langsamer ist als üblich, nie weniger als die Grenze; über dem Vierfachen scheitert der Test, weil der Rechner überlastet ist. Der Satz zur strengeren Rechnung zwischen 501 und 666 Lagen entfällt. T10 in Abschnitt 2 sagt „ohne Nebenlast“; das gilt weiter für GitHub.

**Fallen:**

- Wer in `computer-speed.ts` die Arbeit ändert, muss ihren üblichen Wert neu messen.
- Neue Messtests in dieser Stufe (AP4b, AP5a, AP6a, AP8) nehmen `limitHere` und `speedOf`, sonst scheitern sie neben einem zweiten Agenten.
- Ein Messtest vergleicht nie im Prozess oder Fenster der Anwendung: `startComparison()` zum Rechnen und Schreiben, `compareDrawing(app)` zum Zeichnen; beide schließt er vor der Anwendung.
- Die drei Messtests dauern zusammen rund 40 Sekunden länger als vorher.

## 10. Stand

- 07:33 `b47e48d` Auftrag gelesen, Berichtsdatei angelegt, der alte Stand allein und unter Last gemessen
- 08:22 `58dbac1` die Sperre mit Test; `b3ea103` der Grenztest; `a1c96fa` die Eichung in der ersten Fassung, die Untergrenze
- 08:43 `c691d7f` das Zeichnen im Vergleich hat ein eigenes Fenster
- 09:26 `93a7ab6` das Modell ins Fenster wird mit Rechnen in einem Fenster verglichen: Die Gegenprobe hatte gezeigt, dass der Vergleich im Dienst dort zu großzügig war
- 09:55 `ab76842` volle Läufe allein und unter Last
- 10:43 `d76f218` die Vergleichsarbeit „Schreiben“ zwingt jetzt auch die Ordner auf die Platte (vorher auf Linux ausgelassen, beim Durchlesen gefunden); `service-speed` allein, unter Last und als Gegenprobe wiederholt
- 11:05 `pnpm check` und `pnpm test` auf `d76f218` sauber; Bericht fertig. Als Nächstes: Prüfung
- 11:06 `32d96f0` gemeldet; Prüfung nicht bestanden, Korrektur Runde 1
- 12:17 `3ac4a1c` Grenztest, Signale, eigener Prozess für den Vergleich
- 13:11 `1167f73` das zweite Fenster stört nicht mehr; hochgeladen, Linux und Windows bei GitHub grün
- 13:46 `38548e7` Zahlen nach den neuen Messreihen; hochgeladen
- 14:07 alle fünf Befehle auf `38548e7` sauber
- 14:20 Lauf 52975890473 bei GitHub auf `38548e7`: Linux, Mac und Windows grün; Bericht fertig. Als Nächstes: Nachprüfung
- 14:21 `95b720b` gemeldet; Nachprüfung bestanden mit Auflagen, Korrektur Runde 2
- 15:13 `cbc0b72` ohne `ps` erreicht das Signal den Befehl; `a445bf4` Zeichnen wieder 29, Kommentare
- 15:32 alle fünf Befehle auf `a445bf4` sauber; Bericht und Messwerte berichtigt, alles in einem Zug hochgeladen. Als Nächstes: der volle Lauf bei GitHub
