# Bericht AP5a Platte: das Paket `artifacts`

| | |
| --- | --- |
| Zweig | `ap/v0.1b/05a-platte` |
| Geprüfter Commit | `5bf991e` (Runde 2; danach nur der Bericht). Runde 1: `e538f6f`, Runde 0: `5ef4efc` |
| Basis | `stufe-v0.1b` bei `5707000` |
| Runde | 2 |
| Modell | Opus 5.6, Denkstufe hoch |

## 1. Ergebnis

**Stand nach Runde 2 (`5bf991e`):** K8 bis K12 sind erledigt. `pnpm test` besteht auf `ab784bd` bei GitHub auf Linux, Mac und Windows (Lauf 53218486198); danach kamen nur noch zwei Tests und der dafür nötige Umbau einer Funktion dazu (`5bf991e`). Dasselbe Loch wie in K8 hatte auch der Index, beim Schreiben auf jedem System und beim Lesen unter Windows; beides ist behoben (Abschnitt „Runde 2“).

**Stand nach Runde 1 (`e538f6f`):** Alle Aufträge bei GitHub sind grün, auf Linux, Mac und Windows (Lauf 53205605133). K1 bis K6 sind erledigt, K7 unter Windows; am Mac ist K7 nicht gebaut, mit Möglichkeiten für AP6b (Abschnitt „Runde 1“).

**Runde 0:** Das Paket liest, hasht, überwacht, kopiert und bewegt Arbeitsdateien. Die Testreihe des Ports besteht unverändert auf Linux, Mac und Windows, und alle sieben Abnahmepunkte sind auf allen drei Systemen belegt (Lauf 53191669930). Der Auftrag des Mac in diesem Lauf ist trotzdem rot: Eine Bildzeit am Graphen lag bei 51,2 ms statt höchstens 50,5. Das Paket hat damit nichts zu tun, denn die Anwendung lädt es noch nicht; der Wert schwankt am Mac (Abschnitt 3).

An einer Stelle weicht der Bau mit Zustimmung der Leitung von der Architektur ab: Die Kennung ist unter Windows die Dateinummer allein (Abschnitt 4).

## 2. Abnahmepunkte

Alle Tests liegen in `packages/artifacts/src/`, wo nichts anderes dabeisteht.

| Nr. | Punkt, in Stichworten | Test | Stand |
| --- | --- | --- | --- |
| 1 | Testreihe des Ports gegen `artifacts` | `work-files.test.ts`: die 90 Tests aus `packages/testing/src/files-contract.ts`, unverändert, je Test ein eigener echter Ordner | erfüllt auf Linux, Mac und Windows |
| 2 | Außerhalb umbenannt oder verschoben: neuer Pfad, gleicher Hash, gleiche Kennung; die Überwachung meldet es | `identifier.test.ts`: „stays when it …“ (fünf Fälle), „is another one after a program has saved with a new file“; `project-watch.test.ts`: „also tells what happens in a folder that was renamed, moved in or made since“, „tells enough, whatever happens …“, „tells once, 150 ms after the last change“, „tells at least every second while changes go on“; gemessen in `apps/desktop/e2e/files-speed.test.ts` | erfüllt auf Linux, Mac und Windows; gemeldet nach 202, 242 und 209 ms (Median) |
| 3 | 2.000 unveränderte Dateien in höchstens 1 s | `apps/desktop/e2e/files-speed.test.ts` | erfüllt auf Linux, Mac und Windows: 62, 62 und 137 ms (Median, beim Öffnen) |
| 4 | Gehasht wird erst, was fertig ist | `reading.test.ts`: „is hashed once it has rested for half a second, not before, and then as a whole“ (fünf Stücke, gelesen nach 0, 250 und 499 ms), „has no hash if it … while it is read“ (drei Fälle) | erfüllt auf Linux, Mac und Windows |
| 5 | Nichts aus der Ausnahmeliste | Testreihe: ein Fall je Zeile der Liste; `left-out.test.ts`: 10.000 Namen gegen die Zeilen des Dokuments selbst, 60 Ordner auf der Platte, und „is no name for anything new, and nobody reads such a file“ | erfüllt auf Linux, Mac und Windows |
| 6 | Kopieren: nie eine halbe Datei, nichts überschrieben | `interruption.test.ts`: jeder der 46 Schritte scheitert einmal; ab jedem Schritt scheitert alles; ein Prozess wird viermal wirklich beendet (`SIGKILL`); „a file that comes to the place between the check and the new name“ | erfüllt auf Linux, Mac und Windows |
| 7 | Die Überwachung startet mit der fertigen Binärdatei | `folder-watch.test.ts`: „uses the finished binary of the library, which was never built here“, „starts and tells what has changed, until it is stopped“ | erfüllt auf Linux, Mac und Windows |
| – | Umfang 8: Kennung | `identifier.test.ts` (Abschnitt 4) | erfüllt auf Linux, Mac und Windows |
| – | Umfang 10: `from` | `identifier.test.ts`: „where a file came from“ (drei Tests, mit dem Umbenennen und Kopieren des Systems) | erfüllt auf Linux, Mac und Windows |
| – | Umfang 12: zweiter Name in zerlegter Form | `packages/store/src/move.test.ts`: „are named all the same, if the old folder writes the letter in two“; ohne die Umwandlung des ersten Namens scheitert er, am Code ist nichts geändert | erfüllt |
| – | Umfang 13: zwei Grenzen | Commit `22ff1e8` | erfüllt |

Der Zufallstest zur Ausnahmeliste hat jede der 27 Zeilen zwischen 123- und 368-mal getroffen, dazu 3.124 Namen außerhalb der Liste (Messwerte, Abschnitt 3).

