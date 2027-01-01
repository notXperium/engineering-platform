# Prüfung AP5b Speicherort und Schreiben

| | |
| --- | --- |
| Geprüfter Commit | `4f58e89` im Zweig `ap/v0.1b/05b-speicherort` (Code zuletzt in `0cca90b`) |
| Verglichen mit | `stufe-v0.1b` bei `5b25737` (26 Dateien, 2.459 dazu, 56 weg) |
| Modell | Fable 5.2 |
| Belege | `/tmp/claude-0/s/217207265439/scratchpad/ap05b-pruefung-*` |

## 1. Urteil

**Nicht bestanden.** Die Architektur ist eingehalten, `pnpm check` und `pnpm test` sind sauber, und 21 von 22 Gegenproben wurden von Tests bemerkt. Zwei kleine Dinge stehen im Weg: In einem Zustand nennt `forTrash` die alten Ordner, obwohl der neue Ort einen Stromausfall nicht sicher übersteht (Befund 1), und eine Gegenprobe zum Abbruch blieb grün (Befund 2).

Selbst ausgeführt auf `4f58e89`, Linux, 4 Kerne, Node 22.24.0 (`.node-version` nennt 22.23.5), 01.01.2027 UTC:
`pnpm check` 01:02 bis 01:04, alle acht Teile „ok“, Ausgang 0. `pnpm test` aufgerufen 01:05:40, 1.095 s an der Sperre gewartet (auf `pnpm test:app` im Prüfstand), dann 214 s: 162 Dateien, 5.334 Tests bestanden, Beispielprojekt „passed: 52, failed: 0“, Ausgang 0. Keine Zeitgrenze gerissen. Das deckt sich mit dem Bericht.

## 2. Abnahmepunkte

| Nr. | Urteil | Test, der es belegt | Bemerkung |
| --- | --- | --- | --- |
| 1 | erfüllt auf Linux | `move.test.ts` „takes along the files of the user, with the times of their last changes“ (echte Platte, Zeiten auf die Nanosekunde), „takes along a link as a link“; Vertrag „moves with everything in it, and nothing is removed“ | Vergleicht wirklich Inhalt, Zeiten und `forTrash`. Mac und Windows nicht gesehen |
| 2 | erfüllt bis auf Befund 1 und 2 | `move.test.ts` „leaves everything as it was, and the begun copies are named“, „loses nothing if the disk does not come back“, „at every question“, „does so as well if the power fails at any step“ (6.390 Zustände, selbst gesehen), „is safe from a power failure once the old folders are for the trash“ | Die Tests prüfen das Verlangte: nach jedem Zustand genau ein Ort ohne Problem, dort alle Dateien bytegleich, jedes Projekt öffnet |
| 3 | erfüllt | Vertrag „does not move to a folder that …“ (neun Fälle, beide Speicher), „does not move while a project is open, here or in another application“; `move.test.ts` „is refused if it cannot be written to“ (drei), „is recognised“ | Je Grund ein eigener Test. „is no other folder“ läuft nur auf Mac und Windows |
| 4 | nicht prüfbar (Werte von Windows fehlen); „kein Schritt entfällt“: erfüllt | `forcing-together.test.ts` (elf Tests, alle sechs Reihenfolgen, mit Stromausfall dazwischen); `interruption.test.ts`, `pending-write.test.ts`, `write-failures.test.ts` unverändert (`git diff` leer) und grün | Linux: nichts verschlechtert (eigene Wiederholung, Abschnitt 5) |
| – | erfüllt | Vertrag „has a problem of its own if it is not there, and is not made“ | Leere Liste, eigenes Problem, nichts angelegt, kein stiller Rückfall |

## 3. Gegenproben

Jede einzeln in einer Kopie des Commits, danach verworfen. Läufe: `move.test.ts`, `project-store.test.ts`, `memory-store.test.ts`, für das Schreiben die vier Dateien zum atomaren Schreiben.

