# Auftrag AP5a Platte: das Paket `artifacts`

| | |
| --- | --- |
| Stufe | v0.1b |
| Zweig, den du anlegst | `ap/v0.1b/05a-platte` |
| Basis | Zweig `stufe-v0.1b`; den Commit nennt dir die leitende Sitzung in der Startnachricht (AP4b ist dort zusammengeführt als `f15b880`) |
| Rolle | Bau-Agent (`builder`), Opus, Denkstufe hoch (`high`) |
| Dein Bericht | `docs/plan/v0.1b/ap05a-bericht.md` in deinem Zweig |
| Runde | 0 (erster Auftrag) |

Geschrieben von der leitenden Sitzung am 01.01.2027, während AP4b baute, und abgeglichen mit dem Stand von AP4b nach seinen zwei Korrekturrunden (`81805eb`).

## 1. Ziel

Die Anwendung liest, hasht, überwacht, kopiert und bewegt Arbeitsdateien sicher. Das tut ein neues Paket, `artifacts`, hinter dem Port für Arbeitsdateien aus AP4b. Es ist der einzige Code, der Arbeitsdateien auf der Platte anfasst. Die Anwendung selbst lädt das Paket in diesem Arbeitspaket noch nicht: Der Dienst bindet es mit AP6a ein, das Verpacken der Binärdateien der Dateiüberwachung gehört zu AP6b. Du belegst alles mit Tests des Pakets, und zwar auf Linux, macOS und Windows.

## 2. Zuerst lesen

Pflicht, in dieser Reihenfolge:

1. `CLAUDE.md`
2. `docs/plan/v0.1b.md`, Abschnitt 0 und Abschnitt AP5a
3. `docs/architecture/README.md`, „Was v0.1b genau gefasst hat“
4. `docs/architecture/04-code-aufbau.md`: Abschnitt 2 (das Paket `artifacts`; warum es keine „Registry“ und keine Vorschau enthält), Abschnitt 3 (Importgrenzen: `artifacts` darf `core`, `node:*` und seine eigenen Bibliotheken einbinden, sonst nichts), Abschnitt 4 (wo was hingehört)
5. `docs/architecture/06-speicher.md`, Abschnitt 8: „Grundsätze“, „Wer was tut“, „Was gelesen wird“, „Zustände einer Datei“, in „Abgleich“ die Absätze „Namen“ und „Solange die Anwendung läuft“, „Aufnehmen“, „Umbenennen, Verschieben und Löschen in der Anwendung“, „Öffnen, zeigen, lesen“, „Ausnahmeliste“, „Wann eine Datei ‚fertig‘ ist“, „Was in v0.1b nicht gebaut wird“. Dazu Abschnitt 1 samt „Nachträge aus AP5b von v0.1b“ (was beim Kopieren und bei Zeiten auf den drei Systemen gilt)
6. `docs/architecture/01-datenschema.md`: Abschnitt 10 (`local/files-index.json`, Form und Regeln), 7.9, Regel 4 (Pfade)
7. `docs/architecture/05-teststrategie.md`: Abschnitt 2 (T5: dieselbe Testreihe gegen den Ersatz und gegen den echten Adapter), Abschnitt 4 („Viele Dateien“), Abschnitt 6 (Grenzen; die Eichung außerhalb von GitHub)
8. `docs/architecture/07-pakete.md`: die Zeile „Dateiüberwachung“ und Hinweis 7
9. Der Port für Arbeitsdateien in `packages/core/src/ports/` und seine Testreihe in `packages/testing/src/` (beides aus AP4b), dazu `docs/plan/v0.1b/ap04b-bericht.md`, „Für die Nachbarn“

Bei Bedarf: `packages/store/src/node-disk.ts` und `move.ts` (so schreibt und kopiert die Anwendung seit AP5b: Hilfsname, auf die Platte zwingen, umbenennen; Namen in NFC), `docs/spikes/` (Versuch 3 zum Umbenennen; der Versuch zur Dateiüberwachung), `docs/plan/v0.1b/ap05b-bericht.md`.

## 3. Umfang

Enthalten: der Inhalt von AP5a im Plan, mit diesen Festlegungen der leitenden Sitzung:

