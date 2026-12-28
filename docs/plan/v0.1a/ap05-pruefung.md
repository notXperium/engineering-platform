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

---

# Nachtrag: Nachprüfung AP5 Speicher, Runde 1

Abgelegt von der leitenden Sitzung am 22.12.2026, im Wortlaut des Prüf-Agenten (derselbe Agent wie oben; 378.648 Tokens insgesamt). Entscheidung der Leitung: N1, N2 und N3 behebt der Bau-Agent in Runde 2 (`ap05-auftrag.md`, „Korrektur, Runde 2“); N4 geht in den Auftrag von AP6b.

| | |
| --- | --- |
| Geprüfter Commit | `efb1b80` im Zweig `ap/v0.1a/05-speicher` (Code zuletzt in `b90fe0f`); mein Stand davor war `13a6f91` |
| Modell | Fable 5.2 (`claude-fable-5-2`); die Denkstufe kann ich nicht ablesen |
| Arbeitsverzeichnis | `/home/user/engineering-platform/.claude/worktrees/agent-aeeef29ee9cfb7df8`, steht auf `efb1b80`, ohne Änderungen |

## 1. Urteil

**Bestanden mit Auflagen.** Alle neun Befunde sind geschlossen, jeder mit einem Test, der bei meiner Gegenprobe scheitert; 23 Gegenproben, keine blieb grün. Es bleiben vier neue Befunde der Stufe „sollte“: ein vierter Fall „erst Absturz, dann Stromausfall“ beim Anlegen eines Projekts, eine Lücke der neuen Sperre, eine nicht gemeldete gelockerte Erwartung und ein Hinweis für AP6 zu `unexpected`.

## 2. Befunde aus Runde 0

| Nr. | Stand | Test, der es belegt | Bemerkung |
| --- | --- | --- | --- |
| 1 | geschlossen | Lauf 50962994039 auf `efb1b80`: Linux 1245, macOS 1241, Windows 1241 bestanden (Protokolle gelesen) | Kein Test teilt mehr veränderlichen Zustand; in den acht Testdateien gibt es kein `beforeEach` und keine gemeinsame Variable mehr, nur unveränderte Vorlagen in `interruption.test.ts` |
| 2 | geschlossen | `node-disk.test.ts:52` `has the system force exactly the file or folder that is meant, and that succeeds` | Der Test führt das echte `sync()` aus und vergleicht die Nummer der Datei und des Ordners. Er ist auf kein System beschränkt, lief also auf allen drei; gelingt `sync()` unter Windows für den Ordner nicht, scheitert er, weil `EISDIR` und `EPERM` nicht mehr geduldet werden. Das Protokoll nennt ihn nicht einzeln (nur langsame Tests), der Lauf hat keinen gescheiterten Test |
| 3 | geschlossen | `write-failures.test.ts:291` `is never taken for the own one, from the moment it has its place` | Die eine Lücke, die der Bericht nennt, stimmt, siehe Abschnitt 4 |
| 4 | geschlossen | `files-on-disk.test.ts` › `makes its project impossible to open, and no other`; `write-failures.test.ts` › `no function of the port throws` (3 Arten von Fehlern, jeder Zugriff einmal) und `the other projects stay in the list` | |
| 5 | geschlossen | Vertrag › `neither creates nor writes a file with the name …` (14 Namen, beide Platten); `migration.test.ts` › `never leaves its folder, whatever names a step makes up` | Zusätzlich lehnt `placeOf` jeden Namen ab, der hinausführt |
| 6 | geschlossen | `packages/testing/src/systems.test.ts`, geprüft durch die Typprüfung | |
| 7 | geschlossen | `packages/testing/src/disk-contract.ts`, 10 Tests gegen beide Platten; `lock.test.ts` › `never waits for ever, whatever stands in its place` | |
| 8 | geschlossen | `lock.test.ts` › `is respected, also after the clock was set forward` und `… back` (mit wirklichem zweitem Prozess, nur Linux, im Protokoll gelaufen), `is taken over after the computer was started again …` | Neuer Befund N2 |
| 9 | geschlossen | `migration.test.ts` › `gets one copy, however often it is tried` | |