| Punkt | Was ich im Code verändert habe | Ergebnis |
| --- | --- | --- |
| 2 | `move.ts`: Datenverzeichnis nach dem Umstellen nicht gezwungen, trotzdem „sicher“ | „is safe from a power failure once …“, „puts nothing into the trash while a power failure …“ scheitern |
| 2 | `move.ts`: Ordner der Kopie nach dem Kopieren nicht gezwungen | „does so as well if the power fails at any step“ scheitert |
| 2 | `move.ts`: alte Ordner genannt, obwohl die Einstellung nicht sicher ist; fremde Datei am Ziel bleibt unter den begonnenen Kopien | „puts nothing into the trash while a power failure …“; „does not name a file that somebody else has put there“ scheitern |
| 2 | `move.ts`: Fehler beim Schreiben der Einstellung immer als Scheitern gewertet | „counts if it was written, although the disk says it was not“ scheitert |
| 2 | `move.ts`: Ordner über dem Ziel nicht gezwungen | „is safe from a power failure once …“ scheitert |
| 2 | `move.ts`: Projekte nicht gesperrt; `project-store.ts`: Ort nach dem Sperren nicht neu geprüft | „lets nobody open a project meanwhile …“; „leaves no project open at the old place“ scheitern |
| 2 | `move.ts`: **letzte Abbruch-Frage vor dem Umstellen entfernt (Zeile 114)** | **kein Test scheitert** (248 von 248 grün) |
| 2 | `move.ts`: Abbruch-Frage beim Prüfen entfernt | „at every question“ scheitert |
| 1 | `move.ts`: Inhalt der Datendateien nicht verglichen; Namen und Größen nicht verglichen; alter Ort am Ende ohne Zeiten verglichen | je ein Test „is given up if …“ scheitert |
| 1 | `node-disk.ts`: `touch` entfernt; Kopie nicht auf die Platte gezwungen | „takes along the files … with the times“, Plattenvertrag „copies a file with its time“; „can be made of a file that is only for reading“ scheitern |
| 3 | `move.ts`: „gehört der Anwendung“ entfernt; „nicht leer“ entfernt; Vergleich der Ordnernummer entfernt | je der passende Test scheitert, in beiden Speichern |
| 4 | `atomic-write.ts`: nicht auf das Zwingen gewartet; nur im Fehlerfall nicht gewartet; gar nicht gezwungen | 11, 4 und 27 Tests scheitern |
| – | `project-store.ts`: Anlegen bei fehlendem Ordner nicht abgelehnt | „has a problem of its own …“ scheitert |

## 4. Befunde

