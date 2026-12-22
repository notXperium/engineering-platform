# Bericht AP5 Speicher

| | |
| --- | --- |
| Zweig | `ap/v0.1a/05-speicher` |
| Geprüfter Commit | `ff7930e` (danach nur dieser Bericht) |
| Basis | `stufe-v0.1a` bei `bb56c22` |
| Runde | 0 |
| Modell | Claude Opus 5.6 (`claude-opus-5-6`). Denkstufe laut Auftrag `xhigh`; `.claude/agents/builder.md` nennt `high`. Welche wirklich galt, kann ich nicht ablesen |

## 1. Ergebnis

Fertig: Alle zwölf Abnahmepunkte sind erfüllt, auf Linux, macOS und Windows gelaufen. Offen ist nichts, was AP6 aufhält. Unter Windows dauert das Schreiben nach einer Änderung im großen Projekt länger als die Grenze, die AP12 prüft (Abschnitt 3).

## 2. Abnahmepunkte

„Vertrag“ heißt: `packages/testing/src/store-contract.ts`, 64 Tests. Sie laufen zweimal, in `packages/store/src/project-store.test.ts` gegen die echte Platte und in `packages/testing/src/memory-store.test.ts` gegen den Arbeitsspeicher. Alle anderen Testdateien liegen in `packages/store/src/`.

| Nr. | Punkt, in Stichworten | Test (Datei und Name) | Stand |
| --- | --- | --- | --- |
| 1 | Speichertests auf Linux, macOS, Windows | Lauf 50945082703 auf `ff7930e`: alle drei bestanden (Linux 832 Tests, macOS und Windows je 831). Tests nur für ein System: Liste unten | erfüllt |
| 2 | Abbruch hinterlässt den alten oder den neuen Stand | `interruption.test.ts` › `a write that is interrupted, on the disk` (2 Tests, mit und ohne gelöschtes `local/`); dazu je Ablauf `can be interrupted at every step`, `survives a power failure at every step`, `is safe from a power failure once it was reported as done` | erfüllt |
| 3 | Beschädigte Zeile: lädt, Befund, Wortlaut | `files-on-disk.test.ts` › `damaged lines`: 25 Proben aus `fixtures/broken/` (`…: opens, reports the same as the core, and keeps the files`), `keeps a line that is no JSON word for word when its file is written`, `keeps a line with bytes that are no UTF-8, byte by byte` | erfüllt |
| 4 | Neuere Formatversion: nicht öffnen, nichts ändern | Vertrag › `lists a project whose project.json is of a newer application, and writes nothing` (vergleicht jede Datei im Datenverzeichnis); `migration.test.ts` › `is neither opened nor changed, nor finished if a write was interrupted` | erfüllt |
| 5 | Kopie vor der Migration, Probe-Migration | `migration.test.ts` › `is brought up to date when it is opened, after a backup`, `stays as it is if …` (3 Fälle), `is not touched if the backup fails`. Mit Abbruch an jeder Stelle: `interruption.test.ts` › `migrating` | erfüllt |
| 6 | Dieselbe Vertragstestreihe | siehe oben | erfüllt |
| 7 | Umlaute, Pfade über 260 Zeichen, CRLF | `files-on-disk.test.ts` › `may have umlauts, as NFC` und `… as NFD`, `may be longer than 260 characters, for everything the store does`, `with CRLF …`, `with a byte order mark …`, `with both …` | erfüllt |
| 8 | Änderung von außen | Vertrag › `does not write over a file it is not about to write` und vier weitere Fälle; `files-on-disk.test.ts` › `is noticed although size and time of the last change are the same` | erfüllt |
| 9 | `project.json` fehlt oder ist kein JSON; Wurzelelement beschädigt | Vertrag › `lists a project whose project.json is missing, and writes nothing`, `… is no JSON …`, `opens a project without a sound root element, with a replacement` | erfüllt |
| 10 | Tageskopie, 14 Stück, Kopien vor Migrationen bleiben | Vertrag › `makes a daily copy the first time on a day, and keeps the last 14` | erfüllt |
| 11 | Kein zweites Öffnen, Sperre eines beendeten Prozesses | Vertrag › `cannot be opened again, here or in another application`; `lock.test.ts` › `is respected while the other application runs, and taken over when it was killed` (ein zweiter, wirklich beendeter Prozess) und 13 nachgestellte Fälle | erfüllt |
| 12 | Alte Schreibvormerkung trifft spätere `.next`-Dateien | `pending-write.test.ts` › `are deleted if an old "pending.json" has come back that means others`, `take their places with it, project.json and schema.json as well` | erfüllt |

