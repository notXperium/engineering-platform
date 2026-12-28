# Bericht AP3 Kern: Befehle

| | |
| --- | --- |
| Zweig | `ap/v0.1a/03-kern-befehle` |
| Geprüfter Commit | `a04b1bd` (danach nur Dokumente: der Stufen-Zweig und dieser Bericht) |
| Basis | `stufe-v0.1a` bei `bb56c22`; zusammengeführt bis `8a74e38` |
| Runde | 1 |
| Modell | Claude Opus 5.6 (`claude-opus-5-6`), Denkstufe laut Auftrag `xhigh` |

## Runde 1

Grundlage: `ap03-pruefung.md` und `ap03-auftrag.md`, „Korrektur, Runde 1“. Zu 2, 3 und `project.setModules` stand zuerst ein Test, der vorher scheiterte.

| Befund | Geändert | Beleg |
| --- | --- | --- |
| 1 Lauf auf dem Mac | Nichts am Code | Voller Lauf auf dem letzten Commit, siehe Abschnitt 10 |
| 2 Verweis ins Leere bei Undo | Undo, Redo und `applyChanges` lehnen ab, wenn ein zurückkehrendes Feld auf ein Objekt zeigt, das es nicht mehr gibt. Damit ein alter Fehler davon unterscheidbar bleibt, trägt `Change` in diesem seltenen Fall die Angabe `missing` (Abschnitt 6) | `apply-changes.test.ts`, Gruppe `a record that comes back` (11 Fälle: `variants` an Objekt und Verknüpfung, `scope`, Lage, neu geladener Stand; dazu alte Fehler, die zurückkehren dürfen). Neuer Eigenschaftstest `the same if somebody else changes it in between`: scheitert ohne die Behebung nach 94 Fällen |
| 3 `new Function` | `core/model/values.ts` stellt Zod auf `jitless` | `model/values.test.ts` › `never makes code out of text` |
| 4 `RuleDef`, `evaluateRules`, `boxOf` | Nach `core/model` umgezogen (`rules.ts`, `boxes.ts`), aus `core/engine` nicht mehr herausgegeben | `model/rules.test.ts` (umgezogen), `model/boxes.test.ts` (neu) |
| 5 Gelöschte Kennung ist frei | Nichts, wie festgelegt | – |
| 6 Schritt bleibt auf dem Stapel | Nur ein Test | `model-state.test.ts` › `keeps a step that cannot be undone on top, until it can` |
| 7 Rohdaten | Messskript als Datei: `packages/testing/src/measure-commands.ts` | Abschnitt 3 |
| Leitung: Module | `createEngine` nimmt `modules`; `project.setModules` lehnt unbekannte Module und das Ausblenden nicht ausblendbarer ab | `commands/project-commands.test.ts`, fünf Fälle `is refused: …`, `names every module that does not fit`, `may leave a module in its list that this application does not know` |

**Geänderte bestehende Tests**, alle nur, weil diese Runde ihren Gegenstand ändert:

- `project-commands.test.ts`: Ein Modulname mit zwei Zeilen wird jetzt als unbekanntes Modul abgelehnt, nicht mehr wegen seiner Form. Der Fall steht mit der neuen Kennung in der Tabelle.
- `engine.test.ts`, `module-command.test.ts`, `command-properties.test.ts`: `createEngine` bekommt die Angabe `modules`.
- `rules.test.ts`: umgezogen. Weil `core/model` nichts aus `core/engine` einbinden darf, baut der Test sein kleines Projekt selbst; die Erwartungen sind dieselben.

**Gegenproben dieser Runde:** 18 Fehler, in die geänderten Stellen eingebaut, alle aufgefallen (von Hand, nicht im Zweig belegt).

## 1. Ergebnis

Fertig: Alle acht Abnahmepunkte sind erfüllt, die Befunde der Prüfung sind behoben oder so entschieden, wie der Auftrag es sagt. Der Zeitwert aus Runde 0 bleibt: Befehle, die eine Ansicht mit 3.398 gespeicherten Lagen ändern, brauchen 12 bis 22 ms statt 10. In `docs/architecture/` sind drei Stellen nachzutragen (Abschnitt 6).

## 2. Abnahmepunkte

Alle Testdateien liegen in `packages/core/src/engine/`.