| Nr. | Stufe | Ort | Befund | Beleg |
| --- | --- | --- | --- | --- |
| 1 | muss | `packages/store/src/move.ts:342-347` und `:116-119` | Lässt sich der Ordner direkt über dem Ziel nicht auf die Platte zwingen, geht das Verlegen weiter (gewollt) und nennt trotzdem die alten Ordner für den Papierkorb. Ist das Ziel frisch angelegt (der Nutzer im Dialog), kann ein Stromausfall danach das Ziel samt Inhalt nehmen: Die Einstellung zeigt auf einen Ordner, den es nicht gibt, die Projekte liegen im Papierkorb. Der Bericht sagt in Abschnitt 5 das Gegenteil („noch nicht sicher … nennt nichts“); das gilt nur für die Einstellung. In der Wirklichkeit selten (übliche Dateisysteme sichern den Ordnernamen mit dem Zwingen der Dateien darin mit), im Modell des Projekts aber ein Verlust. Behebung klein: scheitert das Zwingen des Ordners direkt über dem Ziel, ist `forTrash` leer, wie beim Datenverzeichnis | Eigene Probe P1 (der Test „can be used, although nobody may force …“, ergänzt um Papierkorb und Stromausfall): 30 von 60 Zuständen mit `projects-folder-missing`, Liste leer. `ap05b-pruefung-eigene-proben-ausgabe.txt` |
| 2 | muss (nach der Regel für Gegenproben; nur am Test zu beheben) | `packages/store/src/move.test.ts:284-286` | Der Test zählt die Abbruch-Fragen und verlangt nur „mehr als doppelt so viele wie Dateien“. Die Frage „einmal am Ende“ aus seinem Kommentar ist nicht festgehalten: Fehlt sie, wirkt ein Abbruch während des letzten Blicks auf den alten Ort nicht mehr | Gegenprobe Zeile 7 der Tabelle; `ap05b-pruefung-probe-g14.log` |
| 3 | sollte | `packages/store/src/move.ts:307`; `move.test.ts:518-525`; `packages/testing/src/memory-disk.ts:70` | Der letzte Vergleich des alten Orts nimmt auch die Änderungszeit der **Ordner**. Legt das System dort während des Verlegens `.DS_Store`, `desktop.ini`, `Thumbs.db` oder `._…` ab, ändert sich die Zeit des Ordners, und das Verlegen scheitert am Ende mit `projects-changed`. Der Test „goes on if the system only notes how a folder is shown“ besteht nur, weil die Platte im Arbeitsspeicher für Ordner immer die Zeit 0 meldet. Scheitert zur sicheren Seite, trifft aber am ehesten den Mac (Finder offen). Behebung: Zeiten nur für Dateien und Verknüpfungen vergleichen, dazu ein Test auf echter Platte | Eigene Probe P4 auf echter Platte: viermal `{"ok":false,"problem":"projects-changed"}` |
| 4 | sollte | `packages/store/src/move.ts:205-207`; `project-store.ts:311-333`, `:354-356` | Projekte, die sich nicht öffnen lassen, sperrt das Verlegen nicht. Genau für sie gibt es `restoreBackup`, und es läuft nicht in der Reihe des Speichers. Fällt es zwischen den letzten Blick und das Umstellen, melden beide Erfolg, der eingespielte Stand liegt in `forTrash`, am neuen Ort liegt das kaputte Projekt. Dasselbe Fenster hat `locate`. Behebung: `restoreBackup` in dieselbe Reihe wie `create` und `setListed`; AP6a lehnt beides ab, solange verlegt wird | Eigene Probe P2: „old place restored: true, new place restored: false, old place in forTrash: true“ |
| 5 | sollte | `packages/store/src/node-disk.ts:71` | `touch` läuft ohne Frist (das Vorbild in der Sperre hat 20 s); hängt es, endet das Verlegen nie und hält alle Sperren und die Reihe des Speichers. Fehlt es, wird es je Datei neu versucht (kostet fast so viel wie der Aufruf). Es steht nicht unter den Nachträgen für `06-speicher.md` im Bericht, Abschnitt 6 | Messung unten (b); Code gelesen |
| 6 | sollte | `packages/store/src/settings.ts:18-27`; `json.ts:7-13` | `settings.json` wird gelesen und ganz neu geschrieben. Innerhalb einer Anwendung schützt die Reihe; zwischen zwei laufenden Anwendungen nichts (eine Sperre für nur eine Anwendung gibt es in `apps/desktop` nicht). Nimmt die zweite im selben Augenblick ein Projekt aus der Liste, ist `projectsFolder` wieder weg: der alte, geleerte Ort gilt, ohne Problem, und ein neuer Versuch scheitert an „nicht leer“. Ebenso fällt eine unlesbare `settings.json` still auf den üblichen Ort zurück. Kein Verlust, aber der Nutzer sieht keine Projekte | Eigene Probe P3: „counts: from, problem -, list 0“, danach `folder-not-empty` |

## 5. Aussagen des Berichts, nachgeprüft

