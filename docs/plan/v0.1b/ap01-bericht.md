# Bericht AP1 Werkzeuge der Sitzung

| | |
| --- | --- |
| Zweig | `ap/v0.1b/01-werkzeuge` |
| Geprüfter Commit | `d76f218` (danach nur noch dieser Bericht und die Rohdaten) |
| Basis | `stufe-v0.1b` bei `e5a7662` |
| Runde | 0 |
| Modell | Claude Opus 5.6 (`claude-opus-5-6`); Denkstufe laut Auftrag hoch, von mir nicht nachprüfbar |

## 1. Ergebnis

Fertig. Volle Testläufe laufen auf einem Rechner nacheinander, die Messtests eichen sich an fester Vergleichsarbeit im selben Lauf, die Untergrenze ist berichtigt, und beide Lücken im Grenztest sind geschlossen. Nur auf Linux ausgeführt; für Mac und Windows braucht es den Lauf bei GitHub (Abschnitt 8).

## 2. Abnahmepunkte

| Nr. | Punkt, in Stichworten | Test (Datei und Name) oder Beleg | Stand |
| --- | --- | --- | --- |
| 1 | Zwei zugleich gestartete volle Läufe laufen nacheinander | `tools/dev/full-run.test.ts`: „makes two runs that start at the same time run one after the other“, „lets the second one say for whom it waits, and since when that one runs“, „gives up after the longest time, says so and does not run“, „is taken over from a run that was killed, but only when its command has ended“, „ends as its command ends“, „leaves one line in the log“, „both full runs of the repository start through it“. Mit den echten Befehlen: Abschnitt 3 | erfüllt |
| 2 | Messtests bestehen unter Last und scheitern mit verlangsamtem Code | Messreihen: `ap01-messwerte.md`, Abschnitte 3, 4 und 6. Die Rechnung: `apps/desktop/e2e/time-limits.test.ts`, „allow as much more on any other computer as it is slower, and never less“, „fails on every computer, and says which“, „say nothing on a computer that is too busy, or without a comparison“ | erfüllt |
| 3 | Bei GitHub genau die festen Grenzen | `time-limits.test.ts`: „are exactly the same at GitHub, however slow the computer is“, „are those of the document“. Dazu ein Lauf hier mit `GITHUB_ACTIONS=true` (`ap01-messwerte.md`, Abschnitt 8) | erfüllt, bei GitHub selbst nicht gesehen |
| 4 | `CLAUDE.md` und `docs/arbeitsweise/README.md` nennen die Sperre | trägt die leitende Sitzung nach; was dort stehen muss: Abschnitt 9 | – |
| Festlegung 3 | Untergrenze 10 ms bis 666 Lagen | `time-limits.test.ts`: „allow a command at a view more time with each place it has stored, from 667 on“ | erfüllt |
| Festlegung 4 | Grenztest: Feldname als Konstante; `Object.entries`, `Object.keys` | `packages/ui/src/inspector/boundaries.test.ts`: sechzehn neue Schreibweisen unter „is found as a field in“, acht unter „is not seen as a field in“ | erfüllt |

## 3. Prüfbefehle

Ausgeführt auf Commit `d76f218`:

    $ pnpm check
    ok     types (preload) (4.5 s)
    ok     imports (7.1 s)
    ok     types (pure) (10.4 s)
    ok     types (node) (13.9 s)
    ok     types (web) (17.9 s)
    ok     format (21.3 s)
    ok     types (test) (24.5 s)
    ok     lint (60.3 s)

    $ pnpm test
    Test Files  154 passed (154)
         Tests  5122 passed (5122)
      Duration  171.58s
    … Ergebnis: gueltig, in deterministischer Schreibweise.
    passed: 52, failed: 0

Die ganze Anwendung und die vollen Läufe, auf `ab76842` (der Unterschied zu `d76f218` ist nur die Vergleichsarbeit „Schreiben“ in `computer-speed.ts`; `service-speed` ist danach noch einmal gelaufen, allein, unter Last und als Gegenprobe):

    $ pnpm app:build && pnpm app:self-test
    SELF-TEST-OK electron=45.8.2 platform=linux arch=x64 picture=yes …

    $ pnpm test:app
    Test Files  29 passed (29)
         Tests  383 passed (383)
      Duration  853.65s

Dauern, alle über die neue Sperre, wo es sie gibt:

| Befehl | ruhig | neben vier rechnenden Prozessen |
| --- | --- | --- |
| `pnpm check` | 50 und 60 s | nicht gemessen |
| `pnpm test` | 168 und 175 s | 306 s, alle 5.122 Tests bestanden |
| `pnpm app:build` | 5 s | – |
| `pnpm app:self-test` | 1 s | – |
| `pnpm test:app` | 854 s | 1.188 s, alle 383 Tests bestanden |

