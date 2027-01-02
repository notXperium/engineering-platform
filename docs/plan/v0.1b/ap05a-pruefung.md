# Prüfung AP5a Platte: das Paket `artifacts`

| | |
| --- | --- |
| Geprüfter Commit | `0b2b4be` (Code zuletzt `5ef4efc`) im Zweig `ap/v0.1b/05a-platte` |
| Verglichen mit | `stufe-v0.1b` bei `5707000` (40 Dateien: 32 neu, 8 geändert, keine gelöscht) |
| Modell | Fable 5.2 |
| Eigene Läufe (01.01.2027, UTC) | `pnpm check` sauber (bis 20:53:18); `vitest run packages/artifacts packages/testing/src/memory-files.test.ts packages/store/src/move.test.ts`: 12 Dateien, 621 Tests bestanden (20:55:34 bis 20:55:54); 25 Gegenproben (21:01 bis 21:08). Keine vollen Läufe |
| Ablage | Skripte und Protokolle: `/tmp/claude-0/s/217207265439/scratchpad/ap05a-pruefung/notes/` (`mutations.txt`, `mut-M*.log`, `watch-chain*.mjs`, `folders-cost.mjs`, `check.log`, `tests-1.log`) |

## 1. Urteil

**Bestanden mit Auflagen.** Die Architektur ist eingehalten, die Abnahmepunkte 1 bis 7 sind auf Linux, Mac und Windows belegt (Lauf 53191669930, je System dieselbe Zahl Tests), und 21 von 25 Gegenproben scheitern wie erwartet. Auflagen: Die Leitung zieht die Architektur zur Kennung unter Windows und zur leeren Platzhalter-Datei nach (Befund 1); dazu acht „sollte“, davon zwei, die ich vor AP6a beheben ließe (Befunde 2 und 3).

## 2. Abnahmepunkte und Umfang

Protokollzeilen: `scratchpad/ci/ap05a-i4-linux.txt` / `-win.txt` / `-mac.txt`.

| Nr. | Urteil | Test, der es belegt | Bemerkung |
| --- | --- | --- | --- |
| 1 | erfüllt | `work-files.test.ts`: 90 Tests aus `files-contract.ts` (Zeilen 1729 / 1856 / 1662) | `files-contract.ts` und `memory-files.ts` stehen nicht im Diff. Kein `skipIf`, `runIf`, `.skip` in den neuen Tests |
| 2 | erfüllt | `identifier.test.ts` (23 Tests; 1320 / 1428 / 1278), `project-watch.test.ts` (13; 1254 / 1384 / 1242), `files-speed.test.ts` | Derselbe Hash am neuen Pfad: `files-speed.test.ts:125`. Gemeldet nach 201,9 / 208,6 / 241,8 ms (Grenze 1.000) |
| 3 | erfüllt | `apps/desktop/e2e/files-speed.test.ts` (2689 / 2790 / 2617) | Mit `holdAgainstLimits` (darin `limitHere`), `speedOf`, `comparison.write()` |
| 4 | erfüllt | `reading.test.ts:63` (0, 250, 499 ms ohne, 501 ms mit Hash), `:88` (drei Fälle) | Uhr des Tests. Gegenprobe M20 scheitert |
| 5 | erfüllt | Testreihe „never shows %s“ (29 Fälle für 27 Zeilen), `left-out.test.ts` | Der Zufallstest liest die Zeilen aus `06-speicher.md` selbst. M02, M12 scheitern |
| 6 | erfüllt | `interruption.test.ts` (19; 1194 / 1310 / 1182) | 46 Schritte, je einmal und ab da; viermal `SIGKILL`; Wettlauf. M01, M05, M06, M21 scheitern |
| 7 | erfüllt | `folder-watch.test.ts:39` und `:50` (7; 1545 / 1669 / 1495) | Fehlt die Binärdatei, scheitern beide |
| Umfang 1, 2, 4 bis 7, 9, 11 | erfüllt | Testreihe; `reading.test.ts`, `project-watch.test.ts:108` (Ausschnitt gleich Ganzes, 40 Runden) | Einstieg: nur `createWorkFiles` und `WorkFilesOptions` |
| Umfang 3 | erfüllt, ein Teil ohne Test | `reading.test.ts:145` und `:157` (M11, M14 scheitern) | „Atomar“ stimmt im Code (`files-index.ts:118`), kein Test merkt das Gegenteil: Befund 3 |
| Umfang 8, 10 | erfüllt, mit Abweichung | `identifier.test.ts` (M03, M04 scheitern) | Windows: nur die Nummer; Befund 1 |
| Umfang 12, 13 | erfüllt | `move.test.ts:702`; Diff von `reconcile-speed.test.ts` | Siehe Frage 11 |

**System-Stellen, gezählt:** drei `describeOn` in `systems.test.ts` (Windows: gehaltene Datei, 1608; Mac: exFAT-Abbild, 1440; Linux: „watchman“, 1488), alle im Bericht genannt. In der unveränderten Testreihe zwei Stellen mit Gegenstück: Zwillinge (`files-contract.ts:353`; Mac und Windows halten nur eine Datei, erwartet wird dann „keine Zwillinge“) und Verknüpfungen unter Windows ohne Sonderrecht (`:385`, `:597`). Ob der Windows-Lauf die Verknüpfung anlegen durfte, zeigt das Protokoll nicht; Ordner-Verknüpfungen prüft `reading.test.ts:313` dort sicher.

## 3. Gegenproben (je einzeln, `vitest run packages/artifacts`, 202 Tests; danach zurückgesetzt)