1. **Das Paket** `packages/artifacts` (`@platform/artifacts`) setzt den Port aus AP4b um, ganz und ohne eigene Zusätze an seiner Schnittstelle. Passt der Port nicht zur Platte, hältst du an und meldest den Fall; du änderst den Port nicht still.
2. **Auflisten.** Die Dateien unter `files/` mit Pfad (in NFC), Größe, Änderungszeit und Kennung im Dateisystem. Ein Name, den die Platte in zerlegter Form trägt, und Zwillinge (zwei Namen, die sich nur in Form oder Großschreibung unterscheiden) behandelst du, wie `06-speicher.md`, „Namen“, es sagt. Nichts aus der Ausnahmeliste erscheint je im Ergebnis, auf keinem Weg.
3. **Hashen mit Gedächtnis.** `local/files-index.json` nach `01-datenschema.md`, Abschnitt 10: Eine Datei, deren Größe, Änderungszeit und Kennung gleich geblieben sind, wird nicht neu gehasht. Die Kennung gehört dazu: Eine gleich große Datei, die an den Platz geschoben wurde, kann dieselbe Änderungszeit tragen. Der Index führt je Datei ihre Kennung (`fileId`). Geschrieben wird der Index atomar wie jede Datei der Anwendung; ein fehlender oder beschädigter Index ist kein Fehler, dann wird neu gehasht.
4. **„Fertig“.** Eine Datei, die gerade geschrieben wird, wird erst gehasht, wenn sie nach der Regel aus `06-speicher.md` „fertig“ ist. Die Uhr dafür gibst du von außen hinein, damit die Tests nicht an der echten Zeit hängen.
5. **Dateiüberwachung** hinter einer eigenen, kleinen Schnittstelle des Pakets: `@parcel/watcher` wird in genau einer Datei eingebunden. Sie meldet nur, dass sich etwas geändert hat (mit Sammelzeit und Obergrenze nach der Architektur); was sich geändert hat, ergibt das nächste Auflisten. Fehlt die fertige Binärdatei für ein System, scheitert dort der Test; aus dem Quelltext gebaut wird nie.
6. **Hineinbringen und Bewegen.** Kopieren unter einem Hilfsnamen im Zielordner, dann umbenennen: Ein Abbruch hinterlässt nie eine halbe Datei unter dem endgültigen Namen, und nichts wird überschrieben (gleicher Name am Ziel: der Port sagt es, ersetzt auf Wunsch oder legt unter einem freien Namen ab; `06-speicher.md`, „Gleicher Name am Ziel“). Anlegen, Umbenennen und Verschieben mehrerer Dateien geschieht als Ganzes oder gar nicht. Kein fremdes Programm wird aufgerufen (L-76).
7. **Lesen in Stücken** für die Vorschau (`06-speicher.md`, „Öffnen, zeigen, lesen“): nur der verlangte Bereich, nie die ganze Datei im Speicher.
8. **Die Kennung im Dateisystem** (aus AP4b, L-85) ist eine Zusage des Ports: Eine neu angelegte Datei trägt nie die Kennung einer früheren Datei, auch wenn das System die Nummer wiederverwendet (Linux vergibt eine frei gewordene Inode sofort neu). Gebaut aus der Nummer der Datei und ihrer Anlegezeit zusammen. Kann ein System oder ein Dateisystem das nicht zusagen, liefert der Port „unbekannt“; der Abgleich fragt dann lieber. Du belegst auf Linux, macOS und Windows: umbenennen und verschieben lässt die Kennung gleich; „sicheres Speichern“ (neue Datei ersetzt die alte) ändert sie; eine neue Datei am alten Namen trägt nie die alte Kennung. Nenne im Bericht je System, was die Kennung ist und wo sie „unbekannt“ wird.
9. **Lesen in Ausschnitten** (aus AP4b, L-85): Der Port liest auf Wunsch nur einzelne Ordner neu und gibt immer das Ganze zurück.
10. **Woher eine Datei kam** (aus AP4b, Runde 1, L-87): Je gefundener Datei liefert der Adapter die Angabe `from`: der Pfad, unter dem diese Datei (gleiche Kennung) im zuletzt gemerkten Lauf fertig lag, wenn es ein anderer war; ohne Kennungen die Datei mit demselben Inhalt, wenn sie dort weg ist und hier vorher etwas anderes lag (`01-datenschema.md`, Abschnitt 10; `06-speicher.md`, Abschnitt 8, Regel 3, Lage (f)). Der Abgleich fragt damit, wenn die Datei eines Artefakts über die eines anderen geschoben wurde; ob er fragt, entscheidet er, du lieferst nur die Angabe, für jede Datei. Auf einer echten Platte ist das noch nie gelaufen: Belege es auf allen drei Systemen mit dem Umbenennen des Systems (eine Projektdatei über eine andere schieben: `from` nennt den alten Pfad; eine Datei von außerhalb hineinkopieren, eine neu anlegen, eine Projektdatei kopieren: kein `from`).
11. **Das Gedächtnis des Abgleichs** gibt der Adapter unverändert zurück: `artifacts` mit `lost`, und `rejected` in der Form seit Runde 1 von AP4b (je Datei `path`, `fileId`, `hash`).
12. **Übernommen aus AP5b (L-78):** In `packages/store/src/move.test.ts`, „are named all the same“, fehlt ein zweiter Name in zerlegter Form: Brächte der Code nur die Namen am Ziel in NFC, bliebe der Test grün. Ergänze den Fall; am Code von `store` ändert sich nichts.
13. **Übernommen aus AP4b (L-91), als Erstes, in einem eigenen Commit:** In `apps/desktop/e2e/reconcile-speed.test.ts` bekommen die zwei Messzeilen mit vielen Rückfragen ihre Grenzen aus den Messungen bei GitHub: „500 were saved and 500 are new“ **100 ms** statt 50 ms, „all were saved and as many are new“ **400 ms** statt 200 ms, je für den ersten Lauf und den Folgelauf. Die drei anderen Zeilen behalten 50 ms. Dazu ein Kommentar im Test, der die Regel nennt (das Doppelte des langsamsten Medians, den ein System bei GitHub gezeigt hat; Messzeilen und Gegenlesung in `docs/plan/v0.1b/ap04b-grenzen.md`; `docs/architecture/05-teststrategie.md`, Abschnitt 6). Sonst änderst du an dieser Datei nichts. Grund: Die alten Werte kamen ohne Messung am Mac aus einem Korrekturauftrag der Leitung; am Mac lag der Median in einem von zwei Läufen bei 48,6 ms und 165,9 ms. Ohne die Änderung würde dein Pull Request am Mac gelegentlich an diesen zwei Zeilen rot, ohne dass es an deinem Code läge.