`pnpm test:app` war fünf Sekunden nach `pnpm test` gestartet und wartete 163 Sekunden auf ihn; beide bestanden. Unter Last scheiterte außer den Messtests und `check.test.ts` auch sonst kein Test an einer Zeitgrenze.

## 4. Was gebaut wurde

**Die Sperre, `tools/dev/full-run.ts`.** `pnpm test` und `pnpm test:app` starten durch dieses Skript. Es nimmt eine Sperre des Betriebssystems auf `/tmp/platform-full-run.lock` (`flock`, wie `git-remote.sh`), führt den Befehl aus und gibt dessen Ausgang weiter.

- Der zweite Lauf sagt, auf wen er wartet: Befehl, Arbeitsverzeichnis, Prozess, seit wann. Nach 60 Minuten scheitert er mit Ausgang 75 und „NOT RUN“; die Zeit reicht für drei volle Läufe von `pnpm test:app` hintereinander. Mit `PLATFORM_FULL_RUN_WAIT` (Sekunden) lässt sie sich für einen Aufruf ändern.
- Die Sperre hält der Befehl zusammen mit dem Skript. Wird nur das Skript abgebrochen und laufen die Tests weiter, bleibt sie, bis auch sie enden. Danach übernimmt sie der nächste und sagt es. Eine Sperre kann nicht liegen bleiben: Das Betriebssystem gibt sie frei.
- Jeder Lauf schreibt eine Zeile nach `/tmp/platform-full-runs.jsonl`, auch einer, der nicht drankam. Für einen abgebrochenen trägt der nächste die Zeile nach (`"exit":"broken off"`).
- Auf macOS und Windows und bei `GITHUB_ACTIONS=true` tut die Sperre ausdrücklich nichts: Agenten arbeiten nur auf Linux, und bei GitHub hat jeder Lauf seinen eigenen Rechner. Das Protokoll und der Ausgang funktionieren überall gleich.

**Die Eichung, `apps/desktop/e2e/computer-speed.ts` und `time-limits.ts`.** Vier feste Arbeiten, die nichts mit der Anwendung zu tun haben: Rechnen, Rechnen in einem Fenster, Schreiben, Zeichnen. `limitHere(Grenze, Tempo)` gibt bei GitHub die Grenze selbst, sonst Grenze mal Faktor, nie weniger als die Grenze. `FAR_OVER` ist weg.

**Der Grenztest** löst jetzt Konstanten derselben Datei auf und verfolgt, womit die Namen aus `Object.entries(…)`, `Object.keys(…)` und `for … in` verglichen werden.

### Warum die Vergleichsgröße dem Tempo des Rechners folgt

| Gemessen | Verglichen mit | Wann |
| --- | --- | --- |
| Laden, Befehle, Suche | Rechnen: Zeilen erzeugen, ordnen, in die Schreibweise und zurück; ein Faden, viel Speicher, wie im Dienst | vor jeder einzelnen Messung |
| Schreiben | dasselbe Rechnen, dann Prüfsumme, Schreiben, auf die Platte zwingen, umbenennen; so viele Bytes wie beim gemessenen Schreiben | vor jeder einzelnen Messung |
| Modell ins Fenster | dasselbe Rechnen im Prozess eines Fensters | neunmal davor, neunmal danach |
| Bildzeiten, erste Darstellung | Zeichnen: 2.500 Kästen und Linien, je Bild bewegen sich zwischen keinem und allen; Mittel der Bildabstände | direkt davor und direkt danach |
| Anordnen (rechnet im Arbeiter) | Rechnen | neunmal davor, neunmal danach |

- **Sie steigt mit der Last wie das Gemessene.** Neben vier rechnenden Prozessen (Mediane, `ap01-messwerte.md`, Abschnitte 3 und 4): Laden wird 1,6- bis 2,0-mal so lang, das Rechnen 1,8- bis 2,2-mal; Schreiben 1,9- bis 2,1-mal, sein Vergleich 1,9- bis 2,2-mal; erste Darstellung 1,7- bis 1,9-mal, das Zeichnen 1,4- bis 2,3-mal; Anordnen 2,0- bis 2,6-mal, das Rechnen dabei 1,9- bis 2,6-mal.
- **Kurze Befehle sind die Ausnahme.** Was unter rund 4 ms dauert, wird unter dieser Last nicht langsamer (0,7 bis 1,5 ms wie allein), das Rechnen schon. Dort erlaubt die Eichung unter Last mehr, als nötig wäre.
- **Beim Zeichnen reicht der Median nicht.** Bildabstände fallen auf Vielfache von 16,7. Weil im Vergleich mit jedem Bild verschieden viel zu tun ist, sind immer einige Bilder knapp; ihr Mittel wächst gleichmäßig mit dem Aufwand.
- **Der Vergleich hat ein eigenes, leeres Fenster.** Im Fenster der Anwendung hätte alles, was sie dauernd beschäftigt, auch den Vergleich gebremst und die Grenze mit angehoben. Probe: Die Seite der Anwendung rechnete 40 ms je Bild, der Vergleich blieb gleich (vorher 22,9 bis 27,1, dabei 23,8 bis 26,2, mit 1.500 statt 2.500 Kästen).

