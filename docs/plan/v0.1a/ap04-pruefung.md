# Prüfung AP4 Kern-Seiten der Module

Abgelegt von der leitenden Sitzung am 22.12.2026, im Wortlaut des Prüf-Agenten (Kennung `a12b4bbc36158ac59`, 298.045 Tokens, 16,5 Minuten). Was die Leitung zu jedem Befund entschieden hat, steht in `ap04-auftrag.md`, Abschnitt „Korrektur, Runde 1“. Die Pfade der Befunde beginnen mit dem Arbeitsverzeichnis des Prüf-Agenten; gemeint ist die Datei im Zweig.

| | |
| --- | --- |
| Geprüfter Commit | `82cf1f0` im Zweig `ap/v0.1a/04-module` (Code zuletzt in `f697ff7`) |
| Verglichen mit | `stufe-v0.1a` bei `584608d`, gemeinsamer Vorfahr `4ddc68b` |
| Modell | Fable 5.2 (`claude-fable-5-2`), Denkstufe laut Agenten-Datei `high` |

## 1. Urteil

**Bestanden mit Auflagen.** Code, Architektur und alle sieben Abnahmepunkte stimmen; `pnpm check` und `pnpm test` sind sauber, und der Lauf auf `82cf1f0` ist auf Linux, Windows und Mac grün. Eine Gegenprobe bleibt grün: Kein Test unterscheidet bei `element.delete` mit `lift` „eine Ebene höher“ von „an das Wurzelelement“ (Befund 1, muss; der Code selbst ist richtig).

Selbst ausgeführt auf `82cf1f0`: `pnpm check` 8 Teile ok; `pnpm test` 60 Dateien, 1210 Tests bestanden (49,8 s), dazu 24 bestanden, „gueltig, in deterministischer Schreibweise“, `passed: 52, failed: 0`. Das deckt sich mit dem Bericht.

## 2. Abnahmepunkte

| Nr. | Urteil | Test, der es belegt | Bemerkung |
| --- | --- | --- | --- |
| 1 | erfüllt | `packages/host/src/sample-project.test.ts` › `is the same as the files, by short name, title, properties and links` | Beginnt mit Projekt und Wurzelelement, nur Befehle über die Prüfbank. Verglichen wird jede Zeile ganz (Kürzel, Titel, Status, Varianten, Eigenschaften, Beschreibung, Enden, Lagen, `project.json` mit Zählern), nur ohne `id`. Die Phasen kommen aus der Vorlage; kein Befehl der Stufe setzt sie |
| 2 | erfüllt, Test mit Lücke | `packages/modules/architecture/src/engine/element-commands.test.ts`, Gruppen `element.move`, `element.delete` | Kreis, Lage in allen Ansichten, `delete`, Schnittstellen, Wurzelelement: belegt. „Eine Ebene höher“: Befund 1 |
| 3 | erfüllt | `packages/modules/kernel/src/engine/note-commands.test.ts` › `makes the first line the title, sets the time and links, all in one step` | Ein Änderungssatz mit 5 Änderungen; Undo und Redo über die Prüfbank |
| 4 | erfüllt | `pnpm check`, Teil `imports`; `tools/checks/imports.test.ts` | Eigene Proben unten. Die Einstiege `model` erreichen nur `core/model` (33 Dateien verfolgt, keine aus `core/engine`) |
| 5 | erfüllt | `tools/checks/imports.test.ts`; `packages/host/src/modules.test.ts` › `does not come about if a … has the name of another one`, `give no name twice …` | |
| 6 | erfüllt | `packages/texts/src/texts.test.ts`, Gruppen `names from the schema`, `texts that the service refers to`; `modules.test.ts` › `have a text for every command`, `have a text for every reason and every finding` | Alle Zeilen aus 17.3, 17.4, 17.5, 17.6 und die Sätze aus 15.3 und 15.4 von mir gelesen: wörtlich gleich. Lücken: Befunde 2 und 3 |
| 7 | erfüllt | `modules.test.ts` › `is the reference schema, field by field` (`toStrictEqual`) | |

## 3. Gegenproben

