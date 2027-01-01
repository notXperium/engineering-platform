# Bericht AP4b Abgleich und Port

| | |
| --- | --- |
| Zweig | `ap/v0.1b/04b-abgleich` |
| Geprüfter Commit | Runde 0: `e140ec5`; Runde 1: `67d15bf`; Runde 2: `719790c` (danach nur Bericht und Messwerte) |
| Basis | `stufe-v0.1b` bei `f33309d` |
| Runde | 2 (Abschnitte „Runde 1“ und „Runde 2“ vor „Stand“) |
| Modell | Opus 5.6, Denkstufe hoch |

## 1. Ergebnis

Fertig, mit einer offenen Entscheidung beim Nutzer. Der Abgleich und der Port stehen, mit Ersatz im Arbeitsspeicher und Testreihe. An der echten Platte geschieht nichts. Der Zufallstest hat in den Regeln von `06-speicher.md`, Abschnitt 8, Lücken gefunden; die Leitung hat dazu entschieden (Abschnitt 5, je Punkt mit dem Satz für die Architektur und dem Test). **Offen beim Nutzer:** drei Lagen, in denen von außen nicht zu unterscheiden ist, welche Datei die richtige ist, und in denen die Anwendung heute still die falsche nimmt (Abschnitt 4).

## 2. Abnahmepunkte

`model/` ist `packages/modules/resources/src/model/`, `testing/` ist `packages/testing/src/`.

| Nr. | Punkt, in Stichworten | Test (Datei und Name) | Stand |
| --- | --- | --- | --- |
| 1 | Nie eine falsche Zuordnung | `model/reconcile-properties.test.ts`, „no file is given to the wrong artifact, and no answer gets lost“ (3.000 Folgen in jedem Testlauf); von Hand achtmal 20.000 Folgen | **erfüllt bis auf (i) bis (iii), Entscheidung offen** |
| 2 | Jede Regel, jede Lage, der Sonderfall | `model/reconcile.test.ts`, je Regel ein Block „rule 1“ bis „rule 8“, Regel 2 mit „goes on when a place becomes free“ und „may lie at the place of another artifact that is missing“, Regel 3 je Lage „(a)“ bis „(e)“, der Halter („several artifacts with the same path“), „a file that is being written …“, „is asked about without a memory …“; Sonderfall: „renamed, a new file at the old name, the renamed one saved: a question“ | erfüllt |
| 3 | Beständigkeit | derselbe Eigenschaftstest prüft nach jedem Lauf alle Gesetze: zweiter Lauf nichts Neues und dieselbe Rückfrage, auch nach Neustart (`#checkPersistence`), Ausschnitt gleich Ganzes (`run`), vertauschte Reihenfolge (`#checkOrder`), Abgelehntes bleibt abgelehnt (`#checkRejected`), jede Datei höchstens einem Artefakt (`#checkOwners`), Titel gleich Dateiname (`run`) | erfüllt |
| 4 | Rohdaten | Abschnitt 3; `ap04b-messwerte.md`, Abschnitte 1 und 2 | erfüllt |
| 5 | 2.000 gegen 2.000 in 50 ms | `apps/desktop/e2e/reconcile-speed.test.ts`, drei Lagen | erfüllt auf Linux (Mediane 8,2, 11,0 und 9,0 ms im ersten vollen Lauf); Mac und Windows offen |
| 6 | Testreihe für den Port | `testing/files-contract.ts` gegen den Ersatz: `testing/memory-files.test.ts`, dreimal (wie Linux, wie Mac, ohne Kennungen) | erfüllt |
| – | Dateizustand und Befunde | `model/file-status.test.ts`, „has each state once …“, „holds nothing but paths below "files" …“, „gives a finding for each file …“, „keeps what was said before about a file that is being written“ | erfüllt |
| – | Texte | `packages/texts/src/texts.test.ts`, „finding.file-missing …“, „finding.file-unclear …“, „has a name for what can be done about a finding“ | erfüllt |

## 3. Was der Zufallstest sagt

Langer Lauf: acht Startwerte zu je 20.000 Folgen mit Pausen, zusammen 160.000, und 32.000 mit einem Lauf nach jeder Änderung (Messwerte, Abschnitt 1). Gezählt ist je Artefakt und Lauf; eine offene Rückfrage zählt in jedem Lauf wieder. Die Folgen sind absichtlich viel dichter als der Alltag.

**Welche Regel wie oft** (160.000 Folgen; Regel 8 nur mit einem Startwert gezählt, 20.000 Folgen):

| Regel | Treffer |
| --- | --- |
| 1 vorhanden | 2.382.194 |
| 2 bewegt | 81.956, davon und mit 2a zusammen 4.144 an den Platz eines anderen Artefakts |
| 2a bewegt, nach dem Namen unter gleichen | 2.387 |
| 3 unklar, „ersetzt“ | 162.466; Lage (a) 52.017, (b) 36.413, (c) 80.385, (d) 12.971, (e) 120.077 (oft mehrere zugleich) |
| 4 geändert | 79.237 |
| 5 unklar, „fehlt“ | 238.559 |
| 6 fehlt | 206.661 |
| 7 Zwilling | 14.830 |
| 8 nicht aufgenommen | 352.285 (20.000 Folgen), davon 81.884 wegen des Namens, 10.642 als Zwilling |
| nicht fertig | 26.583 |
| Sonderfall des Versuchs („Falle 1“), als Schritt | 21.722 |
| ohne Gedächtnis | 558.947 |

Der Test scheitert, wenn einer dieser Fälle in einem Lauf weniger als zwanzigmal vorkommt.

**Von selbst, gefragt, fehlend** (Abnahmepunkt 4):

| Was mit der Datei wirklich geschah | von selbst | gefragt | fehlt |
| --- | --- | --- | --- |
| wie im Versuch (2.000 Dateien, 200 Aktionen, zehn Startwerte), nur umbenannt oder verschoben | **4.835 (94,8 %)** | 265 (5,2 %) | 0 |
| wie im Versuch, nur gespeichert | 96 | 102 | 0 |
| dichte Folgen, nur umbenannt oder verschoben | 77.873 | 106.120 | 18.774 |
| dichte Folgen, nur gespeichert | 68.304 | 71.139 | 90 |
| dichte Folgen, gelöscht | 7.341 „geändert“ und 4.421 „bewegt“: eine andere Datei trat an den Platz, oder eine gleiche kam dazu | 121.469 | 160.430 |

Der Versuch lag bei 94 bis 97 %; hier sind es 94,8 %. In den dichten Folgen ist der Anteil kleiner, weil dort viele Dateien gleich sind, unerlaubte Namen tragen oder schon abgelehnt wurden und jede offene Rückfrage immer wieder zählt.

**Lage (e) fragt, obwohl nur gespeichert wurde** (allein wegen (e)):

| Wo | Fälle |
| --- | --- |
| dichte Folgen mit Pausen | 27.916 von 139.534 gespeicherten (20 %) |
| dichte Folgen, ein Lauf nach jeder Änderung | 484 von 37.716 (1,3 %) |
| wie im Versuch, 200 Aktionen bei geschlossener Anwendung | 92 von 198 |
| 400 Dateien, 20 Aktionen bei geschlossener Anwendung | 8 von 42 |
| 400 Dateien, 5 Aktionen | 0 von 13 |

## 4. Die drei Lagen, die offen sind