| Nr. | Punkt, in Stichworten | Test (Datei und Name) | Stand |
| --- | --- | --- | --- |
| 1 | Jeder Befehl: Erfolg, jede Ablehnung, Undo, Redo | `commands/project-commands.test.ts`, `object-commands.test.ts`, `link-commands.test.ts`, `view-commands.test.ts`: je Befehl eine Gruppe mit Erfolg und einer Tabelle `is refused: …`. `batch.test.ts` für `batch`. Undo und Redo: `undo-bytes.test.ts` › `restore the bytes: …` (17 Fälle); `are tried with every command` scheitert, wenn einer der zehn Befehle dort fehlt | erfüllt |
| 2 | Befehl und Undo bytegleich, bis auf die Zähler | `undo-bytes.test.ts`: dieselben 17 Fälle, dazu jedes Objekt und jede Verknüpfung des Beispielprojekts geändert und gelöscht, die Grenzfälle, vier beschädigte Projekte. `command-properties.test.ts` › `undo gives the bytes from before, redo those from after` | erfüllt |
| 3 | Eigenschaft: gültige Folgen bleiben gültig; Ablehnung ändert nichts | `command-properties.test.ts` › `the project stays valid, and what is refused changes nothing`. „Gültig“ beurteilt nicht die Prüfung aus Stufe 3, sondern das Lesen aus AP2 an den geschriebenen Dateien: nichts beiseitegelegt, kein Befund außer unbekannten Feldern | erfüllt |
| 4 | `preview` gleich Ausführen | `preview.test.ts` › `gives the change set that execute gives: …`, `takes several commands for one step, like a batch`; `command-properties.test.ts` › `preview says what execute does` | erfüllt |
| 5 | Weder Uhr noch Zufall | `command-properties.test.ts` › `two runs with the same clock and identifiers give the same bytes`; `engine.test.ts` › `has one time for everything a command does, however long it takes`. Dazu verbietet `pnpm check` Uhr und Zufall im Kern | erfüllt |
| 6 | Fehlerhaftes Feld: Rest änderbar, ersetzbar, leerbar; neuer Verstoß abgelehnt | `result-check.test.ts` › `lets its other fields be changed: …`, `lets the field be replaced or cleared: …`, `refuses a new fault: …` (Proben `unknown-choice`, `wrong-data-type` aus AP2), `counts for links and for the project as well` | erfüllt |
| 7 | `batch`: anlegen und verknüpfen, Platzhalter einheitlich, Zuordnung | `batch.test.ts` › `creates an object and links it in the same step`, `replaces a name by the same identifier wherever an identifier is expected`, `leaves texts alone, even if they read like a placeholder` | erfüllt |
| 8 | Entfällt (Rahmen für Migrationen gehört zu AP2) | – | – |
| 9 | Undo nach fremder Änderung | `apply-changes.test.ts` › `to another field of the same object: takes back its own and leaves the other`, `refuses and changes nothing: …` (13 Fälle); `command-properties.test.ts` › `undo takes back its own fields only, or refuses`, `the same if somebody else changes it in between` | erfüllt |
| – | Ergänzung vom 22.12.: Befehl ohne Import von `zod` | `module-command.test.ts` › `is described and run with nothing but the entries of the core` | erfüllt |

**Anteil abgelehnter Befehle (Punkt 3):** Im Eigenschaftstest entstehen 2.998 Befehle; 1.438 davon werden abgelehnt, 48 %. Der Test scheitert, wenn der Anteil unter 20 % oder über 60 % rutscht oder eine der Arten `constraint`, `invalid-input`, `not-found` nicht vorkommt.

## 3. Prüfbefehle

Ausgeführt auf Commit `a04b1bd`:

    $ pnpm check
    ok     types (web) (2.5 s)
    ok     types (preload) (2.9 s)
    ok     imports (4.0 s)
    ok     types (pure) (5.6 s)
    ok     types (node) (7.6 s)
    ok     format (7.6 s)
    ok     types (test) (9.0 s)
    ok     lint (16.5 s)

    $ pnpm test
     Test Files  51 passed (51)
          Tests  913 passed (913)
       Duration  41.59s
    24 bestanden, 0 fehlgeschlagen.                          (Selbsttest handmodell-check)
    Ergebnis: gueltig, in deterministischer Schreibweise.    (Beispielprojekt)
    passed: 52, failed: 0                                    (Schutzvorrichtungen)

**Von Hand ermittelt und nicht im Zweig belegt** (Runde 0): alle Eigenschaftstests mit zehnmal so vielen Fällen und anderem Startwert, bestanden; 59 eingebaute Fehler, von denen 57 sofort auffielen und zwei Lücken in den Tests zeigten, die geschlossen sind.

**Zeit, früher Wert.** Befehl, im Wurzelordner:

    node packages/testing/src/measure-commands.ts