**Gegenproben:** 40 Stellen einzeln aus dem Code genommen. 39-mal scheiterte auf Linux mindestens ein Test. Die übrige („nur andere Großschreibung“) kann auf Linux nicht scheitern, weil dort nichts an dem Namen liegt; sie betrifft Mac und Windows. Bei sieben Stellen scheiterte zuerst keiner: Sechs Tests habe ich danach geschärft, eine doppelte Prüfung im Code gestrichen. Liste: Messwerte, Abschnitt 4.

**Nur auf einem System:** `systems.test.ts` hat je einen Test für Windows (eine Datei, die ein Programm allein für sich hält; andere Systeme sperren nicht), für den Mac (ein eingehängtes exFAT-Abbild als Speicherstick) und für Linux (die Bibliothek sucht das Programm „watchman“ nur dort).

## 3. Prüfbefehle

Auf `5ef4efc`, Rechner der Sitzung, 01.01.2027, ohne Änderung am Arbeitsverzeichnis während der Läufe:

    $ pnpm check
    ok     types (test)
    ok     lint

    $ pnpm test
     Test Files  194 passed (194)
          Tests  6441 passed (6441)
    passed: 52, failed: 0

    $ pnpm app:self-test
    SELF-TEST-OK

    $ pnpm test:app   (zweimal)
     Test Files  33 passed (33)
          Tests  424 passed (424)

| Befehl | Beginn (UTC) | Dauer | Ergebnis |
| --- | --- | --- | --- |
| `pnpm check` | 19:59:56 | 63 s | sauber |
| `pnpm test` | 20:00:59 | 263 s | bestanden |
| `pnpm app:build` | 20:05:22 | 6 s | gebaut |
| `pnpm app:self-test` | 20:05:28 | 1 s | bestanden |
| `pnpm test:app`, erster Lauf | 20:05:29 | 1.276 s | bestanden |
| `pnpm test:app`, zweiter Lauf | 20:26:45 | 1.285 s | bestanden |

Kein Lauf musste an der Sperre warten, keine Messung war „too busy“. Die Tests des Pakets selbst brauchen zusammen rund 5 s.

**GitHub, Lauf 53191669930 auf `5ef4efc`:** Linux und Windows ganz bestanden. Mac: `pnpm check` und `pnpm test` bestanden, `pnpm test:app` mit einem roten von 430 Tests: `graph-speed.test.ts`, „500 boxes > follow the pointer at 30 frames a second or more“, 95 von 100 Bildern 51,2 ms bei erlaubten 50,5. In den 15 älteren Läufen am Mac, deren Protokolle hier liegen, waren es 18,9 bis 33,4 ms und einmal 67,7 (AP3). Ich habe nichts daran geändert; den Auftrag neu starten kann nur die Leitung.

**Frühere eigene Läufe:** Ein `pnpm test` (19:14) lief, während ich Gegenproben fuhr, und zählt nicht. Ein voller Lauf endete mit dem Neustart des Rechners (19:21), zwei habe ich selbst abgebrochen, weil sich der Stand geändert hatte.

## 4. Die Kennung, je System

- **Linux:** Nummer der Datei und ihre Anlegezeit. „Unbekannt“ außerhalb von ext2 bis ext4, xfs, btrfs, f2fs, zfs und tmpfs (das System sagt, was für ein Dateisystem es ist), wenn das System keine Anlegezeit nennt, und in den ersten 20 ms nach dem Anlegen: Eine Zeit läuft dort in Schritten von bis zu 10 ms, eine zweite Datei im selben Schritt könnte dieselbe Kennung tragen. Gemessen: 800 Dateien angelegt und gelöscht, ihre Nummern wurden rund 600-mal neu vergeben, keine Kennung zweimal.
- **macOS:** ebenso Nummer und Anlegezeit, auch mit den 20 ms. „Unbekannt“ außerdem, wenn das Dateisystem ein anderes ist als das, von dem der Mac startet (immer APFS). Das trifft exFAT, FAT, Netzlaufwerke und auch HFS+. Auf einem exFAT-Abbild geprüft: keine Kennung, alles andere geht.
- **Windows:** nur die Nummer. NTFS zählt in ihren oberen 16 Bit mit, wie oft sie vergeben wurde. Die Anlegezeit taugt dort nicht: Bekommt eine Datei einen Namen, der gerade frei geworden ist, gibt Windows ihr die Anlegezeit der früheren Datei. Bei GitHub so gesehen, in beiden Fällen (gelöscht, wegbenannt); mit der Zeit hätte die Kennung beim Umbenennen gewechselt. „Unbekannt“, wenn die oberen 16 Bit null sind. Dass das bei FAT und exFAT so ist, weiß ich nur aus Beschreibungen; geprüft ist es nicht.
- **Netzlaufwerk unter Windows:** Ein Windows-Server reicht die Nummern von NTFS durch. Ein anderer Server kann Nummern liefern, die zufällig wie gezählte aussehen; das erkennt der Adapter nicht. Nicht geprüft, ebenso ReFS.

**Satz für `01-datenschema.md`, Abschnitt 10, `fileId`** (neu gefasst in Runde 1): „Unter Linux und macOS setzt sie sich aus der Nummer im Dateisystem und der Anlegezeit zusammen. Sie fehlt, wenn das System keine Anlegezeit nennt, unter Linux außerhalb von ext2 bis ext4, xfs, btrfs, f2fs, zfs und tmpfs, am Mac außerhalb des Dateisystems, von dem er startet (APFS), und in den ersten 20 ms nach dem Anlegen, außer sie ist an diesem Pfad schon bekannt. Unter Windows ist sie die Nummer allein: NTFS zählt darin mit, wie oft sie vergeben wurde, und gibt einer Datei, die einen gerade frei gewordenen Namen bekommt, die Anlegezeit der früheren. Dort fehlt sie nur, wenn die oberen 16 Bit der Nummer null sind; auf einem Netzlaufwerk kann Windows also eine Nummer nennen, die nichts zusagt.“