Nicht enthalten:

- **Der Dienst** (Reihe je Projekt, Abgleich aufrufen, Befehle ausführen, Protokoll): AP6a.
- **Die Schale:** Papierkorb, Öffnen im Programm, im Dateiverwalter zeigen, das Token für gezogene Dateien, das Verpacken der Binärdateien: AP6b.
- **Oberfläche und Texte:** AP7 und AP8.
- **Alles mit GitHub und großen Dateien** (Platzhalter, Sperrdateien): v0.1c.

## 4. Dateien

| Du darfst anlegen und ändern | Du darfst nur lesen | Gemeinsame Dateien |
| --- | --- | --- |
| `packages/artifacts/**` (neu) | `packages/core/**` (auch der Port), `packages/modules/**` | `pnpm-workspace.yaml`: nur der Eintrag für das Installationsskript von `@parcel/watcher` (`07-pakete.md`, Hinweis 7). Die Datei ist geschützt; die Leitung setzt am Pull Request das Etikett `regeln` |
| `apps/desktop/e2e/files-speed.test.ts` (neu; die Messung aus Abnahmepunkt 3) | `packages/host/**`, `packages/protocol/**`, `packages/ui/**`, `packages/texts/**`, `apps/desktop/src/**` | `pnpm-lock.yaml`: nur, was das neue Paket und `@parcel/watcher` verlangen |
| `docs/plan/v0.1b/ap05a-bericht.md`, `ap05a-messwerte.md` | `packages/store/**` außer dem einen Test aus Punkt 12 | `packages/testing/**`: nur, was die Testreihe des Ports braucht, um gegen den echten Adapter zu laufen; nichts an ihren Erwartungen |
| `packages/store/src/move.test.ts`: nur der eine Fall; `apps/desktop/e2e/reconcile-speed.test.ts`: nur die zwei Grenzen und der Kommentar aus Punkt 13 | `docs/architecture/**`, `docs/design.md`, `tools/**`, `.github/**` | `apps/desktop/package.json`: nur, falls die Messung das neue Paket als Abhängigkeit für Tests braucht |

Verlangt etwas eine Änderung an `.dependency-cruiser.mjs`, an `tools/checks/**` oder an einer anderen geschützten Datei (die Liste steht in `tools/dev/protected-files.ts`), hältst du an und meldest es, bevor du sie machst.

## 5. Was schon da ist