Großes Projekt mit festem Startwert, Rechner der Sitzung, 4 Kerne Xeon 2,1 GHz; ein anderer Agent lief mit. Millisekunden: Median | größter Wert | alle Läufe.

    Node v22.23.5, 5000 objects, 15000 links; up to 1110 elements inside of one below the root
    Median | largest | all runs, in ms

    No view
    object.create                      0.1 | 0.9 | 0.9 0.3 0.3 0.3 0.2 0.2 0.3 0.2 0.2 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1
    object.update                      0.1 | 1.0 | 0.9 0.2 0.1 0.2 0.2 0.1 0.1 1.0 0.2 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1
    object.delete                      2.2 | 3.6 | 3.6 2.6 2.9 2.3 2.8 2.8 2.5 2.3 2.7 2.2 2.5 2.2 2.0 2.1 1.9 2.1 1.9 2.1 1.9 2.0 1.9
    link.create                        0.2 | 0.8 | 0.8 0.3 0.2 0.2 0.2 0.2 0.2 0.2 0.3 0.2 0.2 0.2 0.2 0.1 0.2 0.2 0.2 0.2 0.1 0.2 0.2
    link.update                        0.1 | 0.9 | 0.4 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.9 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1
    link.delete                        0.0 | 0.3 | 0.3 0.1 0.0 0.0 0.0 0.0 0.1 0.1 0.1 0.1 0.0 0.1 0.1 0.0 0.0 0.0 0.0 0.0 0.0 0.0 0.0
    link.delete, just below the root   0.4 | 3.9 | 3.9 1.3 0.5 0.4 0.4 0.4 0.4 0.7 0.5 0.4 2.6 1.0 0.4 0.4 0.4 0.3 0.3 0.3 0.3 0.3 2.1
    project.update                     0.0 | 0.3 | 0.3 0.0 0.0 0.0 0.0 0.0 0.0 0.0 0.0 0.0 0.0 0.0 0.0 0.0 0.0 0.0 0.0 0.0 0.0 0.0 0.1
    undo of object.delete              0.4 | 1.2 | 1.1 0.5 0.4 0.4 0.4 0.3 0.4 0.3 0.4 0.4 0.3 0.3 0.3 0.3 0.3 0.3 0.4 0.3 0.4 0.3 1.2

    A view with 500 positions
    object.create                      0.1 | 0.2 | 0.2 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1
    object.update                      0.0 | 0.1 | 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.0 0.0 0.0 0.0 0.0 0.0 0.0 0.0 0.0 0.0 0.1 0.0
    object.delete                      3.4 | 6.8 | 6.8 6.2 4.5 3.8 4.0 3.5 3.2 3.5 3.2 3.5 3.4 3.1 3.3 3.1 3.3 3.1 3.5 3.4 3.1 3.3 3.0
    link.create                        0.2 | 0.7 | 0.3 0.2 0.2 0.2 0.2 0.2 0.2 0.1 0.7 0.2 0.1 0.1 0.1 0.1 0.1 0.2 0.1 0.1 0.1 0.1 0.2
    link.update                        0.1 | 0.2 | 0.2 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1
    link.delete                        0.0 | 0.1 | 0.1 0.0 0.0 0.0 0.0 0.0 0.0 0.1 0.0 0.0 0.0 0.0 0.0 0.1 0.0 0.0 0.0 0.0 0.0 0.0 0.0
    link.delete, just below the root   6.0 | 19.1 | 19.1 8.4 5.8 6.7 6.2 6.3 6.0 5.9 5.5 6.2 13.8 7.7 5.2 6.2 5.4 5.6 5.2 5.4 4.6 5.2 12.4
    project.update                     0.0 | 0.1 | 0.1 0.0 0.0 0.0 0.0 0.0 0.0 0.0 0.0 0.0 0.0 0.0 0.0 0.0 0.0 0.0 0.0 0.0 0.0 0.0 0.0
    view.setNodes                      1.3 | 2.0 | 2.0 1.3 1.3 1.3 1.8 1.4 1.3 1.3 1.3 1.2 1.7 1.3 1.2 1.2 1.2 1.9 1.3 1.3 1.3 1.3 1.7
    undo of object.delete              0.3 | 1.1 | 0.5 0.3 0.3 0.4 0.3 0.4 0.4 0.3 1.1 0.4 0.3 0.3 0.3 0.3 0.3 0.3 0.3 0.3 0.3 0.4 0.3

    A view with 3398 positions
    object.create                      0.1 | 0.2 | 0.2 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1
    object.update                      0.0 | 0.1 | 0.1 0.1 0.1 0.0 0.1 0.0 0.0 0.1 0.0 0.0 0.0 0.0 0.1 0.1 0.1 0.0 0.0 0.0 0.0 0.1 0.1
    object.delete                      22.2 | 25.4 | 25.4 22.2 22.0 22.3 24.4 21.5 22.8 21.3 21.5 22.2 22.6 22.8 22.6 21.6 21.9 22.9 24.8 21.8 21.8 21.4 21.3
    link.create                        0.2 | 0.6 | 0.3 0.2 0.2 0.1 0.2 0.2 0.2 0.2 0.6 0.3 0.2 0.2 0.1 0.1 0.2 0.2 0.2 0.2 0.1 0.2 0.2
    link.update                        0.1 | 0.7 | 0.2 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.7 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1
    link.delete                        12.3 | 27.8 | 12.1 12.5 12.5 12.5 12.2 11.9 12.6 11.8 11.9 12.9 27.8 17.1 12.4 12.7 12.2 12.2 12.3 12.2 12.3 12.0 12.3
    link.delete, just below the root   20.1 | 31.3 | 31.3 23.6 20.1 20.3 20.8 20.8 20.1 20.1 20.7 20.1 24.8 19.0 17.4 17.7 16.8 16.9 16.2 15.8 15.5 16.6 24.3
    project.update                     0.0 | 0.2 | 0.2 0.0 0.0 0.0 0.0 0.0 0.0 0.0 0.0 0.0 0.0 0.0 0.0 0.0 0.1 0.0 0.0 0.0 0.0 0.0 0.0
    view.setNodes                      11.9 | 13.5 | 13.5 11.9 11.7 12.3 11.8 11.7 11.8 11.9 12.0 11.8 11.8 11.5 12.2 11.8 12.3 12.7 11.6 12.1 11.9 11.9 12.1
    undo of object.delete              17.6 | 19.5 | 19.0 19.5 18.8 17.6 17.8 16.7 17.4 16.7 17.3 16.6 18.3 17.1 18.3 17.5 18.1 17.5 18.1 17.6 18.8 16.8 17.5

    Parts of the work
    normal form of the largest view    3.8 | 4.5 | 3.6 4.2 3.6 4.1 3.5 4.1 3.6 4.4 3.6 3.5 4.3 3.6 4.5 3.7 4.3 3.5 4.5 3.8 3.5 4.3 3.9
    checking the largest view          2.7 | 3.6 | 3.6 2.8 2.9 3.2 2.5 2.7 2.5 2.9 2.5 2.6 2.7 2.5 2.7 2.4 2.6 2.7 2.6 2.5 2.7 3.5 2.6
    all findings of the kernel         16.1 | 46.2 | 46.2 27.3 17.0 16.7 16.1 15.8 15.4 15.4 15.5 15.7 16.4 16.2 15.8 16.2 15.9 16.1 15.8 16.1 17.2 16.5 15.8

    The whole project in one batch, on a project with nothing but the root
    batch of 19999 commands            1662.4 | 1680.2 | 1662.4 1680.2 1530.2
    undo of this batch                 137.3 | 169.1 | 169.1 137.3 127.5