## 3. Gegenproben

Jede einzeln, danach `git checkout -- .`. Rohdaten: `/tmp/claude-0/s/369326977726/scratchpad/probes-2.log` und `/tmp/claude-0/s/369326977726/scratchpad/probes-3.log`.

| Befund | Was ich verändert habe | Ergebnis |
| --- | --- | --- |
| 2 | Ordner immer mit `'r+'` geöffnet; `syncFile` tut nichts; `syncFolder` zwingt nie und klagt nie; `syncFolder` zwingt den Ordner darüber | 4, 1, 1 und 1 Test scheitern, jedes Mal der neue Test |
| 3 | Stempel wieder nach dem Schreiben genommen | der neue Test und `reads no file again that looks as it was left` scheitern |
| 4 | Kennungen mit `ERR_` wieder kein Fehler der Platte; unerwarteter Fehler wird wieder geworfen; das Zählen für die Liste wirft | 1, 2 und 8 Tests scheitern |
| 5 | `create` prüft nicht; `placeOf` lässt hinaus; Backslash, Doppelpunkt und Gerätenamen wieder erlaubt | die Namenstests auf beiden Platten; `never leaves its folder …`; 6 Tests |
| 7 | Ordner lesen gibt im Arbeitsspeicher wieder „nicht da“ | 2 Tests scheitern |
| 8 | Sperre beachtet das Hochfahren nicht; Linux rechnet die Startzeit wieder aus der Uhr | je 1 Test scheitert |
| 9, Uhr | Kopie bei jedem Versuch; Uhr unverändert übernommen | 1 und 4 Tests scheitern |
| Absturz, dann Stromausfall | Jede der drei Behebungen zurückgenommen (4 Proben) | 2, 5, 1 und 2 Tests scheitern |
| `.platform/` zwingen | Nach dem Umbenennen `.platform/` nie gezwungen; `data/` nie gezwungen | je über 9 Tests scheitern |

## 4. Zu den Fragen der Leitung

**Lücke bei Befund 3.** Sie stimmt: Verloren geht nur, was jemand zwischen der Prüfung und dem Umbenennen ändert; das gilt auch für eine Datei, die gelöscht werden soll. Hinnehmbar, weil kein System einen bedingten Tausch anbietet. Sie ließe sich verkleinern: die Prüfung (1 bis 2 ms) unmittelbar vor dem Benennen der Vormerkung wiederholen. Nebenwirkung der Behebung: Jedes Speichern liest und prüft die Dateien des vorigen Speicherns einmal; das steckt in den gemessenen 133 und 146 ms unter Windows.

**Die drei geänderten Erwartungen** in `write-failures.test.ts` sind alle begründet, keine gelockert: `unexpected` statt Werfen folgt aus Befund 4; 13 statt 14 Schritte folgt aus dem einen weggefallenen Zwingen; die dritte ist schärfer als vorher (sie nennt genau die eine gelesene Datei). In den zwölf geänderten Testdateien habe ich alte und neue Fassung verglichen: Kein Test ist weggefallen, die Zahl der Erwartungen ist in keiner Datei gesunken. Eine Ausnahme steht als N3 unten.

**Absturz, dann Stromausfall.** Die Analyse ist richtig, und die drei Behebungen sind für Schreiben, Migration, Einspielen und Kopien vollständig. Es gibt einen vierten Fall derselben Art, N1. Die Tabelle in Abschnitt 6 des Berichts nennt für `06-speicher.md`, Abschnitt 4, alles Nötige. Ich würde einen Satz als Grundsatz ergänzen: „Was eine abgestürzte Anwendung hinterlassen hat, gilt als noch nicht auf der Platte; wer darauf aufbaut, zwingt es zuerst.“