55 absichtliche Fehler, dazu 12 verbotene Importe und 2 abgeschaltete Regeln. Zwei Fehler waren wirkungslos (das Beispielprojekt hat keine Verknüpfung mit Varianten; die erste Verknüpfung stammt aus einem eigenen Befehl) und zählen nicht.

| Abnahmepunkt | Was ich im Code verändert habe | Ergebnis |
| --- | --- | --- |
| 2 | `lift` hängt die Unterelemente an das Wurzelelement statt eine Ebene höher (`element-commands.ts:115`) | **kein Test scheitert** (284 von 284 grün) |
| 2 | `element.move`: Kreisprüfung weg; Lage nicht entfernt; `null` löst nichts; neue Lage nicht gesetzt; Wurzelelement nicht abgelehnt | je 1 bis 3 Tests scheitern |
| 2 | `element.delete`: Schnittstelle erst bei null Enden; jede berührte Schnittstelle; Wurzelelement nicht abgelehnt; `lift` hebt nicht; `links` zählt 71; nur direkte Unterelemente | je 1 bis 5 Tests scheitern |
| 3 | `note.create`: `about` nicht verknüpft; Titel nicht bei 200 geteilt; `date` ignoriert | je 3 bis 4 Tests scheitern |
| 1 | Befehle: `interface.connect` mit einem Ende; `requirement.derive` verkehrt herum; `element.create` ohne `parent` | Aufbau des Beispielprojekts und Einzeltest scheitern |
| 1 | Aufbau: eine Verknüpfung, eine Funktion, die Beschreibungen, `spec`, die Angaben der Enden, der Status, ein Bezug einer Notiz weggelassen; eine Lage um 1 verschoben | jedes Mal scheitert `is the same as the files …` |
| 7 | `label` bis 41 Zeichen; ein Auswahlwert mehr; `satisfies` nur ab Element; `runs-on` ohne Kreisverbot; ein Filterwert weniger; `concerns` nach `any`; Vorgabe von `quantity` weg | jedes Mal scheitert `is the reference schema, field by field` |
| Regeln | Wurzelelement gilt als nicht eingeordnet; Befund erst bei null Enden; Stufe `info`; Regel `kernel.duplicate-key` fehlt; `requirements` nicht ausblendbar | je 1 bis 5 Tests scheitern |
| 6 | Text zu einem Befehl, einem Fehler, einem Feld, einer Beziehung, einer Lesart, einem Auswahlwert, einem Typ entfernt; ein Text ohne Schlüssel; ein Schlüssel nur aus `text-refs.ts` entfernt | jedes Mal scheitert `texts.test.ts`, teils auch `modules.test.ts` |
| 6 | Wortlaut geändert: „Not placed in the structure yet.“ | `approved texts` scheitert |
| 6 | Wortlaut geändert: „Part of“ (17.5), „Part number“ (17.4), „Connect elements“ (17.6) | **kein Test scheitert**, dreimal |
| 4, 5 | Importe eingebaut: `model` und `ui` eines Moduls und `ui` binden `extension-api/engine` ein; `extension-api/model` und `/ui` binden `core/engine` ein, nur als Typ; `extension-api/model` bindet den eigenen Einstieg `engine` ein; Modul bindet Modul ein (`model` und `engine`); `model` bindet `core/engine` und das eigene `engine` ein; `host/src/modules.ts` bindet `texts` ein; `texts` bindet `testing` ein | `imports` scheitert alle 12 Male, mit der passenden Regel |
| 4 | Je eine der zwei neuen Regeln entfernt | `tools/checks/imports.test.ts` scheitert mit 6 und mit 10 Fällen, wie im Bericht |

Dazu eigene Zufallsfolgen der Modulbefehle auf dem Beispielprojekt (40 Startwerte, je 60 Befehle; nach jedem geschrieben, neu gelesen, Undo, Redo, am Ende alles zurück): keine beiseitegelegte Zeile, kein Befund der Stufe „problem“, immer dieselben Bytes, kein Fehler `internal`. Ebenso 21 schwierige Texte für `note.create` (Steuerzeichen, einzelne Ersatzzeichen, 100.000 Zeichen, Emoji am Schnitt) und 17 Randeingaben der übrigen Befehle.