| Punkt | Was ich im Code verändert habe | Ergebnis |
| --- | --- | --- |
| 6 | M01 Umbenennen, das ersetzt; M05 Hilfsdatei bleibt nach Abbruch; M06 Hilfsname bleibt nach dem Platzieren; M21 kein Abbruch mitten in einer Datei | 6 / 7 / 2 / 1 Tests scheitern |
| 5 | M02 `ehthumbs.db` durchgelassen; M12 Auswahl ohne Ausnahmeliste | 3 / 2 scheitern |
| 2, U8, U10 | M03 Kennung ohne Anlegezeit (Linux); M04 `from` immer leer; M16 Kennung schon im Zeitschritt | 6 / 3 / 1 scheitern (M16 nur am gestellten Fall, `identifier.test.ts:273`; auf dieser Platte kommt keine Kennung doppelt vor) |
| 4, U3 | M20 Ruhezeit 0; M11 Hash gilt trotz anderer Änderungszeit; M14 `first` vergessen | 6 / 3 / 6 scheitern |
| U2, U6, U7 | M10 Zwillinge nicht markiert; M15 andere Großschreibung am Ziel nicht geprüft; M18 in sich selbst; M08 Stück über 512 KiB; M22 Kennzeichen ohne Zeit | 2 / 1 / 1 / 1 / 1 scheitern |
| Frage 7, 8, 10 | M24 Platzhalter beim Start auch beschrieben gelöscht; M23 ohne Vergleich der Ordnerzeiten; M09 Text des Systems im Fehler | 1 / 1 / 1 scheitern |
| U12 | In `store/src/move.ts:90` die Umwandlung des ersten Namens entfernt | 1 scheitert („in two“), 47 bestehen |
| U3 | **M13** Index direkt an seinen Platz geschrieben, ohne Nebendatei und ohne Zwingen | **kein Test scheitert** |
| 4 | **M07** Nummer der Datei nach dem Hashen nicht verglichen (`reading.ts:217`) | **kein Test scheitert** |
| 6 | **M17** Ordner nach `move` nicht auf die Platte gezwungen (`work-files.ts:300`) | **kein Test scheitert** |
| 2 | **M19** `O_NOFOLLOW` entfernt (`node-disk.ts:11`) | **kein Test scheitert** |

## 4. Befunde

| Nr. | Stufe | Ort | Befund | Beleg |
| --- | --- | --- | --- | --- |
| 1 | muss (Leitung, mit dem Zusammenführen) | `packages/artifacts/src/identifier.ts:43`; `moving.ts:50`; `docs/architecture/01-datenschema.md`, Abschnitt 10; `06-speicher.md`, „Atomar je Datei“ | Code und Architektur widersprechen sich, bis die Sätze eingetragen sind: Kennung unter Windows ohne Anlegezeit; eine zweite Datei, die die Anwendung endgültig löscht. Der Grund trägt: Windows vererbt die Anlegezeit. Die zwei vorgeschlagenen Sätze stimmen nicht ganz (Befund 6) | `ap05a-i4-win.txt:1420`, `:1423` („the moment it was made changes“); Linux und Mac „stays“ |
| 2 | sollte (vor AP6a) | `project-watch.ts:77` (`#then`), `:159` (Aufruf des Zuhörers); `work-files.ts:337` | Wirft der Zuhörer einmal, bleibt die Kette abgelehnt: Die Überwachung meldet nie wieder etwas, `isRunning` bleibt `true`, und `close()` liefert ein abgelehntes Versprechen, entgegen dem Port („no function … gives a promise that is rejected“). Mit der echten Uhr endet der Prozess | `notes/watch-chain.mjs`: drei Änderungen, eine Meldung, „close() rejected“; `notes/watch-chain-real.mjs`: Node endet mit Ausgang 1 |
| 3 | sollte (vor AP6a) | `files-index.ts:118`; `files-index.test.ts:57` | Umfang 3 und Regel 5 verlangen atomares Schreiben. Der Code tut es; der Test „is written beside the old one first“ prüft nur, dass kein Rest liegen bleibt. Ein Abbruch je Schritt wie bei `interruption.test.ts` fehlt | Gegenprobe M13 |
| 4 | sollte | `reading.ts:217`; `work-files.ts:300`; `node-disk.ts:11` | Drei Schutzstellen ohne Test. Der Bericht sagt in Abschnitt 10 „Geprüft ist, dass gezwungen wird“: Das gilt für Kopien (Schrittliste `interruption.test.ts:156`), nicht für `move` | Gegenproben M07, M17, M19 |
| 5 | sollte | `docs/plan/v0.1b/ap05a-bericht.md:28` | „jeder der 47 Schritte“: Es sind 46 | `ap05a-i4-linux.txt:1186`, `-win.txt:1305`, `-mac.txt:1177`; `ap05a-messwerte.md:66` |
| 6 | sollte | `ap05a-bericht.md:83` und `:102` | Satz zur Kennung: Unter Windows fehlt sie nur, wenn die oberen 16 Bit null sind, also nicht sicher auf Netzlaufwerken (so steht es in Abschnitt 4 des Berichts selbst). Unter Linux gilt eine Liste erlaubter Dateisysteme (`identifier.ts:22`), alles andere hat keine. Die 20 ms gelten nicht, wenn die Kennung an diesem Pfad schon bekannt war (`identifier.ts:40`). Satz zur leeren Datei: Sie hält auch für Dateien den Platz, wo es keine zweiten Namen gibt, auf jedem System, und bleibt dort nach einem Absturz liegen | Code gelesen; `interruption.test.ts:396` |
| 7 | sollte (Auftrag AP6a) | `core/src/ports/work-files.ts:257`; `places.ts:81`; `reading.test.ts:361` | `move` nennt den entstandenen Pfad nicht, der Adapter benutzt aber einen vorhandenen Ordner in anderer Großschreibung. Der Dienst trüge den verlangten Pfad ein. Entscheiden: Port gibt die Pfade zurück, oder der Dienst gleicht vorher ab | Port gelesen; Test erwartet `files/Parts/b.step` für `files/PARTS/b.step` |
| 8 | sollte (Auftrag AP6a und AP6b) | `reading.ts:153`; `work-files.ts:124`; `copying.ts:158` | Zwei Dinge fehlen bei „bekannte Grenzen“: (a) Je Projekt darf es nur einen geöffneten `WorkFolder` geben; das erste Lesen eines zweiten löscht die laufenden Hilfsdateien des ersten. (b) Eine Kopie verliert unter Windows auch das Kennzeichen „aus dem Netz“ (`Zone.Identifier`), nicht nur am Mac | Code gelesen: `inWork` gehört zur Instanz; kopiert wird nur der Inhalt |
| 9 | sollte (klein) | `paths.ts:10`, `left-out.ts:36`, `files-index.ts:11`, `project-watch.ts:16`; `identifier.test.ts:173`, `files-speed.test.ts:63`; `systems.test.ts:65` | `.platform` und `.platform-part` stehen je zweimal im Paket; `tools/checks/app-name.test.ts` sucht nur „Platform“ groß. Zwei Tests warten eine feste Zeit (25 und 600 ms, als Untergrenze, nicht wackelig). Am Mac dauert der Test mit dem Abbild 18,2 s, „tells enough“ 6,4 s | `ap05a-i4-mac.txt:1440`, `:1242` |

