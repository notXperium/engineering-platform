# Prüfung AP4b Abgleich und Port

| | |
| --- | --- |
| Geprüfter Commit | `ff472e6` im Zweig `ap/v0.1b/04b-abgleich` (Code zuletzt in `e140ec5`) |
| Verglichen mit | `stufe-v0.1b` bei `f33309d`; Unterlagen gelesen auf `0990f26` |
| Modell | Fable 5.2 |
| Zeit | 01.01.2027, 14:04 bis 14:32 UTC (`date -u`) |

## 1. Urteil

**Bestanden mit Auflagen.** Der Abgleich setzt die Regeln aus `06-speicher.md`, Abschnitt 8, um; in 520.000 eigenen Zufallsfolgen fand ich keine falsche Zuordnung außerhalb der Lagen (i) bis (iii), und alle Zahlen des Berichts stimmen mit den Rohdaten. Zwei kleine Punkte hindern das Zusammenführen (Befunde 1 und 2): Ein Gesetz der Beständigkeit hat ein Gegenbeispiel, und die Prüfung „kein Pfad des Rechners“ in der Testreihe des Ports prüft nichts.

## 2. Abnahmepunkte

| Nr. | Urteil | Test, der es belegt | Bemerkung |
| --- | --- | --- | --- |
| 1 | erfüllt bis auf (i) bis (iii), Entscheidung des Nutzers offen | `reconcile-properties.test.ts`, „no file is given to the wrong artifact …“ | Eigene Suche mit eigenem Erzeuger und eigener Wahrheit: nichts außerhalb der drei Lagen |
| 2 | erfüllt | `reconcile.test.ts` (88 Tests, je Regel ein Block, Lagen (a) bis (e), Halter, „step by step“) | Jede meiner Gegenproben an einer Regel lässt einen festen Test scheitern |
| 3 | **nicht erfüllt in einer Lage** | `#checkPersistence`, `#checkOrder`, `#checkRejected`, `#checkOwners` | Befund 2: zweiter Lauf ergibt Neues, wenn der Halter eines Pfads wegzieht. Sonst halten die Gesetze |
| 4 | erfüllt | Bericht, Abschnitt 3; `ap04b-messwerte.md`, Abschnitte 1 bis 3 | alle Summen nachgerechnet |
| 5 | erfüllt auf Linux | `apps/desktop/e2e/reconcile-speed.test.ts` | selbst gefahren: Mediane 6,3 / 9,9 / 8,0 ms. Mac und Windows nicht von mir |
| 6 | erfüllt, mit Auflage | `packages/testing/src/memory-files.test.ts` (267 Tests, drei Platten) | Befund 1 |
| – | erfüllt | `file-status.test.ts` (12), `texts.test.ts`, `artifact-commands.test.ts` (Ü1 bis Ü5) | Dateizustand, Befunde, Texte, Übernommenes |

`pnpm check`: sauber (127 s). `pnpm test`: 178 Dateien, 6.065 Tests bestanden, Prüfwerkzeug 52 von 52, Ausgang 0; 166 s an der Sperre gewartet, 372 s gelaufen. Der Zufallstest brauchte darin 26,4 s.

## 3. Gegenproben

Je einzeln eingebaut, Tests gefahren, zurückgesetzt. Protokolle: `/tmp/claude-0/s/217207265439/scratchpad/ap04b-pruefung/mut/`.

| Abnahmepunkt | Was ich im Code verändert habe | Ergebnis |
| --- | --- | --- |
| 3, zweiter Lauf | Regeln 2 bis 4 nur einmal (`reconcile.ts:182`) | 4 Tests scheitern, auch der Zufallstest |
| 3, Reihenfolge | Artefakte nicht mehr nach `id` geordnet (`reconcile.ts:145`) | 7 Tests scheitern |
| 3, Rückfrage bleibt | `lost` nicht bei Rückfragen aus (a) bis (d) (`reconcile.ts:489`) | 10 Tests scheitern, auch der Zufallstest („FALSE: … its own is elsewhere“) |
| 3, abgelehnt | Abgelehnte wieder Kandidatin (`reconcile.ts:332`) | 5 Tests scheitern |
| 1 | Lage (e) aus; (b) aus; (c) ohne `lost`; (d) aus; Regel 2 ohne „neu oder Kennung“; ohne Gedächtnis gilt alles als neu; 2a zählt alte Dateien | jede bemerkt: 3 bis 12 Tests, alle sieben auch vom Zufallstest |
| 2 | Leere Dateien über den Hash | nur der feste Test „never goes by the hash of an empty file“; der Zufallstest nicht (seine Wahrheit lässt gleiche Inhalte zu) |
| 2 | Sechs statt fünf gezeigt; „None of these“ nur für die gezeigten | je 1 fester Test scheitert |
| 6 | Ersatz: überschreibt beim Platzieren; halbe Datei unter dem endgültigen Namen; `first` um eins daneben; `first` bleibt nach dem Löschen; `lost` geht beim Speichern verloren; Hash einer nicht fertigen Datei; Umbenennen bleibt halb | jede bemerkt: 3 bis 27 Tests |
| 6 | **Ersatz gibt in jeder gewählten Datei den Pfad des Rechners mit** (`memory-files.ts:236`, Feld `source`) | **kein Test scheitert** (267 von 267): Befund 1 |
| 5 | `reconcile` um 120 ms verlangsamt | alle drei Messtests scheitern (129 ms gegen 50 bis 70 ms) |
| Ü1, Ü2 | Titel bleibt bei `updateFromDisk`; gleicher Pfad heißt wieder „Rename file“ | je 1 Test scheitert |
| 3, Halter | letzte Stufe „kleinere `id`“ entfernt (`reconcile.ts:312`) | kein Test scheitert, aber auch kein Fehler: Die Artefakte sind schon nach `id` geordnet, das Verhalten bleibt gleich |