| Aussage | Stimmt? | Wie geprüft |
| --- | --- | --- |
| 162 Dateien, 5.334 Tests; Läufe um 00:36 und 00:39 ohne Wartezeit | ja | eigener Lauf; `/tmp/platform-full-runs.jsonl` (201 s und 1.142 s, Ausgang 0) |
| 6.390 Zustände nach Stromausfall | ja | vom Test gedruckt, selbst gesehen |
| Zugleich zwingen bringt auf Linux rund 1 ms | ja | dreimal wiederholt: Mediane 22, 21, 23 ms zugleich gegen 23, 23, 25 ms nacheinander (`ap05b-pruefung-messung-schreiben.txt`) |
| Ohne `touch` bleibt nur die ungefähre Zeit | ja | 0 von 1.000 Zeiten auf die Nanosekunde gleich; `01-datenschema.md`, Abschnitt 10, vergleicht `mtimeNs` |
| „Abweichungen: keine“; drei Nachträge | unvollständig | Es fehlen: `touch`, Sperren aller Projekte, `projects-changed`, Verknüpfungen, Anlegen bei fehlendem Ordner |
| Median 43,2, größter Wert 45,0 (`service-speed`) | nicht belegt | `ap05b-messwerte.md` nennt die Zahl, die Zeilen `[limit]` stehen nicht darin |
| Zwölf eigene Gegenproben, jede bemerkt | nicht belegt | keine Liste im Zweig; meine 22 siehe Abschnitt 3 |

## 6. Nicht geprüft

Mac und Windows (nur Linux; die Tests „is no other folder“ und „is the same folder“ liefen hier nicht). `pnpm app:build`, `app:self-test`, `test:app` (fährt die Leitung). Ein echter Stromausfall. Andere Laufwerke (USB mit exFAT, Netz, Cloud-Ordner). Mehr als 1.000 Dateien oder 200 MB. Ein schreibgeschütztes Ziel auf echter Platte (die Sitzung läuft als `root`). Meine Messungen liefen, während im Prüfstand `pnpm test:app` lief (Last 4 bis 5 auf 4 Kernen).

## 7. Antworten auf a bis h

**a. Verlust beim Verlegen.** Ablauf selbst durchgegangen; Reihenfolge stimmt (ablehnen, sperren, Probedatei, kopieren mit Zwingen je Datei, Ordner zwingen, vergleichen, alter Ort noch einmal, Ordner darüber, Einstellung, Datenverzeichnis, erst dann alte Ordner). (1) Einstellung zeigt auf Unvollständiges: nur in den Befunden 1 und 4. (2) `forTrash` nennt etwas ohne sichere Kopie: Befund 1. (3) Zwei Orte zugleich: innerhalb einer Anwendung nein; zwischen zweien Befund 6 und die im Bericht genannte Lücke. Die zwei genannten Tests prüfen das Richtige, mit einer Grenze: Sie sehen nur Zustände, in denen alles Zwingen gelingt. „Zwingen scheitert und danach Stromausfall“ prüft kein Test (Befund 1).

**b. `touch`.** Vertretbar: `store` darf `node:*`, der Aufruf sitzt hinter `Disk`, und `ps` und PowerShell in der Sperre sind das Vorbild; `CLAUDE.md`, Abschnitt 7, meint Pakete. Sicher: kein Shell-Aufruf, beide Pfade sind voll und beginnen nie mit `-`; ein fremdes `touch` im `PATH` setzt voraus, dass jemand schon als der Nutzer Programme startet. Kosten, gemessen mit je 5 Läufen: 1.000 Dateien zu 2 kB verlegen 2,58 s mit, 0,47 s ohne, 2,11 s wenn `touch` fehlt; 200 Dateien zu 1 MB 0,79 s mit, 0,23 s ohne. Also gut 2 ms je Datei. Alles einmal neu hashen kostet dagegen 0,17 s für die 1.000 kleinen und 0,28 s für die 200 MB; `touch` lohnt sich erst ab rund 1,5 MB je Datei. Fehlt es, bleibt die ungefähre Zeit (Test vorhanden); hängt es, hängt alles (Befund 5). **Empfehlung: behalten, mit Frist, ohne Wiederholung nach dem ersten Fehlstart und mit Eintrag in `06-speicher.md`.** Grund: Abschnitt 1 dort verlangt ausdrücklich, dass nicht neu gehasht wird, und bei großen Dateien spart es Zeit. Weglassen wäre einfacher und reichte technisch, denn den Weg „Zeit passt nicht, neu hashen“ braucht AP5a ohnehin; dann müsste die Leitung den Satz in Abschnitt 1 und den Test auf Nanosekunden ändern.