## 5. Antworten auf die 15 Fragen

1. Siehe Abschnitt 2. Alle zehn Testdateien des Pakets haben auf drei Systemen dieselbe Zahl Tests (19, 19, 13, 23, 3, 1, 7, 10, 17, 90).
2. `packages/testing`: nur `files-on-disk.ts` neu (Ort auf der Platte, Uhr, Warten auf die Überwachung) und eine Zeile `exports`. Keine Erwartung berührt.
3. `pnpm-workspace.yaml`: drei Zeilen, ein Eintrag mit Kommentar. Das Paket hat ein Skript `install` (`node scripts/build-from-source.js`); mit `false` läuft es nie, mit `strictDepBuilds` bräche die Installation ohne Eintrag ab. `pnpm-lock.yaml`: 153 Zeilen, nur Zugänge: `@parcel/watcher` 2.6.0, zwölf Binärpakete, `node-addon-api`, die zwei Verweise der Pakete.
4. Eingebunden: `@platform/core/model`, `@platform/core/ports`, `node:*`, `@parcel/watcher` nur in `folder-watch.ts` (mit Test). Außer Tests bindet niemand `artifacts` ein; `apps/desktop` nur für die Messung.
5. Hält auf drei Systemen, belegt in den Protokollen: je 23 Tests, darunter 800 Dateien (Nummern neu vergeben: Linux 600-mal, Mac und Windows nie). „Unbekannt“: Linux außerhalb von ext2 bis ext4, xfs, btrfs, f2fs, zfs, tmpfs, ohne Anlegezeit, und 20 ms nach dem Anlegen; Mac zusätzlich außerhalb des Dateisystems von `/`; Windows, wenn die oberen 16 Bit null sind. Nur am gestellten Fall geprüft: FAT und Netz unter Linux. Ungeprüft: FAT, exFAT, ReFS, Netz unter Windows.
6. `from`: drei Tests ohne Ausnahme je System (`identifier.test.ts:186`), dazu exFAT am Mac ohne Kennungen (`systems.test.ts:91`). Entspricht Abschnitt 10 und Lage (f).
7. Kopieren und Bewegen: richtig. Platzhalter unter Windows: richtig und eng gefasst. Lücken: zwischen Prüfen („leer?“) und Umbenennen geht verloren, was jemand hineinschreibt oder an die Stelle setzt (der Bericht nennt nur das Schreiben); nach einem gescheiterten Umbenennen kann eine fremde leere Datei am Namen gelöscht werden. Beim Öffnen wird nur entfernt: Dateien mit der Endung `.platform-part` und leere Dateien, die ein zweiter Name einer Markierung sind. Hilfsname: feste Länge (UUID). Name der Anwendung: Befund 9.
8. Eigene Schnittstelle: ja. Ordnerzeiten: richtig; ein `lstat` je bekanntem Ordner und Hinweis, hier gemessen 0,4 ms bei 41 Ordnern, 3,6 ms bei 401, 19 ms bei 2.001 (`notes/folders-cost.mjs`). Feste Wartezeiten: Befund 9; sonst warten die Tests auf das Erwartete.
9. Nach der Architektur. Zeit in der Zukunft und unlesbare Ordner gehen über den Wortlaut hinaus und sind vertretbar.
10. Kein Pfad des Rechners gefunden; Fehler tragen nur den Code des Systems oder den Namen der Fehlerart (`problems.ts:33`).
11. `move.test.ts`: nur der eine Fall, kein Code in `store` geändert. `reconcile-speed.test.ts`: nur zwei Grenzen und der Kommentar. Regel: `ap05a-i1-mac.txt` enthält keine Zeile `[speed]` (der Lauf endete vorher an `app-name.test.ts`). `ap05a-i4-mac.txt`: 28,7 und 27,9 ms; 105,9 und 105,6 ms. Der langsamste Median bleibt 48,6 und 165,9 ms (Mac, AP4b): das Doppelte ist 97,2 und 331,8. 100 passt knapp; 400 liegt 21 % über der Regel, steht aber so im Auftrag und in `05-teststrategie.md`.
12. Ja. Die Werte stimmen: 62,4 / 62,0 / 137,4 ms (beim Öffnen), 201,9 / 241,8 / 208,6 ms.
13. Der Adapter hat an allen fünf Stellen recht oder folgt dem Wortlaut des Ports. Keine hindert das Zusammenführen. Die Stellen 1 bis 3 müssen im Ersatz stehen, bevor Tests des Dienstes sich auf ihn stützen.
14. Abschnitt 3: unbemerkt bleiben M07, M13, M17, M19.
15. Keine Datei außerhalb von Abschnitt 4 des Auftrags. Zwei bestehende Testdateien geändert, beide bestellt. Nichts gelöscht, übersprungen oder gelockert. Sätze für die Architektur: Befund 6. Bei den Grenzen fehlen die Befunde 2 und 8.

