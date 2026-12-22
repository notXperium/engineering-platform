# Bericht AP3 Kern: Befehle

| | |
| --- | --- |
| Zweig | `ap/v0.1a/03-kern-befehle` |
| Geprüfter Commit | `95b1d97` (danach nur dieser Bericht) |
| Basis | `stufe-v0.1a` bei `bb56c22`; zusammengeführt bis `5e83a9b` |
| Runde | 0 |
| Modell | Claude Opus 5.6 (`claude-opus-5-6`), Denkstufe laut Auftrag `xhigh` |

## 1. Ergebnis

Fertig, alle acht Abnahmepunkte sind erfüllt, auch die Ergänzung der Leitung zum Baustein `z`. Zu melden ist ein Zeitwert: Ein Befehl bleibt am großen Projekt unter 10 ms, solange er keine Ansicht mit mehreren tausend gespeicherten Lagen ändert; dann sind es 11 bis 24 ms (Abschnitt 3). Außerdem müssten vier Stellen in `docs/architecture/` nachgetragen werden (Abschnitt 6).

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
| 9 | Undo nach fremder Änderung | `apply-changes.test.ts` › `to another field of the same object: takes back its own and leaves the other`, `refuses and changes nothing: …` (13 Fälle); `command-properties.test.ts` › `undo takes back its own fields only, or refuses` | erfüllt |
| – | Ergänzung vom 22.12.: Befehl ohne Import von `zod` | `module-command.test.ts` › `is described and run with nothing but the entries of the core` | erfüllt |

**Anteil abgelehnter Befehle (Punkt 3):** Im Eigenschaftstest entstehen 2.998 Befehle; 1.438 davon werden abgelehnt, 48 %. Der Test scheitert, wenn der Anteil unter 20 % oder über 60 % rutscht oder eine der Arten `constraint`, `invalid-input`, `not-found` nicht vorkommt.

## 3. Prüfbefehle

Ausgeführt auf Commit `95b1d97`:

    $ pnpm check
    ok     types (web) (5.2 s)
    ok     types (preload) (5.8 s)
    ok     imports (7.1 s)
    ok     types (pure) (9.8 s)
    ok     types (node) (10.9 s)
    ok     format (11.8 s)
    ok     types (test) (13.5 s)
    ok     lint (22.4 s)

    $ pnpm test
     Test Files  49 passed (49)
          Tests  883 passed (883)
       Duration  54.16s
    24 bestanden, 0 fehlgeschlagen.                          (Selbsttest handmodell-check)
    Ergebnis: gueltig, in deterministischer Schreibweise.    (Beispielprojekt)
    passed: 52, failed: 0                                    (Schutzvorrichtungen)

**Weitere Belege, von Hand ausgeführt**

- Alle sieben Eigenschaftstests mit zehnmal so vielen Fällen und einem anderen Startwert (90125): bestanden, 31.276 Befehle, 48 % abgelehnt, 83 s.
- Eingebaute Fehler: 59 verschiedene Änderungen am Code, je ein Testlauf ohne die Eigenschaftstests. 57 fielen sofort auf, zwei deckten Lücken in den Tests auf (Zeitpunkt mehrmals gelesen; Platzhalter dort, wo mehrere Formen erlaubt sind). Beide Lücken sind geschlossen; auf dem Stand von `95b1d97` fallen alle 59 auf.
- Das ganze große Projekt in einem einzigen `batch` angelegt (19.999 Befehle): 2,0 s, Undo davon 0,14 s, Redo 0,18 s. Je ein Lauf.