**Zu Punkt 1: Tests, die nur auf einem System laufen.** Angemeldet über `describeOn` (`@platform/testing/systems`), Lauf 50945082703:

| Test | System | Zeile im Protokoll |
| --- | --- | --- |
| `node-disk.test.ts` › `a file that another program holds for itself` | Windows | `only on win32, ran on win32: a file that another program holds for itself` |
| `lock.test.ts` › `a process that nobody has taken notice of` | Linux, macOS | `only on linux and darwin, ran on darwin: …` und `… ran on linux: …` |
| `node-disk.test.ts` › `a file system that cannot force a folder to the disk` | Linux | `only on linux, ran on linux: a file system that cannot force a folder to the disk` |

**Zu Punkt 2: wie abgebrochen wird.**

- Das Schreiben der Probe hat 25 Schritte (fünf Dateien: zwei Datendateien, `project.json`, `schema.json`, eine gelöschte). Jeder wird davor und danach abgebrochen, die fünf Schreibschritte auch in der Mitte: 55 Stellen, einmal mit und einmal ohne gelöschtes `local/`. Bis unmittelbar vor dem Umbenennen von `pending.json.next` gilt der alte Stand, danach der neue; der Test prüft genau diese Grenze.
- Eine neue Stelle bleibt nicht unbemerkt: Die Schritte werden gezählt, nicht aufgezählt, also wird auch ein neuer abgebrochen. Zusätzlich scheitert der Test, wenn die Liste der 25 Schritte nicht mehr stimmt. Ein Test sorgt dafür, dass nur `node-disk.ts` Dateien anfasst (Ausnahme: `processes.ts` liest unter Linux `/proc`).
- Stromausfall: nachgestellt im Arbeitsspeicher. Was nicht auf die Platte gezwungen war, kann fehlen, in jeder Auswahl; Inhalte können ganz, halb oder gar nicht da sein. Beim Schreiben sind das 426 verschiedene Zustände, bei Migration, Tageskopie, Einspielen und Aufräumen zusammen rund 7.800, beim Schreiben vollständig, bei den anderen Abläufen mit einer Auswahl, sobald mehr als fünf Namen offen sind.
- Gegenprobe: Ich habe beim Schreiben, Kopieren und Anlegen jede Stelle, die etwas auf die Platte zwingt, einzeln entfernt. Jedes Mal scheiterten Tests.

**Auf die Platte zwingen, je System:**

| System | Datei | Ordner |
| --- | --- | --- |
| Linux | `fsync` | `fsync` auf den lesend geöffneten Ordner |
| macOS | Node ruft über libuv `F_FULLFSYNC` auf; das leert auch den Zwischenspeicher des Laufwerks | ebenso |
| Windows | `FlushFileBuffers` | `FlushFileBuffers` auf den mit Schreibrecht geöffneten Ordner. Nur lesend geöffnet verweigert Windows es |

Dass die Aufrufe auf allen drei Systemen ohne Fehler durchlaufen, zeigt `node-disk.test.ts` › `forces files and folders to the disk without complaint`. Was das Laufwerk danach tut, habe ich nicht gemessen; die Angaben zu libuv und Windows sind Wissen über diese Systeme, kein Testergebnis. Warum es genügt: Die Reihenfolge ist auf allen Systemen erzwungen, und die Vormerkung verschwindet erst, wenn die Umbenennungen auf der Platte sind. Unter Windows käme hinzu, dass NTFS Änderungen an Namen der Reihe nach in sein Journal schreibt; die Umbenennungen könnten also auch ohne den Aufruf nicht nach dem Löschen der Vormerkung ankommen.

Kann ein Dateisystem Ordner nicht auf die Platte zwingen (manche USB-Sticks), arbeitet der Speicher trotzdem weiter.

**Zu Punkt 8: gleiche Größe und gleiche Änderungszeit.** Der Speicher bemerkt es auf allen drei Systemen. Er vergleicht neben Größe und Änderungszeit auch den Zeitpunkt der letzten Änderung am Eintrag der Datei (`ctime`) und ihre Nummer im Dateisystem; den ersten kann ein Programm nicht zurückstellen. Weicht etwas davon ab, wird gehasht wie bisher. Grenze: Ändert jemand eine Datei in den Millisekunden zwischen der Prüfung und dem Umbenennen, geht seine Änderung verloren. Das lässt sich ohne Hilfe des Systems nicht ausschließen.