## 6. Aussagen des Berichts, nachgeprüft

| Aussage | Stimmt? | Wie geprüft |
| --- | --- | --- |
| 90 Tests der Testreihe, 194 Dateien und 6.441 Tests auf Linux | ja | `ap05a-i4-linux.txt:1729`, `:1762`; Windows 6.410, Mac 6.430 |
| Jede der 27 Zeilen 123- bis 368-mal, 3.124 Namen außerhalb | ja | eigener Lauf, `notes/mut-M07.log` |
| 40 Gegenproben | ja, als Zahl der Zeilen | `ap05a-messwerte.md`, Abschnitt 4; nicht einzeln wiederholt |
| `pnpm test` 263 s, `pnpm test:app` 1.276 s und 1.285 s, ohne Warten | ja | `/tmp/platform-full-runs.jsonl` |
| Mac rot nur an `graph-speed.test.ts`, 51,2 statt 50,5 ms | ja | `ap05a-i4-mac.txt:2811`; nichts in `apps/desktop/src`, `ui`, `host` geändert |
| 47 Schritte | nein, 46 | Befund 5 |

## 7. Nicht geprüft

- Mac und Windows nur über die Protokolle. Alles hinter `isWindows` (`moving.ts:122`, `:142`; `node-disk.ts:32`) lässt sich auf Linux nicht verändern und prüfen; belegt ist es durch die grünen Windows-Tests und die roten davor (`ap05a-i2-win.txt:1866`, `ap05a-i3-win.txt:1807`).
- Der Lauf 53197588604 auf `0b2b4be`; volle Läufe (`pnpm test`, `pnpm test:app`); die gebaute Anwendung (sie lädt das Paket nicht).
- Ob `pnpm install` ohne den Eintrag wirklich abbricht: nicht ausgeführt, um die geschützte Datei nicht anzufassen.
- Echte Netzlaufwerke, ReFS, FAT, Stromausfall, Dateien über 20 MB: wie im Bericht.
- Die eigene Kopie: Das Werkzeug ließ keinen Arbeitsordner unter `scratchpad/ap05a-pruefung/` zu; geprüft wurde im eigenen Arbeitsverzeichnis des Agenten, das wieder auf `2abfd9b` steht und sauber ist.

## Nachprüfung, Runde 1 (01.01.2027)

| | |
| --- | --- |
| Geprüfter Commit | `458c597` (Code `e538f6f`) im Zweig `ap/v0.1b/05a-platte`, gegen den geprüften Stand `0b2b4be` |
| Umfang | 19 Dateien in `packages/artifacts/src/`, Bericht, Messwerte; nichts sonst |
| Modell | Fable 5.2 |
| Eigene Läufe (01.01.2027, UTC) | `pnpm check` sauber (22:37:55); `vitest run packages/artifacts`: 10 Dateien, 214 Tests bestanden (22:38:17 bis 22:38:28); 12 Gegenproben (bis 22:41:08); drei eigene Fälle (bis 22:41:51) |
| Ablage | `/tmp/claude-0/s/217207265439/scratchpad/ap05a-pruefung/notes/`: `mutations-r1.txt`, `r1-mut-*.log`, `watch-chain*.mjs`, `watch-mark-link.mjs`, `check-r1.log`, `tests-r1.log`, `libuv-fs.c` |

### 1. Urteil

**Bestanden mit einer Auflage.** K1 bis K7 sind erledigt wie berichtet, meine vier Gegenproben scheitern jetzt, und die zwei Fälle zum Zuhörer enden ohne Ablehnung. Ein neuer Fehler aus K1 sollte vor dem Zusammenführen behoben werden: Die Hilfsdatei der Überwachung wird durch eine symbolische Verknüpfung hindurch geschrieben (Befund 1).

### 2. Die acht Fragen