Alle drei geschehen zwischen zwei Läufen, und danach liegt auf der Platte genau das, was auch nach „gespeichert, und daneben geschah etwas anderes“ dort läge. Der Abgleich trägt „geändert“ ein. Je Lage ein fester Test in `model/reconcile.test.ts`, „what cannot be told from outside“; er zeigt auch, dass mit einem Lauf nach jedem Schritt nichts Falsches geschieht.

| Lage | Folge der Schritte |
| --- | --- |
| (i) | `case.step` heißt jetzt `case.stp`; neue `case.step`; `case.stp` sicher gespeichert |
| (ii) | `case.step` über die vorhandene `lid.step` geschoben; neue `case.step`; `lid.step` sicher gespeichert |
| (iii) | die bekannte `lid.step` über `case.step` geschoben und dort gespeichert |

| | (i) | (ii) | (iii) |
| --- | --- | --- | --- |
| 160.000 Folgen mit Pausen | 3.285 | 307 | 864 |
| je 10.000 Folgen | 205 | 19 | 54 |
| 32.000 Folgen, ein Lauf nach jeder Änderung | 0 | 0 | 31 |

Der Test lässt nur diese drei zu, zählt sie getrennt und scheitert an jedem anderen Fall. Er verlangt dabei, dass die Anwendung wirklich nichts sehen konnte: Der alte Inhalt und die gemerkte Kennung sind nirgends mehr, der Platz war in keinem Lauf leer, und das Artefakt hatte seine Datei bis zuletzt.

- **Bei laufender Anwendung** (ein Lauf nach jedem Schritt) kommen (i) und (ii) nicht vor. (iii) kommt vor, 31-mal in 32.000 Folgen, aus genau zwei Gründen, und der Test lässt nur sie zu (16-mal der erste, 15-mal ohne Kennungen): Das Artefakt der anderen Datei hatte diese schon vorher verloren, dann genügt ein Schritt (für den Nutzer: eine Datei im Dateiverwalter durch eine andere ersetzt); oder die Platte nennt keine Kennungen.
- **Ohne Kennungen** zählt zu (i) auch eine leere Datei (ihr Hash sagt nichts, und (b) gibt es dort nicht) und zu (ii), wenn die verschobene Datei jetzt nach ihrem Inhalt einem anderen Artefakt gehört.
- **Der Fall (4) der Leitung** (über eine vorhandene Datei geschoben, am alten Platz eine neue, Kennung unbekannt): Die Anwendung fragt, über Lage (a), weil der alte Inhalt sichtbar daliegt. Er zählt zu keiner der drei Lagen. Erst wenn die verschobene Datei danach auch noch geändert wird, ist es (ii).

**Weg X, nicht gebaut.** Er änderte: im Index je Datei ein Feld „seit welchem Lauf liegt dieser Inhalt hier“, das der Adapter führt; dasselbe Feld an `FoundFile`; in `doubtsAmong` (`model/reconcile.ts`) die zwei Zeilen zu `fresh`: alle Dateien statt nur die gleicher Endung, und „Inhalt neu seit dem letzten Lauf des Artefakts“ statt „Pfad neu“. (i) und (ii) sind dann null, (iii) bleibt. Der Preis, gemessen wie im Versuch (400 Dateien, 20 Startwerte, ein Lauf am Ende):

| | heute (Weg Y) | Weg X |
| --- | --- | --- |
| nur gespeichert, aber gefragt, 5 Aktionen | 0 von 13 | 5 von 13 |
| … 20 Aktionen | **8 von 42** | **18 von 42** |
| … 200 Aktionen | 151 von 326 | 151 von 326 |
| (i) / (ii) / (iii) in 10.000 Folgen | 203 / 21 / 61 | 0 / 0 / 21 |
| Rückfragen „ersetzt“ in 10.000 Folgen | 9.734 | 12.484 |

Rohdaten: Messwerte, Abschnitt 3. Auch bei Weg X fragt eine geänderte Datei nur, wenn sie eine neue Kennung trägt, also „sicher“ gespeichert wurde.

## 5. Änderungen an den Regeln, mit dem Satz für die Architektur

Alle von der Leitung am 01.01.2027 entschieden. Stellen in `06-speicher.md`, Abschnitt 8, „Abgleich“, wo nichts anderes steht.

Tests ohne Dateiangabe: `model/reconcile.test.ts`.

| Nr. | Anlass | Satz für die Architektur | Test |
| --- | --- | --- | --- |
| 1 | `case.step` heißt jetzt `Lid.step`, es gibt schon `lid.step`, am alten Platz eine neue: still „geändert“ | „Zwillinge, nicht fertige Dateien und Dateien mit unerlaubtem Namen sind nie Kandidatin. Für die Lagen (a), (b) und (e) der Regel 3 zählen sie trotzdem: Liegt die gesuchte Datei vielleicht unter ihnen, wird gefragt. Die Rückfrage nennt dann nur, was sich wählen lässt.“ | „is asked about because of …, which nobody can choose“ (vier Fälle) |
| 2 | `aux.step` unter Regel 2: `artifact.relink` lehnte ab, der ganze `batch` fiele | „Eine freie Datei, deren Name die Regeln für `path` verletzt, wird nie zugeordnet und nie angeboten. Das Artefakt fehlt, die Datei steht mit ihrem Grund da (Regel 8); nach dem Umbenennen greift im nächsten Lauf die gewöhnliche Regel.“ | „is never given to anybody if its name is not possible; with another one it is“ |
| 3, 11 | Der zweite Lauf ergab Neues | „Die Regeln 2, 2a und 4 werden zusammen wiederholt, bis sich nichts mehr ändert: Wer nach Regel 3 keinen Zweifel hat, bekommt nach Regel 4 seine Datei; danach werden alle übrigen neu geprüft. Erst was dann noch im Zweifel ist, wird gefragt.“ | „is not asked about because of a file that turns out to belong to somebody else“ (beide Reihenfolgen), „then lets another artifact have the file that was in doubt …“ |
| 4 | Was auftauchte, während die eigene Datei geschrieben wurde, galt als alt | „Das Gedächtnis läuft nicht mit, solange die Datei eines Artefakts nicht fertig ist: Was in dieser Zeit auftaucht, bleibt neu für das Artefakt.“ Der Halbsatz zum Ausschnitt entfällt mit Nr. 8 | „the same while the new file is still being written: a question once it is done“, „a file that is being written takes no part …“ |
| 5 | Linux vergibt eine frei gewordene Nummer sofort neu | `01-datenschema.md`, 10: „`fileId` setzt sich aus der Nummer im Dateisystem und der Anlegezeit der Datei zusammen. Eine neu angelegte Datei trägt nie die Kennung einer früheren. Kann ein System das nicht zusagen, fehlt sie.“ | `testing/files-contract.ts`, „never gives the identifier of a file to another one“ |
| 6 | Die drei Lagen aus Abschnitt 4 | offen, Entscheidung des Nutzers. Bei Weg Y, an das Gesetz in `05-teststrategie.md`, 3: „Ausgenommen sind drei Lagen, die zwischen zwei Läufen entstehen und auf der Platte nichts anderes hinterlassen als ein Speichern: (i) bis (iii). Der Test zählt sie und lässt nur sie zu.“ | „what cannot be told from outside“ (drei Fälle) |
| 7 | Nach „None of these“ kämen die nächsten fünf | „Die Rückfrage zeigt höchstens fünf Kandidatinnen. ‚None of these‘ lehnt alle ab, die in Frage kamen, auch die nicht gezeigten.“ | „"none of these" also means the ones that the window does not show“; `file-status.test.ts`, „shows five candidates at most“ |
| 8 | – | „Liest der Adapter nur einen Ausschnitt neu, gibt er trotzdem immer das Ganze zurück; alles andere steht darin, wie es zuletzt gelesen wurde. Der Abgleich bekommt immer alles und weiß vom Ausschnitt nichts.“ **Abweichung vom Auftrag, 3.1** | `testing/files-contract.ts`, „reading some folders again“; im Eigenschaftstest nach jedem Lauf |
| 9 | – | „Die Datei am Platz einer offenen Rückfrage steht nicht unter `unregistered`, auch wenn sie Kandidatin eines anderen Artefakts ist.“ | „the names of two files were swapped: both are asked about“ |
| 10 | – | kein Satz; nur ein Test der Texte (Abschnitt 10) | – |
| 11 | Kopie daneben gelegt, weitergearbeitet: unnötige Rückfrage | Lage (a): „eine andere freie Datei, die neu für das Artefakt ist, hat denselben Inhalt, den das Artefakt bisher hatte (Größe über 0); ist eine der Kennungen unbekannt, zählt auch eine alte“ | „a copy beside it, and saved later: changed …“, „… saved before anybody looked: a question …“, „moved over another file … (with identifiers)“ und „(without identifiers)“ |
| 11 | Zwei gleiche aufgenommene Dateien, eine über die andere geschoben | Lage (b): „… und die gemerkte Kennung trägt eine andere Datei, gleich wem sie gehört“ | „(b) that file took the place of an equal one, so nobody can choose it“ |
| 12 | Ein längst fehlendes Artefakt nahm still, was später an seinem Platz lag | Lage (c): „die Datei am Pfad ist neu für das Artefakt (dazwischen lag dort nichts), oder in einem Lauf seitdem lag an seinem Pfad nichts Eigenes: Es fehlte, oder die Datei dort gehörte einem anderen“ | „another known file in its place, and then …: it asks“ (beide Wege) |
| 13 | Eine offene Rückfrage löste sich still falsch auf | statt „Ändert sich die Platte so, dass die Lage eindeutig wird …“: „Beruht die Rückfrage nur auf Lage (e), gilt die Regel, die dann passt, sobald sich die Platte so ändert, dass die Lage eindeutig wird. Beruht sie auf (a) bis (d), bleibt sie, bis der Nutzer geantwortet hat oder die Datei mit dem eingetragenen Inhalt wieder da ist.“ | „renamed with another ending and a new one made: the question stays when it is saved“ (auch ohne Index), „a question that came only from a new file is gone when that file is“ |
| 14 | Ein Artefakt war eine Weile nicht im Modell | nach „Wird ein Artefakt gelöscht, behält der Dienst sein Gedächtnis …“: „Solange es nicht im Modell ist, gilt für seinen Platz, was Lage (c) sagt: Was danach dort liegt und nicht den eingetragenen Inhalt hat, nimmt es nicht still an.“ | „an artifact that is out of the model for a while“ |