**Zu Punkt 10:** Der Tag gilt in Weltzeit. Die Tageskopie entsteht erst, wenn das Projekt wirklich geöffnet ist, bei einer Migration also danach. So verdrängt ein nicht lesbares Projekt keine gute Kopie.

**Zu Punkt 11: neu vergebene Prozessnummer.** Die Sperre nennt Nummer und Startzeit des Prozesses. Läuft ein Prozess mit dieser Nummer, fragt der Speicher das System, wann er gestartet ist (Linux `/proc`, macOS `ps`, Windows PowerShell). Ist er mehr als zehn Sekunden jünger, trägt er nur dieselbe Nummer, und die Sperre wird übernommen. Sagt das System nichts, gilt das Projekt als geöffnet; ein Neustart des Rechners behebt das. Gefragt wird nur, wenn eine Sperre da ist und ihre Nummer lebt. Unter Windows dauerte das beim ersten Mal 7 s (Rechner von GitHub, kalt), danach 0,3 s. Zwei Anwendungen, die dieselbe verwaiste Sperre im selben Augenblick finden: Eine bekommt sie.

## 3. Prüfbefehle

Ausgeführt auf Commit `ff7930e`:

    $ pnpm check
    ok     types (web) (3.4 s)
    ok     types (preload) (3.4 s)
    ok     types (pure) (3.6 s)
    ok     imports (4.1 s)
    ok     types (node) (6.7 s)
    ok     format (7.2 s)
    ok     types (test) (7.5 s)
    ok     lint (14.7 s)

    $ pnpm test
     Test Files  47 passed (47)
          Tests  832 passed (832)
       Duration  47.83s
    24 bestanden, 0 fehlgeschlagen.                          (Selbsttest handmodell-check)
    Ergebnis: gueltig, in deterministischer Schreibweise.    (Beispielprojekt)
    passed: 52, failed: 0                                    (Schutzvorrichtungen)

Lauf bei GitHub auf demselben Commit (50945082703): Linux 832, macOS 831, Windows 831 Tests bestanden, dazu Bau und Start der Anwendung. Ein früherer Lauf (50942193752) scheiterte auf Windows an einem Test: Die Frage nach der Startzeit eines Prozesses brauchte über 10 s. Sie läuft jetzt auf einem schnelleren Weg und mit 20 s Frist.

**Absichtlich eingebaute Fehler:** 47 einzelne Änderungen am Code des Speichers. 37 fielen sofort auf. Neun deckten Lücken in den Tests auf; sie sind geschlossen, und alle neun fallen jetzt auf. Eine traf überflüssigen Code; er ist vereinfacht.

**Zeit, früher Wert.** Großes Projekt: 5.000 Objekte, 15.000 Verknüpfungen. Millisekunden, Median, Rohdaten dahinter.

- Spalte „Sitzung“: `node packages/testing/src/measure-store.ts`, allein gestartet, aber der andere Bau-Agent arbeitete gleichzeitig (Last 4,2 bei 4 Kernen).
- Spalten „GitHub“: der Test `measure.test.ts` im Lauf 50945082703, während die übrigen Tests liefen. Die Werte sind deshalb eher zu hoch.

| Was | Sitzung (Linux) | GitHub Linux | GitHub macOS | GitHub Windows |
| --- | --- | --- | --- | --- |
| Öffnen | 222 (243, 251, 222, 225, 221, 245, 254, 234, 217, 217, 222, 213, 219, 215) | 212 (213, 212, 169, 171) | 252 (317, 252, 236, 234) | 474 (474, 443, 398, 548) |
| Erstes Öffnen, mit Tageskopie | 248 | 399 | 397 | 636 |
| `elements.jsonl` und `links.jsonl` schreiben, samt Erzeugen des Textes | 60 (63, 85, 57, 60, 67, 62, 63, 63, 59, 58, 70, 56, 56, 56, 56) | 42 (107, 55, 42, 42, 41) | 63 (124, 62, 63, 56, 74) | **155** (182, 123, 163, 140, 155) |
| Nur `elements.jsonl`, ohne Erzeugen des Textes | 9 (9, 10, 9, 9, 11, 17, 9, 11, 8, 9, 7, 9, 7, 7, 21) | 6 (15, 7, 5, 6, 6) | 16 (35, 15, 18, 16, 16) | 57 (53, 64, 43, 69, 57) |
| Alle Dateien auf Änderungen prüfen | 0 bis 1 | 0 bis 1 | 0 bis 1 | 1 bis 2 |
| Liste der Projekte (dieses eine) | 10 | 9 | 10 | 21 |
| Projekt anlegen | 565 | 648 | 926 | 1.287 |

