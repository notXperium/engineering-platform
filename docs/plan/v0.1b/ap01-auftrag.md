# Auftrag AP1 Werkzeuge der Sitzung

| | |
| --- | --- |
| Stufe | v0.1b |
| Zweig, den du anlegst | `ap/v0.1b/01-werkzeuge` |
| Basis | Zweig `stufe-v0.1b`; den Commit nennt dir die leitende Sitzung in der Startnachricht |
| Rolle | Bau-Agent (`builder`), Opus, Denkstufe hoch (`high`) |
| Dein Bericht | `docs/plan/v0.1b/ap01-bericht.md` in deinem Zweig |
| Runde | 2 (Korrektur; die Abschnitte „Korrektur, Runde 1“ und „Korrektur, Runde 2“ stehen am Ende; es gilt der letzte) |

## 1. Ziel

Auf dem Rechner einer Sitzung arbeiten mehrere Agenten in getrennten Arbeitsverzeichnissen. In v0.1a scheiterten dort Testläufe immer wieder an Zeitgrenzen, nur weil ein zweiter Lauf daneben lief. Am Ende dieses Pakets gilt: Volle Testläufe laufen auf einem Rechner nacheinander, und die Messtests eichen sich am Tempo des Rechners, auf dem sie laufen. Das ist die Bedingung dafür, dass in dieser Stufe einmal zwei Bau-Agenten zugleich bauen dürfen (Entscheidung Nr. 90 des Nutzers). Keine Prüfung wird dabei lockerer; bei GitHub ändert sich an keiner Grenze etwas.

## 2. Zuerst lesen

Pflicht, in dieser Reihenfolge:

1. `CLAUDE.md`
2. `docs/plan/v0.1b.md`, Abschnitt AP1 und Abschnitt 4 („Die Probe mit zweien“)
3. `docs/architecture/05-teststrategie.md`, Abschnitt 2 (T8, T10), Abschnitt 6 ganz (die Grenzen, „Geändert mit den Messungen von AP12“, „Wo die Grenzen geprüft werden“), Abschnitt 7 und Abschnitt 8
4. `docs/arbeitsweise/README.md`, Abschnitt 7.1 (wozu die Sperre da ist) und Abschnitt 7.6 (das Muster für eine Sperre: `tools/dev/git-remote.sh`)
5. `docs/plan/v0.1a/zeitgrenzen.md` und `docs/plan/v0.1a/ap12-messwerte.md`: was auf Linux, Mac und Windows gemessen wurde
6. `docs/plan/v0.1a/auswertung.md`, Abschnitt 1: welche Testläufe unter Last scheiterten

Bei Bedarf:

- `docs/plan/v0.1a/status-am-ende.md`, Entscheidungen L-49 bis L-53: wie die Zeitgrenzen entstanden sind
- `docs/architecture/04-code-aufbau.md`, Abschnitte 3 und 9: Importgrenzen und Werkzeuge
- `docs/plan/v0.1a/ap11-pruefung.md` (Nachprüfung, Runde 2): die Lücke im Grenztest der Oberfläche

## 3. Umfang

Enthalten: der Inhalt von AP1 im Plan, mit diesen Festlegungen der leitenden Sitzung:

1. **Die Sperre.** `pnpm test` und `pnpm test:app` laufen auf einem Rechner nie zugleich, gleich aus welchem Arbeitsverzeichnis sie gestartet werden. Der zweite Lauf wartet und sagt, worauf (wer die Sperre hält und seit wann). Das Warten hat eine Obergrenze; danach scheitert der Lauf mit einer klaren Meldung, er läuft nie still ohne Sperre los. Die Sperre eines beendeten Prozesses wird erkannt und übernommen. Der Ausgang des Testlaufs bleibt der Ausgang des Befehls. Jeder Lauf schreibt eine Zeile in ein Protokoll außerhalb des Repositorys (im temporären Verzeichnis des Rechners): Beginn, Wartezeit, Dauer, Befehl, Arbeitsverzeichnis, Ausgang. Die leitende Sitzung braucht diese Zeilen für die Messwerte der Probe mit zweien. Die beiden Befehle laufen bei GitHub auf Linux, macOS und Windows; die Sperre muss dort funktionieren oder ausdrücklich nichts tun, und sie darf dort nie warten.
2. **Die Eichung.** Die drei Messtests an der gebauten Anwendung (`graph-speed`, `table-speed`, `service-speed` mit `time-limits.ts`) messen im selben Lauf eine Vergleichsgröße und leiten daraus ab, wie schnell dieser Rechner gerade ist. Bei GitHub (`GITHUB_ACTIONS=true`) gelten unverändert die festen Grenzen aus `05-teststrategie.md`, Abschnitt 6. Auf jedem anderen Rechner gilt die feste Grenze mal dem gemessenen Faktor, nie weniger als die feste Grenze. Damit scheitert ein Messtest überall an seiner Grenze; die bisherige Regel „außerhalb von GitHub erst über dem Doppelten“ (`FAR_OVER` in `time-limits.ts`) entfällt. Ist der Rechner so überlastet, dass die Vergleichsgröße selbst nichts mehr aussagt, scheitert der Test mit einer Meldung, die genau das sagt; er besteht dann nicht still.
3. **Die Untergrenze in `time-limits.ts`.** `limitOfCommand` rechnet zwischen 501 und 666 Lagen strenger, als `05-teststrategie.md`, Abschnitt 6, sagt. Richtig ist: 15 ms je 1.000 gespeicherte Lagen, mindestens aber 10 ms.
4. **Der Grenztest der Oberfläche** (`packages/ui/src/inspector/boundaries.test.ts`, „`ui` nennt kein Modul, keinen Typ, kein Feld beim Namen“). Er arbeitet am Text der Dateien. Bekannt sind zwei Lücken: ein Feldname als Konstante, und der Zugriff über `Object.entries` oder `Object.keys`. Schließe beide, wenn es ohne Fehlalarme geht: je Lücke ein Gegenbeispiel, das heute durchgeht und danach scheitert. Ob als Test am Text oder als Regel am Syntaxbaum in `pnpm check`, entscheidest du und begründest es im Bericht. Lässt sich eine Lücke nicht ohne Fehlalarme schließen, belege das mit deinem Versuch und lass den Test an dieser Stelle, wie er ist.

Nicht enthalten, auch wenn es naheliegt:

- **Electron 46.** Es ist am 28.12.2026 noch Beta. Electron bleibt bei 45.8.2 (`docs/STATUS.md`, L-58).
- Alles, was die Anwendung selbst ändert: kein Code unter `packages/` außer dem Grenztest, kein Code unter `apps/desktop/src/`.
- Die Abläufe bei GitHub (`.github/`): Sie bleiben, wie sie sind.
- `CLAUDE.md`, `docs/arbeitsweise/`, `docs/architecture/`: Die leitende Sitzung trägt die Sperre und die Eichung dort nach (Abnahmepunkt 4). Schreib in deinen Bericht, was dort stehen muss: der Befehl, was er tut, wo das Protokoll liegt.

## 4. Dateien

| Du darfst anlegen und ändern | Du darfst nur lesen | Gemeinsame Dateien |
| --- | --- | --- |
| `tools/dev/**`: neue Dateien für die Sperre und ihren Test | alles andere | `package.json` im Wurzelordner: nur die Skripte `test` und `test:app` |
| `apps/desktop/e2e/time-limits.ts`, `time-limits.test.ts`, `service-speed.test.ts`, `graph-speed.test.ts`, `table-speed.test.ts`, `graph-bench.ts`, dazu neue Dateien dort für die Vergleichsmessung | | `apps/desktop/package.json`: nur das Skript `test:app`, falls nötig |
| `packages/ui/src/inspector/boundaries.test.ts` und Probedateien dafür | | `tools/checks/**`: nur, was die Sperre, die Eichung oder Punkt 4 verlangen; jede Änderung dort steht mit Grund im Bericht |
| `docs/plan/v0.1b/ap01-bericht.md`, `docs/plan/v0.1b/ap01-messwerte.md` (Rohdaten) | | |

Fast alle diese Dateien stehen auf der Schutzliste (`tools/dev/protected-files.ts`). Die leitende Sitzung setzt am Pull Request das Etikett `regeln`. Nenne im Bericht jede geschützte Datei, die du geändert hast, mit einem Satz, warum. Der Prüf-Agent liest diese Änderungen gezielt.