**Das Merkmal `lost`** (Nr. 12 bis 14), für `01-datenschema.md`, Abschnitt 10:

- Ort und Form: in `local/files-index.json` unter `artifacts`, je Artefakt `"lost": true`, neben `seen` und `fileId`. Nur `true` kommt vor; sonst fehlt es.
- Es entsteht in einem Lauf, in dem das Artefakt fehlt (Regel 6), in einer Rückfrage der Art „fehlt“ steht (Regel 5), in einer der Art „ersetzt“, die auf (a), (b), (c) oder (d) beruht, oder nicht im Modell ist.
- Es entfällt, sobald das Artefakt seine Datei hat (Regeln 1, 2, 2a, 4 oder die Antwort des Nutzers), weil dann der ganze Eintrag neu geschrieben wird.
- Fehlt der Index oder der Eintrag, gilt jede Datei als neu, und die Anwendung fragt; von selbst geschieht dann nichts. Ein Eintrag, in dem nur `lost` verloren ginge, könnte zu einer stillen Zuordnung führen. Einen Index aus der Zeit davor gibt es nicht: AP5a schreibt ihn als Erster, und der Port muss das Merkmal unverändert zurückgeben (`testing/files-contract.ts`, „knows nothing at first, and after a restart what it was given“).

**Was der Nutzer sieht, wenn der Grund nicht wählbar ist** (Nr. 1): die Rückfrage mit nur der Datei am alten Platz („same place, changed content“) und „None of these“. Der Zwilling oder die Datei mit dem unerlaubten Namen steht daneben als „Not added“ mit ihrem Grund. Benennt er sie um, ist sie im nächsten Lauf Kandidatin oder wird von selbst zugeordnet.

**Zahlen zu Nr. 11** (2.000 Folgen mit Pausen, 400 mit einem Lauf nach jeder Änderung; Messwerte, Abschnitt 3): gefragt, obwohl nur gespeichert wurde, bei laufender Anwendung 131-mal, danach 1-mal. Die Lagen (i) bis (iii) 48-mal, danach 51-mal. **Zu Nr. 12:** 2 in 20.000 Folgen, danach 0. **Zu Nr. 13** (3.000 Folgen mit Pausen, 600 nach jeder Änderung): Rückfragen „ersetzt“ 2.951, danach 3.010; Lagen (i) bis (iii) 93, danach 91; bei laufender Anwendung in beiden Fassungen keine. **Zu Nr. 14:** Rückfragen „ersetzt“ 3.018.

**Hinweis, keine Änderung:** Eine Datei gleichen Inhalts, die schon unter anderem Namen dalag, bekommt ein fehlendes Artefakt von selbst, sobald sie umbenannt wird; an ihrem neuen Platz ist sie neu. Das Gesetz erlaubt es (gleicher Inhalt). Der Test zählt diese Fälle getrennt (1.067 in 160.000 Folgen).

## 6. Der Port

`packages/core/src/ports/work-files.ts`, nur Typen. Der Schnitt und warum:

- **`WorkFiles.open(Ordner)` gibt einen `WorkFolder` je Projekt.** So geht der Pfad des Rechners genau einmal hinein; danach gibt es nur Pfade im Projekt.
- **`read(folders?)` gibt immer das Ganze.** Der Dienst kann nicht vergessen zu sagen, dass es nur ein Ausschnitt war.
- **Eine Datei ohne `hash` ist nicht fertig oder gerade nicht lesbar.** Ein Merkmal statt zweier, die einander widersprechen könnten.
- **`watch` meldet Ordner, nicht, was geschah.** Sie meldet sich auch, wenn eine nicht fertige Datei wieder anzusehen ist; sonst bliebe sie liegen, weil nach dem letzten Hinweis noch 0,5 s Ruhe fehlen.
- **`select` gibt Nummern und Namen, nie Pfade des Rechners.** Kopiert wird über die Nummer.
- **Kopieren in zwei Schritten:** `prepareCopies` legt alle Kopien vollständig unter Hilfsnamen an, `place` gibt ihnen ihre Namen, alle oder keine, `discard` räumt auf. So kann der Dienst beim Ersetzen die alte Datei erst dann in den Papierkorb legen, wenn die neue sicher da ist, und ein Abbruch hinterlässt nichts, was in den Papierkorb müsste. Abweichung im Kleinen: `06-speicher.md`, „Abbruch“, legt schon kopierte Dateien in den Papierkorb; hier gibt es unter den endgültigen Namen noch keine.
- **Je Datei sagt `ifTaken`,** was bei einem belegten Namen gilt: ablehnen (Vorgabe), freier Name mit Zahl, ersetzen. Überschrieben wird nie.
- **`pathOnDisk`** nennt den Pfad im Projekt, wie ihn die Platte schreibt. Papierkorb, Öffnen und Zeigen brauchen ihn bei Namen, die dort nicht in NFC stehen.
- **Fehler** sind dreizehn benannte Werte. Keiner trägt den Text einer Ausnahme; `disk-failed` nennt nur das Kürzel des Systems.

