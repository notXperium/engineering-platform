# Bericht AP5c Der Speicher folgt keiner Verknüpfung

| | |
| --- | --- |
| Zweig | `ap/v0.1b/05c-speicher-verknuepfungen` |
| Geprüfter Commit | `5958f57`, danach nur dieser Bericht und Messwerte |
| Basis | `stufe-v0.1b` bei `b79a253` |
| Runde | 0 |
| Modell | Opus 5.6, hoch |

## 1. Ergebnis

Fertig: Der Speicher folgt in einem Projektordner keiner Verknüpfung mehr, auf Linux, Mac und Windows belegt. Ein Projekt mit verknüpftem Ordner oder verknüpfter Datei öffnet nicht und sagt warum. Offen ist nur ein Lauf bei GitHub, der auf einem Stand alle drei Systeme grün zeigt (Abschnitt 3).

## 2. Abnahmepunkte

Kurznamen: „Fälle“ ist `packages/store/src/links.test.ts`, „überall“ ist `packages/store/src/links-everywhere.test.ts`.

| Nr. | Punkt, in Stichworten | Test (Datei und Name) | Stand |
| --- | --- | --- | --- |
| 1 | Keine Stelle folgt mehr, je Stelle ein Test | Tabelle unten; dazu „überall“ und `node-disk.test.ts`, „a link“ | erfüllt auf Linux, Mac, Windows |
| 2 | Umgeleiteter Ordner: nicht geöffnet, außerhalb nichts berührt, Grund genannt | Fälle, „a folder of a project that is a link“ (`.platform`, `data`, `local`; beim Öffnen und während das Projekt offen ist); für Windows „… by the name of the volume“ | erfüllt |
| 3 | Nichts Fremdes in Diagnosedatei und Sicherung | `apps/desktop/src/service/shell.test.ts`, „find nothing that a link in the project leads to“; Fälle, „links among the backups“, „is no matter if it is none that the project has“ | erfüllt |
| 4 | Ohne Verknüpfungen alles wie vorher | Kein bestehender Test wurde geändert, alle bestehen; Zeiten in Abschnitt 4 | erfüllt |
| 5 | Prüfbefehle sauber, drei Systeme | Abschnitt 3 | auf jedem System bestanden, noch nicht alle drei in einem Lauf |

**Je Stelle der Prüfung** („folgt“ heißt: Der Test scheiterte am Code von `b79a253`; Liste in `ap05c-messwerte/tests-vorher-linux.txt`, 56 rot, 13 grün):

| Stelle | Test in „Fälle“ |
| --- | --- |
| `<name>.next`, Ziel vorhanden, Ziel fehlt, Ziel ist ein Ordner | „a link with a name that the store keeps for its own work“, 11 Namen mal 3 Ziele |
| `local` als Ordner | „local: …“ in „a folder of a project that is a link“ |
| `data` als Ordner; Daten eines anderen Projekts | „data: …“; „to the data of another project of the user …“ |
| `.platform` als Ordner | „.: …“ |
| `pending.json` | „tells nothing of an interrupted write“ |
| `local/lock` | „is no lock, also if it leads to one that counts“, „goes only if it is still the link …“ |
| `local/state.json` | „does not tell when the project was opened“ |
| `readLocal` | „is no setting, and its content goes nowhere“ |
| Diagnosedatei | `shell.test.ts`, siehe oben |
| Verlegen, Sperre im fremden Ordner | „is moved as the link it is, and nothing is written where it leads“ |
| *kein Folgen:* Projektordner, Aufräumen, Sicherung als Verknüpfung | die Tests mit „as before“; sie bestanden schon vorher |
| *kein Folgen, aber falsche Auskunft:* einzelne Datendatei, `project.json` | „a file of a project that is a link“ (L-107) |

**Drei Stellen standen nicht in der Prüfung** und folgten ebenfalls: der Name `.unfinished-…` einer entstehenden Sicherung, der eines entstehenden Projekts, und der Ordner `data` in einer liegengebliebenen `.unfinished-…`-Sicherung. Die dritte hat erst der Test „überall“ gefunden.