| Nr. | Urteil | Beleg |
| --- | --- | --- |
| 1 K1, Ursache und Zahlen | stimmt | Quelltext der Bibliothek, `src/windows/WindowsBackend.cc:263`: `subscribe` stellt den ersten `ReadDirectoryChangesW` nur mit `QueueUserAPC` in einen anderen Faden und kehrt zurück. Zahlen: `ap05a-count-win.txt:1595` (3 von 200), `:1697` (196), `:1744` und `:1845` (0 mit Markierung); Mac `ap05a-count-mac.txt:1346` bis `:1355` und Linux `ap05a-count-linux.txt:1350` bis `:1362` je 0. Die Werte 1 und 180 stammen aus dem Lauf 53199868568; dessen Protokoll liegt mir nicht vor, sie stehen nur in `ap05a-messwerte.md`, Abschnitt 8. Verpasst 1 + 3 + 180 + 196 = 380, alle beim zweiten Schreiben gehört |
| 1 K1, Lösung | richtig, bis auf Befund 1 | `folder-watch.ts:66`. Der Test aus K1 (`folder-watch.test.ts:51`) steht nicht im Diff. Gegenproben N01, N03, N04, N08 scheitern. Die Hilfsdatei liegt im Projektordner, nie unter `files/`, erscheint also in keinem Lesen; die Sicherungen von `store` nehmen nur `.platform`; die Endung steht in der Ausnahmeliste. Sie bleibt liegen, wenn die Anwendung zwischen Schreiben und Löschen endet oder das Löschen scheitert; der nächste Start der Überwachung nimmt sie weg, das erste Lesen nicht (es räumt nur unter `files/`) |
| 1 K1, 10 s | stimmt, vertretbar mit Hinweis | Selbst gemessen: `isRunning` falsch nach 10.020 ms (`watch-mark-link.mjs`). `watch()` wartet so lange; `close()` wartet nur, wenn es in diese Zeit fällt (`project-watch.ts:79`, eine Reihe). Für AP6a: Der Dienst darf das erste Lesen nicht hinter `watch()` stellen (Befund 3) |
| 2 K2 | erledigt | `watch-chain.mjs`: drei Änderungen, drei Meldungen, keine Ablehnung, „close: ok“. `watch-chain-real.mjs`: Prozess lebt nach 2 s, Ausgang 0. Gegenprobe N06 (Zuhörer ungeschützt): 2 Tests scheitern |
| 3 K3, K4 | erledigt | M07: 1 Test scheitert (`reading.test.ts:144`). M13: 4 („keeping the memory“). M17: 1 („the names of everything … are forced“). M19: 1 (`systems.test.ts`, nur Linux und Mac, mit Grund) |
| 4 K5 | zwei Sätze stimmen, drei brauchen einen Zusatz | Abschnitt 3 |
| 5 K6 | erledigt | `'.platform'` und `'.platform-part'` stehen nur noch in `names.ts:7` und `:14`; `PLACE_MARK` und `WATCH_MARK` sind daraus gebildet. Die Ausnahmeliste nimmt die Endung von dort (`left-out.ts:44`) |
| 6 K7, Windows | erledigt | Test „a file that came out of the network“ lief und bestand unter Windows: `ap05a-count-win.txt:1470` bis `:1473` (Lauf auf `274f47c`; das Protokoll des Laufs auf `e538f6f` liegt mir nicht vor). Ohne Nebenströme oder bei einem Fehler: `copying.ts:171` schluckt jeden Fehler des Systems, es wird ohne Kennzeichen weiterkopiert (Gegenprobe N05 scheitert, also geprüft). Das geschieht still |
| 6 K7, Mac | richtig beschrieben, Beleg schwach | Zeilen `[mac copy]` in `ap05a-count-mac.txt:1358` bis `:1368`. Der Versuch zeigt nicht, dass das Kennzeichen am Original stand (der Bericht sagt es selbst). Unabhängig nachgelesen: libuv kopiert am Mac nur den Inhalt und kennt dort kein Klonen (`libuv-fs.c:1355` bis `:1376`, `ENOSYS`). Die Möglichkeiten A bis D sind richtig beschrieben |
| 7 Sonst | sauber | Nichts außerhalb von `packages/artifacts/src/` und den zwei Berichtsdateien. Testreihe unberührt. Ein bestehender Test geändert (`interruption.test.ts:156`: neuer Schritt `copyOrigin`, 48 Schritte; im Bericht genannt). Nichts gelöscht oder übersprungen. Zählschleife und Versuch sind aus dem Zweig (keine Fundstelle für „late start“, „mac copy“). Bei den Grenzen fehlen die Befunde 1 und 2 |
| 8 Gesamt | ein Punkt hindert | Befund 1. Alles andere ist „sollte“ |

### 3. Sätze für die Architektur (K5)

| Satz | Stimmt? | Richtiger Wortlaut, wo nötig |
| --- | --- | --- |
| Kennung (`ap05a-bericht.md:85`) | fast | Zwei Stellen genauer: „… Sie fehlt, wenn das System keine Anlegezeit oder die Art des Dateisystems nicht nennt, unter Linux außerhalb von ext2 bis ext4, xfs, btrfs, f2fs, zfs und tmpfs, am Mac auf einem Dateisystem anderer Art als der des Startlaufwerks (APFS), und in den ersten 20 ms …“ (`identifier.ts:46` bis `:60`: verglichen wird die Art, ein zweites APFS-Laufwerk hat Kennungen) |
| Leere Datei (`:104`) | fast | „… entfernt das nächste Öffnen sie nur, wenn sie der zweite Name ihrer Markierung **und noch leer** ist (`*.place.platform-part`); die Markierung selbst entfernt es immer. …“ (`moving.ts:100` bis `:111`) |
| „fertig“ bei Zeit in der Zukunft (`:112`) | ja | – |
| Überwachung (`:218`) | erster Satz ja, zweiter ergänzen | Dazu: „Meldet sie 10 Sekunden lang nichts, oder kann die Anwendung die Datei dort nicht anlegen, gilt die Überwachung als nicht möglich.“ Statt „Der Dienst beginnt deshalb mit der Überwachung und liest danach zum ersten Mal“ besser: „Der Dienst liest sofort und, sobald die Überwachung begonnen hat, noch einmal.“ Sonst wartet der erste Abgleich auf einem stummen Laufwerk 10 s (Befund 3) |
| `Zone.Identifier` (`:219`) | ergänzen | „Unter Windows behält die Kopie das Kennzeichen ‚aus dem Netz geladen‘ (`Zone.Identifier`), wo das Dateisystem am Ziel es tragen kann; lässt es sich nicht übertragen, wird trotzdem kopiert. Am Mac nicht.“ |