**c. Atomares Schreiben.** Kein Schritt entfällt, die Reihenfolge der Schritte bleibt: alle `.next` gezwungen, dann ihre Ordner, dann die Vormerkung. Neu ist nur, dass eine spätere `.next` schon geschrieben sein kann, während eine frühere noch nicht sicher ist; das liegt vor der Vormerkung, also gilt der alte Stand. Die drei alten Testdateien sind unverändert; sie können die neue Verschränkung nicht sehen (die Platte im Arbeitsspeicher zwingt sofort), dafür gibt es `forcing-together.test.ts`. Keine Zeitgrenze und kein `usual` geändert: `apps/`, `docs/architecture/` und `measure-store.ts` sind unberührt.

**d. Dateien außerhalb der Liste.** `lock.ts` (ein `export`) und `problems.ts` (fünf Zeilen) liegen in `packages/store/**` und sind erlaubt. `disk-contract.ts`: nur 43 Zeilen dazu, drei Tests für die drei neuen Funktionen beider Platten; nötig. `testing/index.ts`: ein Typ mehr herausgegeben; nicht zwingend, unschädlich. `store-errors.test.ts`: zwei Zeilen, ohne die der Test nicht übersetzt. `testing` bindet in den geänderten Dateien nur `@platform/store`, `node:*` und Vitest ein; `pnpm check` „imports“ ist sauber. Kein bestehender Test im Inhalt geändert, keiner gelöscht oder übersprungen.

**e. Der Port.** `core/ports/project-store.ts` bindet weiter nur `../engine` und `../model` ein, nur Typen. Pfade stehen in `ProjectsFolder.folder` und `forTrash`, beide so benannt; `MoveProblem` nennt keinen (Tests prüfen es). Für AP6a übernehmbar. Es fehlt: Texte zu acht Kennungen; eine Handlung, wenn der Ordner für immer weg ist; ein Weg, einen Ordner mit vorhandenen Projekten wieder zu wählen (heute „nicht leer“); ein Zeichen für die Phase „prüfen“ (der Fortschritt steht dann bei 100 %).

**f. Ablehnen.** Jeder Grund hat einen eigenen Test (Abschnitt 2, Punkt 3). Der nachgestellte Test prüft die Logik gleichwertig (ohne den Vergleich der Ordnernummer scheitert er). Dass die echte Platte für anders geschriebene Namen dieselbe Nummer liefert, zeigt nur der Lauf auf Mac und Windows.

