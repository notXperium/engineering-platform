# Prüfung AP5 Speicher

Abgelegt von der leitenden Sitzung am 22.12.2026, im Wortlaut des Prüf-Agenten (Kennung `aeeef29ee9cfb7df8`, 249.624 Tokens, 21,7 Minuten). Was die Leitung zu jedem Befund entschieden hat, steht in `ap05-auftrag.md`, Abschnitt „Korrektur, Runde 1“.

| | |
| --- | --- |
| Geprüfter Commit | `13a6f91` im Zweig `ap/v0.1a/05-speicher` (Code zuletzt geändert in `ff7930e`) |
| Verglichen mit | `stufe-v0.1a`, gemeinsamer Vorfahr `bb56c22` |
| Modell | Fable 5.2 (`claude-fable-5-2`); die Denkstufe kann ich nicht ablesen |
| Arbeitsverzeichnis | `/home/user/engineering-platform/.claude/worktrees/agent-aeeef29ee9cfb7df8`, steht auf `13a6f91`, ohne Änderungen |

## 1. Urteil

**Nicht bestanden.** Der Ablauf des atomaren Schreibens ist richtig gebaut und sehr gut getestet; alle Gegenproben am Ablauf fielen auf, die Architektur ist eingehalten. Vier Befunde der Stufe „muss“ bleiben: Der Lauf auf dem geprüften Commit ist unter Windows rot, kein Test merkt, ob die echte Platte wirklich etwas auf die Platte zwingt, eine Änderung von außen kurz nach dem Umbenennen bleibt unbemerkt, und `list()` kann als Ganzes scheitern.

Der Zweig ist inzwischen weiter: `948cab7` ändert nur Tests und Testhilfen (kein Produktcode unter `packages/store/src`), sein Lauf 50947704513 ist auf allen drei Systemen grün. Diesen Commit habe ich nicht geprüft. Die Befunde 2 bis 9 gelten dort unverändert.

## 2. Abnahmepunkte

| Nr. | Urteil | Test, der es belegt | Bemerkung |
| --- | --- | --- | --- |
| 1 | nicht erfüllt auf `13a6f91` | Lauf 50945082703 (`ff7930e`): Linux 832, macOS 831, Windows 831 bestanden | Lauf 50946198444 auf `13a6f91`: Windows 2 Tests gescheitert, macOS abgebrochen. Befund 1 |
| 2 | erfüllt für den Ablauf | `interruption.test.ts`: 55 Stellen, mit und ohne `local/`; Stromausfall im Arbeitsspeicher | Dass die echte Platte zwingt, belegt kein Test. Befund 2 |
| 3 | erfüllt | `files-on-disk.test.ts` › `damaged lines` | Der Weg über Ersatzzeichen ist in beide Richtungen verlustfrei, auch wenn die Datei `NUL` oder solche Zeichen als Bytes enthält (gelesen, dazu der Eigenschaftstest in `utf8.test.ts`) |
| 4 | erfüllt | Vertrag › `… is of a newer application, and writes nothing`; `migration.test.ts:144` | |
| 5 | erfüllt | `migration.test.ts`; `interruption.test.ts` › `migrating` | |
| 6 | erfüllt | 64 Tests in `project-store.test.ts` und `memory-store.test.ts` | Die Reihe prüft Verhalten. Zur Platte im Arbeitsspeicher: Befund 7 |
| 7 | erfüllt | `files-on-disk.test.ts`: NFC, NFD, über 260 Zeichen, CRLF, BOM | Im Protokoll des Windows-Laufs als bestanden gelesen |
| 8 | erfüllt nach dem Wortlaut | Vertrag › `does not write over …` (5 Fälle); `a change that hides` | Eine Lücke fehlt im Bericht. Befund 3 |
| 9 | erfüllt | Vertrag › `damaged projects` | |
| 10 | erfüllt | Vertrag › `makes a daily copy …` | Dieser Test ist unter Windows zu langsam für seine Zeitgrenze. Befund 1 |
| 11 | erfüllt | Vertrag › `a project that is open`; `lock.test.ts` mit wirklich beendetem Prozess | Befund 8 |
| 12 | erfüllt | `pending-write.test.ts` | |

## 3. Gegenproben

Jede Änderung einzeln, danach `git checkout -- .`.