Die Grenze für das Öffnen (1 s) hält überall. Die für das Schreiben (100 ms) verfehlt Windows in diesem Lauf. AP12 misst ohne Last daneben. Reicht das nicht, gibt es zwei Wege, ohne die Sicherheit zu mindern: die Dateien eines Schreibvorgangs gleichzeitig statt nacheinander auf die Platte zwingen, und beim Zwingen der Ordner die zwei Aufrufe nach dem Umbenennen zusammenlegen.

## 4. Was gebaut wurde

### Der Port, `@platform/core/ports` (endgültige Form)

`StoreResult<T>` ist `{ ok: true, value: T }` oder `{ ok: false, problem: StoreProblem }`, ohne Angabe von `T` ohne Wert.

| Funktion | Ergebnis | Mögliche Fehler neben `disk-failed` |
| --- | --- | --- |
| `list()` | `ProjectEntry[]`, scheitert nie, schreibt nichts | – |
| `create(init)` | `StoreResult<ProjectHandle>`. Das Projekt ist danach offen; „zuletzt geöffnet“ fehlt noch | `project-exists`, alle `OpenProblem` |
| `open(projectId)` | `StoreResult<OpenedProject>` | `unknown-project`, `project-in-use`, `duplicate-project`, `migration-failed`, alle `OpenProblem` |
| `write(handle, changed)` | `StoreResult` | `changed-outside`, `invalid-name`, `project-not-open` |
| `checkpoint(handle, reason)` | `StoreResult` | `project-not-open` |
| `onExternalChange(handle, listener)` | `Unsubscribe` | – |
| `checkForChanges(handle)` | `StoreResult<boolean>` | `project-not-open` |
| `reload(handle)` | `StoreResult<OpenedProject>`. Scheitert es, bleibt das Projekt offen | wie `open`, dazu `project-not-open` |
| `close(handle)` | `void`, scheitert nie | – |
| `restoreBackup(projectId, backupId)` | `StoreResult` | `unknown-project`, `unknown-backup`, `project-in-use` |
| `setListed(projectId, isListed)` | `StoreResult` | `unknown-project`, `project-in-use` |
| `locate(projectId)` | `StoreResult<{ folder }>` | `unknown-project`, `project-in-use` |
| `readLocal(handle, name)` | `StoreResult<string \| undefined>` | `invalid-name`, `project-not-open` |
| `writeLocal(handle, name, text)` | `StoreResult` | `invalid-name`, `project-not-open` |

| Typ | Felder |
| --- | --- |
| `ProjectInit` | `files`: alle Dateien des neuen Projekts, auch `project.json` mit seiner `id` |
| `ProjectHandle` | `projectId`. Gilt nur für den Speicher, der es ausgegeben hat, und nur dieses Objekt selbst, keine Kopie |
| `ProjectFiles` | wie im Kern: Name relativ zu `.platform` und Text |
| `ChangedFiles` | Name und Text; `undefined` oder leerer Text löscht eine Datendatei. Genau das gibt `writeDataFile` |
| `OpenedProject` | `handle`, `files`, `graph`, `findings`, `rootReplacement?`, `backupProblem?` (offen, aber die Tageskopie ging nicht) |
| `ProjectEntry` | `id`, `name`, `formatVersion?`, `problem?`, `lastOpened?`, `objectCount?`, `backups` (neueste zuerst) |
| `BackupEntry` | `id`, `time`, `reason`, `objectCount` |
| `BackupReason` | `migration`, `daily`, `restore` |
| `StoreProblem` | `code` und `message` (`TextRef`); bei `disk-failed` dazu `system` (etwa `ENOSPC`), bei `migration-failed` `cause` und `backupId`, bei `OpenProblem` `file` |

### `@platform/store`