**g. Unterschiede der Systeme.** Gelesen, nicht ausgeführt: (1) Befund 3 trifft Mac und Windows eher als Linux. (2) `move.ts:84` vergleicht Namen der begonnenen Kopien ohne NFC; auf einem Laufwerk, das Umlaute zerlegt, würden solche Kopien nicht genannt. (3) Mac: `F_FULLFSYNC` je kopierter Datei und je Ordner, dazu wohl `touch`; viele kleine Dateien dauern spürbar. (4) Windows: `C:\` lässt sich nicht zwingen; das ist der Fall von Befund 1. (5) Windows: eine Verknüpfung auf eine Datei braucht ein Sonderrecht; fehlt es, scheitert das ganze Verlegen mit `disk-failed`.

**h. Vorschläge des Berichts.** Die Aussagen stimmen (Vertragstest und Code). Dazu für AP6a, AP6b, AP7: `create` und `setListed` warten bis zum Ende des Verlegens, also währenddessen ablehnen; ein Abbruch nach der letzten Frage kommt als `ok: true` zurück; `ok: true` mit leerem `forTrash` kann heißen, dass alte Ordner liegen bleiben, und dann scheitert der Weg zurück an „nicht leer“ (ebenso, wenn der Papierkorb scheitert); `onProgress` darf nicht werfen; die Kennungen der Dateien im Dateisystem in `files-index.json` sind nach dem Verlegen andere; AP6b: nur eine laufende Anwendung zulassen nähme Befund 6 und die Lücke aus dem Bericht weg.

# Nachprüfung AP5b, Runde 1

| | |
| --- | --- |
| Geprüfter Commit | `f4ef229` im Zweig `ap/v0.1b/05b-speicherort` (Code zuletzt in `e963ab9`) |
| Verglichen mit | `4f58e89` (Stand der ersten Prüfung); für bestehende Tests auch mit `5b25737` |
| Modell | Fable 5.2 |
| Belege | `/tmp/claude-0/s/217207265439/scratchpad/ap05b-nachpruefung-*` |

## 1. Urteil

**Bestanden mit Auflagen.** K1 bis K7 sind behoben, beide Befunde „muss“ sind weg, und 15 von 16 Gegenproben wurden bemerkt. Drei Dinge der Stufe „sollte“ bleiben für die Leitung: der Rest der Ausnahme aus K1, eine Lücke im Test zu K6 und ein drittes hingenommenes Zwingen.

Selbst ausgeführt auf `f4ef229`, Linux, 01.01.2027 UTC: `pnpm check` 02:39 bis 02:40, alle acht Teile „ok“, Ausgang 0. `pnpm test` aufgerufen 02:40:48, 502 s an der Sperre gewartet, dann 215 s: 162 Dateien, 5.348 Tests bestanden, „passed: 52, failed: 0“, Ausgang 0. Keine Zeitgrenze gerissen. Das deckt sich mit dem Bericht (5.348).

## 2. Die Korrekturen

| Nr. | Urteil | Beleg |
| --- | --- | --- |
| K1 | behoben | Probe P1 wiederholt (Ziel vom Nutzer frisch angelegt, Ordner darüber lässt sich nicht zwingen, danach Papierkorb und Stromausfall): `ok: true`, `forTrash` leer, in allen 60 Zuständen liegt alles am alten Ort. Ebenso mit `EIO` und wenn das Verlegen das Ziel selbst anlegt. Die genannte Folge stimmt nach dem Code und im Modell: Scheitert das Zwingen des Ordners direkt über dem Ziel, gleich mit welchem Fehler, bleiben die alten Ordner liegen. Ob Windows das Zwingen von `C:\` wirklich verweigert, habe ich nicht gesehen. Zur Ausnahme: Befund 1 |
| K2 | behoben | Ohne die letzte Abbruch-Frage scheitert „leaves everything as it was, also during the last look at the old place“ |
| K3 | behoben | Probe P4 auf echter Platte: `.DS_Store`, `desktop.ini`, `Thumbs.db`, `._case.step` im alten Ort: viermal „moved“. Echte Änderungen scheitern weiter mit `projects-changed`: Datei des Nutzers geändert bei gleicher Größe, neuer Ordner mit Datei, neuer leerer Ordner, Datei gelöscht. Die Platte im Arbeitsspeicher meldet jetzt Ordnerzeiten: Mit dem alten Vergleich scheitert dort „goes on if the system only notes how a folder is shown“ |
| K4 | behoben, innerhalb einer Anwendung | Probe P2 wiederholt: `restoreBackup`, nach dem letzten Blick gerufen, wartet; die Sicherung liegt danach am neuen Ort („new place restored: true“). `locate` nennt den neuen Ordner. Die Reihe hängt nicht: neun Aufrufe durcheinander (zweimal Verlegen, dreimal `locate`, zweimal `restoreBackup`, zweimal `setListed`) enden alle mit `ok`; im Code ruft nichts, was in der Reihe läuft, wieder etwas aus der Reihe. Zwischen zwei laufenden Anwendungen bleibt das Fenster (die Reihe gilt je Anwendung); das gehört zu AP6b |
| K5 | behoben | `touch` steht in keiner Quelldatei, keinem Test und keinem Kommentar von `store`, `testing` und `core/ports` mehr; `child_process` nur noch in `processes.ts` (Test „starts no other program“). Der Test zu den Zeiten ist sinnvoll: Ohne das Setzen der Zeit scheitern „takes along the files … with the times“ und der Plattenvertrag. Eigene Messung auf ext4, je 1.500 Dateien: Zeit vom System −1.034 bis +146 ns; ganze Mikrosekunden −1.000 bis 0 ns; ganze Sekunden genau. Gröbere Dateisysteme: Abschnitt 5 |
| K6 | behoben; Test mit Lücke | Code vergleicht beide Seiten in NFC (`move.ts:86-90`). Befund 2 |
| K7 | behoben | Die Zeilen `[limit]` zu „Median 43,2, größter Wert 45,0“ stehen in `ap05b-messwerte.md`, Abschnitt 3; die Liste der Gegenproben in Abschnitt 6 hat 20 Zeilen. Nachgerechnet: 85 gegen 79 ms und 115,4 bis 125,1 ms (Windows), 27 gegen 30 ms (Mac), 1,1 Mikrosekunden (−1.131 ns) stimmen mit den Rohdaten überein. Die Läufe der Runde stehen in `/tmp/platform-full-runs.jsonl` (565 s gewartet, 170 s; 1.119 s gewartet, 1.096 s). Abschnitt 6 des Berichts nennt jetzt die vier fehlenden Nachträge |

**Außerhalb von K1 bis K7:** nichts am Code. Im Bericht genannt und in Ordnung: ein Kommentar in `core/ports/project-store.ts` (welche Aufrufe warten), `setListed` nutzt dieselbe kleine Hilfsfunktion, und ein Ziel, das es noch nicht gibt, in einem geschützten Ordner wird nicht mehr abgelehnt, sondern verlegt mit leerem `forTrash`.

**Bestehende Tests:** Kein Test aus dem Stand der Stufe (`5b25737`) ist im Inhalt geändert oder gelöscht; bei „is the only part of the store that reaches the file system“ ist nur die Liste der Dateien vor den Test gezogen. `interruption.test.ts`, `pending-write.test.ts`, `write-failures.test.ts`, `apps/`, `docs/architecture/` sind unverändert. Geändert sind nur Tests dieses Pakets aus Runde 0, wie der Korrekturauftrag es verlangt: Der Test mit fehlendem `touch` ist gelöscht (K5), drei Vergleiche der Zeit haben statt „gleich“ die Schranke von 2 Mikrosekunden (K5, L-76), „can be used, although nobody may force …“ ist durch fünf Tests ersetzt (K1).

## 3. Gegenproben

Jede einzeln in einer Kopie von `f4ef229`, danach verworfen.

| Zu | Was ich im Code verändert habe | Ergebnis |
| --- | --- | --- |
| K1 | `move.ts:124`: alte Ordner genannt, auch wenn der Name des Ziels nicht sicher ist | vier Tests scheitern |
| K1 | `move.ts:391`: Ausnahme auch für den Ordner direkt über dem Ziel; auch für selbst angelegte Ordner; für jeden Fehler | je ein Test scheitert |
| K2 | letzte Abbruch-Frage entfernt | der neue Test scheitert |
| K3 | Ordnerzeiten wieder verglichen; gar keine Zeiten verglichen | fünf Tests scheitern (vier auf echter Platte, einer im Arbeitsspeicher); „changes a file, but not its size“ scheitert |
| K3 | `memory-disk.ts`: Ordnerzeit ändert sich nie | „changes with the names in it …“ scheitert |
| K4 | `restoreBackup` nicht in der Reihe; `locate` nicht in der Reihe | je der neue Test scheitert |
| K5 | `node-disk.ts`: Zeit der Kopie nicht gesetzt | zwei Tests scheitern |
| K6 | Namen auf keiner Seite in NFC | „are named all the same“ scheitert |
| K6 | **nur die Namen am Ziel in NFC, die eigenen nicht (`move.ts:90`)** | **kein Test scheitert** (304 von 304 grün) |
| Runde 0 | Datenverzeichnis nicht gezwungen; Ordner der Kopie nicht gezwungen; Fehler beim Schreiben der Einstellung immer als Scheitern | wie in der ersten Prüfung: je ein bis drei Tests scheitern |

## 4. Neue Befunde

| Nr. | Stufe | Ort | Befund | Beleg |
| --- | --- | --- | --- | --- |
| 1 | sollte (Entscheidung der Leitung) | `packages/store/src/move.ts:378-397` | Die Ausnahme ist im Modell des Projekts nicht ganz sicher. Verweigert das System das Zwingen eines Ordners weiter oben und hat der **Nutzer** darin gerade einen Ordner angelegt, werden die alten Ordner genannt, obwohl dieser Name nicht gezwungen ist. Das trifft zwei Fälle: zwei frische Ordner ineinander, der innere gewählt (steht im Bericht), und ein frischer Ordner, in dem das Verlegen das Ziel selbst anlegt (steht nicht im Bericht). Nach Papierkorb und Stromausfall liegt dann in 30 von 60 Zuständen alles nur noch in `forTrash`. In der Wirklichkeit unwahrscheinlich, weil übliche Dateisysteme den Namen beim Zwingen der Dateien darin mitsichern; ohne die Ausnahme blieben unter Windows die alten Ordner fast immer liegen. Ich halte die Ausnahme für vertretbar, wenn sie in `06-speicher.md` steht | Proben P1b, P1b-EACCES, P1c: `ok=true forTrash=3`, je 30 von 60 Zuständen „problem=projects-folder-missing, completeAtOld=false“ |
| 2 | sollte | `packages/store/src/move.test.ts:701-718` | Der Test zu K6 nimmt einen Namen, der am alten Ort schon in NFC steht, und zerlegt ihn nur am Ziel. Dass auch der eigene Name in NFC gebracht wird, hält er nicht fest. Das ist der Fall eines Projekts vom Mac, dessen Dateinamen zerlegt sind. Der Code ist richtig; es fehlt ein zweiter Name in zerlegter Form (`'Gera\u0308t'`) | Gegenprobe, vorletzte Zeile; `ap05b-nachpruefung-probe-m9.log` |
| 3 | sollte | `packages/store/src/node-disk.ts:16`, `:135-138` | Ein drittes hingenommenes Zwingen, das der Bericht unter „Zu K1“ nicht nennt: Kann ein Dateisystem Ordner gar nicht zwingen (`EINVAL`, `ENOTSUP`), meldet die Platte Erfolg. Das Verlegen hält dann jeden Namen am Ziel für sicher und nennt die alten Ordner. Die Regel stammt aus AP5 von v0.1a und ist dort richtig; beim Verlegen auf ein solches Laufwerk wäre „nichts nennen“ die vorsichtigere Antwort. Mindestens in `06-speicher.md` festhalten | Code gelesen; nicht ausgeführt (kein solches Laufwerk hier) |

## 5. Nicht geprüft

- Mac und Windows für den Stand der Runde 1; `pnpm app:build`, `app:self-test`, `test:app` (fährt die Leitung).
- **Schranke von 2 Mikrosekunden auf gröberen Dateisystemen:** nur gerechnet. Bei ganzen Sekunden (FAT, altes Mac-Format) ist die Kopie genau. Bei Schritten von 10 ms (exFAT) kann die Kopie einen ganzen Schritt früher liegen, weil Node in rund einem Drittel der Fälle eine Mikrosekunde zu tief setzt (gemessen: −1.000 ns bei 495 von 1.500 Dateien mit ganzen 10 ms). Der Test liefe dort nicht durch; für die Anwendung ist es ohne Folge, weil nach dem Verlegen ohnehin einmal neu gehasht wird. Die Tests laufen nur auf ext4, APFS und NTFS.
- K4 zwischen zwei laufenden Anwendungen (nicht nachgestellt; nach dem Code unverändert möglich).
- Ein echter Stromausfall; andere Laufwerke; große Mengen.

Am Zweig nichts geändert. Für die Läufe habe ich ein eigenes Arbeitsverzeichnis im Notizordner angelegt und wieder entfernt; `/home/user/engineering-platform` habe ich nicht angefasst.