In „Atomar je Datei“ steht, die Hilfsdatei sei die einzige Datei, die die Anwendung endgültig löscht. Es sind jetzt drei Arten: Hilfsdateien der Kopien, Platzhalter mit Markierung, die Hilfsdatei der Überwachung.

### 4. Befunde

| Nr. | Stufe | Ort | Befund | Beleg |
| --- | --- | --- | --- | --- |
| 1 | muss (klein) | `packages/artifacts/src/node-disk.ts:85` (`change`), `folder-watch.ts:90` | Liegt im Projektordner eine symbolische Verknüpfung mit dem Namen `.watch.platform-part`, schreibt der Start der Überwachung „x“ in die Datei, auf die sie zeigt, auch außerhalb des Projekts, bis zu 10 s lang alle 50 ms; danach läuft keine Überwachung. Das Paket folgt sonst nirgends einer Verknüpfung (K4 hat gerade das geprüft). Ein Projekt aus fremder Hand kann so eine Verknüpfung mitbringen, spätestens mit v0.1c über Git. Verlangt: die Hilfsdatei anlegen und ändern, ohne einer Verknüpfung zu folgen; liegt dort etwas anderes als eine eigene gewöhnliche Datei, gilt die Überwachung als nicht möglich. Mit Test | `notes/watch-mark-link.mjs`: „file elsewhere now: "x"“, `isRunning false after 10020 ms` |
| 2 | sollte | `folder-watch.ts:90`, `:97`; `ap05a-bericht.md`, „Bekannte Grenzen“ | Nicht genannt: Ein Ordner mit dem Namen der Hilfsdatei oder ein Projektordner, in den die Anwendung nicht schreiben darf, schaltet die Überwachung ab (vorher lief sie dort). Eine liegengebliebene Hilfsdatei nimmt erst der nächste Start der Überwachung weg. Das Kennzeichen aus dem Netz geht bei einem Fehler still verloren | derselbe Lauf: Ordner, `isRunning false after 1 ms`, Ordner bleibt; Code gelesen |
| 3 | sollte (Auftrag AP6a) | `ap05a-bericht.md`, „Folge für AP6a“ | „Zuerst überwachen, dann zum ersten Mal lesen“ stellt den ersten Abgleich hinter bis zu 10 s (stummes Laufwerk) und am Mac hinter rund 70 ms. Ebenso sicher und ohne Warten: sofort lesen, Überwachung starten, nach ihrem Start noch einmal lesen | Startzeiten `ap05a-count-mac.txt:1352` (Median 68,8 ms); eigener Lauf 10.020 ms |
| 4 | sollte (klein) | `project-watch.ts:80` | Die zweite Sicherung (die Kette fängt jeden Fehler ab) hat keinen Test: Gegenprobe N02 bleibt grün, weil `#tellListener` (`:167`) den Zuhörer schon abfängt | `notes/mutations-r1.txt` |

### 5. Nicht geprüft

- Mac und Windows nur über die Protokolle; der Lauf auf `458c597` und das Protokoll des Laufs 53205605133 auf `e538f6f` lagen mir nicht vor.
- `copyOrigin` selbst (nur Windows) und ein Ziel ohne Nebenströme: auf Linux nicht ausführbar.
- Volle Läufe und die gebaute Anwendung.
- Gearbeitet in einer eigenen Kopie unter `scratchpad/ap05a-pruefung/wt` (mein früheres Arbeitsverzeichnis gab es nicht mehr); sie ist wieder entfernt, das Hauptverzeichnis ist unberührt.

## Nachprüfung, Runde 2 (01.01.2027)

| | |
| --- | --- |
| Geprüfter Commit | `ab784bd` im Zweig `ap/v0.1b/05a-platte` (Code: `ad29400`, `9307b9d`, `ab784bd`), gegen `458c597`; neun Dateien in `packages/artifacts/src/` und der Bericht, nichts sonst |
| Eigene Läufe (01.01.2027, UTC) | `17903a8`: `pnpm check` sauber (23:43:45), 229 Tests bestanden. `9307b9d`: `pnpm check` rot (23:49:21; `systems.test.ts(16,1)`, unbenutzter Import), 229 Tests bestanden. **`ab784bd`: `pnpm check` sauber (23:52:07), `vitest run packages/artifacts` 10 Dateien, 229 Tests bestanden (23:52:18 bis 23:52:27)**; 11 Gegenproben; drei eigene Fälle. Keine vollen Läufe. Skripte und Protokolle: `/tmp/claude-0/s/217207265439/scratchpad/ap05a-pruefung/notes/` (`watch-mark-r2.mjs`, `files-link.mjs`, `mutations-r2.txt`, `mutations-r2c.txt`, `check-r2*.log`, `tests-r2*.log`) |

### 1. Urteil

**Bestanden.** K8 bis K10 sind erledigt, das Loch am Index und das Lesen unter Windows ebenso; auf `ab784bd` hindert von meiner Seite nichts das Zusammenführen, wenn der Lauf bei GitHub dort auf allen drei Systemen grün ist. Es bleiben vier kleine „sollte“ und zwei Sätze für die Architektur (Abschnitt 3), alle ohne Änderung am Code vor dem Zusammenführen.

### 2. Die Fragen