| Wo | Was | Seit |
| --- | --- | --- |
| `packages/core/src/ports/work-files.ts` | Der Port für Arbeitsdateien | AP4b |
| `packages/testing/src/files-contract.ts`, `memory-files.ts`, `imaginary-disk.ts`, `many-files.ts`, `left-out.ts`, `computer-paths.ts` | Die Testreihe für den Port (T5), gegen die dein Adapter bestehen muss; der Ersatz im Arbeitsspeicher mit einer gedachten Platte; Probedaten für viele Dateien; die Ausnahmeliste für Tests; die Beobachtung, die in jedem Ergebnis, Fehler und Hinweis nach Pfaden des Rechners sucht | AP4b |
| `packages/modules/resources/src/model/` | `reconcile`, die Regeln für Pfade (`pathFault`), Standardordner je Dateiname. Du bindest das Modul nicht ein; der Dienst bringt beides zusammen | AP4a, AP4b |
| `packages/store/src/node-disk.ts`, `move.ts` | Atomares Schreiben, Kopieren mit Zeiten, Namen in NFC, was auf Mac und Windows anders ist | v0.1a, AP5b |
| `apps/desktop/e2e/time-limits.ts`, `computer-speed.ts` | `limitHere`, `speedOf`, `startComparison()` für Messtests | AP1 |

So ist der Port geschnitten (`docs/plan/v0.1b/ap04b-bericht.md`, Abschnitt 6; maßgeblich ist `work-files.ts`):

- `WorkFiles.open(Ordner)` gibt einen `WorkFolder` je Projekt; nur hier geht ein Pfad des Rechners hinein, danach gibt es nur Pfade im Projekt.
- `read(folders?)` liest auf Wunsch nur einzelne Ordner neu und gibt immer das Ganze zurück. Eine Datei ohne `hash` ist nicht fertig oder gerade nicht lesbar.
- `watch` meldet Ordner, nicht, was geschah; sie meldet sich auch, wenn eine nicht fertige Datei wieder anzusehen ist.
- `select` gibt Nummern und Namen, nie Pfade des Rechners; kopiert wird über die Nummer.
- Kopieren in zwei Schritten: `prepareCopies` legt alle Kopien vollständig unter Hilfsnamen an, `place` gibt ihnen ihre Namen, alle oder keine, `discard` räumt auf. Je Datei sagt `ifTaken`, was bei einem belegten Namen gilt (ablehnen, freier Name mit Zahl, ersetzen); überschrieben wird nie.
- `pathOnDisk` nennt den Pfad, wie ihn die Platte schreibt (für Namen, die dort nicht in NFC stehen).
- Das Gedächtnis des Abgleichs (`local/files-index.json`, `01-datenschema.md`, Abschnitt 10) gibt der Adapter unverändert zurück (`remembered`, `remember`), auch `lost` und `rejected`; nach einem Neustart weiß er, was ihm gegeben wurde.
- Je gefundener Datei: `fileId` (fehlt, wo das System keine zusagt), `first`, `from`, `twin`.
- Die Testreihe bekommt von dir einen Ort (`FilesPlace`) mit `settle()` und `stopTime()`: Die Uhr des Adapters kommt von außen und steht im Test still, bis er sie weiterstellt. Kein Test der Reihe hängt an der echten Zeit; das muss auch für deinen Adapter gelten.
- Die Testreihe beobachtet jeden Aufruf: Steht in einem Ergebnis, einem Fehler oder einem Hinweis ein Pfad des Rechners, scheitert sie.
- Fehler sind benannte Werte ohne den Text einer Ausnahme.

Tests mit Zeitgrenzen eichen sich seit AP1 außerhalb von GitHub an fester Vergleichsarbeit (`docs/architecture/05-teststrategie.md`, Abschnitt 6). Deine Messung nimmt `limitHere` und `speedOf` und vergleicht mit `startComparison()` (Schreiben), nie im selben Prozess wie die Arbeit. Meldet ein Messtest „This computer is too busy to measure anything“, sagt das nichts über deinen Code: später wiederholen und im Bericht nennen. Keine Grenze und kein üblicher Wert wird geändert.

Aus den Paketen davor (Stand 01.01.2027):