**„Keine Funktion wirft“** trifft für alle 14 Funktionen zu (gelesen und Gegenprobe). `list` hat keinen Kanal für einen Fehler als Ganzes, fängt aber jeden Zugriff einzeln ab. Ein Pfad kann nur über `cause` nach außen gelangen, siehe N4. `system` trägt nur eine Kennung.

**Neue Fehler durch die Behebungen.** Das seltenere Zwingen von `.platform/` ist sicher: Die Vormerkung ist auf der Platte, bevor getauscht wird, und `data/` ist gezwungen, bevor sie verschwindet. Die Frist von 20 s für PowerShell ist unverändert: `open`, `locate`, `setListed` und `create` können so lange dauern und dann `project-in-use` antworten; AP6 und AP7 dürfen dafür keine kürzere Frist setzen. Der Fall „Prozesstabelle ausgeblendet“ ist für sich sicher (ohne Antwort gilt das Projekt als geöffnet), hat aber keinen Test, und er führt zu N2.

**Für `06-speicher.md`, Abschnitt 7.**

| Thema | Nachzutragen |
| --- | --- |
| Grundsatz | Keine Funktion wirft. Jedes Scheitern ist `{ ok: false, problem }` mit `code` und `message` (`TextRef`) |
| Funktionen | Die 14 aus dem Bericht, Abschnitt 4, erste Tabelle, mit ihren Fehlerkennungen. `projectId` ist ein Text; er kann der Ordnername sein, wenn `project.json` die Kennung nicht verrät |
| Kennungen | `disk-failed` (mit `system`), `unexpected` (mit `cause`), `migration-failed` (mit `cause`, `backupId`), `duplicate-project`, `unknown-project`, `unknown-backup`, `project-in-use`, `project-not-open`, `changed-outside`, `invalid-name`, `project-exists`, dazu die `OpenProblem` des Kerns (mit `file`) |
| Typen | Zweite Tabelle des Berichts: `OpenedProject`, `ProjectEntry`, `BackupEntry`, `BackupReason`, `ProjectInit`, `ChangedFiles` |
| Regeln | `cause` wird nie gezeigt und nie übertragen. Erlaubte Dateinamen: `project.json`, `schema.json`, `data/<Buchstaben, Ziffern, _ und ->.jsonl`. Namen für `readLocal` und `writeLocal`: 1 bis 64 Buchstaben, Ziffern, Bindestrich, nicht `lock`, `state`, `files-index`, `device`, keine Gerätenamen. Die Uhr darf jede Genauigkeit haben. Der Melder wird bis zum `reload` einmal gerufen |

## 5. Neue Befunde