## 4. Befunde

| Nr. | Stufe | Ort | Befund | Beleg |
| --- | --- | --- | --- | --- |
| 1 | **muss** (hindert; eine Zeile) | `packages/testing/src/files-contract.ts:530` | `expect(JSON.stringify(selection)).not.toContain(JSON.stringify(place.outside.locate('')))`: Der gesuchte Text endet mit dem Anführungszeichen hinter dem Ordner; ein Pfad darunter enthält ihn nie. Nur diese Stelle sucht nach Pfaden des Rechners; AP5a wird an dieser Reihe gemessen | Gegenprobe oben: Ersatz mit Pfad des Rechners in der Auswahl besteht alles. Behebung: ohne die Anführungszeichen suchen, am besten in jedem Ergebnis, Fehler und Hinweis |
| 2 | **muss** (hindert; klein) | `packages/modules/resources/src/model/reconcile.ts:279-299` mit `:336-349` | Der Halter eines Pfads wird einmal am Anfang bestimmt. Zieht er nach Regel 2 weg (die Datei an seinem Platz ist für ihn abgelehnt, sein Inhalt taucht woanders neu auf), gilt das zweite Artefakt mit diesem Pfad im selben Lauf noch als „ohne Datei am Platz“ und ist erst im nächsten Lauf Halter. Lauf 1: „Missing“, die Datei „Not added“. Lauf 2, Platte unverändert: „Unclear, ersetzt“. Das Gesetz „zweiter Lauf ergibt nichts Neues“ gilt hier nicht. Keine falsche Zuordnung: Das zweite Artefakt fragt | Fester Fall, drei Läufe: `…/ap04b-pruefung/notes/zz-holder.test.ts` (A und D an `files/case.step`, dort Hash e, für D abgelehnt; `files/x/lid.pdf` neu mit dem Hash von D). In meiner Suche 1-mal in 520.000 Folgen; die 160.000 des Bau-Agenten erreichten es nicht. Behebung: Halter in der Wiederholung der Regeln 2 bis 4 neu bestimmen; Satz für `06-speicher.md`, „Halter“: „Bekommt der Halter nach Regel 2 eine Datei an anderem Ort, gilt im selben Lauf das nächste Artefakt der Reihenfolge als Halter.“ |
| 3 | sollte (Entscheidung der Leitung; hindert nicht) | `reconcile.ts:332` und `:357`; `01-datenschema.md:536` | „Abgelehnt“ hängt am Pfad. Wird eine abgelehnte Datei umbenannt, ordnet der Abgleich sie von selbst zu, wenn ihr Inhalt der eingetragene ist, und bietet sie sonst wieder an. Das Gesetz („nie zugeordnet und nie wieder angeboten“) gilt also nur je Pfad | `…/notes/zz-rejected.test.ts`: nach „None of these“ zu `files/old/holder.step` und Umbenennen in `holder-old.step`: „moved“, ohne Rückfrage. Satz für 01-datenschema, 10: entweder „Abgelehnt gilt für den Pfad; eine umbenannte Datei gilt als andere“ oder zur Ablehnung Hash oder Kennung merken |
| 4 | sollte (Frage an den Nutzer, zu Frage 6; hindert nicht) | `reconcile.ts:353-360` (Regel 2), `:411-413` (Lage e); `reconcile-properties.test.ts:225-227` | Alltägliche Abläufe bei laufender Anwendung mit Rückfrage ohne Not, alle regeltreu: (a) Ein Programm speichert eine bekannte Datei „sicher“ und legt im selben Zug eine neue Datei gleicher Endung an (etwa ein neues Blatt in KiCad, „Save all“): Rückfrage aus Lage (e). (b) Von einer bekannten Datei liegt eine gleiche Kopie daneben, dann wird das Original umbenannt oder verschoben: Rückfrage, obwohl die gemerkte Kennung die Datei eindeutig nennt. (c) Ohne Kennungen: Kopie daneben, weitergearbeitet: Rückfrage bei jedem ersten Speichern | `…/notes/zz-flows.test.ts`, Fälle S1, S2, S4, S3. Die 1,3 % des Berichts stimmen, gelten aber für „ein Lauf nach jeder einzelnen Änderung“; die Anwendung fasst Änderungen binnen 150 ms zu einem Lauf, das misst der Test nicht. Satz für Regel 2, falls gewollt: „… oder unter mehreren gleichen genau eine trägt die gemerkte Kennung“ |
| 5 | sollte (hindert nicht) | `reconcile.ts:186-190`, `:433-460` | Viele Rückfragen kosten viel Zeit, und jeder weitere Lauf zahlt sie wieder, solange sie offen sind: Kandidatinnen sind nicht begrenzt, und für jede wird die Ähnlichkeit der Namen gerechnet. Der Messtest hat keine Lage mit Rückfragen | Eigene Messung bei 2.000 Artefakten, Rechner belastet: 500 sicher gespeichert und 500 neue gleicher Endung 150 ms (Folgelauf 117 ms); 2.000 und 2.000: 1.988 ms, 446.446 Kandidatinnen; 1.000 gleiche Dateien verschoben und umbenannt 1.811 ms; unverändert 16 ms (`…/notes/zz-time.test.ts`) |
| 6 | sollte (Dokument; hindert nicht) | `docs/architecture/06-speicher.md:296`; Bericht, 11.1 und 11.2 | Lage (iii) ist dort als Zusatz zu „umbenannt, neu gespeichert, am alten Namen eine neue Datei“ geschrieben. Zugelassen ist etwas anderes: Die Datei eines anderen Artefakts wird **über** die eigene geschoben (die eigene ist weg) und dort neu gespeichert. Es fehlen dort auch die Fassungen ohne Kennungen ((i) schon bei gewöhnlichem Ändern oder leerer Datei, (ii) wenn die Datei nach ihrem Inhalt einem anderen gehört) und zwei Entscheidungen des Bau-Agenten: Regel 7 gilt auch, wenn der Pfad sich nur in der Großschreibung von den Zwillingen unterscheidet; Regel 1 achtet nicht auf „abgelehnt“ | `reconcile-properties.test.ts:649-672`; `reconcile.ts:163`, `:283-286` |
| 7 | sollte (für AP5a vormerken; hindert nicht) | `files-contract.ts:317-331`; `memory-files.ts:286`, `:529-536` | Auf echter Platte heikel: Der Test „does not say what is in a file that was written just now“ verlangt, dass zwischen Schreiben und Lesen weniger als 0,5 s liegen. Der Hilfsname hängt 14 Zeichen an; ein Name über 241 Bytes ist erlaubt und passt dann nicht mehr. Dass beim Platzieren nichts überschrieben wird, zeigt die Reihe nur ohne Wettlauf; der echte Adapter braucht ein Umbenennen, das nie ersetzt | gelesen, nicht ausgeführt |