## 5. Was schon da ist

| Wo | Was es bietet | Aus |
| --- | --- | --- |
| `tools/dev/git-remote.sh`, Test `tools/dev/guards.test.sh` über `tools/dev/run-guards-test.ts` | Eine Sperre für alles, was mit GitHub spricht: ein Vorgang zugleich auf dem ganzen Rechner, mit Wiederholung. Der Test läuft nur auf Linux | Stufe 0, AP1 von v0.1a |
| `package.json`, Skript `test` | `vitest run`, dann das Prüfwerkzeug für das Beispielprojekt mit Selbsttest, dann der Test der Schutzvorrichtungen | AP1 von v0.1a |
| `apps/desktop/package.json`, Skript `test:app`; `tools/checks/app-tests.config.ts` | Die Tests an der gebauten Anwendung, eine Datei nach der anderen, mit unsichtbarem Bildschirm (`scripts/with-display.ts`) | AP1, AP12 von v0.1a |
| `tools/checks/every-test-runs.ts` | Ein Lauf scheitert, sobald ein Test nicht gelaufen ist | AP1 von v0.1a |
| `apps/desktop/e2e/time-limits.ts` | `limits`, `limitOfCommand`, `holdAgainstLimits`: die Zeilen des Dienstes gegen ihre Grenzen; bei GitHub an der Grenze, sonst erst über dem Doppelten | AP12 von v0.1a |
| `apps/desktop/e2e/graph-speed.test.ts`, `graph-bench.ts`, `table-speed.test.ts` | Bildzeiten von Graph und Tabelle im echten Fenster, heute mit festen Grenzen auf jedem Rechner | AP10, AP9, AP12 von v0.1a |
| `tools/checks/check.test.ts` | Wächter-Tests für `pnpm check`; Zeitgrenze 180 s als Schutz vor dem Hängen | AP1 von v0.1a |

Der Rechner der Sitzung hat 4 Kerne und 15 GB. `pnpm test` braucht dort allein rund 4,5 Minuten, `pnpm test:app` rund 16 Minuten (`docs/plan/v0.1a/status-am-ende.md`).

## 6. Abnahmepunkte

Maßgeblich ist der Wortlaut in `docs/plan/v0.1b.md`, AP1, Punkte 1 bis 4. Punkt 4 erfüllt die leitende Sitzung. Dazu gilt für jedes Arbeitspaket: `pnpm check` und `pnpm test` sind sauber, neue Texte stehen in `packages/texts`.

Hinweise der leitenden Sitzung zu einzelnen Punkten:

- **Punkt 1:** Der Test startet keine echten vollen Läufe, sonst riefe `pnpm test` sich selbst auf. Er prüft die Sperre mit Stellvertreter-Befehlen: zwei zugleich gestartete laufen nacheinander; eine verwaiste Sperre wird übernommen; nach der Obergrenze scheitert der Wartende; der Ausgang wird durchgereicht; das Protokoll hat je Lauf eine Zeile. Der Test läuft auf allen drei Systemen oder sagt im Bericht begründet, auf welchem nicht.
- **Punkt 2:** „Künstliche Last“ heißt hier: so viele rechnende Prozesse wie Kerne, über die ganze Dauer des Messtests. Der Bericht zeigt mit Rohdaten in `ap01-messwerte.md`: (a) jeden Messtest allein auf dem ruhigen Rechner; (b) jeden unter dieser Last: er besteht; (c) die Gegenprobe: Mit künstlich verlangsamtem gemessenem Code scheitert er, mit und ohne Last. Die Vergleichsgröße muss dasselbe belasten wie das Gemessene (Rechenzeit bei den Zeilen des Dienstes, das Zeichnen bei den Bildzeiten) und zeitlich dicht am Gemessenen liegen. Begründe im Bericht, warum sie dem Tempo des Rechners folgt. Nach der Gegenprobe steht der Code wieder, wie er war.
- **Punkt 3:** Ein Test belegt, dass mit `GITHUB_ACTIONS=true` genau die festen Grenzen gelten. Die Zahlen der Grenzen ändern sich nicht. Der Prüf-Agent liest jede neue oder geänderte Zahl gegen deine Messwerte.
- **Untergrenze (Festlegung 3):** Der vorhandene Test dazu beschreibt die alte Rechnung. Er ist damit nachweislich falsch (`05-teststrategie.md`, Abschnitt 6); pass ihn an und sag es im Bericht.
- **`tools/checks/check.test.ts`:** Miss seine Dauer allein und unter der künstlichen Last und nenne beide im Bericht. Seine Zeitgrenze misst nichts; sie schützt vor dem Hängen. Reicht sie unter Last nicht, schlag eine neue vor, begründet aus den Messwerten; in diesem Paket darfst du sie ändern.
- **Am Ende** fährst du `pnpm check`, `pnpm test`, `pnpm app:build`, `pnpm app:self-test` und `pnpm test:app` einmal ganz, über die neue Sperre, und nennst die Dauern im Bericht.