| Nr. | Stufe | Ort | Befund | Beleg |
| --- | --- | --- | --- | --- |
| N1 | sollte | `packages/store/src/project-store.ts:180-181`, `:195-199`; `interruption.test.ts:576` | Vierter Fall: Stürzt die Anwendung beim Anlegen zwischen dem Umbenennen des Projektordners und dem Zwingen von `projects/` ab, sieht die nächste das Projekt. Der Nutzer arbeitet, alles meldet Erfolg. Fällt dann der Strom aus, heißt der Ordner wieder `.unfinished-…`, das Projekt fehlt in der Liste, und das nächste `create` löscht seine Dateien. Der Test überspringt genau diesen Fall (`if (!again.ok) continue`). Behebung: beim Öffnen `projects/` zwingen. Ebenso offen: der Name des Datenverzeichnisses selbst beim allerersten Start. Auf den drei üblichen Dateisystemen kaum erreichbar, wie die drei behobenen Fälle | Probe mit `MemoryDisk`: Abbruch nach `rename .unfinished-grenzfalle-000000`, dann öffnen, schreiben, Kopie, schließen. In 20 von 49 Zuständen nach dem Stromausfall steht das Projekt nicht in der Liste; nach dem nächsten `create` sind 0 seiner Dateien übrig |
| N2 | sollte | `packages/store/src/lock.ts:121` | Nennt nur eine Seite das Hochfahren (Sperre mit `boot`, Öffnender ohne, oder umgekehrt), gilt die Sperre eines laufenden Prozesses als verwaist. Das trifft zu, wenn zwei Anwendungen die Prozesstabelle verschieden sehen. Behebung: nur dann verwaist, wenn beide ein Hochfahren nennen und es verschieden ist; sonst weiter mit der Frage nach dem Prozess | Probe: beide Mischfälle mit laufendem Prozess 77 geben `OPENED`, mit gleichem `boot` `project-in-use` |
| N3 | sollte | `packages/store/src/lock.test.ts:92-93` | Eine Erwartung aus Runde 0 ist gelockert und steht nicht im Bericht: `tell the start of this process like the process itself` verlangte weniger als 10 s Abstand in beide Richtungen, jetzt 10 s nach oben und 60 s nach unten. In der Sache vertretbar (die Sperre prüft nur nach oben), aber der Bericht sagt „keine Erwartung wurde geändert“. In den Bericht aufnehmen mit Grund, oder zurück auf 10 s | Vergleich alt gegen neu |
| N4 | sollte, für AP6 | `packages/core/src/ports/project-store.ts:100`, `packages/store/src/problems.ts:48` | `unexpected` trägt den rohen Fehler, auch in `ProjectEntry.problem` der Liste; ebenso `migration-failed` bei `failed-step`. Als JSON ist er leer, aber über den Nachrichtenkanal von Electron wandern Meldung und Aufrufliste mit, und die nennt den Ort der Anwendung samt Benutzernamen. AP6 muss Fehler ausdrücklich umsetzen und `cause` nie weiterreichen; ein Test dort | Probe: `JSON.stringify` gibt `"cause":{}`, nach `structuredClone` stehen die Meldung und der Pfad dieses Arbeitsverzeichnisses darin |

## 6. Nicht geprüft

- **Windows und macOS:** nur an Code und Protokollen gelesen, auch die Frist für PowerShell.
- **`pnpm check` und `pnpm test` als Ganzes:** nicht wiederholt, wie abgesprochen. Meine Gegenproben liefen mit den betroffenen Testdateien auf Linux.
- **Linux mit ausgeblendeter Prozesstabelle:** nur gelesen; es gibt keinen Test dafür.
- **Zahlen des Berichts aus Runde 1** (18 Gegenproben, 25 Wiederholungen, die Zeittabellen): nicht nachgeprüft; Rohdaten dazu liegen nicht im Zweig.
- **Der mit zusammengeführte Code von AP3** und ein echter Stromausfall.

---

# Nachtrag: Nachprüfung AP5 Speicher, Runde 2

Abgelegt von der leitenden Sitzung am 22.12.2026, im Wortlaut des Prüf-Agenten (404.819 Tokens insgesamt, drei Durchgänge). Die zwei Abweichungen in den Texten von AP4 gehen in den Auftrag von AP6b.

**Bestanden.** N1 bis N3 sind geschlossen, jede Behebung fällt bei der Gegenprobe auf, und ich habe nichts Neues gefunden. Offen bleibt nur N4 aus Runde 1; das ist ein Hinweis für AP6, kein Mangel an AP5.

Geprüft: `a4dbd3a` im Zweig `ap/v0.1a/05-speicher` (Code zuletzt in `a4e62f3`), nur der eigene Bereich. Modell: Fable 5.2 (`claude-fable-5-2`). Arbeitsverzeichnis `/home/user/engineering-platform/.claude/worktrees/agent-aeeef29ee9cfb7df8`, steht auf `a4dbd3a`, ohne Änderungen.

## 1. Befunde aus Runde 1