Was das heißt:

- Das Projekt aus `createLargeProject` hat keine Ansicht. So gemessen liegt jeder Befehl im Median bei höchstens 2,2 ms, der größte Einzelwert ist 3,9 ms.
- Mit einer Ansicht mit 500 Lagen (so viele sichtbare Kästen nennt die Teststrategie) bleibt jeder Befehl im Median unter 10 ms; der größte Einzelwert ist 19,1 ms, beim Herauslösen eines Elements mit rund 1.100 Unterelementen.
- Mit 3.398 Lagen (jedes Element und jede Schnittstelle in einer Ansicht) brauchen Befehle, die diese Ansicht ändern, im Median 12 bis 22 ms. Rund 6,5 ms davon entfallen auf `core/model`, das die ganze Zeile neu in die Schreibweise bringt und ganz prüft. Den Rest braucht `core/engine`, das dieselbe Zeile vergleicht, nach Verweisen durchsucht und beim Löschen kopiert. Alles wächst mit der Zahl der Lagen in dieser einen Zeile, nicht mit dem Projekt.
- Nach Festlegung der Leitung bleibt das bis AP12 so.

## 4. Was gebaut wurde

**`@platform/core/engine`** (neu; `migrateFiles` aus AP2 ist unverändert)

| Export | Wozu |
| --- | --- |
| `createEngine({ commands, modules, clock, ids })` → `Engine` | Führt Befehle aus. `modules` nennt alle Module, die die Anwendung mitbringt (`KnownModule`: `id`, `hideable?`; die Beschreibung eines Moduls aus `03-module.md` passt von selbst). `execute(state, { name, input }, origin?)` gibt `{ ok: true, state, changeSet, result }` oder `{ ok: false, error, cause? }`. `preview(state, calls)` gibt dasselbe ohne `state`. `batch` ist immer dabei |
| `ModelState`, `createModelState(graph, rev?)` | Der Stand eines geöffneten Projekts: `graph`, `rev`, `undoStack`, `redoStack`. Er ändert sich nie; jeder Schritt gibt einen neuen. Der Dienst hält den aktuellen |
| `undo(state)`, `redo(state)`, `UNDO_LIMIT` | Ein Schritt zurück oder vor, je Feld. Ergebnis wie bei `execute`, ohne `result` |
| `applyChanges(graph, changes, 'forward' oder 'backward')` | Wendet einen Änderungssatz je Feld auf einen Stand an, der sich inzwischen geändert haben kann. Undo und Redo benutzen sie, AP6b ebenso |
| `ChangeSet`, `Change`, `Origin` | wie in `02-befehle.md`, Abschnitt 5 |
| `CommandError`, `CommandIssue`, `CommandErrorCode`, `ConstraintCode`, `ConflictCode`, `InputCode` | Fehler als Werte und alle Kennungen, die vorkommen |
| `defineCommand(def)`, `CommandDef`, `KnownModule`, `Transaction`, `ObjectPatch`, `LinkPatch`, `ProjectPatch` | Hier meldet ein Modul einen Befehl an |
| `idInput`, `propsInput` | Bausteine für Eingaben: eine Kennung (im `batch` auch ein Platzhalter), ein Objekt mit Eigenschaften |
| `refuse(code, issues)`, `issue(gruppe, kennung, angaben)` | So lehnt ein Befehl ab |
| `createObject`, `createLink`, `deleteObjects`, `deleteLinks`, `requireObject`, `requireLink` | Schritte, die mehrere Befehle brauchen, als Funktionen über die Transaktion |
| `changeLinks(tx, links, schritt)` | Lage in Ansichten: führt den Schritt aus und entfernt danach jede Lage, die sich auf einen anderen Kasten bezöge |
| `kernelCommands`, `BATCH` | Die neun allgemeinen Befehle und der Name des zehnten |