## 7. Festlegungen seit dem Plan

- Electron 46 gehört nicht zu diesem Paket (L-58).
- Die Zeitgrenzen aus v0.1a gelten unverändert (L-49 bis L-53; `05-teststrategie.md`, Abschnitt 6).
- Eine Zeitgrenze wird nie nach einem roten Lauf angehoben, ohne dass ein Prüf-Agent die neue Grenze gegen Messwerte gelesen hat (`docs/arbeitsweise/README.md`, Abschnitt 16).

## 8. Erlaubte neue Abhängigkeiten

Keine.

## 9. Wann du anhältst und meldest

- Die Architektur passt nicht zu dem, was du bauen sollst.
- Du brauchst eine Datei außerhalb von Abschnitt 4 oder irgendeine neue Abhängigkeit.
- Ein Abnahmepunkt ist so nicht erfüllbar.
- Die Eichung lässt sich für die Bildzeiten (Graph, Tabelle) nicht so bauen, dass Punkt 2 hält. Dann zuerst die Zeilen des Dienstes fertig bauen, die Bildzeiten mit und ohne Last messen und melden.
- Ein anderer Test als die drei Messtests und `check.test.ts` scheitert unter der künstlichen Last an einer Zeitgrenze. Dann nennst du ihn mit Messwerten und änderst seine Grenze nicht.

## 10. Fertig

Wie in deiner Agenten-Datei beschrieben. Deine Abschlussmeldung: höchstens 15 Zeilen.

## Korrektur, Runde 1 (31.12.2026)

Der Prüfbericht liegt in `docs/plan/v0.1b/ap01-pruefung.md` (Zweig `stufe-v0.1b`): nicht bestanden, drei Befunde der Stufe „muss“, fünf „sollte“. Die leitende Sitzung hat die drei Pflichtpunkte am Code nachgelesen; sie stimmen. Dazu kommt ein Fund aus dem ersten vollen Lauf bei GitHub (Punkt 4). Du arbeitest in deinem Zweig `ap/v0.1b/01-werkzeuge` weiter, ab `32d96f0`. Jede Behebung beginnt mit einem Test oder einem Beispiel, das den Fehler zeigt.

### Pflicht