## 7. Übernommen aus der Prüfung von AP4a (Ü1 bis Ü5)

| Nr. | Erledigt | Test, der vorher scheiterte |
| --- | --- | --- |
| Ü1 | `artifact.updateFromDisk` setzt den Titel auf den Dateinamen | „gives the file its name again, if the title was another one“ |
| Ü2 | `artifact.relink` mit gleichem Pfad nimmt den Text „Update file“; nur der Name „Rename file“; nur der Ordner oder beides „Move file“ (17.6) | „says what has changed with another content: only the content“ (die drei anderen Fälle gingen schon) |
| Ü3 | Test, dass `HTTPS://…` abgelehnt wird, für beide Befehle | bestand, wie verlangt „wie heute“ |
| Ü4 | zwei Sätze neu in `packages/texts/src/errors.ts` | `texts.test.ts`, „error.invalid-input.path-outside …“, „… path-not-normal …“ |
| Ü5 | `reconcile` und `chooseFile` liefern die Befehle als `lateEntry: { origin: 'external', commands }`. Eine andere Herkunft kennt der Typ nicht, und `commands` nimmt nur die zwei internen Befehle auf; als `batch` mit dieser Herkunft ist das eine Nachtragung. Der Port ruft keinen Befehl | `artifact-commands.test.ts`, „what the comparison of the files has found is one late entry of internal commands“ |

## 8. Gegenproben

39 Fehler im Abgleich und 14 im Ersatz, einzeln eingebaut und wieder entfernt; jeder wird bemerkt (Messwerte, Abschnitt 5). Die drei verlangten: überschreibt beim Kopieren (sechs Tests scheitern), meldet eine halbe Datei (vier), liefert eine Datei der Ausnahmeliste (29). In der ersten Runde entgingen zwei Fehler der Testreihe des Ports ganz (ein Umbenennen, das mittendrin scheitert; der Hinweis auf eine fertig gewordene Datei) und einer den festen Tests des Abgleichs; dafür habe ich die Tests ergänzt. Den Fehler „wem ein Pfad gehört“ und die zu `lost` bemerken nur die festen Tests; im Zufallstest sind sie bei 3.000 Folgen zu selten.

## 9. Dateien außerhalb von Abschnitt 4 des Auftrags

Mit Freigabe der Leitung vom 01.01.2027: `apps/desktop/package.json` (eine Zeile in `devDependencies`) und `pnpm-lock.yaml` (drei Zeilen, nur der Verweis im Arbeitsbereich), kein fremdes Paket; dazu `packages/ui/src/messages/messages.test.ts` (Abschnitt 10). Für Ü1 bis Ü4 die in 7a genannten Stellen.

## 10. Geänderte bestehende Dateien unter den Tests und ihren Hilfen

| Datei | Was |
| --- | --- |
| `packages/modules/resources/src/engine/artifact-commands.test.ts` | nur ergänzt (Ü1 bis Ü3, Ü5) |
| `packages/texts/src/texts.test.ts` | ergänzt; dazu **eine Regel geändert** („$key is written by the rules“): Ein Satz darf mit dem Namen in Anführungszeichen beginnen, aber nur genau mit dem Namen, den der Verweis als `name` mitgibt. Freigabe der Leitung, Grund: der Satz aus `docs/design.md`, 10.9 |
| `packages/ui/src/messages/messages.test.ts` | „is never a key, for everything that the service can say“: dieselbe Regel, dieselbe enge Ausnahme. Freigabe der Leitung, derselbe Satz aus 10.9 als Grund. Kein Code in `packages/ui` |
| `packages/testing/src/text-refs.ts` | zwei Verweise ergänzt |
| `packages/testing/src/index.ts`, `packages/testing/package.json` | neue Hilfen und der Einstieg `./files-contract` |

Kein Test ist gelöscht oder übersprungen.

## 11. Entscheidungen

1. **Regel 7 gilt vor allen anderen** und auch, wenn sich der Pfad des Artefakts von den Zwillingen nur in der Groß- und Kleinschreibung unterscheidet. Stünde sie an ihrer Stelle, fiele ein solches Artefakt schon unter Regel 6.
2. **Regel 1 achtet nicht auf „abgelehnt“:** Liegt am Pfad wieder der eingetragene Inhalt, ist die Datei da.
3. **Regel 2a:** Gezählt werden nur neue Dateien. Trägt auch nur ein Artefakt dieses Inhalts eine veränderte oder nicht fertige Datei an seinem Platz, wird gefragt.
4. **`inPlace`** heißt: Der Pfad der Kandidatin ist der des Artefakts, auch wenn dort ein anderes Artefakt der Halter ist.
5. **`Question.doubts`** nennt die Lagen der Regel 3, die zutrafen. Das Fenster bekommt es nicht; es ist für das Protokoll des Dienstes und die Tests.
6. **Ein fehlerhaftes Artefakt** nimmt nicht teil; seine Datei steht als „Not added“ da, und was für es abgelehnt war, ist vergessen. Das entsteht nur, wenn jemand die Datendateien von außen ändert.
7. **Name der Aktion:** „Choose file“ steht als `findingActionTexts` bei den Befunden. Unter `actionTexts` verlangte `packages/ui` sofort eine Aktion dazu; das ist AP7.

## 12. Für die Nachbarn

- **AP5a:** `describeFilesContract` verlangt je Test einen Ort mit Händen (`FilesPlace`, `Hands`). `settle` muss auf der echten Platte warten, bis geschriebene Dateien fertig und alle Hinweise gegeben sind (rund 1,5 s). `fileId`: Nummer und Anlegezeit zusammen. `first` auch für nicht fertige Dateien behalten; ihr Eintrag im Index hat dann keinen `hash`. Beim ersten Lesen nur Hilfsdateien entfernen, die nicht zu einem laufenden Kopieren gehören (mein eigener Ersatz hatte diesen Fehler zuerst). Die Ausnahmeliste baut AP5a selbst; die im Ersatz (`testing/left-out.ts`) ist nur für Tests.
- **AP6a:** Ablauf je Lauf: `remembered`, `read`, `reconcile(knownFiles(graph), files, memory)`, `lateEntry` ausführen, **danach** `remember(result.memory)`. Mehrere Befehle als `batch`, ein einzelner allein, damit sein Text stimmt. Beim Schließen `forgetDeleted`. Nach `files.register` `afterRegistering`. Scheitert der Befehl, darf das neue Gedächtnis nicht gespeichert werden. Ein Pfad aus dem Fenster meint die Datei in `result.files[].path`. Eine Antwort auf eine Rückfrage gilt für den Stand des letzten Laufs: vorher noch einmal vergleichen und prüfen, dass die gewählte Datei noch denselben Hash hat.
- **AP7:** An einer Rückfrage der Art `twin` gibt es nichts zu wählen; der Befund dazu hat denselben Satz und dieselbe Aktion wie die übrigen.