| Export | Wozu |
| --- | --- |
| `createProjectStore({ folder, format, clock })` | Der Speicher auf der Platte |
| `currentFormat(schema, migrations?)` | Das Format für `createProjectStore`. Das wirksame Schema kommt also einmal beim Anlegen des Speichers herein, vom Aufrufer; `store` kennt keine Module. So brauchen `create`, `open` und `reload` es nicht einzeln |
| `dataFolder({ platform, env, home }, appName)` | Das Datenverzeichnis je System, nur gerechnet |
| `Disk`, `DiskEntry`, `Pause`, `Processes`, `ProjectFormat`, `Computer`, `StoreOptions` | Typen, vor allem für Tests |

### `@platform/testing`

| Export | Wozu |
| --- | --- |
| `createMemoryStore({ disk?, clock?, format?, processes? })` | Der Speicher im Arbeitsspeicher. Zwei mit derselben `disk` sind zwei Anwendungen auf demselben Rechner |
| `MemoryDisk`, `interruptDisk`, `Interrupted`, `systemError` | Platte im Arbeitsspeicher, Abbruch an einer Stelle, Stromausfall (`afterPowerFailure`), Fehler der Platte. Für AP6: Schreibfehler und Änderungen von außen lassen sich damit nachstellen (Vorbild: `write-failures.test.ts`) |
| `fixedProcesses`, `memoryFolder`, `sampleMigration`, `sampleFormat` | laufende Prozesse nachstellen; die Probe-Migration |
| `@platform/testing/store-contract` | `describeStoreContract`, dazu `valueOf`, `problemOf`, `allFiles` |
| `@platform/testing/systems`, `/temporary-folder`, `/measure-store` | Tests nur auf einem System; Ordner für Tests; Messung |

Die eigenen Einstiege binden das Testwerkzeug ein; der Haupteinstieg bleibt davon frei.

### Texte, die AP4 oder AP6 anlegt

`error.store.disk-failed` (Angabe `system`), `error.store.migration-failed` (`backup`), `error.store.duplicate-project`, `.unknown-project`, `.unknown-backup`, `.project-in-use`, `.project-not-open`, `.changed-outside`, `.invalid-name`, `.project-exists`. Die Texte zu `error.open-project.…` stehen im Bericht von AP2. In diesem Paket entstanden keine Texte der Oberfläche.

## 5. Entscheidungen

1. **Der Speicher im Arbeitsspeicher ist der echte Speicher auf einer Platte im Arbeitsspeicher**, keine zweite Fassung. So verhält er sich bis zur einzelnen Datei gleich, und Abbrüche und Schreibfehler lassen sich in Tests des Dienstes nachstellen. Die Platte selbst ist der Ersatz, und den prüft die Vertragstestreihe.
2. **Ungültige UTF-8-Bytes** stehen im Text als `NUL` und ein einzelnes Ersatzzeichen (`U+DC80` bis `U+DCFF`). JSON erlaubt das nicht, also legt der Kern die Zeile beiseite, und beim Schreiben entstehen wieder dieselben Bytes. Steht so ein Byte in `project.json`, ist die Datei nicht lesbar.
3. **Nicht zu öffnen, und `project.json` verrät die Kennung nicht:** Der Speicher findet sie über den Ordner der Sicherungskopien, dessen Name auf dieselben sechs Zeichen endet. Gibt es keine Kopie, steht der Name des Ordners als Kennung; alle Aufrufe nehmen ihn an.
4. **Zwei Ordner mit derselben Projekt-Kennung** (jemand hat einen kopiert): Der mit dem vom Speicher vergebenen Namen gilt, der andere steht als `duplicate-project` in der Liste.
5. **Welche Dateien zählen:** alle unter `.platform/` außer `local/`, `pending.json`, `*.next` und dem, was Systeme und Editoren hinterlassen (Namen mit Punkt am Anfang, `Thumbs.db`, `desktop.ini`, `*.bak`, `*.tmp`, `*.swp`, `*~`). Sonst lüde ein Blick in den Ordner am Mac das Projekt neu.
6. **Eine neuere Anwendung wurde beim Schreiben unterbrochen:** Der Speicher erkennt die neuere Version, ohne den Schreibvorgang zu Ende zu führen, und ändert nichts.
7. **Projekt anlegen und Sicherungskopie** entstehen unter einem Namen, der mit `.unfinished-` beginnt, und werden am Ende umbenannt. Halbe Projekte oder Kopien erscheinen nirgends; Reste räumt der nächste Vorgang weg.
8. **Schreibfehler:** Der nächste Aufruf bringt zuerst in Ordnung, was der gescheiterte hinterlassen hat. Der Dienst kann denselben Aufruf einfach wiederholen.
9. **Unverändertes wird nicht geschrieben**, auch wenn der Dienst es übergibt.
10. **Ist `settings.json` unlesbar**, wird sie beim nächsten `setListed` neu angelegt. Zurzeit steht nichts anderes darin.
11. Höchstens 32 Dateien werden gleichzeitig gelesen, weil ein Mac einem Programm sonst zu früh keine weiteren öffnet.