1. **Grenztest (Befund 1).** `follow()` in `packages/ui/src/inspector/boundaries.test.ts` kehrt bei `Object.keys(` und `Object.entries(` zurück, bevor es liest, was hinter `props` steht. Damit findet der Test ein Feld nicht mehr, das die alte Fassung fand. Zuerst die Beispiele: die sechs Schreibweisen aus dem Prüfbericht, Befund 1 (sie liegen auch in `/tmp/claude-0/s/217207265439/scratchpad/probe2.txt`); jede muss mit dem Stand `32d96f0` scheitern und danach gefunden werden. Kein Beispiel, das die alte Fassung fand, darf verloren gehen: Belege das mit einem Lauf der alten Erkennung und der neuen über dieselben Beispiele. Dazu Befund 8: Die Liste am Test, was er nicht sieht, wird vollständig. Schließen musst du diese Formen nicht; tu es nur, wo es ohne Fehlalarm geht.
2. **Eichung der Zeilen des Dienstes (Befund 2).** In `service-speed.test.ts` läuft die Vergleichsarbeit im selben Prozess und Faden wie der gemessene Dienst. Was der Dienst nebenher tut, bremst den Vergleich und hebt die Grenze: Mit der Probe des Prüf-Agenten (`/tmp/claude-0/s/217207265439/scratchpad/e1.diff`) besteht „write“ auf dem ruhigen Rechner mit 200,5 ms bei einer Grenze von 100 ms. Der Vergleich darf von der Anwendung nicht gebremst werden, so wie du es beim Fenster schon gelöst hast. Wie, entscheidest du (naheliegend: ein eigener Prozess oder ein eigener Faden für Rechnen und Schreiben). Belege: Mit der Probe des Prüf-Agenten scheitert der Test auf dem ruhigen Rechner und unter Last; ohne sie besteht er allein und unter Last. Ändert sich dabei, wo oder wie die Vergleichsarbeit läuft, misst du ihren üblichen Wert neu, mit Rohdaten.
3. **Ausgang bei einem Abbruch (Befund 3).** Tests für `tools/dev/full-run.ts`: Ein Befehl, den ein Signal beendet, endet mit 128 plus der Nummer des Signals und nie mit 0; SIGTERM und SIGHUP am Skript erreichen den Befehl. Die beiden Gegenproben des Prüf-Agenten (`end(code ?? 0)`; Signale nicht weitergeben) müssen danach scheitern. Wo ein System keine solchen Signale kennt, läuft der Test dort nicht und sagt es.
4. **Roter Mac im ersten vollen Lauf** (Lauf 52954311750 auf `32d96f0`; Linux und Windows grün). `graph-speed.test.ts`, „500 boxes > follow the pointer at 30 frames a second or more“: „box, 95 of 100: expected 63.7 to be less than or equal to 50.5“. Die Zeile: `500 boxes: box | count 61, median 18.7, p95 63.7, longest 68.4`. In v0.1a lag dieselbe Messung auf dem Mac bei GitHub in vier aufgezeichneten Läufen bei 33,3 bis 34,8 ms mit 69 bis 88 Bildern (`docs/plan/v0.1a/ap12-messwerte.md`); ein roter Mac an dieser Stelle ist aus v0.1a nicht vermerkt. Neu ist dort nur dein zweites Fenster: Es liegt sichtbar über einem Teil des Fensters der Anwendung und zeichnet zwischen den Gesten. Die Protokolle der drei Systeme liegen ohne Farbzeichen in `/tmp/claude-0/s/217207265439/scratchpad/ci/mac-1.txt`, `linux-1.txt` und `win-1.txt`. Der Mac-Auftrag läuft gerade ein zweites Mal auf demselben Stand; das Ergebnis bekommst du von der leitenden Sitzung, sobald es da ist.
   - Die Grenze bleibt, wie sie ist. Kein Test wird übersprungen, und bei GitHub gelten weiter genau die festen Grenzen.
   - Sorge dafür, dass der Vergleich das Gemessene nicht stören kann: Während einer gemessenen Geste ist vom zweiten Fenster nichts zu sehen und nichts zu tun, auf allen drei Systemen. Wie, entscheidest du. Der Vergleich muss dabei weiter dem Tempo des Rechners folgen (dein Beleg aus Runde 0 gilt nur, wenn sich am Zeichnen nichts ändert; sonst neu messen).
   - Du kannst es auf dem Mac nicht selbst sehen. Jeder Stand, den du hochlädst, startet einen vollen Lauf auf Linux, Mac und Windows (rund 30 Minuten, der Mac wartet manchmal auf einen Rechner). Lade deshalb erst hoch, wenn die Punkte 1 bis 3 fertig sind und alles hier sauber ist, **frühestens um 12:45 UTC** (ein neuer Lauf bricht den laufenden zweiten Mac-Versuch ab). Die leitende Sitzung liest die Mac-Werte aus dem Protokoll und gibt sie dir.

### Von der leitenden Sitzung entschieden