## 5. Entscheidungen

- **Der übliche Wert der Vergleichsarbeit** (`usual`: Rechnen 18, in einem Fenster 13,5, Schreiben 43, Zeichnen 29 ms) ist auf diesem Rechner gemessen, nicht bei GitHub. Er war heute ungefähr so schnell wie die Linux-Rechner dort: Laden 195 und 204 gegen 198 und 287, Schreiben 47 und 50 gegen 42 bis 62, Kasten verschieben 23 gegen 20 bis 26; beim Anordnen langsamer, 884 bis 974 gegen 743 (Tabelle in `ap01-messwerte.md`, Abschnitt 2). Ohne Last lag der Faktor zwischen 0,85 und 1,3.
- **Überlastet heißt: mehr als viermal so lang wie üblich** (`TOO_BUSY`). Bis zu acht rechnenden Prozessen liegen vier Messreihen nacheinander höchstens 11 % auseinander, bei zwölf 38 %. Dann scheitert der Test und sagt: „This computer is too busy to measure anything … This says nothing about the application.“ Das gilt auch, wenn der gemessene Wert die feste Grenze hielte, wie im Auftrag verlangt.
- **Grenztest als Test am Text, nicht als Regel am Syntaxbaum.** Beide Lücken ließen sich am Text schließen. Über allen Dateien der Oberfläche finden die alte und die neue Fassung dieselben 17 Stellen, alle außerhalb der geprüften Orte; es kam kein Fehlalarm dazu. Eine Regel in `pnpm check` hätte die ganze vorhandene Erkennung neu bauen müssen. Gegenprobe: Mit der alten Fassung scheitern sechzehn der neuen Beispiele, und jede der drei Schreibweisen aus der Prüfung von AP11, in `notes-section.tsx` eingebaut, lässt „read no field of a module by its name“ scheitern. Weiter nicht zu sehen: ein zusammengesetzter Name, eine Konstante aus einer anderen Datei, eine Namensliste, die an eine andere Funktion geht. So steht es auch am Test.
- **Die Vergleichsarbeit läuft auch bei GitHub** und wird dort nur gedruckt (`[computer]`). So lässt sich an jedem Lauf sehen, ob die üblichen Werte noch stimmen. Kommt dort kein Bild, endet das Zeichnen nach 15 Sekunden ohne Folgen.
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

Alle zehn Tests scheitern, jeder an seiner Grenze und nicht an einem Schutz vor dem Hängen. Die Änderungen stehen als Unterschied in `ap01-messwerte.md`, Abschnitt 6; sie sind zurückgenommen.

**Was die Eichung nicht leistet.** Unter Last wird der Test gröber. Mit einer knappen Verlangsamung (40 je Bild, 1.800 beim ersten Bild) scheitern allein alle zehn Tests, unter Last nur acht: Die erste Darstellung mit 2.495 und das Modell ins Fenster mit 437 blieben unter dem, was dort erlaubt war (das zweite damals noch mit einem gröberen Vergleich). Das folgt aus „Grenze mal Faktor“. Reine Rechenarbeit im Fenster bremst die Last zudem kaum, weil das Betriebssystem das Fenster bevorzugt; das Zeichnen als Ganzes wird langsamer. Kleine Verschlechterungen zeigt nur ein ruhiger Rechner oder GitHub.

### Geänderte bestehende Tests

- `time-limits.test.ts`: Der Test zur Untergrenze beschrieb die alte Rechnung (bis 500 Lagen 10 ms, dann 15 je 1.000) und widersprach `05-teststrategie.md`, Abschnitt 6. Zwei Tests beschrieben „außerhalb von GitHub erst über dem Doppelten“; diese Regel entfällt nach dem Auftrag. An ihre Stelle treten strengere: Über der Grenze scheitert es überall.
- `service-speed`, `graph-speed`, `table-speed`: Jede Zahl einer Grenze ist unverändert; sie geht jetzt durch `limitHere`.
- `boundaries.test.ts`: nur Beispiele dazu, keines geändert.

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