**Zeit, früher Wert.** Ein Befehl samt allen Prüfungen am großen Projekt (5.000 Objekte, 15.000 Verknüpfungen, fester Startwert). Rechner der Sitzung, 4 Kerne Xeon 2,1 GHz. Millisekunden: Median | größter Wert | alle 21 Läufe. Das Skript steht im Anhang.

    Node v22.23.5, 5000 objects, 15000 links
    largest subtree below the root: 1110 elements

    no view
    object.create                  0.1 | 2.5 | 0.9 0.3 2.5 0.3 0.2 0.2 0.4 0.3 0.1 0.1 0.2 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1
    object.update                  0.1 | 1.4 | 1.4 0.1 0.1 0.1 0.2 0.1 0.1 0.1 0.2 0.2 0.1 0.1 0.1 0.1 0.0 0.1 0.1 0.1 0.1 0.0 0.0
    object.delete                  2.3 | 6.2 | 6.2 2.5 2.7 2.3 2.7 2.4 2.3 2.5 2.4 2.4 2.1 2.2 2.0 2.3 1.9 2.2 1.8 1.8 1.9 1.7 2.0
    link.create                    0.2 | 1.3 | 1.3 0.3 0.2 0.3 0.2 0.2 0.2 0.2 0.3 0.3 0.2 0.1 0.1 0.2 0.2 0.2 0.1 0.2 0.2 0.2 0.3
    link.update                    0.1 | 0.8 | 0.8 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1
    link.delete                    0.0 | 0.7 | 0.4 0.1 0.1 0.0 0.7 0.2 0.1 0.1 0.1 0.1 0.0 0.0 0.0 0.0 0.0 0.0 0.0 0.0 0.0 0.0 0.0
    link.delete, below the root    0.4 | 7.5 | 7.5 1.5 0.5 0.4 0.4 0.5 0.5 0.4 0.3 0.4 2.5 1.5 0.4 0.4 0.3 0.3 0.3 0.3 0.3 0.3 2.2
    project.update                 0.0 | 0.5 | 0.5 0.1 0.0 0.0 0.0 0.0 0.0 0.0 0.1 0.0 0.0 0.0 0.0 0.0 0.0 0.0 0.0 0.0 0.0 0.0 0.0
    undo of object.delete          0.4 | 5.3 | 3.7 0.5 5.3 0.4 0.3 0.4 0.3 0.3 0.5 0.4 0.3 0.5 0.3 0.4 0.4 0.3 0.4 0.3 0.3 0.4 0.4

    view, 500 positions
    object.create                  0.1 | 0.2 | 0.2 0.1 0.1 0.1 0.2 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1
    object.update                  0.1 | 1.2 | 0.1 0.1 0.1 0.1 0.0 0.1 0.1 0.1 0.1 0.1 0.1 0.0 1.2 0.1 0.1 0.0 0.0 0.1 0.1 0.1 0.1
    object.delete                  4.3 | 12.2 | 12.2 10.2 10.3 4.7 4.5 5.7 5.6 4.7 5.1 3.9 4.8 4.3 3.3 3.7 3.4 3.6 4.0 3.4 3.5 3.3 3.5
    link.create                    0.2 | 0.3 | 0.3 0.2 0.2 0.2 0.2 0.2 0.2 0.2 0.1 0.2 0.2 0.1 0.1 0.1 0.1 0.2 0.2 0.2 0.1 0.2 0.2
    link.update                    0.1 | 3.0 | 0.2 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 3.0 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1
    link.delete                    0.0 | 0.1 | 0.1 0.0 0.0 0.0 0.0 0.0 0.0 0.0 0.0 0.0 0.0 0.1 0.0 0.0 0.0 0.1 0.1 0.0 0.0 0.0 0.0
    link.delete, below the root    8.3 | 27.6 | 20.1 19.5 12.4 7.6 8.3 14.2 11.2 8.2 9.8 6.8 27.6 9.9 7.6 6.5 6.7 7.0 11.4 5.6 5.5 6.0 14.1
    project.update                 0.0 | 0.1 | 0.1 0.0 0.0 0.0 0.0 0.0 0.0 0.0 0.0 0.0 0.0 0.0 0.0 0.0 0.0 0.0 0.0 0.0 0.0 0.0 0.0
    view.setNodes                  1.4 | 5.0 | 2.7 5.0 1.4 1.4 1.5 1.4 1.8 1.3 1.5 1.4 1.3 1.4 2.0 1.3 1.4 1.4 1.3 1.9 1.4 1.4 1.4
    undo of object.delete          0.3 | 1.4 | 0.5 0.4 0.4 0.3 0.3 0.4 0.3 0.3 0.4 0.3 0.3 0.3 0.3 0.3 0.3 0.3 0.4 0.4 0.3 0.3 1.4

    view, 3398 positions
    object.create                  0.1 | 0.2 | 0.2 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1
    object.update                  0.0 | 0.1 | 0.1 0.1 0.1 0.0 0.0 0.0 0.0 0.0 0.0 0.0 0.0 0.0 0.0 0.0 0.0 0.0 0.0 0.1 0.1 0.1 0.1
    object.delete                  23.9 | 33.5 | 24.8 23.5 23.9 23.1 25.9 33.5 24.2 30.0 27.3 24.0 22.9 22.3 23.9 23.4 27.3 23.5 24.1 22.7 22.3 22.9 21.3
    link.create                    0.2 | 0.7 | 0.3 0.2 0.2 0.7 0.2 0.2 0.2 0.1 0.2 0.1 0.2 0.1 0.2 0.2 0.1 0.1 0.1 0.1 0.2 0.2 0.2
    link.update                    0.1 | 0.1 | 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1 0.1
    link.delete                    11.5 | 16.0 | 11.8 12.7 14.9 11.5 11.0 10.9 11.8 11.1 14.4 10.8 11.3 13.6 11.5 15.2 13.7 16.0 13.4 10.7 11.2 11.5 11.2
    link.delete, below the root    22.6 | 42.0 | 29.6 24.7 30.5 22.6 20.3 42.0 21.8 23.6 20.9 23.8 32.6 26.0 21.0 26.1 20.9 17.5 15.8 16.7 16.1 17.4 25.5
    project.update                 0.0 | 0.1 | 0.1 0.1 0.0 0.0 0.0 0.0 0.0 0.0 0.0 0.0 0.0 0.0 0.0 0.0 0.0 0.0 0.0 0.0 0.0 0.0 0.0
    view.setNodes                  11.2 | 18.4 | 18.4 11.5 11.4 14.5 11.4 11.0 10.7 11.7 11.2 11.6 11.5 11.0 10.7 10.8 14.7 13.0 10.9 10.6 10.5 10.7 11.2
    undo of object.delete          16.2 | 22.1 | 17.9 16.3 18.4 18.5 15.5 15.2 16.2 15.2 20.3 15.5 16.3 16.4 15.5 17.4 22.1 20.8 15.4 15.6 15.3 15.5 15.1