- **Drei Systeme.** Du hast nur Linux. Mac und Windows siehst du allein über den Lauf bei GitHub, und der läuft erst, wenn es einen Pull Request gibt. Melde der Leitung deinen ersten hochgeladenen Zwischenstand, sobald die Testreihe des Ports auf Linux besteht; sie legt den Pull Request dann sofort an. Danach läuft jeder weitere Upload auf allen drei Systemen (rund 35 Minuten); die Ergebnisse liest du mit `gh api` (nur lesen) oder bekommst sie von der Leitung. Plane dafür zwei bis drei Uploads ein, nicht zwanzig.
- **Was auf den anderen Systemen anders ist** (aus AP5b): Der Mac legt von selbst `.DS_Store` ab und trägt Namen in zerlegter Form; unter Windows lässt sich ein Ordner nicht auf die Platte zwingen, eine offene Datei nicht umbenennen, und Verknüpfungen auf Dateien brauchen ein Sonderrecht. Die Dateiüberwachung meldet je System verschieden schnell und verschieden oft.
- **Tests der Überwachung** warten nie eine feste Zeit. Sie warten mit einer großzügigen Obergrenze, bis das Erwartete da ist, und sie vertragen mehr Meldungen als nötig.
- Neben dir arbeiten zeitweise ein Prüf-Agent und die Leitung am selben Rechner. `pnpm check` und ein Bau laufen ohne Sperre; ein einzelner Test kann dann in die allgemeine Grenze von 5 s laufen. Das ist Überlast: Lauf wiederholen, im Bericht nennen, keine Grenze ändern. Ein eigener Test, der im vollen Lauf nahe an 5 s kommt, ist zu groß gebaut.
- An der Sperre der vollen Läufe haben Agenten zuletzt bis zu 24 Minuten gewartet. Starte volle Läufe im Hintergrund und mit genug Zeit.
- Fahre `pnpm test:app` am Ende zweimal ganz. Scheitert ein Test nur manchmal, wiederhole ihn allein, auf deinem Stand und auf der Basis, bevor du etwas änderst, und nenne die Zahlen.
- Lange eigene Läufe (Zufallstests mit vielen Folgen, Messreihen) fährst du mit höchstens zwei Prozessen zugleich: Sie laufen außerhalb der Sperre, und am 01.01. haben solche Läufe zweimal den vollen Lauf eines anderen scheitern lassen.
- Du beendest nur Prozesse, die du selbst gestartet hast, und zwar über ihre Nummer, nie über einen Namen (`pkill -f` trifft auch die Läufe der anderen).
- Eigene Ablage nur in `/tmp/claude-0/s/217207265439/scratchpad/ap05a/`. Alles, worauf sich eine Zahl des Berichts stützt, liegt am Ende als Datei im Zweig (`ap05a-messwerte.md`), auch die Gegenproben in Kurzform. Jede Uhrzeit aus `date -u`.
- Der Bericht nennt jede geänderte bestehende Datei unter den Tests und ihren Hilfen, auch in `packages/testing`.
- Rückfragen an die Leitung: kurz, mit Vorschlag; bau inzwischen weiter, was nicht davon abhängt.

## 6. Abnahmepunkte

Maßgeblich ist der Wortlaut in `docs/plan/v0.1b.md`, AP5a, Punkte 1 bis 7. Dazu gilt für jedes Arbeitspaket: `pnpm check` und `pnpm test` sind sauber, und jede Fehlerbehebung beginnt mit einem Test, der den Fehler zeigt.

Hinweise der leitenden Sitzung zu einzelnen Punkten:

- **Punkt 1 (Testreihe):** Sie läuft unverändert gegen `artifacts`, auf einem echten Ordner je Test. Überspringt ein Test ein System, ist der Punkt dort nicht erfüllt; kann ein Fall auf einem System nicht vorkommen, steht das mit Grund im Bericht, und der Test prüft dort das Gegenstück.
- **Kennung (Umfang, Punkt 8):** ein Test je Fall auf jedem der drei Systeme; dazu einer, der viele Dateien löscht und neu anlegt und prüft, dass keine neue die Kennung einer gelöschten trägt.
- **Punkt 2 (umbenannt von außen):** mit dem Umbenennen des Systems, nicht über das Paket selbst; dazu Verschieben in einen anderen Ordner und „sicheres Speichern“ (neue Datei schreiben, alte ersetzen), bei dem sich die Kennung ändert.
- **Punkt 3 (2.000 Dateien):** Probedaten zur Laufzeit aus wiederholbarem Zufall (`05-teststrategie.md`, Abschnitt 4, „Viele Dateien“); gemessen wird das zweite Lesen, wenn sich nichts geändert hat. Nenne die Werte aller drei Systeme aus den Läufen bei GitHub.
- **Punkt 4 („fertig“):** ein Test, der eine Datei in Stücken schreibt, während gelesen wird, mit der hineingegebenen Uhr.
- **Punkt 5 (Ausnahmeliste):** jeder Eintrag der Liste hat einen Fall; dazu ein Zufallstest über Namen, der nie einen Eintrag der Liste im Ergebnis findet, und der im Bericht sagt, wie oft er jede Art getroffen hat.
- **Punkt 6 (Kopieren):** Abbruch an jeder Stelle (vor dem Schreiben, mittendrin, vor dem Umbenennen) mit einer Platte, die auf Befehl scheitert, und mit einem echten Abbruch; danach liegt am Ziel entweder die ganze Datei oder nichts, und keine Hilfsdatei bleibt liegen, die das nächste Auflisten zeigt.
- **Aus der Prüfung von AP4b (Befund 7):** Der Hilfsname einer Kopie darf nicht von der Länge des endgültigen Namens abhängen: Ein erlaubter Name nahe 255 Bytes hat keinen Platz für eine angehängte Endung. Und: Dass beim Platzieren nichts überschrieben wird, zeigt die Testreihe nur ohne Wettlauf; dein Adapter braucht dafür ein Umbenennen, das nie ersetzt (auf allen drei Systemen), und einen Test, in dem zwischen Prüfen und Umbenennen eine Datei am Ziel auftaucht.
- **Punkt 7 (Binärdatei):** ein Test, der die Überwachung wirklich startet und ein Ereignis empfängt, auf jedem der drei Systeme.
- **Am Ende** fährst du `pnpm check`, `pnpm test`, `pnpm app:build`, `pnpm app:self-test` und `pnpm test:app` und nennst die Dauern im Bericht.