## 5. Was gebaut wurde

`createWorkFiles()` gibt den Port `WorkFiles`. Für Tests nimmt es eine andere Platte, eine andere Uhr und eine andere Überwachung.

| Datei | Aufgabe |
| --- | --- |
| `work-files.ts` | der Port, sonst nur Verteilung |
| `node-disk.ts`, `disk.ts` | die einzige Datei mit `node:fs`, hinter einer kleinen Schnittstelle |
| `reading.ts`, `found-files.ts` | auflisten, „fertig“, hashen; `twin` und `from` |
| `identifier.ts` | die Kennung |
| `files-index.ts` | `local/files-index.json` |
| `places.ts`, `paths.ts`, `left-out.ts` | Pfad des Projekts zu Platz auf der Platte; Ausnahmeliste |
| `selecting.ts`, `copying.ts`, `moving.ts` | auswählen, kopieren, bewegen ohne Ersetzen |
| `project-watch.ts`, `folder-watch.ts` | aus vielen Hinweisen einer; die einzige Datei mit `@parcel/watcher` |

**Ein Umbenennen, das nie ersetzt.** Node hat keines. Eine Datei bekommt deshalb zuerst einen zweiten Namen (das scheitert, wenn dort etwas liegt), dann verliert sie den alten. Wo es keinen zweiten Namen gibt (exFAT) und für Ordner unter Windows hält eine eigene leere Datei den Platz. Grund für die Ordner: Windows setzt einen Ordner an die Stelle einer Datei; der Test mit der dazwischen auftauchenden Datei hat das bei GitHub gezeigt. Die leere Datei ist, wo es geht, ein zweiter Name einer eigenen Markierung (`….place.platform-part`). Bleibt sie nach einem Absturz liegen, erkennt das nächste Öffnen sie daran und entfernt beide. Eine andere leere Datei und eine, in die jemand geschrieben hat, bleiben.

**Satz für `06-speicher.md`, „Atomar je Datei“** (neu gefasst in Runde 1; dort steht, die Hilfsdatei sei die einzige, die die Anwendung endgültig löscht): „Ebenso löscht sie eine leere Datei, die kurz einen neuen Namen freihält: für einen Ordner unter Windows und, auf jedem System, für eine Datei, wo das Dateisystem keinen zweiten Namen für eine Datei kennt (etwa exFAT). Nach einem Absturz entfernt das nächste Öffnen sie nur, wenn sie der zweite Name ihrer Markierung ist (`*.place.platform-part`). Wo es keine zweiten Namen gibt, bleibt sie liegen.“

**Die Überwachung** bekommt ihre Technik ausdrücklich genannt. Sonst sucht die Bibliothek das Programm „watchman“ und startet es (L-76).

## 6. Befunde, die die Leitung kennen sollte

1. **Die Bibliothek verschweigt etwas.** Wird eine Datei ersetzt und im selben Augenblick gelöscht oder wegbewegt, meldet sie nichts. Ein Zufallstest fand das nach rund 200 Runden. Der Adapter vergleicht deshalb bei jedem Hinweis auch die Änderungszeiten der bekannten Ordner. Danach 3.000 Runden auf Linux ohne Abweichung. Kommt gar kein anderer Hinweis, hilft das nicht immer; dann findet es der nächste Abgleich.
2. **Linux:** Die Bibliothek überwacht Unterordner eines neu hineingekommenen Ordners nicht und nennt die eines umbenannten beim alten Namen. Der Adapter beginnt dann neu.
3. **Eine Änderungszeit in der Zukunft** (ausgepacktes Archiv, falsche Uhr) würde nach dem Wortlaut nie „fertig“. Der Adapter nimmt sie als fertig, wenn er die Datei 0,5 s lang unverändert gesehen hat. Vorschlag für `06-speicher.md`, „Wann eine Datei ‚fertig‘ ist“: „Liegt die Änderungszeit in der Zukunft, zählt stattdessen, dass die Datei 0,5 Sekunden lang unverändert gesehen wurde.“
4. **Ein Ordner, in den niemand hineinsehen darf,** gilt nicht als leer: Seine bekannten Dateien bleiben, ohne Hash. Fehlt der ganze Projektordner (Laufwerk weg), scheitert das Lesen, statt „alles fehlt“ zu melden.
5. **Der Ersatz im Arbeitsspeicher verhält sich an fünf Stellen anders** als der Adapter; die Testreihe sieht es nicht. Ich habe beides gelassen, weil ihre Erwartungen nicht mein Teil sind. Vorschlag: mit AP6a angleichen.
   - Ein neuer Name aus der Ausnahmeliste: hier `name-not-possible`, dort erlaubt.
   - `inTheWay` nennt hier den Namen, wie er dort liegt, dort den verlangten (`case.step` statt `Case.step`; der Papierkorb fände ihn nicht).
   - Ein Ordner, der in anderer Großschreibung da ist, wird hier benutzt und gibt dem Pfad seinen Namen.
   - `read` eines Ordners mit Zwilling in anderer Normalform: hier beide gelesen, dort `twin`.
   - Eine Überwachung, die nach dem Lesen beginnt, meldet hier auch, was davor unfertig war.

## 7. Entscheidungen