Was das heißt:

- Das Projekt aus `createLargeProject` hat keine Ansicht. So gemessen liegt jeder Befehl im Median bei höchstens 2,3 ms, der größte Einzelwert ist 7,5 ms.
- Mit einer Ansicht, in der 500 Knoten eine gespeicherte Lage haben (so viele sichtbare Kästen nennt die Teststrategie), bleibt jeder Befehl im Median unter 10 ms.
- Mit 3.398 Lagen (jedes Element und jede Schnittstelle in einer Ansicht) brauchen Befehle, die diese Ansicht ändern, 11 bis 24 ms. Grund: `core/model` bringt bei jeder Änderung die ganze Zeile neu in die Schreibweise (4,2, 4,2 und 4,5 ms in drei Messungen) und prüft sie ganz (3,3, 3,3 und 3,5 ms); beides wächst mit der Zahl der Lagen in dieser einen Zeile, nicht mit dem Projekt. Alle anderen Befehle sind unverändert schnell.
- Abhilfe, falls gewünscht: `core/model` lässt Teile einer Zeile, die schon in der Schreibweise stehen, unangetastet. Das ist eine Änderung an AP2-Code, deshalb nur gemeldet.

## 4. Was gebaut wurde

**`@platform/core/engine`** (neu; `migrateFiles` aus AP2 ist unverändert)