## 13. Prüfbefehle

Auf Commit `e140ec5`, Rechner der Sitzung, 01.01.2027; während der Läufe von `pnpm test:app` kam nur ein Zwischenstand von Bericht und Messwerten dazu.

    $ pnpm check
    ok     types (test) (23.5 s)
    ok     lint (65.8 s)

    $ pnpm test
     Test Files  178 passed (178)
          Tests  6065 passed (6065)
       Duration  195.61s
    Ergebnis: gueltig, in deterministischer Schreibweise.
    passed: 52, failed: 0

    $ pnpm app:self-test
    SELF-TEST-OK electron=45.8.2 platform=linux arch=x64 picture=yes …

    $ pnpm test:app
     Test Files  31 passed (31)
          Tests  416 passed (416)
       Duration  1110.86s

| Befehl | Aufruf (UTC) | Wartezeit an der Sperre | Dauer | Ergebnis |
| --- | --- | --- | --- | --- |
| `pnpm check` | 13:15:57 | – | 67 s | sauber |
| `pnpm test` | 13:17:04 | 0 s | 199 s | bestanden |
| `pnpm app:build` | 13:20:23 | – | 6 s | gebaut |
| `pnpm app:self-test` | 13:20:29 | – | 1 s | bestanden |
| `pnpm test:app`, erster Lauf | 13:20:30 | 0 s | 1.111 s | bestanden |
| `pnpm test:app`, zweiter Lauf | 13:39:01 | 0 s | 1.167 s | bestanden |

Ein früherer Lauf von `pnpm test` (13:07, `1ea2d01`) scheiterte an zwei Tests: dem Namen der Anwendung in einem Testpfad (meiner, behoben) und der Textregel in `packages/ui` (Abschnitt 10). Kein Test ist nur manchmal gescheitert, keine Messung war „too busy“. Der Zufallstest braucht im vollen Lauf rund 31 s.

## 14. Nicht geprüft

- Die acht langen Läufe liefen auf dem Stand vor `ac913c0`; auf dem letzten Stand sind nur einzelne Startwerte wiederholt, mit gleichen Zahlen (Messwerte, Abschnitt 1).
- Mac und Windows: nichts davon ist dort gelaufen. Im neuen Code hängt nichts am Betriebssystem.
- Ob die Testreihe auf einer echten Platte zu erfüllen ist. Ich habe sie so geschrieben, dass sie nichts verlangt, was nur der Ersatz kann; belegen kann es erst AP5a.
- Anlegezeiten (`birthtimeNs`) auf ext4, APFS und NTFS, auch nach Kopieren und sicherem Speichern.
- Wie oft die Rückfragen im Alltag eines Nutzers kommen. Die Folgen des Zufallstests sind absichtlich viel dichter.
- Eine Lage mit sehr vielen gleichzeitig veränderten und umbenannten Dateien ist gemessen (Messwerte, Abschnitt 4), hat aber keine Grenze.

## Runde 1

Korrektur nach der Prüfung (`ap04b-pruefung.md`), 01.01.2027, 14:59 UTC bis 16:54 UTC. Zusammengeführt mit `stufe-v0.1b` bei `cf84ec3` (mit AP1c). Die Abschnitte oben beschreiben Runde 0; wo sich etwas geändert hat, gilt dieser.

### Ergebnis je Auflage

| Nr. | Stand | Was jetzt gilt | Test, der vorher scheiterte |
| --- | --- | --- | --- |
| K1 | erfüllt | Die Testreihe des Ports beobachtet **jeden** Aufruf: Alle Texte in Ergebnissen, Fehlern, Hinweisen und in dem, was ein Ergebnis später liefert (`PreparedCopies`, Überwachung), werden auf die Ordner des Rechners durchsucht (`testing/src/computer-paths.ts`). Kein Test kann es vergessen | Feld `source` in der Auswahl: 68 Tests scheitern, vorher keiner. Pfad in einem Fehler: 8. Dazu fünf Tests der Beobachtung selbst |
| K2 | erfüllt | Hat der Halter eines Pfads seine Datei woanders, ist im selben Lauf das nächste Artefakt mit diesem Pfad der Halter. Es hatte dort bisher nichts Eigenes, also wird gefragt. „Der zweite Lauf ergibt nichts Neues“ gilt ohne Ausnahme | „is the next one as soon as the first has its file somewhere else, in the same run“ |
| K3 | erfüllt | Abgelehnt ist die Datei, nicht der Pfad | „a file that was rejected stays so under another name“, „a rejected file that is gone for a while …“, „a file that moved over a rejected one is not the rejected one“ |
| K4 | erfüllt | Unter mehreren gleichen freien Dateien ist die mit der gemerkten Kennung die bewegte | „has moved if one of several equal files carries the remembered identifier“, „a copy beside it, then renamed or moved …“ |
| K5 | erfüllt | Neue Lage (f) in Regel 3 | „another file of the project moved over it: a question that stays“, „the same while it is being written there“; vier Gegenfälle bleiben „geändert“ |
| K6 | erfüllt | 500 + 500 und 2.000 + 2.000 halten ihre Grenze, auch im Folgelauf | zwei neue Zeilen in `reconcile-speed.test.ts` |
| K7 | erfüllt | `FilesPlace` hat `stopTime()`: Die Uhr des Adapters steht still bis `settle()`. Was der Test danach schreibt, wurde „eben“ geschrieben, gleich wie langsam der Rechner ist | dieselbe Testreihe auf einem „langsamen Rechner“, bei dem jeder Schritt 400 ms dauert; ohne `stopTime()` scheitert sie dort |

### Zufallstest: erreicht er die Lagen?

Acht Startwerte, 160.000 Folgen mit Pausen, 32.000 mit einem Lauf nach jeder Änderung (Messwerte, Abschnitt 7). Jede Zeile muss in einem gewöhnlichen Lauf mindestens zwanzigmal vorkommen, sonst scheitert der Test.

| Was | mit Pausen | nach jeder Änderung |
| --- | --- | --- |
| K2: das erste hat seine Datei woanders, das nächste wird gefragt | 3.122 | 1.221 |
| K3: eine abgelehnte Datei heißt jetzt anders | 7.905 | 2.114 |
| K4: nach der Kennung bewegt, eine gleiche liegt daneben | 14.854 | 4.382 |
| K5: Lage (f) | 8.838 | 2.020 |

Für K2 gibt es einen eigenen zusammengesetzten Schritt („crowd“). Die Folgen sind deshalb nicht dieselben wie in Runde 0.

**Die drei Lagen, vorher und nachher.** Runde 0 mit ihren Folgen, und zum genauen Vergleich dieselben Folgen von heute mit und ohne Lage (f) (ein Startwert, 20.000 und 4.000 Folgen):

| | (i) | (ii) | (iii) | Rückfragen „ersetzt“ |
| --- | --- | --- | --- | --- |
| mit Pausen, Runde 0 (160.000) | 3.285 | 307 | 864 | 162.466 |
| mit Pausen, Runde 1 (160.000) | 3.217 | 289 | 940 | 192.690 |
| dieselben 20.000, ohne (f) | 391 | 32 | 146 | 23.882 |
| dieselben 20.000, mit (f) | 392 | 31 | 117 | 24.397 (+2 %) |
| nach jeder Änderung, Runde 0 (32.000) | 0 | 0 | 31 | 28.141 |
| nach jeder Änderung, Runde 1 (32.000) | 0 | 0 | **10** | 43.422 |
| dieselben 4.000, ohne (f) | 0 | 0 | 4 | 4.627 |
| dieselben 4.000, mit (f) | 0 | 0 | 0 | 5.335 (+15 %) |