**`@platform/core/model`** (neu dazugekommen, vorhandene Dateien sind unverändert)

| Export | Wozu |
| --- | --- |
| `z` | Der Baustein zum Beschreiben und Prüfen von Werten (`values.ts`): Zod, so eingestellt, dass es nie Code aus Text erzeugt. Typen als `z.ZodType`, `z.infer`. `zod` steht im Produkt nur in dieser einen Datei |
| `RuleDef`, `evaluateRules(graph, rules)` | Regeln anmelden und auswerten (`rules.ts`): Befunde in der Form aus `03-module.md`, das Schwerste zuerst |
| `boxOf(graph, id)` | Der Kasten, auf dessen Ecke sich die Lage eines Objekts bezieht (`boxes.ts`): beim Element das übergeordnete, bei einer Schnittstelle der innerste Kasten um alle Enden, sonst `undefined` für die Zeichenfläche |

**Schlüssel der Texte, die AP4 anlegt**

| Schlüssel | Angaben |
| --- | --- |
| `error.invalid-input.` mit `not-json`, `missing`, `wrong-type`, `wrong-value`, `invalid-id`, `unknown-field`, `nested-batch` | `field`: Stelle in der Eingabe; fehlt, wenn die ganze Eingabe gemeint ist |
| `error.invalid-input.unknown-command` | `command` |
| `error.not-found.` mit `object`, `link` | `field` (Feld der Eingabe), `id` |
| `error.constraint.`, Felder einer Zeile: `required`, `wrong-type`, `wrong-form`, `too-long`, `too-small`, `unknown-choice`, `unknown-subfield`, `unknown-phase`, `unknown-metric`, `wrong-unit`, `not-allowed`, `missing-object`, `missing-object-of-entry`, `unknown-field` | `field`; bei Verknüpfungen auch `link`. Kennt das Schema das Feld, dazu `expected` (Datentyp, etwa `integer`) und, wo es sie gibt, `min` und `max`, für Sätze wie „Use 40 characters or fewer.“ |
| `error.constraint.`, Verknüpfungen: `missing-end`, `forbidden-ends`, `same-ends`, `root-with-parent`, `duplicate-link`, `too-many-incoming`, `cycle` | `link`, `relation` (bei `missing-end` nach dem Löschen nur `link`) |
| `error.constraint.` mit `invalid-id`, `id-taken`, `type-changed` | `field`; bei Verknüpfungen auch `link` |
| `error.constraint.duplicate-key` | `field`, `key` |
| `error.constraint.nested-too-deep` | bei Verknüpfungen `link` |
| `error.constraint.` mit `missing-root`, `root-element`, `nothing-to-undo`, `nothing-to-redo` | keine |
| `error.constraint.unknown-type` | `field`, `type` |
| `error.constraint.has-children` | `count` |
| `error.constraint.variant-in-use` | `object` oder `link`: wer noch verweist |
| `error.constraint.no-graph-view` | `field` |
| `error.constraint.` mit `unknown-module`, `module-not-hideable` | `field` (etwa `hidden.0`), `module` |
| `error.conflict.field-changed` | `field`; bei Verknüpfungen auch `link` |
| `error.conflict.` mit `record-changed`, `record-missing`, `record-exists` | bei Verknüpfungen `link` |
| `error.internal` | keine |
| `command.project.rename`, `command.project.update`, `command.project.set-modules` | keine |
| `command.object.` mit `create`, `rename`, `change-status`, `update` | `type` |
| `command.object.delete` | `type` (Typ, oder `object` bei verschiedenen Typen), `count` |
| `command.link.create`, `command.link.update` | keine |
| `command.link.delete`, `command.view.set-nodes`, `command.batch` | `count` |