| Export | Wozu |
| --- | --- |
| `createEngine({ commands, clock, ids })` → `Engine` | Führt Befehle aus. `execute(state, { name, input }, origin?)` gibt `{ ok: true, state, changeSet, result }` oder `{ ok: false, error, cause? }`. `preview(state, calls)` gibt dasselbe ohne `state`. `batch` ist immer dabei |
| `ModelState`, `createModelState(graph, rev?)` | Der Stand eines geöffneten Projekts: `graph`, `rev`, `undoStack`, `redoStack`. Er ändert sich nie; jeder Schritt gibt einen neuen. Der Dienst hält den aktuellen |
| `undo(state)`, `redo(state)`, `UNDO_LIMIT` | Ein Schritt zurück oder vor, je Feld. Ergebnis wie bei `execute`, ohne `result` |
| `applyChanges(graph, changes, 'forward' oder 'backward')` | Wendet einen Änderungssatz je Feld auf einen Stand an, der sich inzwischen geändert haben kann. Undo und Redo benutzen sie, AP6b ebenso |
| `ChangeSet`, `Change`, `Origin` | wie in `02-befehle.md`, Abschnitt 5 |
| `CommandError`, `CommandIssue`, `CommandErrorCode`, `ConstraintCode`, `ConflictCode`, `InputCode` | Fehler als Werte und alle Kennungen, die vorkommen |
| `defineCommand(def)`, `CommandDef`, `Transaction`, `ObjectPatch`, `LinkPatch`, `ProjectPatch` | Hier meldet ein Modul einen Befehl an |
| `idInput`, `propsInput` | Bausteine für Eingaben: eine Kennung (im `batch` auch ein Platzhalter), ein Objekt mit Eigenschaften |
| `refuse(code, issues)`, `issue(gruppe, kennung, angaben)` | So lehnt ein Befehl ab |
| `createObject`, `createLink`, `deleteObjects`, `deleteLinks`, `requireObject`, `requireLink` | Schritte, die mehrere Befehle brauchen, als Funktionen über die Transaktion |
| `changeLinks(tx, links, schritt)`, `boxOf(graph, id)` | Lage in Ansichten: führt den Schritt aus und entfernt danach jede Lage, die sich auf einen anderen Kasten bezöge; `boxOf` nennt den Kasten, auf den sich die Lage eines Objekts bezieht |
| `kernelCommands`, `BATCH` | Die neun allgemeinen Befehle und der Name des zehnten |
| `RuleDef`, `evaluateRules(graph, rules)` | Regeln anmelden und auswerten: Befunde in der Form aus `03-module.md`, das Schwerste zuerst |

**`@platform/core/model`**: neu `z`, der Baustein zum Beschreiben und Prüfen von Werten (`packages/core/src/model/values.ts`, dünne Weitergabe von Zod; Typen als `z.ZodType`, `z.infer`). Auch `core/engine` nimmt ihn von dort; `zod` steht nur noch in dieser einen Datei.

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
5. **Undo, Redo und das erneute Anwenden prüfen den Zusammenhang, aber nicht alte Fehler.** Kommt eine Zeile mit einem Fehler zurück, den sie schon hatte, oder mit einem Kürzel, das inzwischen doppelt ist, wird sie nicht abgelehnt; sie wäre sonst verloren. Beides bleibt ein Befund. Abgelehnt wird, was das Modell zerreißen würde: Verknüpfung ins Leere, Kreis, zweites übergeordnetes Element, Verweis auf ein dabei gelöschtes Objekt.
6. **Kein Befehl fügt ein Feld hinzu, das das Schema nicht kennt** (`unknown-field`). Vorhandene unbekannte Felder bleiben, lassen sich ändern und entfernen. Grundlage: „Lesen ist nachsichtig, Schreiben ist streng“ (`01-datenschema.md`, Abschnitt 1). Umkehrbar: eine Funktion in `result-check.ts`.
7. **Eine vorgegebene Kennung gilt auch dann als vergeben,** wenn eine beiseitegelegte Zeile sie trägt oder ein Verweis ins Leere sie nennt.
8. **Lage in Ansichten.** `link.create` und `link.delete` mit `contains` entfernen auch die Lage des Elements selbst, nicht nur die der Knotenpunkte. Der Text nennt das nur für `element.move`; der Grund dort (die Lage bezog sich auf den alten Kasten) gilt hier genauso. Der innerste Kasten wird gebildet wie in `tools/handmodell-check`: aus den übergeordneten Elementen der Enden, ohne die Enden selbst.
9. **`object.delete`** lehnt ein Element mit Unterelementen auch dann ab, wenn die Unterelemente mit in der Liste stehen (Wortlaut von `02-befehle.md`). Eine Variante ist in Gebrauch, wenn ein Feld auf sie verweist (`variants`, später auch eine Eigenschaft); eine Notiz über sie ist kein Hindernis, deren Verknüpfung geht mit.
10. **`batch`** prüft das Ergebnis einmal am Ende; dazwischen darf das Modell ungültig sein. Ein `batch` in einem `batch` ist nicht erlaubt.
11. **Platzhalter werden nur ersetzt, wo eine Kennung erwartet wird:** in der Eingabe dort, wo `idInput` steht, in Eigenschaften dort, wo das Schema eine Kennung nennt. Ein Titel „$new:a“ bleibt. Außerhalb von `batch` sind Platzhalter ungültige Kennungen.
12. **Ein Schritt, der nur einen Zähler erhöht hat** (anlegen und löschen im selben `batch`), kommt nicht auf den Undo-Stapel, hat aber eine Revision, weil er gespeichert werden muss.
13. **`view.setNodes`** ersetzt die Lage eines Knotens ganz, statt sie zusammenzuführen, und nimmt nur Graph-Ansichten.
14. **Phasen und Währung:** Ändert ein Befehl sie, prüft Stufe 3 alle Objekte, nicht nur die berührten. Zurzeit tut das kein Befehl.
15. **Zwei Befehle mit demselben Namen** lassen `createEngine` mit einer Ausnahme scheitern: ein Fehler beim Bau der Anwendung, kein Fall für den Nutzer.