## 7. Festlegungen seit dem Plan

- Die Architektur für Dateien ist am 28.12.2026 genau gefasst und zweimal gegengelesen (`docs/plan/v0.1b/architektur-pruefung.md`). Weicht dein Code davon ab, weil etwas auf einem System nicht geht, hältst du an und meldest es mit dem Fall; du baust nicht daran vorbei.
- Zeiten setzt nur Node; weicht eine Änderungszeit in den letzten Stellen ab, wird einmal neu gehasht (L-76; `06-speicher.md`, Abschnitt 1).
- Eine neue Datei unter `files/` wird nicht von selbst aufgenommen; sie steht als „Not added“ da (Entscheidung Nr. 94). Für dich heißt das: Das Paket meldet, was da ist; es entscheidet nichts.
- Bei gleichem Namen fragt die Anwendung (ersetzen, abbrechen, beide behalten; Entscheidung Nr. 95). Von selbst überschreibt das Paket nie.

## 8. Erlaubte neue Abhängigkeiten

Genau eine: `@parcel/watcher` in der Version aus `docs/architecture/07-pakete.md` (Zeile „Dateiüberwachung“, Hinweis 7), mit ihren Binärpaketen je System. Sonst keine; gehasht wird mit `node:crypto`. Brauchst du eine weitere, hältst du an und meldest es.

## 9. Wann du anhältst und meldest

- Der Port aus AP4b passt nicht zu dem, was eine Platte kann, oder zwei Stellen der Dokumente widersprechen sich.
- Du brauchst eine Datei außerhalb von Abschnitt 4, eine geschützte Datei außer der einen genannten Zeile oder eine weitere Abhängigkeit.
- Die fertige Binärdatei der Dateiüberwachung fehlt für ein System, oder ihr Installationsskript läuft trotz des Eintrags.
- Ein Abnahmepunkt ist auf einem der drei Systeme so nicht erfüllbar.

## 10. Fertig

Wie in deiner Agenten-Datei beschrieben. Deine Abschlussmeldung: höchstens 15 Zeilen.

## Korrektur, Runde 1 (01.01.2027)

Begonnen um 21:02 UTC, noch während die Prüfung läuft, weil der Punkt Läufe unter Windows braucht. Die Befunde des Prüf-Agenten kommen in diese Runde dazu, sobald sein Bericht da ist; die Leitung schreibt sie hier darunter und sagt dir Bescheid. Du arbeitest im selben Zweig weiter. Jede Behebung beginnt mit einem Test, der den Fehler zeigt.

| Nr. | Befund | Was verlangt ist |
| --- | --- | --- |
| K1 | Lauf 53197588604 auf `0b2b4be`, Windows: `packages/artifacts/src/folder-watch.test.ts:60`, „watching a folder on win32 x64 > starts and tells what has changed, until it is stopped“ | Nach `watchFolder(…)` schreibt der Test sofort `deep/a.step`; 45 s lang kommt kein Hinweis (`heard` bleibt leer). Derselbe Test bestand unter Windows in den vier Läufen davor, auf demselben Code. Die Überwachung verliert unter Windows also gelegentlich eine Änderung, die gleich nach ihrem Start geschieht. **Verlangt:** (a) die Ursache: Ist die Überwachung der Bibliothek unter Windows schon scharf, wenn ihr Start zurückkehrt (ihr Quelltext; der Ordner `deep` entsteht kurz vor dem Start)? (b) wie oft es auftritt: gemessen bei GitHub mit einer Schleife in einem Zwischenstand (etwa 200-mal starten, schreiben, mit kurzer Frist warten, zählen), nicht geschätzt; die Schleife bleibt danach nicht im Zweig. (c) der Adapter hält, was der Port zusagt: Nach dem Start der Überwachung geht keine Änderung verloren, oder der Start kehrt erst zurück, wenn sie scharf ist. Der Test bleibt so streng, wie er ist: kein längeres Warten, kein Wiederholen bis grün, kein Überspringen unter Windows. Lässt es sich im Adapter nicht sicher machen, meldest du die Möglichkeiten mit Vorschlag, bevor du baust (etwa: Der Dienst liest nach dem Start der Überwachung nach kurzer Frist noch einmal; das wäre ein Satz für `06-speicher.md` und ein Punkt für AP6a) |