| Nr. | Urteil | Beleg |
| --- | --- | --- |
| 1 K8 | erledigt | `notes/watch-mark-r2.mjs` auf `9307b9d`: Verknüpfung auf eine Datei, ins Leere, auf einen Ordner, zweiter Name einer fremden Datei, Ordner, fremde Datei, fremde Datei mit einem Byte „y“: alles unberührt (Nummer, Änderungszeit, Inhalt), `isRunning` falsch nach 1 bis 51 ms. Wettlauf (Datei zwischen Nachsehen und Öffnen gegen eine Verknüpfung getauscht), je mit und ohne Folgen beim Öffnen wie unter Windows, auch wenn das Ziel genau „x“ enthält: nichts geschrieben. Geschrieben wird nur in die geöffnete, geprüfte Datei (`folder-watch.ts:152`); unter Windows prüft zusätzlich jedes Öffnen (`node-disk.ts:22`). Gegenproben P01, P02, P04, P07 scheitern. **Leere Datei:** vertretbar. Eine leere Datei und eine Datei mit genau „x“ unter diesem Namen gelten als eigene und werden entfernt (nachgestellt). Ist sie der zweite Name einer fremden leeren Datei, verschwindet nur dieser Name. Der Name trägt die Endung, die die Ausnahmeliste der Anwendung gibt |
| 2 Index | richtig und vollständig | `files-index.ts:108`: Jeder Ordner auf dem Weg muss ein echter Ordner sein. Sonst: Lesen liefert still ein leeres Gedächtnis; `remember` antwortet mit `disk-failed`, `ENOTDIR`. Ist `files-index.json` selbst eine Verknüpfung, wird sie auf keinem System gelesen und beim Schreiben ersetzt, ihr Ziel bleibt. Die Tabelle mit acht Zeilen stimmt; ich habe keine weitere Stelle gefunden. Zusätzlich nachgestellt: `files` selbst als Verknüpfung (`notes/files-link.mjs`): nichts gelesen, angelegt oder entfernt |
| 2 Lesen unter Windows (`9307b9d`) | richtige Stelle | Jedes Lesen von Inhalt geht durch `openToRead` (fünf Stellen: `copying.ts:165`, `files-index.ts:131`, `reading.ts:230`, `selecting.ts:98`, `work-files.ts:313`) oder `openToChange` (`folder-watch.ts:159`), beide durch `openItself`. Der Vergleich hält im Wettlauf: Folgt das Öffnen einer Verknüpfung und wird der Name danach zurückgetauscht, unterscheidet sich die Nummer. Ausnahme, unbedenklich: `copyOrigin` liest und schreibt den Nebenstrom über den Namen (`node-disk.ts:106`, `:107`). Der rote Lauf zeigt das Loch wie beschrieben: `ap05ar2-win.txt:1912`, 77 statt 0 |
| 2 Umzug des Tests | nichts verloren | Dieselben vier Erwartungen, jetzt ohne `describeOn`, also auf allen Systemen (`reading.test.ts:391`); Zahl der Tests bleibt 229. Gegenproben Q01 (ohne `O_NOFOLLOW`: 2 Tests) und Q02 (1 Test) scheitern |
| 3 K9, 4 K10 | erledigt | N02 scheitert jetzt: „goes on after a mistake of its own, and tells everything then“ (`project-watch.test.ts:288`). Die drei Grenzen stehen im Bericht; es fehlt noch Befund 1 unten |
| 5 Sonst | sauber | Nur die genannten Dateien. Kein `describeOn`, `skipIf` oder `try` um das Anlegen der Verknüpfungen: Fehlt das Recht, scheitern die Tests. Im Windows-Lauf auf `17903a8` liefen sie: `folder-watch.test.ts` 20 Tests bestanden (`ap05ar2-win.txt:1481`), `files-index.test.ts` 14 Tests, einer rot (`:1634`); dieselben Zahlen wie auf Linux |
| 6 Sätze | einer genauer, einer ergänzen | Abschnitt 3 |

### 3. Die zwei Sätze für die Architektur

- Überwachung: „Liegt unter dem Namen der Hilfsdatei etwas anderes **als eine gewöhnliche Datei, die leer ist oder genau ein ‚x‘ enthält**, rührt die Anwendung es nicht an, und die Überwachung gilt als nicht möglich.“ (`folder-watch.ts:119` bis `:170`)
- Index: Der Satz stimmt. Dazu: „Dasselbe gilt, wenn dort etwas anderes als ein Ordner liegt; `remember` antwortet dann mit einem Fehler. Ist `files-index.json` selbst eine Verknüpfung, wird sie nicht gelesen und beim nächsten Schreiben durch den Index ersetzt; ihr Ziel bleibt unberührt.“

### 4. Befunde (alle „sollte“, klein; die Sätze aus Abschnitt 3 kommen dazu)