## 5. Die elf Fragen der Leitung

1. **Regeln gegen Architektur:** stimmt überein: Reihenfolge, Halter (vier Stufen), „neu für ein Artefakt“ (`first > seen`, ohne Angabe nur für Rückfragen neu), Lagen (a) bis (e), Wiederholen von 2, 2a und 4, fünf gezeigte Kandidatinnen bei unbegrenzter Ablehnung, offene Rückfrage über `lost`, Gedächtnis. Abweichungen: Befund 2 (Code), Befund 6 (Dokument), Befund 3 (Gesetz gegen Schema).
2. **Zufallstest:** Die Wahrheit ist richtig gebaut: Die gedachte Platte führt je Datei eine Linie (`FileLine`); Schreiben, Umbenennen und sicheres Speichern behalten sie, eine Kopie und eine neu angelegte Datei bekommen eine neue, Überschieben löscht die des Ziels. Fester Startwert 20261221 aus `tools/checks/test-setup.ts`. Die schwierigen Fälle werden erreicht (knappster in meinem Lauf: Regel 2a 32-mal bei Mindestzahl 20). Eigene Suche, 520.000 Folgen in sieben Läufen, mit und ohne Kennungen, mit und ohne Index, Zwillinge, nicht fertige Dateien, Artefakte aus dem Modell und zurück: 685.421 eigene Dateien richtig, 14.835-mal gleicher Inhalt, 5.273-mal Datei am Platz ersetzt, (i) 150, (ii) 1, (iii) 449, **außerhalb 0**. Einziger Verstoß gegen ein Gesetz: Befund 2.
3. **Die drei Lagen:** Der Test lässt nur sie zu und scheitert an allem anderen (Gegenproben). Zahlen stimmen: (i) 2.660+625, (ii) 236+71, (iii) 514+136+168+46; bei laufender Anwendung 5+16+10. Die 31: immer (iii); 26-mal hatte das andere Artefakt seine Datei schon verloren, 15-mal fehlten die Kennungen. (i) und (ii) sind mit dem, was die Platte zeigt, nicht zu trennen. **(iii) bei laufender Anwendung ist es nur für den Abgleich nicht:** Der Index kennt aus dem Lauf davor dieselbe Datei (Hash, mit Kennungen auch diese) unter ihrem alten Pfad; bekäme `reconcile` das, könnte er fragen (nachgespielt: `b-v2.step` über `a.step`; Schritte und Ausgabe in `…/notes/iii-bei-laufender-anwendung.txt`). Weg X: Tabelle stimmt mit den Rohdaten (0/13 gegen 5/13, 8/42 gegen 18/42, 151/326 beide; 203/21/61 gegen 0/0/21; 9.734 gegen 12.484); der Code dazu liegt nicht im Zweig.
4. **Gesetze:** je eine Gegenprobe bemerkt (Abschnitt 3). Das erste hat das Gegenbeispiel aus Befund 2.
5. **Unnötige Rückfragen:** 94,8 % stimmt (4.835 von 5.100), 1,3 % stimmt (484 von 37.716), 20 % stimmt (27.916 von 139.534). Alltägliche Abläufe mit Rückfrage ohne Not gibt es: Befund 4.
6. **Port:** nur Typen, ein einziger Import (`Id`). Pfade des Rechners nur in `open` und `select`; kein Ergebnistyp trägt einen. Die Prüfung dazu ist wirkungslos (Befund 1). Sonst ist die Reihe streng: sieben meiner acht Fehler im Ersatz fallen auf. Kopieren in zwei Schritten: Im Ersatz liegt nie eine halbe Datei unter einem endgültigen Namen, und nichts wird überschrieben (zwei Gegenproben); für die echte Platte Befund 7. Nichts in der Reihe braucht etwas, das nur der Ersatz kann, soweit ich lesen konnte.
7. **Zeit:** Messtest nach den Regeln gebaut (`limitHere`, `speedOf`, `startComparison()` in eigenem Prozess, am Ende geschlossen, Median aus 15). Langsame Lagen: Befund 5.
8. **Ü1 bis Ü5:** alle erledigt, je mit Test; Ü1 und Ü2 mit Gegenprobe. Befehlstext nach `docs/design.md`, 17.6: gleicher Pfad „Update file“, nur Name „Rename file“, sonst „Move file“.
9. **Geänderte Tests:** Die Ausnahme in beiden Texttests ist eng: nur ein Satz, der genau mit dem Wert von `name` in Anführungszeichen beginnt; der Rest muss die alte Regel halten. Nichts gelöscht, nichts übersprungen. `apps/desktop/package.json`: eine Zeile unter `devDependencies`; `pnpm-lock.yaml`: drei Zeilen, nur der Verweis.
10. **Importgrenzen:** `pnpm check`, Teil „imports“, sauber. Gelesen: `reconcile.ts`, `files.ts`, `answers.ts`, `file-status.ts`, `similarity.ts` binden nur `@platform/core/model` und Nachbardateien ein; keine Uhr, kein Zufall, kein `node:`.
11. **Texte:** Beide Befundsätze und „Choose file“ wörtlich wie `docs/design.md`, 10.9 (Zeile 1300); die zwei Fehlersätze wie 17.6 (Zeilen 1890 und 1891). Sonst kam kein Text dazu.