## 4. Befunde

| Nr. | Stufe | Ort | Befund | Beleg |
| --- | --- | --- | --- | --- |
| 1 | muss | `/home/user/engineering-platform/.claude/worktrees/agent-a12b4bbc36158ac59/packages/modules/architecture/src/engine/element-commands.test.ts:291` | Der Test zu `lift` löscht nur `EL-002`, dessen übergeordnetes Element das Wurzelelement ist. Ein Fehler, der immer an das Wurzelelement hängt, fällt nicht auf. Es fehlt ein Test mit einem Element zwei Ebenen tief, etwa: `EL-013` nach `EL-003` umhängen, `EL-013` mit `lift` löschen, `EL-014` muss unter `EL-003` liegen. Der Code ist richtig | Gegenprobe Zeile 1 der Tabelle. Mein eigener Test dieser Form scheitert am veränderten Code („expected 'EL-001' to be 'EL-003'“) und besteht am echten |
| 2 | sollte | `/home/user/engineering-platform/.claude/worktrees/agent-a12b4bbc36158ac59/packages/texts/src/texts.test.ts:157` | Den Wortlaut sichert der Test nur für 15.3, 15.4 und einen Teil von 17.6. Namen der Felder und Auswahlwerte (17.4), beide Lesarten (17.5) und neun Befehlstexte (17.6) lassen sich ändern, ohne dass ein Test scheitert. Heute stimmen sie | Gegenprobe, drei Zeilen grün |
| 3 | sollte | `/home/user/engineering-platform/.claude/worktrees/agent-a12b4bbc36158ac59/packages/texts/src/fields.ts:29` | `docs/design.md`, 17.4, nennt für `basis: total` den Text „Total value“ und das Etikett „Total“. Beides fehlt in der Sammlung. Der Test merkt es nicht, weil er eine Größe (`quantity`) nicht weiter zerlegt (`texts.test.ts:25`) | Suche nach „Total“ und „basis“ in `packages/texts/src`: kein Treffer |
| 4 | sollte, an die Leitung; nicht von AP4 verursacht | `/home/user/engineering-platform/.claude/worktrees/agent-a12b4bbc36158ac59/packages/core/src/engine/objects.ts:136` | In einem schon beschädigten Projekt lebt eine beiseitegelegte Zeile nach einem Befehl wieder auf: Speicher und Datei zeigen danach Verschiedenes. Das gilt für `object.delete` und `link.delete` genauso. Zu entscheiden vor AP6b und in `01-datenschema.md`, Abschnitt 3, festzuhalten | Probe `two-parents`: nach `element.move` von `EL-003` mit `parent: null` hat es im Speicher kein übergeordnetes Element, nach Schreiben und Lesen `EL-004`. Probe `duplicate-id`: nach `element.delete` von `EL-002` „Board“ steht nach dem Lesen unter derselben `id` „Second line with the id of the board“ (`EL-009`) |
| 5 | sollte | `/home/user/engineering-platform/.claude/worktrees/agent-a12b4bbc36158ac59/docs/plan/v0.1a/ap04-bericht.md:53` | Die Zahl „31 absichtlich eingebaute Fehler“ hat keine Rohdaten im Zweig. Der Bericht sagt das selbst. Meine Gegenproben ersetzen sie | Keine Datei dazu im Zweig |

Nicht gelockert, nicht umgangen: `git diff 4ddc68b..82cf1f0 -- .dependency-cruiser.mjs tools/checks/` zeigt nur zwei neue Regeln und 17 neue Beispiele (3 erlaubte, 14 verbotene), keine Zeile entfernt, `check.test.ts` unverändert. Kein bestehender Test geändert oder gelöscht, kein `.skip`, kein `eslint-disable`, kein `any`. Alle 49 Dateien liegen im erlaubten Bereich; `packages/host/src/host.ts` ist unberührt. Keine Uhr, kein Zufall, kein Satz der Oberfläche in den Modulen; `interface.connect` verlangt den Titel und erfindet keinen.