## 6. Abweichungen von docs/architecture/

Keine, die etwas umgeht. Vier Stellen in `02-befehle.md` sind durch den Code genauer geworden; bitte nachtragen:

1. Abschnitt 2, `Transaction`: zusätzlich `patchObject(id, patch)` und `patchLink(id, patch)`, wie `patchProject` als JSON Merge Patch. Nur so lassen sich Platzhalter auflösen, bevor zusammengeführt wird.
2. Abschnitt 2, `label`: dritte Angabe `before`, der Stand vor dem Befehl. Ohne sie weiß `object.update` nicht, welchen Typ es ändert, und „Edit element“ (`docs/design.md`, 17.6) ließe sich nicht bilden.
3. Abschnitt 2, Regel 4: `run` wirft `CommandFailure` (über `refuse`), das den `CommandError` trägt. Nach außen kommt er immer als Wert.
4. Abschnitt 5: kein Änderungssatz, wenn sich nichts geändert hat (Entscheidung 2). `session.execute` antwortet dann mit der alten Revision, und es gibt kein `session.changed`.

## 7. Neue Abhängigkeiten

Keine.

## 8. Nicht geprüft

- **Mac und Windows:** nicht ausgeführt. Bei GitHub ist nur der Lauf auf Linux bestanden, zuletzt für `95b1d97` (50942843566).
- **`z` im Fenster:** Dass der Baustein in der Oberfläche unter der strengen Inhaltsrichtlinie läuft, ist nur am Code von Zod gelesen, nicht ausprobiert (Abschnitt 9, AP6a).
- **`read-only`:** Der Fehler ist vorgesehen, aber kein Befehl meldet ihn. Schreibgeschützte Felder gibt es erst mit dem Import (v0.5), `origin` wird in v0.1a nie gesetzt.
- **Speicherbedarf** von 200 Undo-Schritten: nicht gemessen.
- **Unbekannte Felder als Verweise:** Steht die Kennung eines gelöschten Objekts in einem Feld, das das Schema nicht kennt, bleibt sie stehen. So liefert es `referencesTo` aus AP2.

## 9. Für die Nachbarn

**Leitung**

- `RuleDef` und `boxOf` stehen in `core/engine`, weil ich `core/model` nicht ergänzen durfte. Beide braucht auch die Seite, die `core/engine` nicht laden darf: `RuleDef` der Einstieg `model` der Module (AP4), `boxOf` der Systemgraph (AP10). Vorschlag: beide nach `core/model` verschieben; es sind reine Lesefunktionen. Bis dahin kann `extension-api` `RuleDef` gleich noch einmal beschreiben, die Form passt von selbst.
- Ein Objekt mit fehlerhaftem oder fehlendem Kürzel lässt sich mit keinem Befehl reparieren, weil `object.update` das Kürzel nicht ändert. Der Befund sagt aber „Replace or clear it“.

**AP4 (Module)**