## 6. Abweichungen von docs/architecture/

Keine stillschweigenden. Der erweiterte Port ist mit der Leitung abgestimmt (Antwort vom 22.12.).

**Nachzutragen in `06-speicher.md`, Abschnitt 7:** die zwei Tabellen aus Abschnitt 4.

**Nachzutragen an anderen Stellen**, alles Genauere, nichts Widersprechendes:

| Stelle | Was |
| --- | --- |
| `06-speicher.md`, Abschnitt 4, Schritt 1 | Nach den `.next`-Dateien werden auch ihre Ordner auf die Platte gezwungen, vor der Vormerkung. Ohne das kann nach einem Stromausfall die Vormerkung da sein und eine `.next`-Datei fehlen; dann entsteht eine Mischung. Der nachgestellte Stromausfall zeigt genau das |
| ebenda, Schritt 2 | Form von `pending.json`: `{"files":{"<Name>":"<SHA-256 des neuen Inhalts>"},"removed":{"<Name>":"<SHA-256 des alten Inhalts>"}}`. Gelöscht wird nur, was noch den alten Inhalt hat; sonst könnte eine wieder aufgetauchte alte Vormerkung eine neue Datei löschen |
| Abschnitt 1 | `settings.json` führt die ausgeblendeten Projekte unter `unlistedProjects`. Entscheidungen 3 und 4 oben |
| Abschnitt 5 | Vergleich auch über `ctime` und die Nummer der Datei; Entscheidung 5 oben |
| Abschnitt 6 | Der Tag gilt in Weltzeit, die Tageskopie entsteht nach dem gelungenen Öffnen. Ordnername: `2026-03-01T08-00-00Z-daily`, bei mehreren in derselben Sekunde mit `-2`, `-3`. Der Inhalt von `.platform/` liegt direkt darin |
| `01-datenschema.md`, Abschnitt 10 | Inhalt von `lock`: `{"process":…,"started":…,"number":…}` |

### Geschützte Dateien

Mit Erlaubnis der Leitung (22.12.) geändert, sonst nichts unter `tools/checks/`:

- `check.test.ts`: Die Probe `store-uses-node.ts` liegt in der Kopie des Repositorys jetzt unter `packages/store/src/uses-node.ts`. Vorher ersetzte sie dort den Einstieg von `store`, und alles, was ihn einbindet, scheiterte.
- `check.test.ts`: Der Test überschreibt nie eine vorhandene Datei. Gibt es das Ziel einer Probe schon, scheitert er: `Error: packages/store/src/index.ts exists in the repository. Give the sample another name in the copy.` (ausprobiert mit dem alten Ziel). Das gilt für `allowed` und `violations`. Kein anderes Ziel lag auf einer echten Datei.
- `fixtures/allowed/host-uses-store.ts`: bindet `dataFolder` ein, einen echten Export.

Keine Probe ist weggefallen, keine Erwartung geändert. `npx vitest run tools/checks/check.test.ts`:

    vorher, mit dem Code des Speichers:
     × passes on the repository, also with everything that is allowed
     ✓ fails for every single broken rule
          Tests  1 failed | 1 passed (2)

    nachher:
     ✓ passes on the repository, also with everything that is allowed 17871ms
     ✓ fails for every single broken rule 20009ms
          Tests  2 passed (2)

## 7. Neue Abhängigkeiten

Keine fremden. `store` bindet `@platform/testing` für Tests ein (`devDependencies`), wie `core` seit AP2; dadurch änderte sich `pnpm-lock.yaml`.

## 8. Nicht geprüft