- Eine Kopie behält die Änderungszeit des Originals, wie in jedem Dateiverwalter.
- „Höchstens dreimal neu lesen“, wenn sich während des Lesens etwas ändert, macht der Adapter: Nur er hört den Hinweis sofort.
- Eine Datei, die nicht lesbar ist, wird in wachsenden Pausen wieder angesehen (0,5 s bis 30 s).
- Kopiert wird eine Datei nach der anderen, in Stücken von 1 MB.
- Ist ein Hinweis zu den Ordnern unsicher, wird alles gelesen; bei 2.000 Dateien kostet das 50 bis 117 ms.

## 8. Für die Nachbarn

- **AP6a:** `remember` immer nach `read`, sonst wird jedes Mal neu gehasht; gelesen wird nichts auf die Platte geschrieben. Nach `move` und `createFile` den nächsten Abgleich abwarten: Der Pfad kann die Großschreibung eines vorhandenen Ordners tragen. `isRunning` erst nach jedem Hinweis neu fragen. Beim Schließen `close()`; ein laufendes Kopieren endet dann mit `not-open`, ein laufendes Hashen auch.
- **AP6b:** `@parcel/watcher` wird erst beim Überwachen geladen, mit `import()`. Die Binärdatei muss außerhalb des Archivs liegen; fehlt sie, läuft alles ohne Überwachung. Eine Kopie verliert die Zusatzangaben des Mac, auch das Kennzeichen „aus dem Netz geladen“ (Quarantäne); Möglichkeiten in „Runde 1“, „K7: der Mac“.

## 9. Geänderte bestehende Dateien

- Tests und ihre Hilfen: `apps/desktop/e2e/reconcile-speed.test.ts` (Umfang 13), `packages/store/src/move.test.ts` (Umfang 12), `packages/testing/package.json` (ein Einstieg für die neue Datei `packages/testing/src/files-on-disk.ts`). Die Testreihe selbst ist unverändert.
- `pnpm-workspace.yaml`: der eine Eintrag mit Kommentar. `pnpm-lock.yaml`: `@parcel/watcher` 2.6.0 mit seinen Binärpaketen und `node-addon-api`; `apps/desktop/package.json`: `@platform/artifacts` für die Messung.

## 10. Nicht geprüft und bekannte Grenzen

- **Ein Absturz genau zwischen den zwei Schritten des Umbenennens:** Die ganze Datei trägt dann beide Namen. Auf Dateisystemen ohne zweite Namen (exFAT) bleibt stattdessen eine leere Datei am neuen Namen stehen, das Original liegt am alten. Sie zu löschen wäre unsicher: Nichts unterscheidet sie von einer leeren Datei des Nutzers. Beides dauert Mikrosekunden.
- **Schreibt jemand in denselben Mikrosekunden in diese leere Datei,** geht das verloren. Geprüft wird kurz vorher, ob sie noch leer ist.
- Dateisysteme mit Zeiten in Schritten von 1 bis 2 s (FAT32, HFS+): Eine zweite, gleich lange Änderung im selben Schritt fiele nicht auf.
- Windows, Pfade über 260 Zeichen: Lesen, Anlegen und Verschieben sind geprüft. Ob die Überwachung eine neue Datei dort meldet, nicht; nach dem Quelltext der Bibliothek wohl nicht.
- Echtes Netzlaufwerk, echter Speicherstick, ReFS, HFS+, FAT unter Windows und Linux, Ordner, die iCloud oder OneDrive abgleicht.
- Überlauf der Meldungen des Systems bei sehr vielen Änderungen auf einmal; Linux sagt ihn der Bibliothek, sie gibt ihn nicht weiter.
- Ein Stromausfall. Geprüft ist, dass gezwungen wird, nicht was danach auf der Platte steht.
- Dateien über 20 MB beim Kopieren und Hashen.
- Die gebaute Anwendung mit dem Paket: Sie lädt es noch nicht.
- `pnpm test:app` bei GitHub ein zweites Mal auf demselben Stand, also ob der Graph am Mac beim nächsten Mal wieder über der Grenze liegt.

## Runde 1

Korrektur nach der Prüfung (`ap05a-pruefung.md`) und nach dem roten Windows-Lauf 53197588604, 01.01.2027, ab 21:03 UTC. Code: `e538f6f`. Die Abschnitte oben beschreiben Runde 0; berichtigt sind dort nur die Zahl der Schritte und die zwei Sätze für die Architektur.

### Ergebnis je Auflage

| Nr. | Stand | Was jetzt gilt | Test |
| --- | --- | --- | --- |
| K1 | erfüllt | Der Start der Überwachung kehrt erst zurück, wenn sie wirklich meldet | `folder-watch.test.ts`: der Test aus K1, unverändert; neu „comes back when nothing is missed any more, although it begins late“, „makes sure of it with a file of its own, which somebody beside it can see“, „fails where nothing is told, and leaves nothing behind“ |
| K2 | erfüllt | Ein Fehler des Zuhörers beendet nichts. Was ihm gemeldet wurde, kommt mit dem nächsten Hinweis noch einmal | `project-watch.test.ts`: „goes on when whoever is told …“ (wirft; gibt ein abgelehntes Versprechen). Beide scheiterten vorher. Die zwei Fälle des Prüf-Agenten enden jetzt ohne Ablehnung |
| K3 | erfüllt | Code unverändert, er war schon atomar | `interruption.test.ts`: „keeping the memory“ (Reihenfolge der Schritte; Abbruch an jedem Schritt, einmal und für immer; halb geschrieben) |
| K4 | erfüllt | Code unverändert; dazu antwortet der Port bei einer Verknüpfung, die im letzten Augenblick an die Stelle tritt, mit „nicht da“ statt mit einem Fehler der Platte | „a file has no hash if another one took its place before it was read“, „the names of everything that was made or moved are forced to the disk“, „leads nowhere: nothing of what it means is read or copied“ (Linux und Mac; seit Runde 2 auch Windows) |
| K5 | erfüllt | Zahl und Sätze berichtigt (Abschnitte 2, 4 und 5) | – |
| K6 | erfüllt | `names.ts` nennt jeden eigenen Namen einmal: `files`, `.platform`, `local`, die Endung und die zwei Markierungen | – |
| K7 | Windows erfüllt, Mac nicht gebaut | Unter Windows kommt `Zone.Identifier` mit, auch beim Umbenennen | `systems.test.ts`: „is still known as such when it was copied, and as old as it was“ (Windows) |

