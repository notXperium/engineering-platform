# Bericht AP4b Abgleich und Port

| | |
| --- | --- |
| Zweig | `ap/v0.1b/04b-abgleich` |
| Geprüfter Commit | `e140ec5` (danach nur Bericht und Messwerte) |
| Basis | `stufe-v0.1b` bei `f33309d` |
| Runde | 0 |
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
