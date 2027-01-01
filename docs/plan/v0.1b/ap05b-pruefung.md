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