- Der Anstieg von Runde 0 auf Runde 1 kommt größtenteils nicht von (f), sondern von den anderen Folgen und Regeln: Startwert 20261221 hatte in Runde 0 mit Pausen 20.107 Rückfragen „ersetzt“, heute ohne (f) 23.882 und mit (f) 24.397. Der neue Schritt „crowd“ stellt Rückfragen absichtlich her. Was (f) kostet, zeigen nur die Zeilen mit denselben Folgen.
- **Mit Pausen hilft (f) wenig:** Ist die darübergeschobene Datei dort schon neu gespeichert, trägt sie eine neue Kennung und einen neuen Inhalt. Dann sagt nichts mehr, woher sie kam.
- **Bei laufender Anwendung bleiben 10 statt 31.** 8 davon entstehen auf einem System ohne Kennungen. In den 2 übrigen hatte das andere Artefakt seine Datei schon in einem früheren Lauf verloren. Zwei Fälle habe ich einzeln nachgespielt, beide ohne Kennungen: Es sind leere Dateien.
- Gefragt allein wegen (f): 1.741-mal mit Pausen, 935-mal nach jeder Änderung. Obwohl die eigene Datei nur gespeichert war, allein wegen (f): 9-mal mit Pausen, nie bei laufender Anwendung.

**Eine Änderung an der Wahrheit des Zufallstests, die weiter erlaubt als vorher.** Lage (ii) heißt „die eigene Datei wurde über eine vorhandene geschoben“. Der Test sah nur nach, ob an dem Platz etwas lag, als das Artefakt seine Datei zuletzt hatte. Startwert 7 fand den Fall, dass die andere Datei erst dorthin kam, während die eigene geschrieben wurde. Jetzt zählt auch der vorige Lauf. Umgekehrt ist die Wahrheit strenger für (iii): Lag die Datei im vorigen Lauf fertig unter einem anderen Pfad, ist „geändert“ falsch und der Test scheitert.

**Was der Zufallstest in dieser Runde gefunden hat,** je mit festem Test behoben: Eine Datei, die über eine abgelehnte geschoben wurde, galt als diese.

**Möglich, nicht gebaut:** Auch Lage (ii) wäre bei weiterem Umbau teilweise zu erkennen (`first` müsste neu beginnen, wenn eine bekannte Datei an einen belegten Platz kommt). Das gehört zur offenen Frage an den Nutzer.

### Sätze für die Architektur

`06-speicher.md`, Abschnitt 8:

1. **Halter eines Pfads** (K2), am Ende anfügen: „Hat der Halter seine Datei in diesem Lauf woanders gefunden und ist die Datei am Pfad noch frei, ist das nächste Artefakt mit diesem Pfad der Halter. Für es gilt Lage (c): Es hatte dort bisher nichts Eigenes.“
2. **Abgelehnt** (K3), statt des bisherigen Satzes: „Abgelehnt für ein Artefakt ist eine Datei, zu der der Nutzer ‚None of these‘ gesagt hat oder die er für sich aufgenommen hat, während sie in Frage kam. Gemeint ist die Datei, nicht ihr Pfad: Wiedererkannt wird sie an ihrer Kennung. Fehlt die Kennung, ist es die Datei am gemerkten Pfad, wenn sie noch denselben Inhalt hat, sonst die am Pfad und jede mit dem gemerkten Inhalt. Ist die Kennung nirgends mehr da, gilt die Datei am gemerkten Pfad als neu gespeichert und bleibt abgelehnt, außer sie lag vorher woanders. Eine andere Datei, die später an diesen Pfad kommt, ist nicht abgelehnt. Regel 1 achtet nicht auf ‚abgelehnt‘: Liegt der eingetragene Inhalt am Pfad, gehört er dem Artefakt.“
3. **Regel 2** (K4): statt „Genau eine freie, nicht abgelehnte Datei hat denselben Inhalt“: „Genau eine freie, nicht abgelehnte Datei hat denselben Inhalt, oder unter mehreren trägt genau eine die gemerkte Kennung“.
4. **Regel 3, neue Lage (f)** (K5): „(f) die Datei am Pfad trägt nicht die gemerkte Kennung und lag im vorigen Lauf fertig unter einem anderen Pfad des Projekts (Angabe `from` des Adapters): Sie wurde über die Datei des Artefakts geschoben“. In „Eine offene Rückfrage bleibt offen“: „Beruht sie auf (a) bis (d) oder (f), bleibt sie …“. Eine Datei von außerhalb, eine neu entstandene und eine Kopie einer Projektdatei bleiben „geändert“.
5. **Lage (iii)** (Befund 6), in „Stand 01.01.2027“: „(iii) die Datei eines anderen Artefakts **über** die eigene geschoben und dort neu gespeichert, beides zwischen zwei Läufen; die eigene gibt es dann nicht mehr.“ Der bisherige Wortlaut („umbenannt, … und dazu (iii)“) trifft das nicht: Die eigene Datei ist nicht umbenannt, sondern weg.
6. **Ohne Kennungen** (Befund 6): „Nennt das Dateisystem keine Kennungen, reicht weniger: (i) entsteht schon, wenn die umbenannte Datei gewöhnlich geändert wurde oder leer ist, (ii) auch, wenn sie nach ihrem Inhalt einem anderen Artefakt gehört, (iii) auch ohne neues Speichern, wenn die Datei leer ist oder ihr Inhalt am alten Platz noch liegt.“
7. **Regel 7** (Befund 6): „Am Pfad des Artefakts liegen Zwillinge; es genügt, dass sich sein Pfad von ihren nur in Groß- und Kleinschreibung unterscheidet.“
8. **Auswahl der Kandidatinnen** (K6), zu den Regeln 3 und 5: „Kommen mehr als hundert Dateien aus demselben Grund in Frage, werden für ein Artefakt nur die hundert nächstliegenden verglichen: die fünfzig im Alphabet um seinen Namen und fünfzig aus seinem Ordner. Von langen Namen zählen die ersten 32 Zeichen.“

`01-datenschema.md`, Abschnitt 10:

- **`rejected`**: „je Artefakt die abgelehnten Dateien, je Datei `path` (wo sie im letzten Lauf lag; fehlt, wenn sie nicht da war), `fileId` und `hash` (fehlt bei leeren Dateien). Jeder Lauf führt sie nach.“ Beispiel: `"rejected": {"01MA…": [{"fileId":"4301999","hash":"sha256:77aa…","path":"files/mechanical/old/holder.step"}]}`. Der Dateizustand für das Fenster ändert sich nicht.
- **`files`**: je Datei zusätzlich `fileId`, wo es eine gibt. Daraus berechnet der Adapter `from`, und ein gespeicherter Hash gilt nur, wenn auch die Kennung gleich ist: Eine gleich große Datei, die an den Platz geschoben wurde, kann dieselbe Änderungszeit haben.
- **`from`** steht nicht im Index. Der Adapter liefert es je gefundener Datei: „der Pfad, unter dem diese Datei (gleiche Kennung) im zuletzt gemerkten Lauf fertig lag, wenn es ein anderer war; ohne Kennungen die mit demselben Inhalt, wenn sie dort weg ist und hier vorher etwas anderes lag“.

### Zeit (K6)