## 6. Aussagen des Berichts, nachgeprüft

| Aussage | Stimmt? | Wie geprüft |
| --- | --- | --- |
| 178 Dateien, 6.065 Tests, `pnpm check` sauber | ja | selbst gefahren |
| 3.285 / 307 / 864 und 0 / 0 / 31 | ja | Summen aus `ap04b-messwerte.md`, Zeilen 67 bis 74 und 190 bis 192, und aus der Tabelle je Startwert |
| 94,8 %; 1,3 %; 20 %; Tabelle zu Weg X | ja | aus den Rohzeilen nachgerechnet |
| 39 Fehler im Abgleich, 14 im Ersatz, jeder bemerkt | ja, soweit wiederholt | Zeilen gezählt; 16 und 8 eigene. Nicht bemerkt: die eine gleichwertige und der Pfad des Rechners (Befund 1), den der Bau-Agent nicht versucht hat |
| Mediane 8,2 / 11,0 / 9,0 ms | plausibel | eigener Lauf 6,3 / 9,9 / 8,0 ms |
| Kein Test gelöscht oder übersprungen; keine geschützte Datei | ja | `git diff --diff-filter=D` leer; nichts unter `tools/`, `.github/` |
| „(i) bis (iii) von außen nicht zu unterscheiden“ | für (iii) bei laufender Anwendung nur eingeschränkt | Frage 3 |

## 7. Nicht geprüft

- Mac und Windows: nichts. `pnpm app:build`, `app:self-test` und `pnpm test:app` habe ich nicht gefahren, nur den Messtest allein.
- Die acht langen Läufe des Bau-Agenten (160.000 Folgen) nicht wiederholt; stattdessen eigene Suche. Mein Erzeuger trifft (ii) selten (1-mal).
- Weg X: nur die Rohdaten gegen die Tabelle; gebaut ist er nicht.
- Ob die Testreihe des Ports auf echter Platte besteht: nur gelesen. Das zeigt AP5a.
- `02-befehle.md`, Abschnitte 5 bis 7, `04-code-aufbau.md`, Abschnitte 2 und 4, `05-teststrategie.md`, Abschnitte 2, 4 und 6: nicht ganz gelesen; die Grenzen stützen sich auf `pnpm check` und die gelesenen Importe.
- `files-contract.ts`, Zeilen 787 bis 834 und 905 bis 987, sowie `reconcile.test.ts` nur in Teilen gelesen (Namen der Tests, der Block zu (i) bis (iii)).
- Arbeitskopien entfernt; am Zweig nichts geändert. Notizen und Skripte: `/tmp/claude-0/s/217207265439/scratchpad/ap04b-pruefung/notes/` und `…/mut/`.

## Nachprüfung, Runde 1 (01.01.2027)

| | |
| --- | --- |
| Geprüfter Commit | `e2a6f10` im Zweig `ap/v0.1b/04b-abgleich` (Code zuletzt in `67d15bf`) |
| Verglichen mit | `ff472e6` (meine Prüfung der Runde 0), nur der eigene Anteil des Pakets |
| Modell | Fable 5.2 |
| Zeit | 01.01.2027, 16:58 bis 17:13 UTC (`date -u`) |