| Abnahmepunkt | Was ich im Code verändert habe | Ergebnis |
| --- | --- | --- |
| 2 | Ordner der `.next`-Dateien vor der Vormerkung nicht gezwungen (`atomic-write.ts:56`) | `writing › survives a power failure at every step` scheitert mit einer Mischung, dazu die Schrittliste |
| 2 | Vormerkung vor den `.next`-Dateien geschrieben | 9 Tests scheitern, auch `can be interrupted at every step` mit einer Mischung |
| 2 | Ordner vor dem Löschen der Vormerkung nicht gezwungen (`atomic-write.ts:73-77`) | 10 Tests scheitern |
| 2 | Echte Platte: Ordner wird nie gezwungen (`node-disk.ts:73` immer `'r+'`, unter Linux `EISDIR`, wird geduldet) | **kein Test scheitert** (186 von 186) |
| 2 | Echte Platte: `syncFile` tut nichts (`node-disk.ts:68`) | **kein Test scheitert** (186 von 186) |
| 12 | Prüfsumme beim Tauschen und Löschen nicht verglichen (`atomic-write.ts:105`) | 3 Tests in `pending-write.test.ts` scheitern |
| 8 | Nur die Dateien geprüft, die geschrieben werden sollen | 16 Tests scheitern |
| 5 | Sicherungskopie erst nach der Migration | 9 Tests scheitern |
| 3, 7 | Ungültige Bytes beim Lesen ersetzt; BOM im Speicher entfernt | je 1 und 2 Tests scheitern |
| 10 | Aufräumen löscht Kopien jeder Art nach 14; Einspielen ohne Kopie des jetzigen Stands | je 1 und 2 Tests scheitern |
| 11 | Laufender Prozess mit derselben Nummer gilt immer als Halter | `whose process started later …` scheitert |
| Importgrenzen | `store` bindet `host`, `ui`, `electron`, ein Modul ein; `core/ports` bindet `node:path` ein | `pnpm check` scheitert: `store-imports-only-what-it-may` (4-mal), `core-imports-only-what-it-may` |
| Geschützte Dateien | Probe `violations/core-imports-node.ts` harmlos gemacht; in `allowed/store-uses-node.ts` Electron eingebunden | beide Tests in `tools/checks/check.test.ts` scheitern |

## 4. Befunde