Mediane aus 15 Läufen in ms, Grenzen 50 und 200. „Vorher“ ist die Messung des Prüfers auf belastetem Rechner.

| Lage | vorher | jetzt, erster Lauf | Folgelauf |
| --- | --- | --- | --- |
| 2.000 Dateien, nichts verändert | 16 | 7,7 | 6,8 |
| 500 gespeichert, 500 neu | 150, Folgelauf 117 | 26,2 | 25,9 |
| 2.000 gespeichert, 2.000 neu | 1.988 | 111,1 | 109,1 |

Dafür geändert: höchstens fünf Kandidatinnen je Rückfrage (mehr zeigt das Fenster nicht), gemeinsame Listen für alle Artefakte mit demselben Grund, der Vergleich der Namen rechnet 32 Zeichen auf einmal. Ein Test mit 2.000 Zufallspaaren vergleicht ihn mit der gewöhnlichen Rechnung.

**Was das kostet:** Bei mehr als hundert neuen Dateien gleicher Endung kann eine ähnliche Datei, die weder im Namen noch im Ordner nahe liegt, nicht unter den fünf stehen. Im Grenzfall steht das Artefakt dann auf „fehlt“ statt in einer Rückfrage. Still falsch zugeordnet wird dadurch nichts.

### Gegenproben

75 Fehler einzeln eingebaut (Messwerte, Abschnitt 10): 16 zu K2 bis K6, 6 am Port zu K1, K5 und K7, dazu die 39 und 14 aus Runde 0 noch einmal. Alle bis auf einen werden bemerkt. Der eine, Lage (f) auch bei der eigenen Kennung, ändert am Ergebnis nichts: Lag die eigene Datei im vorigen Lauf woanders, hatte das Artefakt sie schon verloren, und Lage (c) fragt ohnehin. Zwei Fehler in der Auswahl bei langen Listen bemerkte zuerst kein Test. Beim Ergänzen zeigte sich eine echte Lücke: Waren die hundert nächstliegenden Dateien alle abgelehnt, sah der Abgleich die übrigen nicht mehr an. Behoben, mit festem Test („none of these“ means all of them, and one that comes later is shown).

### Geänderte bestehende Tests

- `files-contract.ts`: die wirkungslose Zeile zu K1 ersetzt durch die Beobachtung aller Aufrufe; `stopTime()` im Test aus K7; Probewert für `rejected` in der neuen Form.
- `file-status.test.ts`, `reconcile.test.ts`: `rejected` in der neuen Form. In einem Test fehlt jetzt die sechste Kandidatin, weil die Rückfrage selbst nur noch fünf führt; dass „None of these“ auch die übrigen meint, prüfen weiterhin eigene Tests.
- `reconcile-speed.test.ts`: die drei alten Messungen mit ihren Grenzen unverändert, zwei neue dazu; „nothing has changed“ misst auch den Folgelauf.

### Für AP5a

Der Adapter führt `fileId` je Datei im Index, berechnet `from`, gibt `rejected` unverändert zurück und bekommt seine Uhr von außen (für `stopTime()`). Die Testreihe prüft alle vier. Längen des Hilfsnamens und das Platzieren im Wettlauf sind, wie entschieden, nicht gebaut.

### Prüfbefehle

Auf Commit `67d15bf` (danach nur Bericht und Messwerte), Rechner der Sitzung, 01.01.2027:

    $ pnpm check
    ok     types (test) (38.1 s)
    ok     lint (68.2 s)

    $ pnpm test
     Test Files  184 passed (184)
          Tests  6233 passed (6233)
       Duration  254.58s
    Ergebnis: gueltig, in deterministischer Schreibweise.
    passed: 52, failed: 0

    $ pnpm app:self-test
    SELF-TEST-OK electron=45.8.2 platform=linux arch=x64 picture=yes …

    $ pnpm test:app
     Test Files  32 passed (32)
          Tests  423 passed (423)
       Duration  1140.28s

| Befehl | Aufruf (UTC) | Dauer | Ergebnis |
| --- | --- | --- | --- |
| `pnpm check` | 16:29:24 | 69 s | sauber |
| `pnpm test` | 16:30:33 | 259 s | bestanden |
| `pnpm app:build` | 16:34:52 | 7 s | gebaut |
| `pnpm app:self-test` | 16:34:59 | 1 s | bestanden |
| `pnpm test:app` | 16:35:00 | 1.141 s | bestanden |

Keiner musste an der Sperre warten, keiner wurde wiederholt.

### Nicht geprüft

- Mac und Windows: von mir nicht. Bei GitHub ist Linux auf `67d15bf` grün (Lauf 53166131378). Der Mac-Teil lief dort gar nicht an, weil GitHub keinen Rechner zuteilte; Windows war um 16:54 noch nicht fertig. Maßgeblich ist der Lauf auf dem letzten Commit.
- Die langen Läufe liefen auf `6dee716`, Startwert 7 auf `62a8af3`. Danach kam nur noch die Änderung an Listen mit mehr als hundert Dateien; so lange Listen kommen im Zufallstest nicht vor. Auf dem letzten Stand lief er mit 3.000 Folgen in `pnpm test`.
- `from` auf einer echten Platte (AP5a).
- Wie oft Lage (f) im Alltag fragt. Gemessen sind nur dichte Folgen.

**Hinweis zu meinem Vorgehen:** Zweimal (gegen 15:36 und 15:46 UTC) habe ich eigene Testläufe mit `pkill -f` nach dem Namen der Testdatei beendet statt nach ihrer Nummer. Das hätte auch einen Lauf derselben Datei in einem anderen Arbeitsverzeichnis getroffen. Ich sehe keinen Hinweis darauf: Der volle Lauf, der ab 15:40 nebenher lief, lief danach weiter. Ist in dieser Zeit ein fremder Lauf von `reconcile-properties.test.ts` abgebrochen, lag es an mir.

## Runde 2

Korrektur K8 nach der Nachprüfung, 01.01.2027, 17:17 UTC bis 17:51 UTC. Abschnitt „Runde 1“ gilt weiter, außer für Lage (f).

### Was jetzt gilt

Lage (f) trifft nur zu, wenn die darübergeschobene Datei im vorigen Lauf am Pfad eines **anderen Artefakts** lag und der Nutzer nicht gesagt hat, dass sie nicht dessen Datei ist. Eine Datei ohne Artefakt, die über die Datei eines Artefakts geschoben wird, ist wieder „geändert“, ohne Rückfrage. Dasselbe gilt, wenn sie dort noch geschrieben wird.

**Satz für die Architektur** (`06-speicher.md`, Regel 3; ersetzt Satz 4 aus Runde 1): „(f) die Datei am Pfad trägt nicht die gemerkte Kennung und lag im vorigen Lauf fertig am Pfad eines anderen Artefakts (Angabe `from` des Adapters), und sie ist für dieses nicht abgelehnt: Die Datei eines anderen Artefakts wurde über die eigene geschoben. Eine Datei, die an keinem Pfad eines Artefakts lag, zählt dagegen als neue Fassung (Regel 4).“

**Wann (f) überhaupt noch zählt:** Hat das andere Artefakt seine Datei noch, greift schon vorher etwas anderes: unverändert zieht es nach Regel 2 mit um, und das überfahrene fehlt; verändert, aber mit derselben Kennung, fragt Lage (d). (f) zählt dann, wenn das andere Artefakt selbst in einer Rückfrage steht und an seinem Pfad eine Datei liegt.

### Tests