### 1. Urteil

**Bestanden. Nichts hindert das Zusammenführen.** K1 bis K7 sind erfüllt, beide „muss“ der Runde 0 sind behoben, und in 400.000 eigenen Folgen auf dem neuen Stand gab es keinen Verstoß gegen ein Gesetz und keine falsche Zuordnung außerhalb von (i) bis (iii). Drei Punkte „sollte“ bleiben für die Leitung (Abschnitt 4); der wichtigste: Lage (f) fragt im Alltag fast nur bei Dateien, die niemandem gehören.

Selbst gefahren: `pnpm check` sauber (120 s). Betroffene Testdateien: 10 Dateien, 941 Tests bestanden (21 s), darunter der Zufallstest (20 s) und die Testreihe des Ports (371 Tests, vier Platten). Messtest allein: alle fünf Zeilen bestanden. Keine vollen Läufe, nie mehr als zwei Prozesse.

### 2. Die zehn Fragen

| Nr. | Urteil | Beleg |
| --- | --- | --- |
| 1, K1 | erfüllt | `packages/testing/src/computer-paths.ts` sieht jeden Text an, der aus dem Port kommt, auch Fehler, Hinweise und was ein Ergebnis später liefert. Meine Gegenprobe (Feld `source` in der Auswahl): 68 Tests scheitern, vorher keiner. Pfad des Rechners in einem Fehler: 8. In einem Hinweis der Überwachung: 12 |
| 2, K2 | erfüllt | Mein Fall (`zz-holder.test.ts`, auf die neue Form von `rejected` gebracht): Lauf 1, 2 und 3 gleich („Unclear, ersetzt“ für das zweite Artefakt), auch mit vertauschter Reihenfolge. Eigene Suche: 400.000 Folgen in fünf Läufen, nach jedem Lauf ein zweiter (Befehle, Zustände, Rückfragen) und ein Lauf mit gemischter Reihenfolge von Artefakten und Dateien: 0 Abweichungen. Gegenprobe ohne `passOn`: 3 Tests scheitern, auch der Zufallstest |
| 3, K3 | erfüllt | `zz-rejected.test.ts`, mit und ohne Kennungen: Eine abgelehnte Datei bleibt abgelehnt nach Umbenennen, Verschieben, Ändern und sicherem Speichern; weder „moved“ noch Kandidatin. Am Pfad des Artefakts mit dem eingetragenen Inhalt: vorhanden (Regel 1). **Über eine abgelehnte geschoben:** Kommt die andere Datei aus dem Projekt (`from`), ist sie nicht abgelehnt und wird angeboten. Entsteht an dem Pfad eine neue Datei oder kommt sie von außerhalb, gilt sie als die neu gespeicherte abgelehnte und bleibt abgelehnt; war der Pfad einen Lauf lang leer, ist die nächste Datei dort frei. **Form:** je Datei `path`, `fileId`, `hash`, jeder Lauf führt sie nach; sinnvoll. **Wachstum:** begrenzt. Mit Kennungen bleibt je abgelehnter Datei ein Eintrag, auch wenn sie weg ist; ohne Kennungen höchstens je Datei gleichen Inhalts einer; doppelte fallen zusammen. Alles entfällt, sobald das Artefakt seine Datei hat oder gelöscht ist. In der Suche 993-mal einer abgelehnten Datei an einen neuen Pfad gefolgt, nie angeboten, nie zugeordnet. Vier Gegenproben, alle bemerkt |
| 4, K4 | erfüllt | Kopie daneben, Original umbenannt, mit und ohne Lauf dazwischen: „moved“, keine Rückfrage. Ohne Kennungen weiter Rückfrage, wie zu erwarten. Nie die falsche: In der Suche trug jede so gewählte Datei den eingetragenen Inhalt und war die eigene, außer die eigene war Zwilling geworden. „Nur verschoben, aber gefragt“ bei laufender Anwendung mit Kennungen: 982 in 60.000 Folgen, in Runde 0 waren es 4.691. Zwei Gegenproben bemerkt |
| 5, K5 | erfüllt, mit Hinweis | Fragt, wenn eine Datei, die ein Lauf fertig im Projekt gesehen hat, über die Datei eines Artefakts geschoben wird (mit Kennungen und ohne); die Rückfrage bleibt. Bleibt „geändert“: gewöhnliches und sicheres Speichern, Datei von außerhalb kopiert oder hineingeschoben, Kopie einer Projektdatei, Hilfsdatei, die nur unfertig gesehen wurde (`zz-flows.test.ts`, F1 bis F8). Keine neue falsche Zuordnung. **Zahlen stimmen:** 31 → 10 (6 + 2 + 2 Rohzeilen), 4 → 0, 146 → 117 (96+14+31+5 gegen 95+14+7+1), Rückfragen 4.627 → 5.335 und 23.882 → 24.397. **Die 10:** 8 ohne Kennungen, 2 mit, bei denen das andere Artefakt seine Datei schon verloren hatte. In meiner Suche blieben mit Kennungen 4: Die Datei wurde geschoben, während sie noch geschrieben wurde; `from` zählt nur fertige. **Woher die +15 %:** Abschnitt 4, Punkt 1 |
| 6, Wahrheit | berechtigte Klarstellung | (ii) lässt jetzt zu, dass die andere Datei im vorigen Lauf am Zielplatz lag statt schon beim letzten Lauf mit eigener Datei. Nach dem Code kommt „geändert“ dann nur heraus, wenn die Datei am Ziel einem anderen Artefakt gegeben wird; läge sie frei und neu da, fragte Lage (e). Gegenprobe: Lage (e) sieht nur die neueste Datei an; der Zufallstest scheitert weiter mit „its own is elsewhere, and is new there“. Für (iii) ist die Wahrheit strenger: ohne (f) scheitert er mit „it lay elsewhere in the last run, and that can be seen“ |
| 7, K6 | erfüllt, mit Preis | Eigene Messung: 500 + 500: 29 ms (Runde 0: 150), Folgelauf 28 ms; 2.000 + 2.000: 122 ms (1.988); 1.000 gleiche Dateien: 35 ms (1.811). Messtest: 26,7 und 27,8 ms gegen 50; 107,1 und 104,6 ms gegen 200; die drei alten Zeilen unverändert bei 50. **Preis, nachgespielt** (`zz-crowd.test.ts`): Bei 150 neuen Dateien gleicher Endung steht ein Artefakt auf „Missing“, obwohl eine ähnliche neue Datei da ist (bei 99 wird gefragt). Bei 150 ähnlichen Namen zeigt die Rückfrage fünf, und „None of these“ lehnt 151 ab, auch die richtige, die nie gezeigt wurde (das galt der Art nach schon vorher). Eine falsche Zuordnung entsteht nicht: Die Auswahl wirkt nur auf Rückfragen. Drei Gegenproben bemerkt |
| 8, K7 | erfüllt | Der Test ruft `stopTime()`, dann schreibt er; dieselben fünf Erwartungen wie vorher. Die Reihe läuft zusätzlich auf einem „langsamen Rechner“ (400 ms je Schritt). Gegenprobe ohne `stopTime()`: genau dieser Test scheitert dort |
| 9, sonst | in Ordnung | Beide selbst gefundenen Lücken sind mit festem Test behoben und per Gegenprobe belegt (über eine abgelehnte geschoben: 2 Tests; hundert nächstliegende alle abgelehnt: 1 Test). Die sieben eigenen Commits fassen nur Dateien des Auftrags an. Nichts gelöscht, nichts übersprungen. Geändert an Erwartungen: eine sechste Kandidatin entfällt (höchstens fünf), die Form von `rejected`, und die Wahrheit zu (ii) aus Frage 6. Sätze für die Architektur: Abschnitt 4, Punkt 3 |
| 10 | nichts hindert | Abschnitt 1 |