### K1: Ursache, Häufigkeit, Behebung

**Ursache.** Unter Windows stellt die Bibliothek den ersten Aufruf von `ReadDirectoryChangesW` nur in die Warteschlange eines anderen Fadens und kehrt zurück (`WindowsBackend::subscribe`). Erst dieser Aufruf lässt Windows Änderungen merken. Was davor geschieht, ist verloren.

**Häufigkeit** bei GitHub, je 200-mal starten und sofort schreiben (Windows und Mac zwei Läufe, Linux einer):

| | Windows | Mac | Linux |
| --- | --- | --- | --- |
| Bibliothek allein | 1 und 3 verpasst | 0 | 0 |
| Bibliothek allein, acht rechnende Fäden daneben | **180 und 196 verpasst** | 0 | 0 |
| mit der Markierung | 0 | 0 | 0 |
| mit der Markierung, acht Fäden daneben | 0 | 0 | 0 |

In allen 380 verpassten Fällen wurde eine zweite Änderung, mindestens 100 ms später, gemeldet. Die Überwachung war also nicht tot, nur zu spät.

**Behebung.** Der Start ändert nach dem Anmelden eine eigene Datei, `.watch.platform-part` im Projektordner (nicht unter `files/`), bis genau sie gemeldet wird. Danach ist sie weg. Meldet 10 s lang niemand etwas, gilt die Überwachung als nicht möglich. Der Start dauert so im Median 2 ms (Windows), 68 ms (Mac) und 5 ms (Linux), unter Last auf Windows rund 0,5 s, einmal 1,3 s. Die Zählschleife ist wieder entfernt.

**Folge für AP6a:** zuerst überwachen, dann zum ersten Mal lesen. Was zwischen einem Lesen und dem Start der Überwachung in eine Datei geschrieben wird, sieht sonst erst der nächste Abgleich.

### K7: der Mac

Nicht gebaut, so mit der Leitung abgesprochen. Ohne neues Paket und ohne fremdes Programm geht es nicht: Node hat keinen Zugang zu den Zusatzangaben einer Datei.

**Versucht** am Mac bei GitHub (Lauf 53202920688, Node aus `.node-version`, Datei mit 200 MB; Zeilen in den Messwerten, Abschnitt 8):

| Versuch | Ergebnis |
| --- | --- |
| `fs.copyFile` | kopiert in 337 ms; an der Kopie stehen keine Zusatzangaben |
| `fs.copyFile` mit „klonen, wenn es geht“ | kopiert in 239 ms; ebenfalls keine |
| `fs.copyFile` mit „nur klonen“ | scheitert mit `ENOSYS`, auch auf demselben Laufwerk: Node kann dort gar nicht klonen |

Eine Lücke im Beleg: Das Kennzeichen hat der Versuch vorher mit `xattr -w` gesetzt, aber nicht ausgegeben, ob es am Original stand. Für die Entscheidung ändert das nichts, denn `fs.copyFile` meldet auch keinen Fortschritt und lässt sich nicht abbrechen.

**Möglichkeiten:**

| Möglichkeit | Preis |
| --- | --- |
| A: so lassen | Am Mac verliert die Kopie den Vermerk. Die Anwendung selbst startet nie ausführbare Dateien; andere Programme warnen aber nicht mehr |
| B: ein fremdes Paket, das Zusatzangaben liest und schreibt | neue Abhängigkeit mit Binärdatei. Welches, mit welcher Lizenz und Pflege, ist nicht geprüft |
| C: Die Schale überträgt den Vermerk mit einem Programm des Systems | `/usr/bin/xattr` mit festem Pfad, ohne Befehlszeile der Shell: einmal lesen, einmal schreiben, also bis zu zwei Programmstarts je Datei. Die Dauer ist nicht gemessen. L-76 müsste dafür eine Ausnahme bekommen |
| D: Die Schale überträgt ihn mit einem eigenen kleinen Stück in der Sprache des Systems | zwei Aufrufe (`getxattr`, `setxattr`), schnell und ohne L-76 zu berühren. Dafür braucht der Bau einen Übersetzer für beide Mac-Fassungen (Apple-Chip, Intel), und das Stück muss mit verpackt und signiert werden |

**Was der Port für C und D sagen müsste: nichts.** Im Port stehen keine Pfade des Rechners, und das soll so bleiben. Der Adapter hat die Stelle schon: `copyOrigin(Original, Kopie)` in `disk.ts`, aufgerufen für jede Datei, solange die Kopie noch ihren Hilfsnamen trägt. So erscheint nie eine Kopie ohne den Vermerk. `createWorkFiles` bekäme dafür eine weitere Angabe, die `apps/desktop` beim Start mitgibt, wie die Platte und die Uhr. Nachträglich, erst nach dem Kopieren, wäre schlechter: Der Dienst kennt den Platz des Originals nicht, und dazwischen läge die Datei ohne Vermerk da.