Welches Objekt gemeint ist, steht nicht im Text, sondern in `issues[].objectId`.

## 5. Entscheidungen

1. **Der Stand ist ein unveränderlicher Wert.** Die Stapel gehören zum Kern, aber er hält sie nicht selbst, sondern gibt mit jedem Schritt einen neuen `ModelState` zurück (`04-code-aufbau.md`, Abschnitt 7: reine Funktionen, unveränderliche Daten). „Ein abgelehnter Befehl ändert nichts“ gilt damit durch die Bauart.
2. **Ändert ein Befehl nichts, gibt es keinen Änderungssatz:** `changeSet` ist `undefined`, die Revision bleibt, Undo und Redo auch. Sonst nähme ein Undo nichts zurück, etwa nachdem der Nutzer ein Feld unverändert verlassen hat.
3. **Was ein Feld ist,** steht in `06-speicher.md`, Abschnitt 9; dieselbe Einteilung gilt für Undo. Listen sind immer ein Feld, auch Mengen; Element für Element gilt nur beim Zusammenführen.
4. **Undo eines Anlegens löscht nur, was unverändert ist.** Hat jemand das Objekt inzwischen in irgendeinem Feld geändert, lehnt Undo ab. Löschen nähme sonst die fremde Änderung mit.
5. **Undo, Redo und das erneute Anwenden prüfen den Zusammenhang, aber nicht alte Fehler** (in Runde 1 enger gefasst, jetzt in `02-befehle.md`, Abschnitt 6). Ein Verweis ins Leere gilt nur dann als alter Fehler, wenn das Ziel schon fehlte, als der Änderungssatz entstand. Ein Verweis auf ein Objekt vom falschen Typ gilt immer als alt, weil sich ein Typ nie ändert.
6. **Kein Befehl fügt ein Feld hinzu, das das Schema nicht kennt** (`unknown-field`). Vorhandene unbekannte Felder bleiben, lassen sich ändern und entfernen. Grundlage: „Lesen ist nachsichtig, Schreiben ist streng“ (`01-datenschema.md`, Abschnitt 1). Umkehrbar: eine Funktion in `result-check.ts`.
7. **Eine vorgegebene Kennung gilt auch dann als vergeben,** wenn eine beiseitegelegte Zeile sie trägt oder ein Verweis ins Leere sie nennt.
8. **Lage in Ansichten.** `link.create` und `link.delete` mit `contains` entfernen auch die Lage des Elements selbst, nicht nur die der Knotenpunkte. Der Text nennt das nur für `element.move`; der Grund dort (die Lage bezog sich auf den alten Kasten) gilt hier genauso. Der innerste Kasten wird gebildet wie in `tools/handmodell-check`: aus den übergeordneten Elementen der Enden, ohne die Enden selbst.
9. **`object.delete`** lehnt ein Element mit Unterelementen auch dann ab, wenn die Unterelemente mit in der Liste stehen (Wortlaut von `02-befehle.md`). Eine Variante ist in Gebrauch, wenn ein Feld auf sie verweist (`variants`, später auch eine Eigenschaft); eine Notiz über sie ist kein Hindernis, deren Verknüpfung geht mit.
10. **`batch`** prüft das Ergebnis einmal am Ende; dazwischen darf das Modell ungültig sein. Ein `batch` in einem `batch` ist nicht erlaubt.
11. **Platzhalter werden nur ersetzt, wo eine Kennung erwartet wird:** in der Eingabe dort, wo `idInput` steht, in Eigenschaften dort, wo das Schema eine Kennung nennt. Ein Titel „$new:a“ bleibt. Außerhalb von `batch` sind Platzhalter ungültige Kennungen.
12. **Ein Schritt, der nur einen Zähler erhöht hat** (anlegen und löschen im selben `batch`), kommt nicht auf den Undo-Stapel, hat aber eine Revision, weil er gespeichert werden muss.
13. **`view.setNodes`** ersetzt die Lage eines Knotens ganz, statt sie zusammenzuführen, und nimmt nur Graph-Ansichten.
14. **Phasen und Währung:** Ändert ein Befehl sie, prüft Stufe 3 alle Objekte, nicht nur die berührten. Zurzeit tut das kein Befehl.
15. **`project.setModules`:** Was schon in der Liste steht, darf bleiben, auch wenn die Anwendung es nicht kennt oder es sich nicht ausblenden lässt; ein Befehl muss einen alten Verstoß nicht beheben. Sonst könnte der Nutzer in einem solchen Projekt gar kein Modul mehr umschalten. `modules` ist bei `createEngine` Pflicht, damit niemand die Liste vergisst.
16. **Zwei Befehle mit demselben Namen** lassen `createEngine` mit einer Ausnahme scheitern: ein Fehler beim Bau der Anwendung, kein Fall für den Nutzer.