| Nr. | Stand | Beleg |
| --- | --- | --- |
| N1 | geschlossen | Probe wiederholt und erweitert: Abbruch an jeder der 45 Stellen von `create` auf leerer Platte (also auch ohne Datenverzeichnis), danach öffnen, schreiben, Kopie, schließen, Stromausfall. In allen 4.707 Zuständen steht das Projekt in der Liste, mit den Dateien wie geschrieben. Bei 7 Abbrüchen fand die zweite Anwendung das Projekt schon vor; das ist der Fall von N1. Der Test `creating a project` › `is safe from a power failure as well if an earlier application has crashed at it` überspringt nichts mehr und verlangt beide Wege (`created again`, `found`). Der Name des Datenverzeichnisses wird gezwungen (`packages/store/src/project-store.ts`, `#forceNames`, auch am Ende von `create`) |
| N2 | geschlossen | Probe wiederholt: Sperre nennt das Hochfahren und die Anwendung nicht, umgekehrt, beide gleich: jeweils `project-in-use`; beide verschieden: geöffnet. Test `whose start of the computer is named by …` (5 Fälle). Für die ausgeblendete Prozesstabelle gibt es jetzt `a Linux that hides the table of processes` (2 Tests, einer mit wirklichem zweitem Prozess); im Protokoll des Laufs 50970432340 unter Linux gelaufen |
| N3 | geschlossen | `packages/store/src/lock.test.ts:92` verlangt wieder weniger als 10 s in beide Richtungen. Der Bericht berichtigt sich oben unter „Runde 2“ und an der alten Stelle |

## 2. Gegenproben

Jede einzeln, danach `git checkout -- .`.

| Befund | Was ich verändert habe | Ergebnis |
| --- | --- | --- |
| N1 | `open` zwingt die Namen nicht | der Test zu `creating a project` scheitert |
| N1 | Der Ordner über dem Datenverzeichnis wird nicht gezwungen | derselbe Test scheitert |
| N2 | Sperre gilt als verwaist, sobald die Kennungen abweichen, auch wenn eine fehlt | 3 Tests scheitern |
| N2 | Verwaist, wenn nur die Sperre ein Hochfahren nennt | 2 Tests scheitern |
| N2 | Bei ausgeblendeter Tabelle gilt ein laufender Prozess als beendet | 2 Tests scheitern |

## 3. Neue Fehler durch die Runde

- **Tests:** Keiner entfernt, keiner gelockert. Die eigenen Commits der Runde ändern nur `interruption.test.ts`, `lock.test.ts`, `lock.ts`, `processes.ts`, `project-store.ts` und den Bericht. Die eine entfernte Erwartung (`filesAfter … toEqual(oldFiles)`) ist durch eine schärfere ersetzt (Liste und Dateien nach dem Schreiben). In `packages/store/src` sind es 3 Tests und 8 Erwartungen mehr.
- **`packages/testing/src/index.ts`:** Nach dem Zusammenschluss fehlt kein Name; alle Exporte von AP5 und alle des Stufen-Zweigs sind da (19 Namen aus 12 Dateien).
- **`tools/checks/imports.test.ts`:** Die Änderung kommt aus AP4 (`45b7b15`), nicht aus AP5.
- **Zeit beim Öffnen:** Drei Aufrufe zum Zwingen mehr je Öffnen. Im Lauf 50970432340 unter Windows: kleines Projekt, erneut am Tag, 40 ms (50, 63, 40, 29, 24) gegen 32 ms im Lauf davor; großes Projekt 454 ms gegen 470 ms. Die Aussage „geht in der Schwankung unter“ ist vertretbar; beim kleinen Projekt unter Windows sind es wohl rund 10 ms. Alles liegt weit unter 1 s. Der Bericht vergleicht mit dem Lauf 50969648120, nicht mit dem letzten.
- **Neue Stelle im Code:** `createSystemProcesses` nimmt das Lesen der Tabelle als Angabe, nur für Tests; der Einstieg von `store` gibt es nicht heraus.

## 4. Die zwei Abweichungen in den Texten von AP4