**Vorschlag:** D, mit dem Auftrag von AP6b zu entscheiden; bis dahin A.

### Sätze für die Architektur

Kennung und leere Datei: Abschnitte 4 und 5, neu gefasst. Dazu:

- `06-speicher.md`, „Solange die Anwendung läuft“: „Der Start der Überwachung gilt erst, wenn sie eine eigene Änderung gemeldet hat (`.watch.platform-part` im Projektordner, danach gelöscht): Unter Windows kehrt die Bibliothek zurück, bevor sie überwacht. Der Dienst beginnt deshalb mit der Überwachung und liest danach zum ersten Mal.“
- `06-speicher.md`, „Aufnehmen“, Regeln für das Kopieren: „Unter Windows behält die Kopie das Kennzeichen ‚aus dem Netz geladen‘ (`Zone.Identifier`); am Mac nicht.“

### Gegenproben

Zehn weitere Stellen einzeln weggenommen, darunter M07, M13, M17 und M19 der Prüfung: Jedes Mal scheitert mindestens ein Test. Bei der Markierung zusätzlich drei. Liste: Messwerte, Abschnitt 8.

### Geänderte bestehende Tests

`interruption.test.ts`: Die Schrittliste des Kopierens nennt zusätzlich `copyOrigin`; es sind jetzt 48 Schritte. Sonst kamen nur Tests dazu.

### Bekannte Grenzen, zusätzlich zu Abschnitt 10

- Am Mac verliert eine ins Projekt kopierte Datei den Vermerk „aus dem Netz geladen“.
- Je Projekt darf es nur einen geöffneten `WorkFolder` geben: Das erste Lesen eines zweiten entfernt die laufenden Hilfsdateien des ersten.
- An die Stelle der leeren Datei, die einen Platz hält, könnte in denselben Mikrosekunden auch jemand eine eigene Datei setzen; auch sie ginge verloren.
- Auf einem Laufwerk, das nichts meldet, dauert der Start der Überwachung 10 s; so lange wartet auch `close()`.

### Prüfbefehle

Auf `e538f6f`, Rechner der Sitzung, je einmal:

    $ pnpm check
    ok     types (test)
    ok     lint

    $ pnpm test
          Tests  6453 passed (6453)

    $ pnpm app:self-test
    SELF-TEST-OK

    $ pnpm test:app
          Tests  424 passed (424)

| Befehl | Beginn (UTC) | Dauer | Ergebnis |
| --- | --- | --- | --- |
| `pnpm check` | 21:34:19 | 62 s | sauber |
| `pnpm test` | 21:35:21 | 260 s | bestanden |
| `pnpm app:build` | 21:39:41 | 8 s | gebaut |
| `pnpm app:self-test` | 21:39:49 | 2 s | bestanden |
| `pnpm test:app` | 21:39:51 | 1.198 s | bestanden |

Kein Lauf musste warten.

**GitHub, Lauf 53205605133 auf `e538f6f`:** ganz bestanden auf Linux (6.453 und 424 Tests), Windows (6.422 und 424) und Mac (6.442 und 430). Der Graph-Test, der am Mac in Runde 0 rot war, lag diesmal bei 19,5 ms (erlaubt 50,5). 2.000 unveränderte Dateien lesen: 32, 80 und 59 ms (Linux, Windows, Mac); umbenannt bis gemeldet: 202, 204 und 273 ms.

### Nicht geprüft

- Ob Office oder Windows vor der Kopie wirklich warnen. Geprüft ist, dass das Kennzeichen Zeichen für Zeichen mitkommt.
- K7 am Mac über den genannten Versuch hinaus.
- Die Überwachung auf einem echten Netzlaufwerk; die stumme ist nachgestellt.

## Runde 2

Korrektur nach der Nachprüfung auf `458c597`, 01.01.2027, ab 22:46 UTC. Code: `5bf991e`. Ein erster Stand (`ad29400`, hochgeladen mit `17903a8`) war unter Windows an einem neuen Test rot: Ist `files-index.json` selbst eine Verknüpfung, las der Adapter dort durch sie hindurch.

### Ergebnis je Auflage

| Nr. | Stand | Was jetzt gilt | Test, der vorher scheiterte |
| --- | --- | --- | --- |
| K8 | erfüllt auf Linux, Mac und Windows (`ab784bd`) | Die Hilfsdatei der Überwachung wird nie durch eine Verknüpfung geschrieben. Liegt unter ihrem Namen etwas Fremdes, bleibt es unberührt, und die Überwachung gilt sofort als nicht möglich | `folder-watch.test.ts`: „fails at once and touches nothing if … lies there“ (sieben Fälle: Verknüpfung auf eine Datei, ins Leere, auf einen Ordner, zweiter Name einer Datei, Ordner, fremde Datei, gleich lange fremde Datei). Fall des Prüf-Agenten: die fremde Datei bleibt, `isRunning` ist nach 11 ms falsch |
| K8, Zusatz | erfüllt auf Linux, Mac und Windows (`ab784bd`) | **Der Index hatte dasselbe Loch** und ist mit behoben | `files-index.test.ts`: „is not written through a link“ (vier Fälle; zwei scheiterten vorher auf Linux, einer danach noch unter Windows). `reading.test.ts`: „leads nowhere: nothing of what it means is read or copied“ läuft jetzt auch unter Windows |
| K9 | erfüllt | Die zweite Sicherung bleibt: Sie fängt Fehler im Paket selbst ab, die keine Antwort des Systems sind. Der Zuhörer ist für sich geschützt | `project-watch.test.ts`: „goes on after a mistake of its own, and tells everything then“. Ohne die Sicherung scheitert er |
| K10 | erfüllt | drei Einträge unten | – |
| K11 | erfüllt | Der Vergleich der Nummern hat zwei eigene Tests, die auf jedem System laufen | `reading.test.ts`: „is not opened where only the numbers tell it“ (das Öffnen ohne den Schutz des Systems, wie unter Windows). `folder-watch.test.ts`: „writes into nothing that took the place of its file at the last moment“ (die fremde Datei hat denselben Inhalt). Jeder scheitert ohne seinen Vergleich |
| K12 | erfüllt | zweite Restlücke und Tabelle für das Lesen, unten | – |