## 6. Abweichungen von docs/architecture/

Keine, die etwas umgeht. Die vier Stellen aus Runde 0 sind eingetragen. Neu nachzutragen in `02-befehle.md`:

1. Abschnitt 5, `Change` für Objekte und Verknüpfungen: freiwillig `missing?: Id[]`. Es nennt Kennungen, auf die die Zeile vorher oder nachher verwies, obwohl es das Objekt schon damals nicht gab. Nur beschädigte Projekte haben so etwas; sonst fehlt die Angabe. Ohne sie ließe sich beim Undo ein alter Fehler, der bleiben darf, nicht von einem neuen unterscheiden, der abgelehnt werden muss.
2. Abschnitt 2, `Transaction`: `modules`, die Module der Anwendung mit `id` und `hideable`.
3. Abschnitt 7, `project.setModules`: lehnt unbekannte Module und das Ausblenden nicht ausblendbarer ab; was schon in der Liste steht, darf bleiben.

## 7. Neue Abhängigkeiten

Keine.

## 8. Nicht geprüft

- **Mac und Windows:** nur über die Läufe bei GitHub (Abschnitt 10), nicht selbst bedient.
- **`z` im Fenster:** Belegt ist in Node, dass Zod `Function` nicht aufruft. In der gebauten Anwendung ist es nicht ausprobiert; das prüft AP6a.
- **`read-only`:** Der Fehler ist vorgesehen, aber kein Befehl meldet ihn. Schreibgeschützte Felder gibt es erst mit dem Import (v0.5), `origin` wird in v0.1a nie gesetzt.
- **Speicherbedarf** von 200 Undo-Schritten: nicht gemessen.
- **Unbekannte Felder als Verweise:** Steht die Kennung eines gelöschten Objekts in einem Feld, das das Schema nicht kennt, bleibt sie stehen. So liefert es `referencesTo` aus AP2.

## 9. Für die Nachbarn

**AP4 (Module)**

- `z` kommt aus `@platform/core/model`, alles andere für Befehle aus `@platform/core/engine`. Vorlage: `packages/core/src/engine/module-command.test.ts`.
- Überall, wo in einer Eingabe eine Kennung steht, `idInput` nehmen. Dann funktionieren Platzhalter im `batch` von selbst, auch in Listen und als Name eines Feldes (`z.record(idInput, …)`).
- Das Modul `kernel` meldet `kernelCommands` und `note.create` an. `batch` nicht anmelden.
- Anlegen mit `createObject` und `createLink`: Sie vergeben Kennung, Kürzel, ersten Status und Zeitpunkt. Löschen mit `deleteObjects`: Es entfernt Verknüpfungen, Lagen und Verweise und gibt `{ links }` zurück; die Rückfragen zu Unterelementen und zum Wurzelelement stellt der Befehl selbst.
- `element.move`: die Änderung an `contains` in `changeLinks(tx, [link], () => …)` ausführen, erst danach die neue Lage setzen. `changeLinks` entfernt die alte Lage des Elements und die der betroffenen Knotenpunkte.
- `tx.graph` ist eine Momentaufnahme. Nach dem Schreiben neu holen.
- `RuleDef` und `evaluateRules` kommen aus `@platform/core/model`, nicht aus `core/engine`. Der Einstieg `model` eines Moduls kann seine Regeln also anmelden. Eine Regel ist `{ id, evaluate(graph) }`. `evaluateRules` wertet nur aus, was man ihm gibt; auch die Befunde aus AP2 (`faultyFieldFindings` und die übrigen) müssen als Regeln von `kernel` hinein.
- `hideable` in der Beschreibung eines Moduls entscheidet, ob `project.setModules` das Ausblenden zulässt.
- Das Kürzel lässt sich mit keinem Befehl ändern. Der Befund zum Feld `key` braucht deshalb einen Satz ohne „Replace or clear it“ (Festlegung der Leitung).
- Beim Aufbau des Beispielprojekts die Lagen zuletzt setzen, nach allen `contains` und `connects`. Andernfalls entfernen die Verknüpfungen sie wieder.
- `Record<ConstraintCode, …>` und ebenso `ConflictCode` und `InputCode` machen aus der Liste der Fehlertexte einen Test, der beim Übersetzen scheitert, wenn einer fehlt.

**AP6a (Protokoll)**

- `import { z } from '@platform/core/model'`. Der Typ eines Schemas ist `z.ZodType<T>`, der abgeleitete Typ `z.infer<typeof schema>`.
- Zod ist in `core/model` schon so eingestellt, dass es nie Code aus Text erzeugt (`jitless`). Im Fenster ist nichts weiter zu tun, solange `z` von dort kommt.
- `CommandError` aus `core/engine` ist die endgültige Form von `ServiceError`: dazu gehört `issues` mit `path`, `code`, `message`, `objectId?`. `cause` eines Fehlers `internal` gehört ins Protokoll des Dienstes, nie in eine Nachricht.