**Dazu aus der Prüfung** (eingetragen um 21:13 UTC; `docs/plan/v0.1b/ap05a-pruefung.md` im Zweig `stufe-v0.1b`, lies sie ganz: **bestanden mit Auflagen**, 1 „muss“ an die Leitung, 8 „sollte“; die Abnahmepunkte sind auf drei Systemen belegt, 21 von 25 Gegenproben scheitern wie erwartet):

| Nr. | Befund | Was verlangt ist |
| --- | --- | --- |
| K2 | 2: `project-watch.ts:77` und `:159`, `work-files.ts:337` | Wirft der Zuhörer von `watch` einmal, meldet die Überwachung nie wieder etwas, `isRunning` bleibt `true`, `close()` liefert ein abgelehntes Versprechen, und mit der echten Uhr endet der Prozess. Ein Fehler im Zuhörer darf die Überwachung nicht beenden und den Prozess nicht; kein Aufruf des Ports liefert ein abgelehntes Versprechen. Fälle des Prüf-Agenten: `/tmp/claude-0/s/217207265439/scratchpad/ap05a-pruefung/notes/watch-chain.mjs` und `watch-chain-real.mjs` |
| K3 | 3: `files-index.ts:118`, `files-index.test.ts:57` | Dass der Index atomar geschrieben wird, prüft kein Test (Gegenprobe M13 bleibt unbemerkt). Ein Test mit Abbruch an jedem Schritt, wie in `interruption.test.ts`: Danach liegt der alte Index ganz da oder der neue |
| K4 | 4: `reading.ts:217`, `work-files.ts:300`, `node-disk.ts:11` | Drei Schutzstellen ohne Test (Gegenproben M07, M17, M19): die Nummer der Datei wird nach dem Hashen verglichen; der Ordner wird nach `move` auf die Platte gezwungen; `O_NOFOLLOW`. Je ein Test, der ohne die Stelle scheitert |
| K5 | 5 und 6: Bericht, Zeile 28; Abschnitt 4 und die zwei Sätze für die Architektur | Es sind 46 Schritte, nicht 47. Die zwei Sätze stimmen nicht ganz: Unter Windows fehlt die Kennung nur, wenn die oberen 16 Bit null sind (auf Netzlaufwerken also nicht sicher); unter Linux gilt eine Liste erlaubter Dateisysteme; die 20 ms gelten nicht, wenn die Kennung an diesem Pfad schon bekannt war; die leere Datei hält auch für Dateien den Platz, wo es keine zweiten Namen gibt, auf jedem System. Schreib beide Sätze so, wie der Code ist; die Leitung trägt sie ein |
| K6 | 9: `paths.ts:10`, `left-out.ts:36`, `files-index.ts:11`, `project-watch.ts:16` | Der Ordnername des Projekts und die Endung der Hilfsdateien stehen je zweimal im Paket. Je einmal, als benannter Wert, so wie `packages/store/src/model-files.ts` es mit `MODEL_FOLDER` tut (`CLAUDE.md`, Abschnitt 6: der Name der Anwendung steht nur an einer Stelle; abgeleitete Schreibweisen je Paket einmal) |
| K7 | 8 (b) und Bericht, Abschnitt 8: `copying.ts:158` | **Eine Kopie behält das Kennzeichen „aus dem Netz geladen“.** Heute kopiert der Adapter nur den Inhalt; die Kopie verliert am Mac die Quarantäne-Angabe und unter Windows den Nebenstrom `Zone.Identifier`. Damit entfiele ein Schutz des Systems für Dateien, die der Nutzer aus dem Netz geladen und ins Projekt gelegt hat (unter Windows etwa die geschützte Ansicht für Dokumente). Unter Windows: Der Nebenstrom kommt mit (lesbar und schreibbar über den Namen der Datei mit `:Zone.Identifier`; ohne neues Paket, ohne fremdes Programm), mit einem Test, der dort läuft. Am Mac: Prüfe, ob es ohne neues Paket und ohne fremdes Programm geht (etwa, indem das System die Datei mit ihren Zusatzangaben kopiert), ohne dass Fortschritt, Abbruch und „nie ersetzen“ verloren gehen. Geht es nicht ohne Weiteres, baust du den Mac-Teil nicht, sondern meldest die Möglichkeiten mit Vorschlag |