**Wie die Hilfsdatei erkannt wird:** Sie ist eine gewöhnliche Datei und enthält genau ein „x“. Geprüft wird an der geöffneten Datei selbst, samt ihrer Nummer, bevor etwas geschrieben wird; das hält auch unter Windows, wo das Öffnen einer Verknüpfung folgt. Eine leere liegengebliebene Datei dieses Namens wird entfernt und neu angelegt. Starten zwei Überwachungen im selben Ordner zugleich, stören sie sich nicht (eigener Test).

### Dasselbe Loch an anderen Stellen?

**Beim Anlegen, Ändern und Löschen:**

| Stelle | Ergebnis |
| --- | --- |
| Index, `.platform` oder `.platform/local` ist eine Verknüpfung | **Loch.** Der Index wurde im fremden Ordner gelesen und geschrieben, eine Datei gleichen Namens dort ersetzt. Behoben: Jeder Ordner auf dem Weg muss ein echter Ordner sein; sonst beginnt das Gedächtnis leer, und `remember` scheitert |
| Index, `files-index.json` oder `.next` ist eine Verknüpfung | keines beim Schreiben (Lesen: unten). Entfernt oder ersetzt wird die Verknüpfung, nie ihr Ziel (Test) |
| Hilfsdateien der Kopien, anlegen | keines. Der Name ist zufällig, angelegt wird nur, wo nichts liegt |
| Platzhalter und ihre Markierung, anlegen | keines. Die Markierung hat einen zufälligen Namen; am Platz wird vorher nachgesehen, und angelegt wird nur, wo nichts liegt |
| Anlegen von Dateien und Ordnern, Kopieren, Verschieben | keines. Ein Weg durch eine Verknüpfung wird abgelehnt (`reading.test.ts`, „lead nowhere, whatever is asked“) |
| Aufräumen beim ersten Lesen | keines. Nur gewöhnliche Dateien; eine Verknüpfung mit der Endung bleibt liegen |
| Löschen überall | keines. Gelöscht wird der Name, nie das Ziel einer Verknüpfung |
| `Zone.Identifier` schreiben (Windows) | keines. Geschrieben wird an die eben angelegte Hilfsdatei |

**Beim Lesen.** Linux und Mac lehnen eine Verknüpfung schon beim Öffnen ab (`O_NOFOLLOW`), Windows kann das nicht. Dort vergleicht der Adapter jetzt nach dem Öffnen die Nummer der geöffneten Datei mit der am Platz und lehnt eine Verknüpfung ab. Das steht an einer Stelle (`openItself` in `node-disk.ts`), durch die jedes Öffnen zum Lesen geht:

| Stelle | Unter Windows vorher | Jetzt |
| --- | --- | --- |
| Index, `files-index.json` | **Loch.** Das Gedächtnis kam aus der fremden Datei | abgelehnt, das Gedächtnis beginnt leer (Test) |
| Index, `.next` | wird nie gelesen, nur entfernt und neu angelegt | unverändert |
| Markierung des Platzhalters | wird nie geöffnet; gefragt werden nur Nummer und Größe, an der Verknüpfung selbst | unverändert |
| Hilfsdatei der Überwachung | schon in dieser Runde geprüft | geht durch dieselbe Stelle |
| Hashen | im Ergebnis keines: Das zweite Nachsehen merkte es. Gelesen wurde das Ziel aber | abgelehnt (Test) |
| Stücke für die Vorschau | **Loch**, aber nur, wenn im selben Augenblick getauscht wurde; eine liegende Verknüpfung wurde nie gefunden | abgelehnt (Test) |
| Original beim Kopieren, Hash vor dem Kopieren | **Loch**, ebenso nur beim Tausch nach dem Auswählen | abgelehnt (Test für das Kopieren) |
| `Zone.Identifier` des Originals | liest nur den Vermerk einer Datei, die gerade als echte geöffnet wurde | unverändert |
| Ordner auflisten | Verknüpfungen auf Ordner erkennt schon das Auflisten darüber | unverändert |

**Übrig bleiben zwei Lücken**, beide nur für ein laufendes Programm, nicht für ein mitgebrachtes Projekt:

1. Tauscht jemand einen **Ordner** auf dem Weg gegen eine Verknüpfung, genau zwischen Nachsehen und Schreiben, merkt der Adapter es nicht.
2. Legt jemand zwischen Nachsehen und Löschen eine eigene Datei unter den Namen der Hilfsdatei der Überwachung, wird sie gelöscht.

Nicht angesehen habe ich, ob `packages/store` seine Dateien durch ein verknüpftes `.platform` schreibt. Das gehört nicht zu meinem Auftrag; ich schlage vor, es zu prüfen.

### Bekannte Grenzen, ergänzt (K10)