Alle in `model/reconcile.test.ts`. „Vorher“ heißt auf `e2a6f10`.

| Test | vorher |
| --- | --- |
| „a file of the project that no artifact has put in its place: changed, as before“, mit und ohne Kennungen (S5, S5n) | scheitert |
| „the finished file through which a program saves …“, mit und ohne Kennungen (F5) | scheitert |
| „a file that no artifact has, and that is still being written there …“ | scheitert |
| „is nobody's if the user has said that it is not the one of the other“ | scheitert |
| „is a question that stays if that one was asked about itself“, mit und ohne Kennungen | besteht, bleibt so |
| „is a question once it is done, if it is still being written there“ | besteht, bleibt so |
| „goes along with its artifact if that one still has it“ | besteht, bleibt so |

**Geänderte bestehende Tests:** „another file of the project moved over it: a question that stays“ und „the same while it is being written there“ nahmen eine Datei ohne Artefakt. Sie heißen jetzt wie in den Zeilen „bleibt so“ und nehmen die Datei eines anderen Artefakts, das in einer Rückfrage steht. In der Tabelle der Regel 3 gehört `from` zum Pfad eines zweiten Artefakts.

**Die Wahrheit des Zufallstests:** „geändert“ ist falsch, wenn die Datei im vorigen Lauf fertig an einem anderen Pfad lag, der Pfad eines anderen Artefakts war und sie wirklich dessen Datei ist. Vorher genügte der andere Pfad. Liegt sie an keinem Pfad eines Artefakts, gehört aber in Wahrheit einem, ist das Lage (iii); der Test zählt diese Fälle jetzt in einer eigenen Zeile.

### Zahlen

Dieselben Folgen, Startwert 20261221 (Messwerte, Abschnitt 12):

| | ohne (f) | (f) wie in Runde 1 | (f) wie jetzt |
| --- | --- | --- | --- |
| (iii), 20.000 Folgen mit Pausen | 146 | 117 | **128** |
| Rückfragen „ersetzt“ | 23.882 | 24.397 (+515) | 23.969 (+87) |
| davon allein wegen (f) | – | 230 | 37 |
| (iii), 4.000 Folgen, ein Lauf nach jeder Änderung | 4 | 0 | **2** |
| Rückfragen „ersetzt“ | 4.627 | 5.335 (+708) | 4.713 (+86) |
| davon allein wegen (f) | – | 123 | 16 |

### Zu melden: Die enge Fassung erkennt Fälle (iii) nicht mehr, die Runde 1 erkannte

11 Fälle mit Pausen und 2 bei laufender Anwendung. Ich habe (f) dafür **nicht** geweitet. In allen hatte das andere Artefakt seine Datei schon in einem früheren Lauf verloren, und seine Datei lag unter einem Namen, den kein Artefakt trägt.

**Beispiel** (nachgespielt, mit und ohne Kennungen gleich): `a.step` und `b.step` sind aufgenommen. `b.step` wird in `b-new.step` umbenannt und dort neu gespeichert, bevor ein Lauf kommt. `b` steht auf „Missing“, `b-new.step` auf „Not added“. Danach schiebt der Nutzer `b-new.step` über `a.step`. `a` ist still „geändert“, `b` bleibt „Missing“. Runde 1 fragte bei `a`.

| Was der Abgleich im Lauf davor wusste | Fälle |
| --- | --- |
| Die Datei war Kandidatin in der offenen Rückfrage ihres Artefakts | 5 |
| Ihr Artefakt stand in einer Rückfrage, sie war aber keine Kandidatin | 3 |
| Zu ihrem Artefakt gab es keine Rückfrage: Es fehlte | 5 |

**Mein Vorschlag: so lassen.** In 8 der 13 Fälle sieht die Datei für den Abgleich genauso aus wie eine, die niemandem gehört; sie zu erkennen hieße, wieder bei jeder Datei zu fragen. Das andere Artefakt hatte nach den Zählern in allen Fällen seine Datei schon vorher verloren, stand also auf „Missing“ oder in einer Rückfrage; der Verlust ist sichtbar. Für die 5 übrigen ginge eine engere Ergänzung: „oder war Kandidatin in der offenen Rückfrage eines anderen Artefakts“. Dafür müsste sich das Gedächtnis die Kandidatinnen merken. Wie viele Rückfragen das kostet, habe ich nicht gemessen.

### Gegenproben

Fünf Fehler einzeln eingebaut, alle bemerkt (Messwerte, Abschnitt 13). Vier davon bemerken nur die festen Tests; für 3.000 Folgen sind sie zu selten.

### Prüfbefehle

Auf Commit `719790c` (danach nur Bericht und Messwerte), je einmal, ohne Wartezeit an der Sperre:

| Befehl | Aufruf (UTC) | Dauer | Ergebnis |
| --- | --- | --- | --- |
| `pnpm check` | 17:28:22 | 49 s | sauber |
| `pnpm test` | 17:29:11 | 200 s | 184 Dateien, 6.238 Tests bestanden |
| `pnpm app:build` | 17:32:31 | 5 s | gebaut |
| `pnpm app:self-test` | 17:32:36 | 1 s | bestanden |
| `pnpm test:app` | 17:32:37 | 1.118 s | 32 Dateien, 423 Tests bestanden |

    $ pnpm check
    ok     types (test) (25.9 s)
    ok     lint (49.1 s)

    $ pnpm test
     Test Files  184 passed (184)
          Tests  6238 passed (6238)
       Duration  195.70s

### Nicht geprüft

- Mac und Windows: von mir nicht; maßgeblich ist der Lauf bei GitHub auf dem letzten Commit.
- Die acht langen Läufe habe ich nicht wiederholt, wie im Auftrag vorgesehen. Die Zahlen stammen von einem Startwert.
- Was eine Ergänzung um die Kandidatinnen kosten würde.

## Stand

| Uhrzeit (UTC, 01.01.2027) | Teilschritt | Commit |
| --- | --- | --- |
| 10:29 | Ü1 bis Ü4 | `ed43ebd` |
| 10:39 | Abgleich nach dem Wortlaut, Port, Ersatz, Testreihe | `45ad5f8` |
| 10:56 | Punkte 1 bis 10 | `4e130de` |
| 11:03 | Punkt 11, feste Tests, Dateizustand | `9beeea6` |
| 11:05 | Messtest | `46d2cac` |
| 11:37 bis 12:24 | Punkte 12 bis 14, Gegenproben | `9c77189` |
| 12:54 | schneller bei vielen Namen | `ac913c0` |
| 13:15 | letzter Stand des Codes | `e140ec5` |
| 14:00 | Schlussläufe, Bericht | der letzte Commit des Zweigs |
| 15:09 | Runde 1: K2 bis K5 | `d0a89de` |
| 15:18 | K1, K6, K7 | `6c20244` |
| 15:47 | Lücke in K3, vom Zufallstest gefunden | `6dee716` |
| 15:47 | `stufe-v0.1b` mit AP1c zusammengeführt | `509257d` |
| 16:19 | Lücke in K6, bei den Gegenproben gefunden | `67d15bf` |
| 16:29 bis 16:54 | Prüfbefehle | `67d15bf` |
| 16:54 | Bericht | der letzte Commit des Zweigs |
| 17:19 | Runde 2: K8, Zahlen in drei Fassungen | `719790c` |
| 17:28 bis 17:51 | Prüfbefehle | `719790c` |
| 17:51 | Bericht | der letzte Commit des Zweigs |