| Nr. | Stufe | Ort | Befund | Beleg |
| --- | --- | --- | --- | --- |
| 1 | muss | `packages/testing/src/store-contract.ts:404`, `:68-76` | Auf dem geprüften Commit ist Windows rot. `makes a daily copy …` öffnet 41-mal auf der echten Platte und hat nur die Vorgabe von 5 s. Der abgebrochene Test läuft weiter und verstellt über die gemeinsamen Variablen `clock` und `store` den nächsten Test | Job 157274138422: `Test timed out in 5000ms`, danach `expected 'unknown-backup' to be 'project-in-use'`, `2 failed, 829 passed`. Im grünen Lauf brauchte derselbe Test 3235 ms. macOS-Job lief 10 min bis zum Abbruch; sein Protokoll ist nicht abrufbar |
| 2 | muss | `packages/store/src/node-disk.ts:12`, `:68-78`; `node-disk.test.ts:25` | Kein Test merkt, wenn die echte Platte nichts zwingt. Der Test prüft nur, dass der Aufruf nicht klagt. `EISDIR` steht in der Liste der geduldeten Fehler; unter Linux und macOS kann er bei `'r'` nicht auftreten, er greift nur unter Windows bei `'r+'` und würde dort genau verdecken, dass sich der Ordner nicht öffnen lässt. Die Aussage „FlushFileBuffers auf den mit Schreibrecht geöffneten Ordner“ ist damit nicht belegt. Nötig: ein Test, der je System zeigt, dass für Datei und Ordner `sync()` gerufen wird und gelingt (unter Windows roh `open(ordner, 'r+')`, ohne Dulden); `EISDIR` streichen oder begründen | Gegenproben 4 und 5 oben |
| 3 | muss | `packages/store/src/session.ts:145-150` | Nach dem Schreiben nimmt der Speicher den Stempel der Datei erst ganz am Ende. Ändert ein anderes Programm die Datei zwischen dem Umbenennen und diesem Blick, hält der Speicher die fremde Fassung für seine eigene: `checkForChanges` sagt `false`, das nächste Schreiben überschreibt sie ohne `changed-outside`. Das Fenster umfasst zwei- bis dreimal Ordner zwingen und das Löschen der Vormerkung, unter Windows Dutzende Millisekunden je Speichern. Verstößt gegen `06-speicher.md`, Abschnitt 5. Der Bericht nennt nur die unvermeidbare Lücke vor dem Umbenennen. Behebung: nach dem Schreiben `stamp: undefined` merken, wie schon in `:188`; dann wird beim nächsten Prüfen einmal der Inhalt verglichen | Probe mit `MemoryDisk`, fremdes Schreiben im letzten `syncFolder`: `checkForChanges: false`, nächstes `write` gibt `{"ok":true}`, der fremde Inhalt ist weg |
| 4 | muss | `packages/store/src/disk.ts:43-46`, `project-store.ts:111-119`, `projects.ts:130-133` | `list()` scheitert als Ganzes und `open()` wirft, wenn Node selbst das Lesen ablehnt. `systemCode` zählt keine Kennung mit `ERR_` als Fehler der Platte. Eine einzige Datei über 2 GiB in `.platform/data/` eines Projekts genügt, und kein Projekt steht mehr in der Liste. Verstößt gegen `06-speicher.md`, Abschnitt 7, Erweiterung: „`list` scheitert nie als Ganzes“, Fehler als Wert | Probe auf der echten Platte, leere Datei mit `truncate` auf 3 GiB: `list: REJECTED: ERR_FS_FILE_TOO_LARGE`, `open: REJECTED …` |
| 5 | sollte | `packages/store/src/project-store.ts:167-175`, `backups.ts:103-105` | `create` prüft die Dateinamen nicht. `write` lehnt dieselben Namen mit `invalid-name` ab | Probe: `create` mit `'../../../outside.txt'` gibt `ok` und schreibt `/data/outside.txt` außerhalb von `projects/`; auch `local/lock`, `pending.json`, `.hidden`, `other.json` werden angenommen |
| 6 | sollte | `packages/testing/src/systems.ts:8-13` | `describeOn` kann einen Test still nirgends anmelden: mit leerer Liste oder mit einem System, auf dem nie ein Lauf stattfindet (`'freebsd'` ist ein gültiger Wert des Typs). Weder `pnpm check` noch `pnpm test` merkt es. Behebung: nur `linux`, `darwin`, `win32`, mindestens ein Eintrag | gelesen |
| 7 | sollte | `packages/testing/src/memory-disk.ts:36-41` gegen `node-disk.ts:43`; `lock.ts:64-66` | Die Platte im Arbeitsspeicher ist nicht eigens gegen die echte geprüft, nur mittelbar über die Vertragsreihe und 3 eigene Tests. AP6 stellt Schreibfehler nur noch auf ihr nach. Ein Unterschied: Einen Ordner zu lesen gibt im Arbeitsspeicher „nicht da“, echt `EISDIR`. Behebung: eine kleine gemeinsame Testreihe für `Disk`, jede Funktion mit ihren Fehlerkennungen, gegen beide | Probe, Ordner an der Stelle von `local/lock`: echte Platte `disk-failed`, `EISDIR`; im Arbeitsspeicher hängt `open` in `putLock` endlos (nach 25 s von mir beendet) |
| 8 | sollte | `packages/store/src/processes.ts:66-74`, `lock.ts:120-123` | Linux rechnet die Startzeit aus der jetzigen Uhr. Wird die Uhr um mehr als 10 s vorgestellt, gilt die Sperre eines laufenden Prozesses als verwaist, und eine zweite Anwendung öffnet dasselbe Projekt. Der Bericht nennt es, behebt es aber nicht. Besser: unter Linux die Startzeit in Ticks seit dem Hochfahren in die Sperre schreiben. Dazu: Scheitert die Abfrage dauerhaft (Windows, PowerShell gesperrt), bleibt das Projekt gesperrt; „ein Neustart behebt das“ stimmt nur, wenn die Nummer danach frei ist | gelesen |
| 9 | sollte | `packages/store/src/session.ts:118`, `backups.ts:111-113` | Jeder Versuch, ein Projekt zu öffnen, dessen Migration scheitert, legt eine weitere volle Kopie an. Diese Kopien werden nie aufgeräumt, und `list()` zählt jedes Mal die Objekte in allen | gelesen; die Tests prüfen je einen Versuch |

## 5. Aussagen des Berichts, nachgeprüft

