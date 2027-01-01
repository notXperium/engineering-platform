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