Beide stimmen: `packages/testing/src/text-refs.ts:134` nennt als Beispiel `2026-12-22T080000Z-migration`, der Speicher schreibt `2026-12-22T08-00-00Z-migration`; und der Text zu `error.store.migration-failed` (`packages/texts/src/errors.ts:166`) nennt die Kopie nicht, obwohl `06-speicher.md`, Abschnitt 6, den Ort der Sicherungskopie verlangt.

## 5. Nicht geprüft

- `pnpm check` und `pnpm test` als Ganzes, wie abgesprochen; meine Gegenproben liefen mit den betroffenen Testdateien auf Linux.
- Windows und macOS nur an den Protokollen des Laufs 50970432340 gelesen (Linux 1594, macOS 1588, Windows 1588 bestanden).
- Der Code von AP4 außerhalb der zwei genannten Stellen.

---

# Nachtrag: Nachprüfung AP5 Speicher, Commit e2ce8f0

Abgelegt von der leitenden Sitzung am 22.12.2026, im Wortlaut des Prüf-Agenten (413.642 Tokens insgesamt, vier Durchgänge). Der Commit kam nach der Nachprüfung der Runde 2 dazu, mit Erlaubnis der Leitung.

**Bestanden.** Die Änderung stimmt, sie kann weder `list()` noch `open` stören, und die Uhr des Speichers ist unverändert. Geprüft auf `263139b` mit Fable 5.2 (`claude-fable-5-2`); Arbeitsverzeichnis `/home/user/engineering-platform/.claude/worktrees/agent-aeeef29ee9cfb7df8`, ohne Änderungen.

1. **Wo gefangen wird:** `#lastOpened` wird nur an einer Stelle gerufen, `packages/store/src/project-store.ts:103`, und dort in `ifPossible`, das seit Runde 1 jeden Fehler fängt. Wirft `inSeconds` (bei `"yesterday"` und der leeren Zeichenkette), fehlt `lastOpened` im Eintrag, mehr nicht. Ein gültiger Zeitpunkt in anderer Form (Millisekunden, Abstand zur Weltzeit, 30. Februar) wirft nicht; er fällt durch den Vergleich `inSeconds(time) === time` heraus.
2. **Probe auf beiden Platten** mit `{"lastOpened":"yesterday"}`, `"2026-12-22T08:00:00.123Z"`, `42`, `""`, dazu `"2026-12-22T09:00:00+01:00"`, `null` und `[]`: jedes Mal steht das Projekt ohne `problem` und mit 18 Objekten in der Liste, `lastOpened` fehlt, `open` gelingt und schreibt danach wieder einen gültigen Zeitpunkt. `open` liest die Datei gar nicht, es schreibt sie nur.
3. **Gegenproben**, jede einzeln und zurückgesetzt: `lastOpened` wieder ungeprüft weitergegeben: 8 Tests scheitern (4 Werte auf beiden Platten). Das Fangen an Zeile 103 entfernt: 4 Tests scheitern. Die Uhr unverändert übernommen: die 4 Tests `understands a clock that tells the time …` scheitern.
4. **Uhr:** `{ now: () => inSeconds(options.clock.now()) }` tut dasselbe wie vorher; die 4 Tests dazu bestehen unverändert auf beiden Platten.
5. **`packages/testing/src/index.ts`:** Nach dem Zusammenschluss mit AP6a fehlt kein Name; 29 Namen vorher im Zweig, 23 im Stufen-Zweig, 33 jetzt, alle beider Seiten enthalten.

Ein Hinweis, kein Mangel: Ein gültiger Zeitpunkt in anderer Genauigkeit wird weggelassen, nicht auf Sekunden gebracht. Das trifft nur Dateien, die jemand von Hand geändert hat; der Speicher schreibt selbst immer Sekunden.

Nicht geprüft: `pnpm check` und `pnpm test` als Ganzes (laufen im Prüfstand), Windows und macOS (nur der grüne Lauf 50973628560 laut Leitung), der Code von AP6a.