Befehle gegen `02-befehle.md`, Abschnitt 7, Zeile für Zeile: Eingaben, Ergebnisse und Ablehnungen stimmen bei allen sechs. Befunde gegen `03-module.md`, Abschnitt 2: Stufe und Bezug stimmen bei allen acht.

Zu den neun Entscheidungen des Bau-Agenten: keine ist falsch, keine widerspricht der Architektur. Gegen 1 (`id` bei `note.create`) und 3 (`links` zählt 64) spricht nichts; der Test hält 11, 64, 11 und die 71 entfernten fest.

Für die Nachbarn fehlt oder ist zu wissen:

- Die neun Phasen der Vorgabe haben keinen Ort im Code (vom Bau-Agenten gemeldet). Vor AP6b festlegen.
- Die Vorgabenamen aus `docs/design.md`, 17.2 („Overview“, „New interface“, „New view“, „All elements“ und die übrigen) stehen nicht in `packages/texts`. `interface.connect` und `projects.create` verlangen sie von der Oberfläche.
- `element.move` mit `position` in dasselbe übergeordnete Element ersetzt nur `x` und `y`; Größe und Zuklappen bleiben. `view.setNodes` ersetzt den Eintrag ganz. AP10 sollte den Unterschied kennen.
- `moduleModels` und `moduleEngines` gibt `host` nicht heraus. Für AP6b reicht das; das Fenster braucht seine eigene Liste der Einstiege `model`.

## 5. Aussagen des Berichts, nachgeprüft

| Aussage | Stimmt? | Wie geprüft |
| --- | --- | --- |
| 60 Testdateien, 1210 Tests, `pnpm check` sauber | ja | selbst ausgeführt |
| 60 Objekte, 110 Verknüpfungen im Beispielprojekt | ja | Test und `links.jsonl` mit 110 Zeilen |
| Mainboard: 11 Elemente, 64 Verknüpfungen, 11 Schnittstellen, 71 entfernt | ja | Test `counts what goes with it …` gelesen und ausgeführt; Gegenprobe mit 71 scheitert |
| 17 neue Beispiele, 199 Wächter-Tests, Ausfall mit 6 und 10 Fällen | ja | Diff gezählt, beide Regeln einzeln entfernt |
| Keine vorhandene Regel geändert | ja | Diff gelesen |
| Jeder gelungene Befehl läuft mit Undo und Redo über die Prüfbank | ja | `packages/testing/src/command-bench.ts` gelesen |
| „Nicht eingeordnet“ ist eine Abfrage im Einstieg `model`, die Regel nutzt sie | ja | `packages/modules/architecture/src/model/structure.ts` gelesen; Gegenprobe |
| 31 Gegenproben, alle aufgefallen | nicht prüfbar | Befund 5 |
| Lauf bei GitHub | ja | Lauf 50959888874 auf `82cf1f0`: `ubuntu-24.04`, `windows-2025`, `macos-15`, je Check, Test, Bau, Start und Test der gebauten Anwendung bestanden |

## 6. Nicht geprüft

- **Oberfläche:** Das Paket hat keine. Die Texte hat niemand am Bildschirm gesehen.
- **Mac und Windows:** nicht selbst ausgeführt, nur das Ergebnis des Laufs gelesen.
- **Texte zu `error.store.*` und zu den Schlüsseln aus `host.ts`:** bekannt und offen, nicht gewertet.
- **Zeit am großen Projekt:** nicht gemessen.
- **Varianten an Verknüpfungen beim Aufbau:** Das Beispielprojekt hat keine; der Aufbau belegt dazu nichts.
- **Titel mit Steuerzeichen:** `note.create` speichert sie, weil der Kern sie in einem Titel erlaubt. Geschrieben und neu gelesen ergibt dieselben Bytes; ob das gewollt ist, gehört zu AP2.
- **Unterbrechung:** Der Rechner der Sitzung startete während der Gegenproben neu. Die Ergebnisse lagen vollständig vor; die Probe zu Befund 1 habe ich danach wiederholt.

Mein Arbeitsverzeichnis ist zurückgesetzt (`git status` leer auf `82cf1f0`); nichts wurde committet oder hochgeladen.