**Warum es keine vierte gibt, soweit der Test reicht:** „überall“ lässt den Speicher alles tun, was sein Port anbietet (dazu die Diagnosedatei), und merkt sich jeden Pfad, den er der Platte gibt: 135. Dann wiederholt er alles mit einer Verknüpfung an je einem davon, einmal auf eine Datei, einmal auf einen Ordner, und prüft, dass außerhalb nichts gelesen, geschrieben, angelegt oder gelöscht wurde. Der bestehende Test „is the only part of the store that reaches the file system“ hält fest, dass nur `node-disk.ts` an die Platte kommt. Nicht erfasst sind Wege, die der Ablauf nicht geht: eine Migration und ein unterbrochenes Schreiben (beide haben eigene Fälle).

**Gegenproben:** 39 Schutzstellen einzeln weggenommen (`ap05c-messwerte/gegenproben.txt`). Bei 34 scheiterte sofort ein Test. Für drei (G23, G25, G28) fehlte einer; ich habe ihn ergänzt, seitdem scheitert er. G38 und G39 wirken nur unter Windows und lassen sich auf Linux nicht zeigen: Für G39 waren im ersten Lauf dort vier Tests rot und sind es nicht mehr; für G38 zeigt der Messtest, dass Windows ohne den Schutz die fremde Datei anlegt.

## 3. Prüfbefehle

Ausgeführt auf Commit `5958f57`, Rechner der Sitzung (Linux), 02.01.2027.

    $ pnpm check
    (fünfmal „ok“, keine Meldung)

    $ pnpm test
     Test Files  207 passed (207)
          Tests  8106 passed (8106)
    passed: 52, failed: 0

    $ pnpm app:self-test
    SELF-TEST-OK electron=45.8.2 platform=linux arch=x64 picture=yes

    $ pnpm test:app
     Test Files  34 passed (34)
          Tests  426 passed (426)

| Befehl | Beginn (UTC) | Dauer | Ergebnis |
| --- | --- | --- | --- |
| `pnpm check` | vor 09:14 | rund 85 s | sauber |
| `pnpm test` | 09:15:05 | 296 s | bestanden |
| `pnpm app:build` | 09:20:01 | 6 s | gebaut |
| `pnpm app:self-test` | 09:20:07 | 1 s | bestanden |
| `pnpm test:app` | 09:20:08 | 1.222 s | bestanden |

**GitHub.** Produktcode von `78e8609` und `5958f57` ist derselbe; dazwischen liegen nur Tests.

| Lauf | Linux | Windows | Mac |
| --- | --- | --- | --- |
| 53272220656 auf `bcf732a` | rot: `text-keys.test.ts` kannte die neuen Gründe nicht | rot: dasselbe, dazu vier Tests zum Verbindungspunkt | rot: nur `text-keys.test.ts` |
| 53274900184 auf `78e8609` | grün (8.105 und 426) | rot an `no-computer-paths.test.ts` (Abschnitt 9), sonst 8.077 bestanden | grün (8.094 und 432) |
| 53278714026 auf `5958f57` | 8.106 bestanden; rot an einer Zeitgrenze | grün (8.079 und 426) | kein Rechner frei, nach 15 Minuten von GitHub abgebrochen |

Die Zeitgrenze: „with a damaged line: write“, Median 147,3 ms, erlaubt 100. Die Vergleichsarbeit desselben Laufs, die den Speicher nicht benutzt, war in diesem Moment 2,33-mal so langsam wie üblich; derselbe Produktcode brauchte auf `78e8609` 60,4 ms. Ich halte den Rechner für die Ursache. Der nächste Lauf entsteht mit dem Hochladen dieses Berichts; sein Ergebnis steht in der Abschlussmeldung.

**Nur auf einem System:** ein neues `describeOn(['win32'])`, „a folder of a project that leads elsewhere by the name of the volume“; das Protokoll sagt „only on win32, ran on win32“. Alle anderen neuen Fälle laufen überall. Fehlt unter Windows das Recht für Verknüpfungen auf Dateien, scheitern sie, statt zu entfallen.