- **Ein echter Stromausfall** und was ein Laufwerk nach dem Zwingen wirklich tut. Geprüft sind die Aufrufe und ein nachgestellter Ausfall.
- **Ein wirklich beendeter Prozess mitten im Schreiben.** Der Abbruch ist nachgestellt: Ab der Stelle erreicht nichts mehr die Platte. Wirklich beendet wird ein Prozess nur im Test der Sperre.
- **Andere Dateisysteme** als die der Rechner von GitHub: Netzlaufwerke, USB-Sticks (FAT, exFAT), Laufwerke mit Unterscheidung von Groß- und Kleinschreibung am Mac.
- **Volle Platte und fehlende Rechte** nur als nachgestellte Fehler.
- **Der Speicher im Dienst von Electron.** Die Startzeit des eigenen Prozesses kommt dort aus Electron; geprüft ist sie nur unter Node.
- **Uhr des Rechners umgestellt, während ein Projekt offen ist:** Unter Linux kann eine vorgestellte Uhr die Sperre eines laufenden Prozesses verwaist aussehen lassen. macOS und Windows merken sich die Startzeit fest; geprüft habe ich das nicht.
- **`local/` gelöscht, während das Projekt offen ist:** Damit ist auch die Sperre weg, eine zweite Anwendung könnte öffnen. Beide bemerken dann die Änderungen der anderen und schreiben nicht darüber.
- **Liste mit sehr vielen Projekten:** nicht gemessen. Sie liest je Projekt und Kopie alle Datendateien außer `links.jsonl`.

## 9. Für die Nachbarn

- **AP6**
  - Der Speicher wird einmal angelegt: `createProjectStore({ folder, format: currentFormat(schema, migrations), clock })`. `host` braucht keine eigenen Dateizugriffe; Protokoll- und Diagnosedatei gehören nicht dazu.
  - `projects.create`: Graph bauen, `create({ files: writeProject(graph) })`, dann `close`. Das Projekt ist danach nicht als „zuletzt geöffnet“ vermerkt.
  - `write` bekommt nur Dateien, deren Typ das Schema kennt. Eine Datei aus `graph.notes.unknownFiles` lehnt es mit `invalid-name` ab.
  - `changed-outside`: nichts wurde geschrieben. `reload`, dann die Schritte neu anwenden, dann wieder `write`. Der Melder wird bis dahin nur einmal gerufen, auch während eines laufenden `write`.
  - Fenster kommt nach vorn: `checkForChanges`. Das kostet rund 1 ms.
  - `disk-failed` bei `write`: später denselben Aufruf wiederholen.
  - `rootReplacement` steht nicht auf der Platte. Mit dem nächsten Speichern gehören `project.json` und `elements.jsonl` in den Aufruf.
  - `locate`: Der Pfad enthält den Namen des Nutzers. Nie in eine Meldung oder ein Protokoll. Die Sicherungskopien liegen woanders und bleiben beim Löschen eines Projekts liegen.
  - Zuordnung zu den Fehlern des Protokolls: `unknown-…` ist `not-found`, `project-in-use` und `changed-outside` sind `conflict`, `invalid-name` ist `invalid-input`, der Rest `internal`.
- **AP7:** Ist `problem` gesetzt, ist die letzte Kopie `backups[0]`. Fehlt `backups[0]`, gibt es nichts anzubieten.
- **AP12:** Schreiben unter Windows, siehe Abschnitt 3.
- **Alle**
  - Wer das Dateiformat erhöht, übergibt die Schritte an `currentFormat`. Probedateien „vorher und nachher“ gehören dazu; `migration.test.ts` zeigt den Ablauf.
  - `packages/testing/src/store-contract.ts` binden nur Tests ein, die unter Vitest laufen.

## 10. Stand

- 22.12., 00:33 `608d90e` Berichtsdatei angelegt, Vorschlag zum Port gemeldet; angenommen mit vier Anmerkungen
- 00:45 `9c6d4af` Port, Speicher auf der Platte und im Arbeitsspeicher, Vertragstestreihe
- 01:11 `a2ce311` Abbruch, Stromausfall, Sperre, Migration, echte Dateien; Wächter-Test geändert. Lauf: Linux und macOS bestanden, Windows ein Test gescheitert
- 01:19 `23a32ca` Windows behoben, Lücken in den Tests geschlossen
- 01:27 `0d7067d` eigene Durchsicht: Schreiben nach Beginn des Schließens abgelehnt, Zahl offener Dateien begrenzt
- 01:29 `ff7930e` Systemtests nennen sich im Protokoll; `pnpm check` und `pnpm test` sauber
- 01:33 Lauf 50945082703 auf Linux, macOS und Windows bestanden