- **Befund 4: beheben.** Ein Signal am Skript beendet den Befehl mit allem, was er gestartet hat, auch mit `--shell`; das Protokoll und die Sperrdatei sagen die Wahrheit über den, der die Sperre hält. Grund: Ein Aufruf eines Agenten, der in seine Zeitgrenze läuft, wird genau so beendet. Mit Test.
- **Befund 5: beheben.** Die Stellvertreter-Programme im Test der Sperre enden auch dann, wenn ein Test scheitert.
- **Befund 6: `TOO_BUSY` wird 3.** Die Rohdaten zeigen den Vergleich als stabil bis zum 2,8-Fachen und als unzuverlässig ab dem 3,5-Fachen; dazwischen ist nichts gemessen. Willst du bei 4 bleiben, brauchst du eine Messreihe dazwischen, die es trägt. Die Meldung nennt die Zahl aus der Konstante.
- **Befund 7: `usual` bleibt.** Der erste Lauf bei GitHub bestätigt die Werte auf Linux: Rechnen 0,99- bis 1,08-fach, Rechnen in einem Fenster 0,90-fach, Schreiben 0,93- bis 1,04-fach, Zeichnen 0,87- bis 0,91-fach (Mac: Zeichnen 0,91 bis 1,11, Rechnen 1,09 bis 1,50, Schreiben 1,31 bis 1,46; Windows: Zeichnen 1,32 bis 1,38, Rechnen 1,59 bis 1,96, Schreiben 2,39 bis 2,55). Berichtige im Bericht den Satz „Ohne Last lag der Faktor zwischen 0,85 und 1,3“ (er galt nur am Morgen; der Prüf-Agent maß allein 1,19 bis 1,64) und nimm die Werte von GitHub auf. Gilt nur, solange Punkt 2 die Vergleichsarbeit nicht ändert.
- **Hinweis des Prüf-Agenten: ein voller Lauf in einem vollen Lauf** wartet heute bis zu 60 Minuten auf sich selbst. Das Skript erkennt, dass es unter einem Lauf gestartet ist, der die Sperre schon hält, und läuft dann ohne zu warten. Mit Test.

### Am Ende

`pnpm check`, `pnpm test`, `pnpm app:build`, `pnpm app:self-test` und `pnpm test:app` einmal ganz, diesmal alle auf dem Stand, den du meldest. Volle Läufe im Hintergrund und mit genug Zeit. Im Bericht: ein Abschnitt „Runde 1“ mit einer Zeile je Punkt oben (was geändert, welcher Test), die berichtigten Aussagen, und die Tabelle der Abnahmepunkte auf dem neuen Stand. Rohdaten in `ap01-messwerte.md`. Abschlussmeldung: höchstens 15 Zeilen.

## Korrektur, Runde 2 (31.12.2026)

Die Nachprüfung auf `95b720b` hat ergeben: **bestanden mit Auflagen** (`docs/plan/v0.1b/ap01-pruefung.md`, „Nachprüfung, Runde 1“). Alle Befunde der ersten Prüfung sind behoben. Offen sind eine Auflage (N1) und fünf kleinere Punkte (N2 bis N6). Diese Runde ist klein; sie ändert eine Zahl, eine Stelle in der Sperre, Kommentare und den Bericht. Sonst wird nichts angefasst.

Du arbeitest im selben Zweig `ap/v0.1b/01-werkzeuge` weiter, ab `95b720b`.

### Was die Leitung zu deinen zwei Abweichungen entschieden hat

| Punkt | Entscheidung | Grund |
| --- | --- | --- |
| `TOO_BUSY` bleibt 4 | **angenommen** | Mit 3 erreicht die vereinbarte Last selbst die Schwelle (3,09 und 2,93). Der Prüf-Agent hat deine Tabelle aus den Rohdaten nachgerechnet: Zwischen 3 und 4 sagt der Vergleich das Gemessene nicht schlechter voraus als zwischen 2 und 3 |
| `usual` fürs Schreiben 48 statt 43 | **angenommen** | neu gemessen, weil die Arbeit in einen eigenen Prozess gewandert ist; strenger; nahe der Mitte von GitHub |
| `usual` fürs Zeichnen 26 statt 29 | **nicht angenommen: zurück auf 29** | Ein kleinerer üblicher Wert macht jede Bildgrenze außerhalb von GitHub weiter (um 11,5 %), nicht strenger. Bei GitHub auf Linux dauerte das Zeichnen in vier Läufen 25,2 bis 26,5; 26,2 bis 26,7; 41,2 bis 42,9; 31,7 bis 33,3 ms. Die Mitte liegt bei rund 29; 26 ist der schnelle Rand, gewählt nach einem roten Lauf. Keine Zeitgrenze wird nach einem roten Lauf gelockert, wenn die Messwerte den neuen Wert nicht tragen |