Gegenproben zusammen: 20 Fehler einzeln eingebaut (6 am Ersatz, 14 am Abgleich), alle bemerkt. Sieben der 14 am Abgleich bemerkt nur ein fester Test, nicht der Zufallstest mit 3.000 Folgen: das nächste Artefakt gilt nicht als verloren; über eine abgelehnte geschoben; ohne Kennungen nicht nach Inhalt; Verschwundenes vergessen; die zwei zur Auswahl bei langen Listen; Regel 1 achtet auf „abgelehnt“. Protokolle: `/tmp/claude-0/s/217207265439/scratchpad/ap04b-nachpruefung/mut/`.

Eigene Suche, Summen: 518.056-mal die eigene Datei, 9.429-mal gleicher Inhalt, 2.831-mal Datei am Platz ersetzt, (i) 97, (ii) 1, (iii) 274, außerhalb 0. Rohdaten: `/tmp/claude-0/s/217207265439/scratchpad/ap04b-nachpruefung/notes/`.

### 3. Nachgerechnet aus den Rohdaten

| Aussage | Stimmt? |
| --- | --- |
| 160.000 Folgen, Runde 1: 3.217 / 289 / 940 | ja: Summen je Startwert und 2.622+595, 235+54, 709+152+62+17 |
| Allein wegen (f) gefragt: 1.741 und 935; obwohl nur gespeichert: 9 und nie | ja, Zeilen in Abschnitt 7 der Messwerte |
| Jede neue Lage mindestens zwanzigmal im gewöhnlichen Lauf | ja, in meinem Lauf: K2 67, K3 142, K4 295, (f) 173 |

### 4. Befunde, alle „sollte“, keiner hindert