| Aussage | Stimmt? | Wie geprüft |
| --- | --- | --- |
| `pnpm check` sauber; 47 Dateien, 832 Tests, 24, 52 | ja | selbst ausgeführt auf `13a6f91`: 8-mal `ok`; `47 passed`, `832 passed`, 45 s; `24 bestanden`; `passed: 52` |
| Lauf 50945082703: Linux 832, macOS 831, Windows 831 | ja | Protokolle der drei Jobs gelesen |
| Drei Tests nur auf einem System, jeder lief dort | ja | Zeilen `only on …, ran on …` in den drei Protokollen gefunden, je System die richtige |
| 55 Stellen; ein neuer Schritt bleibt nicht unbemerkt | ja | `interruption.test.ts:187` vergleicht die Schrittliste, `:207` zählt; die Stellen kommen aus den gezählten Schritten |
| 426 Zustände beim Schreiben, sonst rund 7.800 | ja | lokal und im Windows-Protokoll: 426, dann 1558 + 1147 + 2548 + 2502 = 7755 |
| Ordner der `.next`-Dateien müssen vor der Vormerkung auf die Platte | ja, und so gebaut | `atomic-write.ts:54-56`; erste Gegenprobe |
| „Jede Stelle, die zwingt, einzeln entfernt; jedes Mal scheiterten Tests“ | nur für die Aufrufe im Ablauf | nicht für die echte Platte selbst, Befund 2 |
| Windows 155 ms (182, 123, 163, 140, 155) und die übrigen Werte von GitHub | ja | Zeilen `median` im Protokoll des Windows-Jobs |
| Spalte „Sitzung“ (60 ms, 222 ms) | nicht nachprüfbar | Rohwerte stehen nur im Bericht. Mein Lauf während des ganzen `pnpm test`, daneben ein zweiter Prüf-Agent: Schreiben 204 ms, Öffnen 623 ms |
| „47 Änderungen, 37 fielen sofort auf, 9 Lücken“ | nicht nachprüfbar | keine Rohdaten im Zweig |
| Unter `tools/checks/` nichts geschwächt | ja | Vergleich gelesen: 28 Proben `violations`, 7 `allowed`, keine Erwartung geändert; letzte Gegenprobe |
| Befehlszeile der Abfragen hängt nicht von Daten ab | ja | `process.kill` lässt nur ganze 32-Bit-Zahlen durch, bevor die Nummer in den Aufruf kommt; `execFile` ohne Shell, feste Pfade, 20 s Frist; ohne Antwort gilt das Projekt als geöffnet |

**Zu den zwei Auswegen bei der Zeit.** Gleichzeitig zwingen mindert die Sicherheit nicht, solange alle `.next`-Dateien und ihre Ordner fertig sind, bevor die Vormerkung entsteht, und bei einem Fehler auf alle gewartet wird. Das Zusammenlegen ist nur zum Teil sicher: `.platform/` in Schritt 3 nicht zu zwingen, wenn dort nichts getauscht oder gelöscht wurde, ist sicher (`atomic-write.ts:74` zwingt es heute immer, auch bei nur `elements` und `links`). Das Zwingen nach dem Umbenennen mit dem nach dem Löschen der Vormerkung zu einem Aufruf zu machen, ist nicht sicher, sobald `project.json` oder `schema.json` dabei sind; dritte Gegenprobe zeigt die Mischung.

**Für AP6b.** Der Port reicht. Zu beachten: `list` und `open` können bis zur Behebung von Befund 4 werfen. Es gibt keinen Aufruf, der ausgeblendete Projekte nennt. Sicherungskopien bleiben nach dem Papierkorb liegen, und niemand kann sie löschen. Die zehn Texte `error.store.*` fehlen noch in `packages/texts`. Liefert die Uhr des Dienstes etwas anderes als Sekunden (`backups.ts:22`), sind Kopien unsichtbar.

## 6. Nicht geprüft

- **Windows und macOS:** nur am Code und an den Protokollen gelesen. Ob `open(ordner, 'r+')` mit `sync()` unter Windows wirklich gelingt und ob macOS Ordner mit `F_FULLFSYNC` zwingt, konnte ich nicht ausführen.
- **`948cab7`:** nicht geprüft, nur festgestellt, was er ändert und dass sein Lauf grün ist.
- **Ein echter Stromausfall** und wie nah die nachgestellte Platte an echten Dateisystemen ist.
- **Dass die Leitung die Änderung unter `tools/checks/` erlaubt hat:** steht im Verlauf (`1c1057e`), nicht von mir befragt.
- **Oberfläche:** dieses Paket hat keine.

Rohdaten meiner Läufe: `/tmp/claude-0/s/369326977726/scratchpad/check.log`, `/tmp/claude-0/s/369326977726/scratchpad/test.log`, und die Protokolle der Jobs als `/tmp/claude-0/s/369326977726/scratchpad/job-157274138422.log` (Windows, rot), `/tmp/claude-0/s/369326977726/scratchpad/job-157270567625.log`, `/tmp/claude-0/s/369326977726/scratchpad/job-157270567207.log`, `/tmp/claude-0/s/369326977726/scratchpad/job-157270567697.log`. Die Proben zu den Befunden 3, 4, 5 und 7 waren vorübergehende Testdateien und sind gelöscht.