**Der eine Fall bleibt stehen und wird benannt:** Mit 29 scheitert von 14 Läufen neben vier rechnenden Prozessen einer um ein Bild (`r1-4-d`: Kasten ziehen 83,3 ms bei erlaubten 78,7). Die Leitung nimmt das hin und schreibt es in `05-teststrategie.md`, Abschnitt 6. Das Erlaubte wird **nicht** auf ganze Bilder gerundet: Aufrunden gäbe schon einem Rechner, der 1 % langsamer ist, ein ganzes Bild mehr; die jetzige Rechnung ist die strengere.

### Pflicht

1. **N1:** `apps/desktop/e2e/computer-speed.ts`: `drawing` wieder 29. Der Kommentar nennt die vier Läufe bei GitHub und sagt, dass 29 ihre Mitte ist. Keine andere Zahl ändert sich. An `limitHere` ändert sich nichts.
2. **N2:** Der Satz „das macht die Grenzen hier strenger“ ist für das Zeichnen falsch herum. Berichtige ihn in `docs/plan/v0.1b/ap01-bericht.md` (Abschnitt 5) und in `docs/plan/v0.1b/ap01-messwerte.md` (Abschnitt 11). Der Bericht nennt den einen Fall von 14 offen, mit dem Satz, dass die Leitung ihn hinnimmt.

### Entschieden von der Leitung (kleinere Punkte)

3. **N3, beheben:** `tools/dev/full-run.ts`: Fehlt `ps` oder scheitert es, darf das Skript bei einem Signal nicht mit einem Fehler abbrechen. Es schickt das Signal dann dem Befehl selbst, wartet auf dessen Ende, endet mit 128 plus Nummer und schreibt seine Zeile ins Protokoll. Ein Test belegt es (ein Pfad ohne `ps`).
4. **N4, beheben:** Der Kommentar an `TOO_BUSY` in `apps/desktop/e2e/time-limits.ts` sagt, wofür es gemessen ist: für Rechnen und Schreiben. Fürs Zeichnen ist zwischen dem Drei- und dem Vierfachen nichts gemessen.
5. **N5, kein Code:** In `service-speed.test.ts` („the whole model …“) entsteht das zweite Fenster auch bei GitHub vor der Messung; während der Messung ist es versteckt. Das bleibt so (Mediane 37 bis 114 ms bei einer Grenze von 300). Stell nur die Aussage richtig, wo sie zu allgemein ist: im Kommentar (`comparison-drawing.ts` oder an der Stelle selbst) und im Bericht. „Bei GitHub erst nach allen Messungen“ gilt für Graph und Tabelle.
6. **N6, nur der Kommentar:** Ergänze die Liste dessen, was der Grenztest nicht sieht (`packages/ui/src/inspector/boundaries.test.ts`), um die vier Formen aus dem Prüfbericht: `Object.getOwnPropertyNames(x.props)`, `Reflect.ownKeys(x.props)`, `const { ...rest } = x.props; rest.date`, und ein Vergleich hinter einem Aufruf (`key.toLowerCase() === 'date'`). Die Erkennung selbst bleibt, wie sie ist.

### Am Ende

- `pnpm check`, `pnpm test`, `pnpm app:build`, `pnpm app:self-test` und `pnpm test:app` auf dem Commit, den du meldest; volle Läufe im Hintergrund und mit genug Zeit.
- Der Bericht bekommt oben einen Abschnitt „Runde 2: was sich geändert hat“ (eine Zeile je Punkt, mit Test oder Beleg); „Nicht geprüft“ und „Stand“ sind nachgeführt.
- Lade erst hoch, wenn alles fertig ist, in einem Zug: Jedes Hochladen startet einen vollen Lauf auf drei Systemen, und die Macs bei GitHub sind heute knapp.
- Melde in deiner letzten Nachricht: den Commit, was je Punkt geändert ist, die Ausgänge der fünf Befehle und was du nicht geprüft hast. Uhrzeiten aus `date -u`.

Das ist Runde 2 von höchstens 3.