- `z` kommt aus `@platform/core/model`, alles andere für Befehle aus `@platform/core/engine`. Vorlage: `packages/core/src/engine/module-command.test.ts`.
- Überall, wo in einer Eingabe eine Kennung steht, `idInput` nehmen. Dann funktionieren Platzhalter im `batch` von selbst, auch in Listen und als Name eines Feldes (`z.record(idInput, …)`).
- Das Modul `kernel` meldet `kernelCommands` und `note.create` an. `batch` nicht anmelden.
- Anlegen mit `createObject` und `createLink`: Sie vergeben Kennung, Kürzel, ersten Status und Zeitpunkt. Löschen mit `deleteObjects`: Es entfernt Verknüpfungen, Lagen und Verweise und gibt `{ links }` zurück; die Rückfragen zu Unterelementen und zum Wurzelelement stellt der Befehl selbst.
- `element.move`: die Änderung an `contains` in `changeLinks(tx, [link], () => …)` ausführen, erst danach die neue Lage setzen. `changeLinks` entfernt die alte Lage des Elements und die der betroffenen Knotenpunkte.
- `tx.graph` ist eine Momentaufnahme. Nach dem Schreiben neu holen.
- Regeln als `{ id, evaluate(graph) }`. `evaluateRules` wertet nur aus, was man ihm gibt; auch die Befunde aus AP2 (`faultyFieldFindings` und die übrigen) müssen als Regeln von `kernel` hinein.
- Beim Aufbau des Beispielprojekts die Lagen zuletzt setzen, nach allen `contains` und `connects`. Andernfalls entfernen die Verknüpfungen sie wieder.
- `Record<ConstraintCode, …>` und ebenso `ConflictCode` und `InputCode` machen aus der Liste der Fehlertexte einen Test, der beim Übersetzen scheitert, wenn einer fehlt.

**AP6a (Protokoll)**

- `import { z } from '@platform/core/model'`. Der Typ eines Schemas ist `z.ZodType<T>`, der abgeleitete Typ `z.infer<typeof schema>`.
- Zod probiert beim ersten Schema für ein Objekt einmal `new Function('')`. Unter einer strengen Inhaltsrichtlinie scheitert das ohne Folgen, das Fenster meldet aber einen Verstoß. Wer das nicht will, ruft im Fenster beim Start `z.config({ jitless: true })` auf.
- `CommandError` aus `core/engine` ist die endgültige Form von `ServiceError`: dazu gehört `issues` mit `path`, `code`, `message`, `objectId?`. `cause` eines Fehlers `internal` gehört ins Protokoll des Dienstes, nie in eine Nachricht.

**AP6b (Dienst)**

- **Form der Funktion zum erneuten Anwenden**, ab jetzt fest:

      applyChanges(graph: Graph, changes: readonly Change[], direction: 'forward' | 'backward'):
        | { ok: true; graph: Graph; changes: readonly Change[] }
        | { ok: false; error: CommandError }

  Nach einer Änderung von außen: für jeden noch nicht gespeicherten Schritt der Reihe nach `applyChanges(graph, changeSet.changes, 'forward')`, auch für Undo und Redo. Bei `ok: false` den Schritt auslassen und melden (`changeSet.label` nennt ihn, `error` den Grund). Danach `createModelState(graph, rev)`; damit sind beide Stapel leer. Probe: `apply-changes.test.ts`, Gruppe `steps that were not saved, …`.
- Einträge der Anwendung selbst: `execute(state, call, 'external')`. Sie kommen nie auf den Undo-Stapel und lassen Redo stehen. Für den Ersatz des Wurzelelements beim Öffnen baut der Dienst den Änderungssatz selbst; `Change` ist eine reine Form.
- `changeSet` kann `undefined` sein; dann nichts speichern und nichts melden.
- `error.issues` ist, was `session.preview` als `issues` liefert.
- Alle Befunde des Kerns neu zu berechnen, dauert am großen Projekt rund 20 ms (Median aus 31 Läufen; 20,0). Nicht vor der Antwort auf einen Befehl tun.

**AP8 bis AP10 (Oberfläche)**

- Der Kern kürzt keine Leerzeichen: Ein Titel mit Leerzeichen am Rand oder mit Zeilenumbruch wird abgelehnt (`wrong-form`). Die Eingabe schneidet sie vorher ab.
- Eine Größe mit Einheit wird im Patch zusammengeführt: Wer „Gesamtwert“ ausschaltet, schickt `basis: null` mit.
- Lagen sind ganze Zahlen; gerundet wird vor dem Senden.

**AP12:** Für die Zeitgrenze braucht das große Projekt eine Ansicht mit Lagen, sonst misst der Test den teuersten Fall nicht.

## 10. Stand

- 22.12., 00:35 Berichtsdatei angelegt, Gelesenes ausgewertet
- 00:48 `ac17c9e` Transaktion, drei Prüfstufen, Änderungssatz, Undo und Redo je Feld, `batch`, `preview`, alle zehn Befehle, mit Tests je Befehl und Undo/Redo bytegleich. Lauf auf Linux bei GitHub (50938529815) bestanden
- 01:02 `3b9da62` Tests zu Stufe 3, zu fremden Änderungen, Eigenschaftstests, erste Messung
- 01:08 `ce5b489`, `f8786bb` Ergänzung der Leitung: `z` aus `core/model`; `stufe-v0.1a` bis `5e83a9b` zusammengeführt
- 01:15 `95b1d97` eingebaute Fehler als Gegenprobe, endgültige Messung; `pnpm check` und `pnpm test` sauber
- 01:17 Lauf auf Linux bei GitHub für `95b1d97` (50942843566) bestanden; Bericht fertig