| Nr. | Ort | Befund | Beleg |
| --- | --- | --- | --- |
| 1 | `folder-watch.ts:125`, `:148`; Bericht, „Übrig bleibt überall dieselbe Lücke“ | Genannt ist nur der getauschte Ordner. Es gibt eine zweite: Gelöscht wird die Hilfsdatei über ihren Namen, nach dem Nachsehen. Legt ein laufendes Programm in diesen Mikrosekunden eine eigene Datei unter den Namen, wird sie gelöscht | `watch-mark-r2.mjs`, letzte Zeile: „at the mark: none“ |
| 2 | `node-disk.ts:26` bis `:30`; `folder-watch.ts:163` | Der Vergleich der Nummer hat keinen Test, der ohne ihn scheitert: Gegenprobe P03 bleibt grün, der Zweig in `openItself` läuft nur unter Windows. Der Fall „zurückgetauscht“ ist nirgends geprüft | `notes/mutations-r2.txt` |
| 3 | `files-index.ts:128` (Auftrag AP6a) | Ein verknüpftes `.platform` oder `local` erfährt beim Lesen niemand; bei jedem Start wird alles neu gehasht, und beantwortete Rückfragen kommen wieder. Der Dienst sollte den Fehler von `remember` ins Protokoll schreiben | Code gelesen; `files-index.test.ts:72` |
| 4 | `packages/store` (nicht Teil des Pakets) | Ob `store` durch ein verknüpftes `.platform` schreibt, hat niemand geprüft; der Bau-Agent schlägt es vor, ich auch, spätestens vor v0.1c | Bericht, „Runde 2“ |

### 5. Nicht geprüft

Mac und Windows nur über `ap05ar2-win.txt`; die Läufe bei GitHub auf `9307b9d` und `ab784bd` liest die Leitung. Der Windows-Zweig von `openItself` lässt sich auf Linux weder ausführen noch verändern. Die angekündigte Tabelle des Berichts zum Lesen lag noch nicht vor. Die eigene Kopie unter `scratchpad/ap05a-pruefung/wt` ist entfernt, das Hauptverzeichnis unberührt.

## Nachprüfung, letzter Stand (02.01.2027)

Geprüft: `a24b592` (Code `5bf991e`) im Zweig `ap/v0.1b/05a-platte`, gegen `ab784bd`: `node-disk.ts`, zwei Testdateien, der Bericht; nichts sonst.
Eigene Läufe (02.01.2027, UTC): `pnpm check` sauber (00:12:00); `pnpm exec vitest run packages/artifacts`: 10 Dateien, 231 Tests bestanden (00:12:15 bis 00:12:26); zwei Gegenproben (bis 00:12:43). Ablage: `/tmp/claude-0/s/217207265439/scratchpad/ap05a-pruefung/notes/` (`mutations-r3.txt`, `r3-mut-*.log`, `check-r3.log`, `tests-r3.log`).

**Urteil: bestanden.** Nichts hindert das Zusammenführen, wenn der Lauf bei GitHub auf diesem Stand grün ist; den habe ich nicht gesehen. Ein kleines „sollte“ bleibt (Punkt 2).

| Nr. | Frage | Urteil | Beleg |
| --- | --- | --- | --- |
| 1 | Scheitern die neuen Tests ohne den Vergleich? | ja, beide | R01 (`openItself` ohne Vergleich): „is not opened where only the numbers tell it“ scheitert (`reading.test.ts:393`). R02 (Hilfsdatei ohne Vergleich): „writes into nothing that took the place of its file at the last moment“ scheitert (`folder-watch.test.ts:156`). Beide Tests haben keine Bedingung für ein System; der erste ruft den Zweig ohne Schutz des Systems ausdrücklich auf (`noLinks` 0), läuft also überall durch denselben Code wie Windows. Unter Windows brauchen sie das Recht, eine Verknüpfung anzulegen; im Lauf auf `17903a8` hatte der Rechner es |
| 2 | Hat sich am Verhalten etwas geändert? | auf Linux und Mac nichts; unter Windows eine Kleinigkeit | Der Zweig hängt jetzt an `noLinks === 0` statt an `isWindows`: gleichwertig. Aber die ausdrückliche Prüfung „am Platz liegt keine Verknüpfung“ (`!there.isSymbolicLink()`) ist entfallen; geblieben ist nur der Vergleich der Nummern (`node-disk.ts:35`). Auf demselben Laufwerk ist das gleich dicht. Zeigt eine Verknüpfung auf ein **anderes Laufwerk**, zählen die Nummern dort für sich: Trägt das Ziel zufällig dieselbe Nummer wie die Verknüpfung, wird es gelesen. Das ist sehr unwahrscheinlich und betrifft nur die fest benannte Datei `files-index.json` und den Tausch im letzten Augenblick; die Hilfsdatei der Überwachung prüft die Art vorher selbst. **Sollte (klein):** zusätzlich das Laufwerk vergleichen (`dev`) oder die entfallene Prüfung wieder dazunehmen; beides bleibt mit dem neuen Test prüfbar |
| 3 | Stimmt die Tabelle für das Lesen? | ja | Alle neun Zeilen am Code nachgelesen: Inhalt wird nur über `openToRead` (Index, Hashen, Stücke, Original und Hash beim Kopieren, Größe beim Auswählen) und `openToChange` (Hilfsdatei) geöffnet, beide über `openItself`; `.next` und die Markierung des Platzhalters werden nie geöffnet; `Zone.Identifier` wird über den Namen gelesen, nachdem das Original geöffnet ist. Die zweite Restlücke steht jetzt im Bericht. Nicht eigens genannt, aber dieselbe Stelle: die Größe beim Auswählen (`selecting.ts:98`) |
| 4 | Gesamturteil auf `a24b592` | bestanden | K1 bis K12 erledigt; alle Gegenproben der Runden scheitern jetzt. Offen für später, ohne Änderung vor dem Zusammenführen: Punkt 2; der Dienst schreibt den Fehler von `remember` ins Protokoll (AP6a); `packages/store` und ein verknüpftes `.platform` (vor v0.1c) |

Nicht geprüft: Mac und Windows (nur Code gelesen), der Lauf bei GitHub auf `5bf991e` und `a24b592`, volle Läufe. Die eigene Kopie unter `scratchpad/ap05a-pruefung/wt` ist entfernt, das Hauptverzeichnis unberührt.
