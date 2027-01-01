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