| Nr. | Ort | Befund | Beleg |
| --- | --- | --- | --- |
| 1 | `packages/modules/resources/src/model/reconcile.ts:513` | **Lage (f) fragt im Alltag fast nur bei Dateien, die niemandem gehören.** Liegt eine neue Fassung im Projekt (ein Lauf hat sie gesehen) und schiebt der Nutzer sie über die alte, kam vorher still „geändert“, jetzt die Rückfrage mit einer Kandidatin. Das folgt dem Wortlaut von L-87; die Leitung sollte es wissen, bevor sie den Satz einträgt. Dazu ein Wettlauf: Speichert ein Programm über eine Hilfsdatei im selben Ordner, deren Name nicht auf der Ausnahmeliste steht, und sieht ein Lauf sie fertig (0,5 s Ruhe vor dem Umbenennen, etwa bei großen Dateien oder einem Download), fragt die Anwendung nach einem gewöhnlichen Speichern | Laufende Anwendung, mit Kennungen, 60.000 Folgen: 244 Rückfragen allein wegen (f), davon 242 bei Dateien ohne Artefakt; in dieser Lage gab es in Runde 0 keinen einzigen Fall (iii). `zz-flows.test.ts`, S5 und F5. Möglichkeit: (f) nur, wenn die Datei im vorigen Lauf Kandidatin einer Rückfrage war; und für AP5a die Hilfsnamen gängiger Programme auf die Ausnahmeliste |
| 2 | `packages/modules/resources/src/model/candidates.ts`, `nearTo` und `nearAmong` | Der Preis von K6 steht im Bericht, aber nicht in Satz 8: Über hundert neue Dateien gleicher Endung können ein Artefakt auf „Missing“ setzen, obwohl Regel 5 eine Rückfrage verlangt | Frage 7. Ergänzung für Satz 8: „Ist unter den verglichenen keine ähnliche, gilt Regel 6.“ |
| 3 | Bericht, „Sätze für die Architektur“ | Die acht Sätze stimmen mit dem Code überein, bis auf zwei Stellen. Satz 2, „Eine andere Datei, die später an diesen Pfad kommt, ist nicht abgelehnt“, ist zu weit: Das gilt nur, wenn sie aus dem Projekt dorthin kam, die abgelehnte woanders liegt oder der Pfad einen Lauf lang leer war. Und es fehlt ein Satz zu `reconcile.ts:553-563`: Wird eine Projektdatei über die Datei eines Artefakts geschoben und ist dort noch nicht fertig, gilt das Artefakt schon als eines, das seine Datei verloren hat, und fragt, sobald sie fertig ist | `zz-rejected.test.ts`, Fall 3b; Test „the same while it is being written there“ |

### 5. Nicht geprüft

- `pnpm test`, `pnpm app:build`, `app:self-test`, `pnpm test:app`, Mac und Windows: nicht von mir (Prüfstand der Leitung und GitHub).
- Die acht langen Läufe des Bau-Agenten nicht wiederholt; Summen aus seinen Rohdaten nachgerechnet, dazu die eigene Suche. Die einzelnen 10 verbliebenen Fälle habe ich nicht nachgespielt, nur ihre Zählzeilen gelesen.
- Der Zweig der Stufe, der im Zweig steckt (`509257d`), gehört nicht dazu.
- `from`, die Uhr von außen und die Testreihe auf echter Platte: erst AP5a.
- Arbeitskopien entfernt; am Zweig und im Hauptverzeichnis nichts geändert.

## Nachprüfung, Runde 2 (01.01.2027)

| | |
| --- | --- |
| Geprüfter Commit | `81805eb` im Zweig `ap/v0.1b/04b-abgleich` (Code `719790c`), nur gegen `e2a6f10` |
| Modell | Fable 5.2 |
| Zeit | 01.01.2027, 17:52 bis 18:02 UTC (`date -u`) |

### 1. Urteil

**Bestanden. Nichts hindert das Zusammenführen.** K8 ist erfüllt, die Zahlen stimmen, und in 280.000 eigenen Folgen gab es keinen Verstoß gegen ein Gesetz und keine falsche Zuordnung außerhalb von (i) bis (iii). Ein Punkt „sollte“ für das Dokument (Abschnitt 3).

Selbst gefahren: `pnpm check` sauber (119 s). `reconcile.test.ts`, `reconcile-properties.test.ts`, `file-status.test.ts`: 127 Tests bestanden. Keine vollen Läufe, höchstens zwei Prozesse.

### 2. Die sechs Fragen