## 4. Was gebaut wurde

- **Das Tor, `node-disk.ts`:** Lesen und Auf-die-Platte-Zwingen öffnen nur die Datei selbst (`openItself`; Linux und Mac mit `O_NOFOLLOW`, Windows mit dem Vergleich von Nummer und Laufwerk). Schreiben legt immer eine neue Datei an, nachdem weg ist, was den Namen hatte. Das schützt nebenbei eine fremde Datei, die unter dem Namen einen zweiten Namen hat.
- **Zwei neue Auskünfte und eine Ausnahme an `Disk`:** `isLink(place)`, `links(folder)`, `readThroughLink(file)` (nur für `settings.json`).
- **`own-files.ts`:** Jeder Blick auf die Dateien eines Projekts oder einer Sicherung beginnt mit `findOwnFiles`. Es lehnt mit `linked-folder` oder `linked-file` ab.
- **`ownFiles(folder)`, neu aus `@platform/store`:** die Dateien für die Diagnosedatei. Die Schale benutzt es statt eigener Zugriffe.
- **Kern:** `linked-folder` und `linked-file` in `ListProblem`. Im Protokoll `internal` mit dem Text, wie `duplicate-project`.
- **Oberfläche:** bei beiden Gründen kein „Restore backup“ (`canRestore`).

**Welche Dateien als `linked-file` gelten:** `project.json`, `schema.json` und jede Datei `data/<Buchstaben, Ziffern, _ und ->.jsonl`, auch wenn kein Typ des Schemas sie kennt oder die Verknüpfung ins Leere zeigt. Jede andere Verknüpfung in `.platform` stört nicht: Sie wird nicht gelesen, nicht gesichert und bleibt liegen.

**Welche Namen der Speicher für seine eigene Arbeit hat.** Nur dort nimmt er eine Verknüpfung weg (nie ihr Ziel) und legt seine eigene Datei an. Alle enthalten nur, was er selbst schreibt und jederzeit neu schreiben kann:
- `<name>.next` zu jeder Datei, die er schreibt: Datendateien, `project.json`, `schema.json`, `pending.json`, `local/state.json`, `local/<Name>.json`, `settings.json`
- `pending.json`
- `local/lock` und der Name `local/lock-<Prozess>-<Nummer>`, unter dem er eine aufgegebene Sperre wegräumt
- `local/state.json` und `local/<Name>.json`

**Warum ein Projekt mit verknüpfter Datei gar nicht öffnet** (am alten Code gemessen, Beispielprojekt, je eine Datei als Verknüpfung; `verknuepfte-dateien-vorher.txt`):

| Datei | Objekte in der Liste (sonst 70) | Was beim Öffnen geschah |
| --- | --- | --- |
| `links.jsonl` | 70 | alle Verknüpfungen fehlen, **0 Befunde** |
| `views.jsonl` | 68 | die Ansichten fehlen, **0 Befunde** |
| `notes.jsonl` | 67 | 2 Befunde |
| `elements.jsonl` | 48 | 1 Element statt 22, Wurzelelement ersetzt, 107 Befunde mit falschem Grund |
| `project.json` | – | nicht zu öffnen, „The project file is missing.“ |

**Zeiten.** Alter und neuer Weg im Wechsel auf demselben Rechner, großes Projekt, je 24-mal, Median in ms (`messtest.ts.txt`; der alte Weg ist dieselbe Platte ohne Tor und ohne Prüfung):

| | Linux | Mac | Windows |
| --- | --- | --- | --- |
| Liste der Projekte | 10,8 → 12,3 | 10,6 → 12,9 | 10,7 → 17,7 |
| Öffnen | 368,4 → 361,7 | 309,8 → 327,8 | 420,9 → 406,7 |
| Eine Datei schreiben | 11,3 → 11,0 | 16,8 → 16,7 | 100,3 → 109,2 |
| Nach Änderungen sehen | 1,9 → 2,2 | 2,0 → 2,0 | 2,2 → 3,8 |