## Anhang: Messskript

Zum Ausführen in `packages/core/src/engine/` ablegen (dort findet es `@platform/testing`), mit `node <Datei>` starten und wieder löschen. Es gehört nicht zum Produkt und besteht `pnpm check` nicht.

    import { createFixedClock, createFixedIds, createLargeProject } from '@platform/testing';
    import { createEngine, createModelState, kernelCommands, undo } from '@platform/core/engine';

    const RUNS = 21;
    const large = createLargeProject({ objects: 5000, links: 15_000 });
    const ports = { clock: createFixedClock(), ids: createFixedIds(100_000) };
    const engine = createEngine({ commands: kernelCommands, ...ports });
    const execute = (state, name, input) => {
      const done = engine.execute(state, { name, input });
      if (!done.ok) throw new Error(JSON.stringify(done.error), { cause: done.cause });
      return done.state;
    };
    const [elements, interfaces, requirements, notes] = [
      'element',
      'interface',
      'requirement',
      'note',
    ].map((type) => large.objects(type));
    const inside = (id) => large.linksOf(id, { type: 'contains', direction: 'out' });
    const leaves = elements.filter(({ id }) => inside(id).length === 0);
    const parentLink = (id) => large.linksOf(id, { type: 'contains', direction: 'in' })[0].id;
    const view = '01MD0000000000000000000001';
    const start = createModelState(large);
    const withView = (count) => {
      const placed = [...elements, ...interfaces].slice(-count);
      const nodes = Object.fromEntries(placed.map(({ id }, i) => [id, { x: i, y: i }]));
      return execute(start, 'object.create', {
        type: 'view',
        title: 'V',
        id: view,
        props: { kind: 'graph', nodes },
      });
    };
    const measure = (name, action) => {
      const times = Array.from({ length: RUNS }, (_, n) => {
        const begin = performance.now();
        action(n);
        return performance.now() - begin;
      });
      const sorted = [...times].sort((a, b) => a - b);
      console.log(
        `${name.padEnd(30)} ${sorted[RUNS >> 1].toFixed(1)} | ${sorted.at(-1).toFixed(1)} | ${times.map((t) => t.toFixed(1)).join(' ')}`,
      );
    };
    console.log(
      `Node ${process.version}, ${large.objects().length} objects, ${large.links().length} links`,
    );
    console.log(
      `largest subtree below the root: ${Math.max(...inside(large.project.root).map(({ target }) => large.reachable(target, 'contains', 'out').length))} elements`,
    );
    for (const [label, state] of [
      ['no view', start],
      ['view, 500 positions', withView(500)],
      ['view, 3398 positions', withView(3398)],
    ]) {
      console.log(`\n${label}`);
      const run = (name, inputOf) => measure(name, (n) => execute(state, name, inputOf(n)));
      run('object.create', () => ({ type: 'element', title: 'New' }));
      run('object.update', (n) => ({ id: leaves[n].id, patch: { title: 'New' } }));
      run('object.delete', (n) => ({ ids: [leaves.at(-1 - n).id] }));
      run('link.create', (n) => ({
        type: 'relates-to',
        source: requirements.at(-1 - n).id,
        target: notes[n].id,
      }));
      run('link.update', (n) => ({
        id: large.links('connects')[n].id,
        patch: { props: { port: 'X' } },
      }));
      run('link.delete', (n) => ({ ids: [parentLink(leaves.at(-1 - n).id)] }));
      measure('link.delete, below the root', (n) =>
        execute(state, 'link.delete', { ids: [inside(large.project.root)[n % 10].id] }),
      );
      run('project.update', (n) => ({ title: `P${n}` }));
      if (state !== start)
        run('view.setNodes', (n) => ({ view, nodes: { [leaves.at(-1 - n).id]: { x: n, y: 2 } } }));
      const deleted = execute(state, 'object.delete', { ids: [leaves.at(-1).id] });
      measure('undo of object.delete', () => undo(deleted));
    }