| Nr. | Urteil | Beleg |
| --- | --- | --- |
| 1, K8 | erfüllt | Eigene Fälle, je mit und ohne Kennungen (`zz-k8.test.ts`): neue Fassung ohne Artefakt über die alte geschoben (S5), fertig gesehene Hilfsdatei darüber umbenannt (F5), Datei ohne Artefakt darübergeschoben und dort noch geschrieben: alle „changed“, keine Rückfrage. Steht das andere Artefakt in einer Rückfrage zu der Datei an seinem Pfad und wird diese über `a.step` geschoben: Rückfrage allein aus (f), sie bleibt über weitere Läufe und nach erneutem Speichern. Hat der Nutzer für das andere Artefakt „None of these“ gesagt: „changed“; „für dieses nicht abgelehnt“ ist also richtig umgesetzt. Unfertig am Platz: mit Kennungen Rückfrage, sobald die Datei fertig ist. Fünf Gegenproben, alle bemerkt (ohne (f): 5 Tests, auch der Zufallstest; (f) bei jeder Projektdatei: 4; Ablehnung beim anderen zählt nicht: 1; unfertig vergessen: 1; unfertig auch ohne Artefakt: 1) |
| 2, Wahrheit | in Ordnung | „Geändert“ gilt dem Test als falsch, wenn die Datei im vorigen Lauf fertig am Pfad ihres wahren Artefakts lag. Der Code fragt in mehr Fällen (bei jedem Artefakt mit diesem Pfad, das die Datei nicht abgelehnt hat), nie in weniger. Was der Test neu durchlässt, ist der Herkunft nach Lage (iii): die Datei eines anderen Artefakts über die eigene geschoben; er zählt es in eigener Zeile. Nichts außerhalb der drei Lagen. **Eigene Suche** (eigener Erzeuger, eigene Wahrheit, vier Läufe in gut sechs Minuten): 280.000 Folgen, 432.556-mal die eigene Datei, 6.521-mal gleicher Inhalt, 3.104-mal Datei am Platz ersetzt, (i) 55, (ii) 0, (iii) 143, außerhalb 0. Zweiter Lauf (Befehle, Zustände, Rückfragen), gemischte Reihenfolge, Abgelehntes, höchstens fünf Kandidatinnen: 0 Abweichungen |
| 3, Zahlen | stimmen | Aus den Rohzeilen: (iii) 96+14+31+5 = 146, 95+14+7+1 = 117, 95+14+17+2 = 128; bei laufender Anwendung 4, 0, 2. Rückfragen 23.882 / 24.397 / 23.969 und 4.627 / 5.335 / 4.713; allein wegen (f) 230 → 37 und 123 → 16. **Meine Lage „laufende Anwendung, mit Kennungen“, 70.000 Folgen: 0 Rückfragen allein wegen (f)** (vorher 244, davon 242 bei Dateien ohne Artefakt). (f) kommt dort nur noch zusammen mit (d) vor, 24-mal, immer bei der Datei eines anderen Artefakts. In allen vier Läufen trifft keine Rückfrage allein wegen (f) eine Datei ohne Artefakt |
| 4, die 13 | Beschreibung stimmt; nichts Zwingendes dagegen | Nach den Rohzeilen wächst nur die Zeile „lost in a run before“ (7 → 17 und 1 → 2 mit Pausen, 0 → 2 bei laufender Anwendung); die Zeile „seen where no artifact has its path“ zählt genau 11 und 2. Das Beispiel habe ich nachgespielt (G5, mit und ohne Kennungen): `b` steht vorher und nachher auf „Missing“, `a` wird „changed“. In meiner Suche blieben bei laufender Anwendung 11 Fälle (iii): 2 mit Kennungen, 9 ohne (dort teils leere Dateien, teils vorher verlorene). Dagegen spricht nichts Zwingendes: Der Verlust war schon sichtbar, der Nutzer hat die Datei selbst über die andere gelegt, und 8 der 13 sind für den Abgleich von einer Datei ohne Artefakt nicht zu trennen. Der Preis: In den 5 Fällen mit Kandidatin verliert die offene Rückfrage des anderen Artefakts still ihre Kandidatin (aus „Unclear“ wird „Missing“) |
| 5, sonst | in Ordnung | Geändert sind genau drei Code-Dateien, dazu Bericht und Messwerte. Nichts gelöscht, nichts übersprungen. Zwei bestehende Tests nehmen jetzt die Datei eines anderen Artefakts statt einer ohne Artefakt (das ist der Auftrag), ein Tabellenfall ebenso; sonst nur die Wahrheit aus Frage 2. Der Satz für Lage (f) stimmt mit der Funktion `filesOfOthers` in `reconcile.ts` überein. Der Absatz „Wann (f) überhaupt noch zählt“ stimmt für Platten mit Kennungen: unverändert zieht das andere Artefakt um (G1), verändert mit derselben Kennung fragen (d) und (f) zusammen (G2), allein zählt (f), wenn das andere in einer Rückfrage steht (G3). Ohne Kennungen fragt bei unverändertem Inhalt (d) nach dem Inhalt; wird die Datei im selben Zug geändert, sagt nichts mehr, woher sie kam |
| 6 | nichts hindert | Abschnitt 1 |

### 3. Befund, „sollte“, hindert nicht

| Ort | Befund | Beleg |
| --- | --- | --- |
| Sätze für `06-speicher.md` (Bericht, Runde 1, Satz 5 und 6) | Lage (iii) ist mit K8 wieder weiter, als Satz 5 sagt („über die eigene geschoben und dort neu gespeichert, beides zwischen zwei Läufen“). Es genügt jetzt das Darüberschieben allein, auch bei laufender Anwendung, wenn das andere Artefakt seine Datei schon verloren hatte und sie an einem Pfad lag, den kein Artefakt trägt. Ohne Kennungen dazu: wenn die Datei dort noch geschrieben wurde, als der Lauf kam. Der Bericht der Runde 2 nennt dafür keinen Wortlaut | `zz-k8.test.ts`, G5 (beide Platten) und G7 ohne Kennungen: „changed“. Vorschlag: „(iii) … oder, auch bei laufender Anwendung, ohne neues Speichern: Das andere Artefakt hatte seine Datei schon verloren, und sie lag an keinem Pfad eines Artefakts.“ |

### 4. Nicht geprüft

- `pnpm test`, `pnpm app:build`, `app:self-test`, `pnpm test:app`, Mac und Windows: nicht von mir.
- Die drei Spalten des Bau-Agenten nicht neu gefahren (die Kopien „ohne (f)“ und „wie in Runde 1“ liegen nicht im Zweig); nur aus seinen Rohzeilen nachgerechnet. Die 13 Fälle nicht einzeln nachgespielt, nur das Beispiel und die Zählzeilen.
- Arbeitskopien entfernt; am Zweig und im Hauptverzeichnis nichts geändert. Skripte und Protokolle: `/tmp/claude-0/s/217207265439/scratchpad/ap04b-nachpruefung2/notes/` und `/tmp/claude-0/s/217207265439/scratchpad/ap04b-nachpruefung2/mut/`.