**AP6b (Dienst)**

- `createEngine` bekommt alle Module, die die Anwendung mitbringt, nicht nur die des Projekts.
- `preview` verbraucht Kennungen aus der Quelle. Wird derselbe Befehl danach ausgeführt, bekommt ein neues Objekt eine andere Kennung als in der Vorschau, außer die Oberfläche gibt `id` vor.
- **Form der Funktion zum erneuten Anwenden**, fest seit Runde 0:

      applyChanges(graph: Graph, changes: readonly Change[], direction: 'forward' | 'backward'):
        | { ok: true; graph: Graph; changes: readonly Change[] }
        | { ok: false; error: CommandError }

  Nach einer Änderung von außen: für jeden noch nicht gespeicherten Schritt der Reihe nach `applyChanges(graph, changeSet.changes, 'forward')`, auch für Undo und Redo. Bei `ok: false` den Schritt auslassen und melden (`changeSet.label` nennt ihn, `error` den Grund). `changes` immer vollständig weitergeben, auch die seltene Angabe `missing`. Danach `createModelState(graph, rev)`; damit sind beide Stapel leer. Probe: `apply-changes.test.ts`, Gruppe `steps that were not saved, …`.
- Einträge der Anwendung selbst: `execute(state, call, 'external')`. Sie kommen nie auf den Undo-Stapel und lassen Redo stehen. Für den Ersatz des Wurzelelements beim Öffnen baut der Dienst den Änderungssatz selbst; `Change` ist eine reine Form.
- `changeSet` kann `undefined` sein; dann nichts speichern und nichts melden.
- Lehnt Undo ab, bleibt der Schritt oben auf dem Stapel, und die älteren sind nicht erreichbar (`02-befehle.md`, Abschnitt 6).
- `error.issues` ist, was `session.preview` als `issues` liefert.
- Alle Befunde des Kerns neu zu berechnen, dauert am großen Projekt rund 16 ms, beim ersten Mal 46 ms (Rohdaten in Abschnitt 3). Nicht vor der Antwort auf einen Befehl tun.

**AP8 bis AP10 (Oberfläche)**

- Der Kern kürzt keine Leerzeichen: Ein Titel mit Leerzeichen am Rand oder mit Zeilenumbruch wird abgelehnt (`wrong-form`). Die Eingabe schneidet sie vorher ab.
- Eine Größe mit Einheit wird im Patch zusammengeführt: Wer „Gesamtwert“ ausschaltet, schickt `basis: null` mit.
- `view.setNodes` ersetzt die Lage eines Knotens ganz: `w`, `h` und `collapsed` immer mitsenden, sonst gehen sie beim Verschieben verloren. Lagen sind ganze Zahlen; gerundet wird vor dem Senden.
- `boxOf` aus `@platform/core/model` sagt, auf welchen Kasten sich eine Lage bezieht. Der Systemgraph sollte genau diese Funktion nehmen, weil die Befehle nach ihr entscheiden, wann eine Lage entfällt.

**AP12:** Für die Zeitgrenze braucht das große Projekt eine Ansicht mit Lagen, sonst misst der Test den teuersten Fall nicht. Vorlage: `packages/testing/src/measure-commands.ts`.

## 10. Stand

- 22.12., 00:35 Berichtsdatei angelegt, Gelesenes ausgewertet
- 00:48 `ac17c9e` Transaktion, drei Prüfstufen, Änderungssatz, Undo und Redo je Feld, `batch`, `preview`, alle zehn Befehle, mit Tests je Befehl und Undo/Redo bytegleich. Lauf auf Linux bei GitHub (50938529815) bestanden
- 01:02 `3b9da62` Tests zu Stufe 3, zu fremden Änderungen, Eigenschaftstests, erste Messung
- 01:08 `ce5b489`, `f8786bb` Ergänzung der Leitung: `z` aus `core/model`; `stufe-v0.1a` bis `5e83a9b` zusammengeführt
- 01:15 `95b1d97` eingebaute Fehler als Gegenprobe, endgültige Messung; `pnpm check` und `pnpm test` sauber
- 01:17 Lauf auf Linux bei GitHub für `95b1d97` (50942843566) bestanden; Bericht fertig
- 01:45 Runde 1 begonnen, `stufe-v0.1a` bis `bbcdc11` zusammengeführt
- 02:00 `a04b1bd` Befunde 2, 3, 4, 6, 7 und die Prüfung der Module; `pnpm check` und `pnpm test` sauber. `stufe-v0.1a` bis `8a74e38` zusammengeführt (nur Dokumente)
- Der volle Lauf auf Linux, Mac und Windows gehört zum letzten Commit des Zweigs, also zu diesem Bericht. Sein Ergebnis kann hier nicht stehen; es steht in der Abschlussmeldung und am Pull Request