Die Grenzen des Speichers in den Tests der ganzen Anwendung (Öffnen 1.000 ms, Schreiben 100 ms, unter Windows 200 ms) sind unverändert. Gehalten sind sie bis auf den einen Fall aus Abschnitt 3:

| Median in ms, großes Projekt | Linux | Mac | Windows |
| --- | --- | --- | --- |
| Öffnen, vorher (`5922bc8`) | 222,4 | 243,0 | 370,7 |
| Öffnen, nachher | 261,5 | 217,5 | 354,2 |
| Schreiben, vorher | 58,7 | 51,6 | 113,8 |
| Schreiben, nachher | 57,4 | 46,9 | 110,7 |

„Nachher“ ist für Linux und Mac `78e8609`, für Windows `5958f57`. Alle Fälle und die Vergleichsarbeit: `ap05c-messwerte/grenzen-*.txt`.

## 5. Entscheidungen

- **Getrennt entschieden und freigegeben:** L-106 (`linked-folder`), L-107 (`linked-file`), L-108 (die Grenze ist der Projektordner).
- **Eine Sicherung mit einer Verknüpfung darin** zählt nicht als Sicherung: Sie steht nicht in der Liste, Einspielen antwortet `unknown-backup`, und vor einer Migration entsteht eine neue. Sie wird nicht gelöscht.
- **Ist `backups/<Projekt>` oder eine entstehende Sicherung eine Verknüpfung,** öffnet das Projekt mit dem vorhandenen Hinweis, dass die Tageskopie nicht gelang (`disk-failed`).
- **Ein Projekt mit Verknüpfung behält seinen Namen in der Liste,** wenn `project.json` in einem echten Ordner liegt. Es lässt sich aus der Liste nehmen und in den Papierkorb legen.

## 6. Abweichungen von docs/architecture/

Keine. **Der Satz für `06-speicher.md`, Abschnitt 7:**

> **Verknüpfungen (AP5c, L-106 bis L-108).** Die Grenze ist der Ordner eines Projekts (`<Ordner der Projekte>/<Projekt>`): In ihm und in allem darunter folgt der Speicher nie einer symbolischen Verknüpfung und unter Windows nie einem Verbindungspunkt; er liest, schreibt, legt an und löscht nichts durch sie hindurch. Dasselbe gilt ab `backups/<Projekt>` abwärts. Darüber darf der Nutzer verknüpfen: den Datenordner, den Ordner der Projekte und den Ordner `backups` im Ganzen, und die Datei `settings.json` (sie wird durch die Verknüpfung gelesen; das erste Speichern legt an ihrer Stelle eine Datei an). Mehr liest oder schreibt der Speicher im Datenordner nicht. Ist der Projektordner selbst eine Verknüpfung, steht das Projekt nicht in der Liste. Ist `.platform`, `.platform/local` oder `.platform/data` eine, lässt es sich nicht öffnen (`linked-folder`); ist es `project.json`, `schema.json` oder eine Datendatei, ebenso (`linked-file`). In ein solches Projekt schreibt der Speicher nichts, auch keine Sperre und keine Sicherung; beim Verlegen werden Verknüpfungen als Verknüpfungen kopiert. Nur an den Namen seiner eigenen Arbeit (`<Name>.next`, `pending.json`, `local/lock`, `local/state.json`, `local/<Name>.json`) nimmt er eine Verknüpfung weg und legt seine Datei an; ihr Ziel bleibt unberührt. Andere Verknüpfungen in `.platform` beachtet er nicht. Eine Sicherung, in der ein Ordner oder eine Datei des Projekts eine Verknüpfung ist, zählt nicht als Sicherung. Geprüft wird unmittelbar vor jeder Arbeit; was ein laufendes Programm zwischen Prüfen und Tun tauscht, ist damit nicht ausgeschlossen.

In die Tabelle der Funktionen: `linked-folder` und `linked-file` bei `open`, `reload`, `write`, `checkpoint`, `checkForChanges` und `restoreBackup`; nur `linked-folder` bei `create`, `readLocal` und `writeLocal`.

## 7. Neue Abhängigkeiten