**Nicht in dieser Runde** (geht an AP6a und AP6b, steht dort im Auftrag): der Ersatz im Arbeitsspeicher wird an den fünf Stellen an den Adapter angeglichen; `move` nennt den entstandenen Pfad nicht; je Projekt nur ein geöffneter `WorkFolder`.

Protokoll: `/tmp/claude-0/s/217207265439/scratchpad/ci/ap05a-f-win.txt`, Zeilen 1859 bis 1871. Ergebnisse der Läufe liest du selbst (`gh api`, nur lesen). Das ist die erste von höchstens drei Runden. Am Ende: die fünf Prüfbefehle je einmal, Abschnitt „Runde 1“ im Bericht, Rohdaten in die Messwerte.

## Korrektur, Runde 2 (01.01.2027)

Die Nachprüfung auf `458c597` hat ergeben: **bestanden mit einer Auflage**, 1 „muss“ (klein), 3 „sollte“ (`docs/plan/v0.1b/ap05a-pruefung.md` im Zweig `stufe-v0.1b`, Abschnitt „Nachprüfung, Runde 1“; lies ihn ganz). K1 bis K7 sind bestätigt, die vier Gegenproben scheitern jetzt, der Lauf auf `e538f6f` war auf allen drei Systemen grün. Diese Runde ist klein. Du arbeitest im selben Zweig weiter; jede Behebung beginnt mit einem Test, der den Fehler zeigt.

| Nr. | Befund | Was verlangt ist |
| --- | --- | --- |
| K8 | 1 (muss): `packages/artifacts/src/node-disk.ts:85` (`change`), `folder-watch.ts:90` | **Die Hilfsdatei der Überwachung wird durch eine symbolische Verknüpfung hindurch geschrieben.** Liegt im Projektordner eine Verknüpfung mit dem Namen der Hilfsdatei, schreibt der Start „x“ in die Datei, auf die sie zeigt, auch außerhalb des Projekts, bis zu 10 s lang. Ein Projekt aus fremder Hand kann so eine Verknüpfung mitbringen. Verlangt: die Hilfsdatei anlegen und ändern, ohne je einer Verknüpfung zu folgen, auf allen drei Systemen; liegt dort etwas anderes als eine eigene gewöhnliche Datei (eine Verknüpfung, ein Ordner, eine Datei mit fremdem Inhalt), fasst die Anwendung es nicht an, und die Überwachung gilt als nicht möglich. Fall des Prüf-Agenten: `/tmp/claude-0/s/217207265439/scratchpad/ap05a-pruefung/notes/watch-mark-link.mjs`. Sieh bei der Gelegenheit nach, ob eine andere Stelle des Pakets, die eine eigene Datei anlegt, ändert oder löscht (Hilfsdateien der Kopien, Platzhalter und ihre Markierung, der Index), dasselbe Loch hat, und nenne das Ergebnis je Stelle im Bericht |
| K9 | 4 (sollte, klein): `project-watch.ts:80` | Die zweite Sicherung der Kette hat keinen Test (Gegenprobe N02 bleibt grün). Ein Test, der ohne sie scheitert, oder sie entfällt, wenn sie nichts mehr abfängt; begründe die Wahl |
| K10 | 2 (sollte): Bericht, „Bekannte Grenzen“ | Es fehlen: Ein Ordner mit dem Namen der Hilfsdatei oder ein Projektordner, in den die Anwendung nicht schreiben darf, schaltet die Überwachung ab; eine liegengebliebene Hilfsdatei nimmt erst der nächste Start der Überwachung weg; das Kennzeichen „aus dem Netz“ geht bei einem Fehler still verloren |

Befund 3 der Nachprüfung (sofort lesen, die Überwachung starten, nach ihrem Start noch einmal lesen) steht im Auftrag von AP6a; du baust dazu nichts.

Am Ende: die fünf Prüfbefehle je einmal, Abschnitt „Runde 2“ im Bericht, in einem Zug hochladen. Das ist die zweite von höchstens drei Runden. Abschlussmeldung höchstens 10 Zeilen.