- Liegt im Projektordner etwas Fremdes unter dem Namen der Hilfsdatei (`.watch.platform-part`), auch ein Ordner, oder darf die Anwendung in den Projektordner nicht schreiben, läuft keine Überwachung.
- Eine liegengebliebene Hilfsdatei nimmt erst der nächste Start der Überwachung weg, nicht das erste Lesen.
- Lässt sich das Kennzeichen „aus dem Netz geladen“ unter Windows nicht übertragen, wird trotzdem kopiert, und niemand erfährt es.

### Sätze für die Architektur

Es gilt der Wortlaut aus der Nachprüfung, Abschnitt 3. Durch K8 kommt zum Satz über die Überwachung hinzu: „Liegt unter dem Namen der Hilfsdatei etwas anderes, rührt die Anwendung es nicht an, und die Überwachung gilt als nicht möglich.“ Und zu `files-index.json`: „Ist `.platform` oder `local` eine Verknüpfung, wird der Index weder gelesen noch geschrieben.“

### Gegenproben

| Weggenommen oder geändert | Ergebnis auf Linux (74 Tests der vier betroffenen Dateien) |
| --- | --- |
| Art der Hilfsdatei nicht geprüft | 4 scheitern |
| Inhalt der Hilfsdatei nicht geprüft | 1 (zuerst keiner; Fall „gleich lang“ ergänzt) |
| weder Nummer noch Inhalt geprüft | 2 |
| zwei Überwachungen zugleich nicht bedacht | 1 |
| leere liegengebliebene Hilfsdatei nicht entfernt | 1 |
| Index durch verknüpfte Ordner | 2 |
| `.next` nicht erst entfernt | 3 |
| ohne die zweite Sicherung (N02) | 1 |
| nach einem eigenen Fehler nicht neu begonnen | 1 (zuerst keiner; Test geschärft) |
| der Windows-Weg beim Öffnen, auf Linux nachgestellt, ohne den Vergleich | 2 (alle Tests des Pakets; mit dem Vergleich keiner) |
| Öffnen ohne den Vergleich der Nummern (`openItself`) | 1 |
| Hilfsdatei der Überwachung ohne den Vergleich der Nummern | 1 |

### Prüfbefehle

Rechner der Sitzung. Die gebaute Anwendung lädt das Paket noch nicht; die Leitung hat deshalb für den letzten Stand `pnpm check` und `pnpm test` verlangt.

| Befehl | Commit | Aufruf (UTC) | Wartezeit an der Sperre | Dauer | Ergebnis |
| --- | --- | --- | --- | --- | --- |
| `pnpm check` | `5bf991e` | 23:59:21 | – | 126 s | sauber |
| `pnpm test` | `5bf991e` | 00:01:27 | 52 s | 270 s | 6.470 Tests bestanden |
| `pnpm app:build` | `ad29400` | 23:06:44 | – | 7 s | gebaut |
| `pnpm app:self-test` | `ad29400` | 23:06:51 | – | 1 s | `SELF-TEST-OK` |
| `pnpm test:app` | `ad29400` | 23:06:52 | 0 s | 1.222 s | 424 Tests bestanden |

Auf `ad29400` liefen vorher auch `pnpm check` (79 s) und `pnpm test` (270 s, 6.468 Tests), beide sauber. Zwei Durchgänge auf den Ständen dazwischen habe ich abgebrochen: einen wegen eines Stilfehlers, den ich mit `9307b9d` hochgeladen und mit `ab784bd` behoben habe, einen für K11. Ein Fehler von mir dabei: `9307b9d` ging ohne `pnpm check` hoch.

**GitHub, Lauf 53218486198 auf `ab784bd`:** `pnpm check` und `pnpm test` auf allen drei Systemen bestanden. `pnpm test:app` lief dort noch, als ich diesen Bericht hochlud; der Upload bricht ihn ab.

### Nicht geprüft

- Ein Projekt mit Verknüpfungen, das wirklich über Git kam (v0.1c).
- Verknüpfungen auf exFAT und auf Netzlaufwerken.

## Stand

- 18:48 UTC, `22ff1e8`: Punkt 13 des Auftrags (zwei Grenzen).
- 19:05 UTC, `b95deeb`: Testreihe besteht auf Linux, erster Zwischenstand; bei GitHub auf allen drei Systemen bestanden, rot nur `app-name.test.ts` (Typname, behoben).
- 19:21 UTC, `d7ee9f8`: Tests zu Abbruch, Wettlauf, „fertig“, Ausnahmeliste, Überwachung, Messung. Mac bestanden, Windows zwei rot (Ordner über Datei; gehaltene Datei).
- 19:38 UTC, `30b318e`: beides behoben, dazu die verschwiegenen Änderungen. Windows ein Test rot (Platzhalter blieb liegen, wenn das Schließen scheitert).
- 20:00 UTC, `5ef4efc`: Platzhalter geht auf jedem Weg weg. Schlussläufe.
- 20:36 UTC: Lauf bei GitHub gelesen; 20:48 UTC: Schlussläufe hier fertig. Bericht und Messwerte fertig.
- 21:03 UTC: Runde 1 begonnen. 21:07 UTC, `8e9bd83`: K1 behoben, Zählschleife als Zwischenstand.
- 21:32 UTC, `274f47c`: K2 bis K7. 21:56 UTC, `e538f6f`: Zählschleife entfernt, Schlussläufe bestanden.
- 22:35 UTC: Bericht und Messwerte der Runde 1.
- 22:46 UTC: Runde 2 begonnen. 22:54 UTC, `ad29400`: K8 und K9. 23:27 UTC: Schlussläufe bestanden.
- 23:47 UTC, `ab784bd`: Lesen durch Verknüpfungen unter Windows behoben.
- 23:58 UTC, `5bf991e`: K11. 00:07 UTC am 02.01.: `pnpm check` und `pnpm test` bestanden.