Keine.

## 8. Nicht geprüft

- **Tausch im selben Augenblick.** Übrig bleibt: Ein laufendes Programm ersetzt zwischen Prüfen und Tun einen **Ordner** durch eine Verknüpfung; dann arbeitet der Speicher dort, bis er das nächste Mal prüft. Für die Datei selbst gilt das auf Linux und Mac nicht. Unter Windows kann dabei beim Anlegen außerhalb eine leere Datei entstehen; Inhalt schreibt der Speicher erst nach dem Vergleich. Aus dem Code gelesen, nicht nachgestellt.
- **Zweite Namen (harte Verknüpfungen).** Schreiben ist sicher (Test in `node-disk.test.ts`). Gelesen würde eine fremde Datei, die als Datendatei einen zweiten Namen hat; das erkennt der Speicher nicht.
- **Windows:** ein Verbindungspunkt mit dem Namen des Laufwerks genau an einem Arbeitsnamen. Das Wegnehmen scheitert dort mit `EPERM` (gemessen), das Speichern also auch; ein eigener Test fehlt. Nach außen geht dabei nach dem Code nichts.
- OneDrive und andere Cloud-Ordner, Netzlaufwerke, exFAT, ReFS. Archive und Git als Weg, auf dem Verknüpfungen ankommen.
- Die Zeile „Can’t open“ mit den neuen Sätzen nur im Test der Oberfläche, nicht als Bild in der gebauten Anwendung.

## 9. Für die Nachbarn

- **`packages/artifacts` hat nach dem Code zwei dieser Lücken unter Windows:** `create` öffnet mit `wx` ohne vorher nachzusehen, und Windows legt dann das Ziel einer Verknüpfung ins Leere an; `status` nimmt `lstat`, das einen Verbindungspunkt mit dem Namen des Laufwerks für einen Ordner hält. Beides ist an `node:fs` gemessen (`verknuepfungen-je-system-78e8609.txt`), an `artifacts` selbst nicht nachgestellt. Lösung: `create` und `liesThere` in `packages/store/src/node-disk.ts`.
- **Eine benannte Röhre (FIFO) als `local/state.json` hält die Liste der Projekte an:** nach 5 Sekunden keine Antwort (Linux, neuer Code; der alte öffnete ebenso ohne Schutz, dort nicht nachgestellt). Ein Archiv kann so etwas mitbringen. Keine Verknüpfung, deshalb nicht angefasst.
- **Wer dem Speicher eine neue Stelle auf der Platte gibt:** In „überall“ muss der Ablauf sie erreichen; die Zahl der gelungenen Schritte steht dort fest.
- **Geänderte bestehende Testdateien:** `node-disk.test.ts` nur neue Fälle („a link“); `store-errors.test.ts` und `text-keys.test.ts` in `host` nur die zwei neuen Gründe; `shell.test.ts` und `projects.test.tsx` je neue Fälle. Keine Erwartung wurde geändert.
- **`no-computer-paths.test.ts:123`** war auf `78e8609` unter Windows einmal rot (`EPERM` beim Umbenennen des Projektordners), davor viermal und danach einmal grün. Auf Linux mitgeschrieben, 12-mal: In diesem Augenblick ist weder der Speicher noch `artifacts` an der Platte. Vermutet: ein Programm des Systems hält die Datei, die `artifacts` gerade geschrieben hat; nicht nachgestellt. Vorschlag: `rename` in `packages/testing/src/files-on-disk.ts` versucht es unter Windows wieder, wie die Anwendung selbst.

## 10. Stand

- 08:07 `b79a253`: angefangen. 08:26 `bcf732a`: Tor, Ordnerprüfung, 69 Fälle; erster Upload.
- 08:53 `78e8609`: die Grenze nach L-108, Windows (Verbindungspunkte), Test „überall“, Diagnosedatei, Knopf.
- 09:14 `5958f57`: Tests zu G23, G25, G28; Messtest entfernt. Volle Läufe auf Linux.
- 10:12: Lauf 53278714026 ausgewertet, Bericht geschrieben.