- **Mac und Windows.** Der Test der Sperre läuft auf allen drei Systemen; das Warten und das Übernehmen prüft er nur auf Linux, weil es die Sperre nur dort gibt. Auf den anderen prüft er, dass zwei Läufe nebeneinander laufen, und Ausgang, Argumente und Protokoll. Das zweite Fenster für den Vergleich habe ich dort nie gesehen.
- **GitHub.** Kein Lauf; nur hier mit `GITHUB_ACTIONS=true` nachgestellt. Ob die üblichen Werte dort gelten, zeigen die Zeilen `[computer]` im Linux-Auftrag des ersten Laufs: Erwartet ist rund das 1,0-Fache.
- **Ein langsamerer Rechner** wie am 23.12. Nachgestellt ist nur Last, kein kleinerer Takt.
- **Echte Last durch einen zweiten Bau-Agenten.** Näher dran war `pnpm check` in einer Schleife daneben (mit einer früheren Fassung des Vergleichs): Faktoren bis 1,9, alle zehn Tests bestanden.
- **Läufe aus zwei Arbeitsverzeichnissen.** Die echten vollen Läufe kamen beide aus meinem. Dass der Ort der Sperre nicht davon abhängt, steht im Code (`/tmp`, fest).

## 9. Für die Nachbarn

**Für `CLAUDE.md`, Abschnitt 5:** `pnpm test` und `pnpm test:app` laufen auf dem Rechner der Sitzung nie zugleich, gleich aus welchem Arbeitsverzeichnis. Der zweite wartet, bis zu 60 Minuten, und sagt auf wen; danach scheitert er mit „NOT RUN“ (Ausgang 75). Wer sie startet, startet sie im Hintergrund und mit genug Zeit: Ein Aufruf im Vordergrund endet nach höchstens 10 Minuten, im Hintergrund ohne eigene Angabe nach 30, und das Warten zählt mit. Protokoll: `/tmp/platform-full-runs.jsonl`.

**Für `docs/arbeitsweise/README.md`, Abschnitt 7.1:** Die Sperre ist da (`tools/dev/full-run.ts`). Je Lauf eine Zeile JSON: `start` (wann aufgerufen), `waitedSeconds`, `ranSeconds`, `name`, `command`, `folder`, `exit`. Das sind die Wartezeiten und Dauern für die Probe mit zweien. Die Datei liegt im temporären Verzeichnis und überlebt einen Neustart nicht sicher; für `messwerte.md` rechtzeitig abschreiben. `pnpm check` und einzelne Testdateien laufen ohne Sperre.

**Für `05-teststrategie.md`, Abschnitt 6, „Wo die Grenzen geprüft werden“:** Bei GitHub gelten die festen Grenzen. Auf jedem anderen Rechner gilt für alle Zeilen, auch die Bildzeiten, die Grenze mal dem Faktor, um den feste Vergleichsarbeit im selben Lauf langsamer ist als üblich, nie weniger als die Grenze; über dem Vierfachen scheitert der Test, weil der Rechner überlastet ist. Der Satz zur strengeren Rechnung zwischen 501 und 666 Lagen entfällt. T10 in Abschnitt 2 sagt „ohne Nebenlast“; das gilt weiter für GitHub.

**Fallen:**

- Wer in `computer-speed.ts` die Arbeit ändert, muss ihren üblichen Wert neu messen.
- Neue Messtests in dieser Stufe (AP4b, AP5a, AP6a, AP8) nehmen `limitHere` und `speedOf`, sonst scheitern sie neben einem zweiten Agenten.
- Ein Messtest an der Anwendung braucht `openBoard(app)` für den Vergleich und schließt ihn vor der Anwendung.
- Die drei Messtests dauern zusammen rund 40 Sekunden länger als vorher.

## 10. Stand

- 07:33 `b47e48d` Auftrag gelesen, Berichtsdatei angelegt, der alte Stand allein und unter Last gemessen
- 08:22 `58dbac1` die Sperre mit Test; `b3ea103` der Grenztest; `a1c96fa` die Eichung in der ersten Fassung, die Untergrenze
- 08:43 `c691d7f` das Zeichnen im Vergleich hat ein eigenes Fenster
- 09:26 `93a7ab6` das Modell ins Fenster wird mit Rechnen in einem Fenster verglichen: Die Gegenprobe hatte gezeigt, dass der Vergleich im Dienst dort zu großzügig war
- 09:55 `ab76842` volle Läufe allein und unter Last
- 10:43 `d76f218` die Vergleichsarbeit „Schreiben“ zwingt jetzt auch die Ordner auf die Platte (vorher auf Linux ausgelassen, beim Durchlesen gefunden); `service-speed` allein, unter Last und als Gegenprobe wiederholt
- 11:05 `pnpm check` und `pnpm test` auf `d76f218` sauber; Bericht fertig. Als Nächstes: Prüfung
