# Bericht AP4 Kern-Seiten der Module

| | |
| --- | --- |
| Zweig | `ap/v0.1a/04-module` |
| Geprüfter Commit | `d8470cb` (danach nur dieser Bericht) |
| Basis | `stufe-v0.1a` bei `8d24360`; zusammengeführt bis `74828cc` (nur Dokumente) |
| Runde | 1 |
| Modell | Claude Opus 5.6 (`claude-opus-5-6`), Denkstufe laut Auftrag `high` |

## Runde 1

Grundlage: `ap04-pruefung.md` und `ap04-auftrag.md`, „Korrektur, Runde 1“. Vor jeder Behebung stand der Test, der die Lücke zeigt.

| Befund | Geändert | Beleg |
| --- | --- | --- |
| 1 `lift` zwei Ebenen tief | Nur ein Test | `element-commands.test.ts` › `lifts to the parent of the deleted element, also further down`. Gegenprobe gemacht: Hängt der Befehl die Unterelemente an das Wurzelelement, scheitert genau dieser Test |
| 2 Wortlaut aus 17.4, 17.5, 17.6 | Nur Tests: neue Datei mit allen Namen (17.2 bis 17.5) und allen Texten der Befehle (17.6), aus `docs/design.md` übertragen | `packages/texts/src/approved-names.test.ts`. Die drei Gegenproben des Prüf-Agenten („Part of“, „Part number“, „Connect elements“) scheitern jetzt, jede an einem Test |
| 3 „Total value“, „Total“ | Beide Texte, unter `props.metrics.basis`: in `fieldTexts` der Schalter, in `choiceTexts` das Etikett. Der Test zerlegt eine Größe in `unit`, `value` und `basis` | `texts.test.ts` › `every field of the type element has one, and no other has`, `every value to choose from has one, and no other has`. Gegenprobe: Fehlt einer der zwei Texte, scheitern je zwei Tests |
| 4 Beiseitegelegte Zeile lebt auf | Nichts, nicht dieses Paket | – |
| 5 Zahl ohne Rohdaten | Zahl gestrichen | Abschnitt 3 |
| Zusatz 1: Speicher | Texte zu den zehn Schlüsseln und zu einem elften, `error.store.unexpected` | `texts.test.ts` › `has one for every key, and no key is without use`, `does not show the answer of the system or the name of a backup` |
| Zusatz 2: Protokoll | Vier Texte | wie Zusatz 1 |
| Zusatz 3: Vorgabenamen | `defaultNameTexts` | `approved-names.test.ts` › `that the application gives itself (17.2)` |
| Zusatz 4: Phasen | Kennungen als `defaultPhaseIds` im Einstieg `model` von `kernel`, Namen als `phaseTexts` in `texts` | `packages/modules/kernel/src/model/phases.test.ts` und `approved-names.test.ts` › `of the phases a new project starts with, in their order (17.4)`. Beide vergleichen mit `project.json` des Beispielprojekts, weil kein erlaubter Ort beide Pakete zugleich sieht. Gegenprobe: Eine falsche Kennung fällt auf |

**Zum elften Schlüssel:** Der Bericht von AP5 nennt zehn. Der Code im Zweig `ap/v0.1a/05-speicher` (`packages/store/src/problems.ts`) gibt inzwischen auch `error.store.unexpected` heraus. Er hat denselben Satz wie `error.internal`. Fällt der Schlüssel dort wieder weg, gehen hier zwei Zeilen mit.

**Bestehende Tests:** Die acht Beispiele zu den Texten der Befehle sind aus `texts.test.ts` nach `approved-names.test.ts` umgezogen; keins fehlt. Die Liste der Felder ohne eigenen Namen in `texts.test.ts` hat zwei Einträge mehr (`unit`, `value`): Zahl und Einheit stehen im Feld der Kenngröße und haben in `docs/design.md` keinen Namen.

## 1. Ergebnis

Fertig: Alle sieben Abnahmepunkte sind erfüllt, die Befunde der Prüfung behoben, die Zusätze der Leitung gebaut. Das ganze Beispielprojekt ließ sich mit den Befehlen der Stufe aufbauen; es fehlt keiner.

## 2. Abnahmepunkte

| Nr. | Punkt, in Stichworten | Test (Datei und Name) | Stand |
| --- | --- | --- | --- |
| 1 | Beispielprojekt nur mit Befehlen | `packages/host/src/sample-project.test.ts` › `is the same as the files, by short name, title, properties and links`. Beginnt mit einem Projekt, in dem nur das Wurzelelement steht. Verglichen wird alles außer den Kennungen: 60 Objekte, 110 Verknüpfungen, dazu Status, Beschreibung, Varianten, Lagen und die Zähler in `project.json` | erfüllt |
| 2 | `element.move`, `element.delete` | `packages/modules/architecture/src/engine/element-commands.test.ts`. Kreis: `is refused: into one of its own child elements`, `refuses a circle over several levels`. Lage: `drops the old position in every graph view`. Unterelemente: `deletes the elements inside as well, over all levels`, `lifts the elements inside by one level and drops their positions`, `lifts to the parent of the deleted element, also further down`. Schnittstellen: `keeps an interface with two or more ends left, and takes only the end`, `counts what goes with it: …`. Wurzelelement: `is refused: the root element` je Befehl | erfüllt |
| 3 | `note.create` | `packages/modules/kernel/src/engine/note-commands.test.ts` › `makes the first line the title, sets the time and links, all in one step` | erfüllt |
| 4 | Einstieg `model` importiert nur `core/model` und `extension-api` | `pnpm check`, Teil `imports`; Beispiele in `tools/checks/imports.test.ts` | erfüllt |
| 5 | Kein Modul importiert ein anderes; doppelte Kennungen | `tools/checks/imports.test.ts` › `modules/kernel/src/model/x.ts may not import modules/architecture/src/model` und ebenso für `engine` und `ui`. Kennungen: `packages/host/src/modules.test.ts` › `does not come about if a … has the name of another one`, `give no name twice to a command, a rule or a query` | erfüllt |
| 6 | Texte vollständig | `packages/texts/src/texts.test.ts`, Gruppen `names from the schema` und `texts that the service refers to`, jeweils in beide Richtungen; der Wortlaut in `approved-names.test.ts`. Befehle: `packages/host/src/modules.test.ts` › `have a text for every command` | erfüllt |
| 7 | Wirksames Schema gleich dem Vergleichsschema | `packages/host/src/modules.test.ts` › `is the reference schema, field by field` | erfüllt |

**Undo und Redo:** Jeder Befehl, der in diesen Tests gelingt, läuft über die Prüfbank `CommandBench` (`packages/testing`). Sie nimmt ihn zurück und wiederholt ihn, und sie scheitert, wenn die Dateien danach nicht bytegleich sind (beim Undo ohne die Zähler). Das gilt auch für jeden Schritt beim Aufbau des Beispielprojekts.

**Wie Punkt 6 zusammenhängt:** `texts` darf keine Module einbinden und `host` keine Texte. Deshalb steht die Liste aller Verweise auf Texte in `packages/testing/src/text-refs.ts`. Die Tests von `texts` vergleichen sie mit der Sammlung, in beide Richtungen. Die Prüfbank scheitert, wenn ein Befehl oder eine Ablehnung einen Schlüssel nennt, der dort fehlt. Für die Kennungen aus dem Kern übersetzt die Datei nicht, wenn eine fehlt.

## 3. Prüfbefehle

Ausgeführt auf Commit `d8470cb`:

    $ pnpm check
    ok     types (web) (3.0 s)
    ok     types (preload) (3.3 s)
    ok     imports (4.5 s)
    ok     types (pure) (7.3 s)
    ok     format (8.8 s)
    ok     types (node) (9.6 s)
    ok     types (test) (11.3 s)
    ok     lint (21.3 s)

    $ pnpm test
     Test Files  62 passed (62)
          Tests  1255 passed (1255)
       Duration  52.22s
    24 bestanden, 0 fehlgeschlagen.                          (Selbsttest handmodell-check)
    Ergebnis: gueltig, in deterministischer Schreibweise.    (Beispielprojekt)
    passed: 52, failed: 0                                    (Schutzvorrichtungen)

**Gegenproben:** Die der Runde 1 stehen oben in der Tabelle, die zum ganzen Paket im Prüfbericht. Jede der zwei neuen Importregeln einzeln abgeschaltet: Der Wächter-Test scheitert beide Male, mit 6 und mit 10 Fällen.

### Geschützte Dateien

In Runde 1 unverändert. Geändert sind `.dependency-cruiser.mjs` und `tools/checks/imports.test.ts`, mit dem Ja der Leitung (L-19). Es kommen zwei Regeln dazu; keine vorhandene Regel ist geändert:

1. `extension-api-for-the-window-uses-only-core-model`: Die Einstiege `model` und `ui` von `extension-api` binden aus anderen Paketen nur `core/model` ein (`ui` dazu die Typen von React, wie bisher). Auch `extension-api/engine` und `core/ports` sind damit verboten.
2. `window-loads-only-its-entries-of-extension-api`: Die Einstiege `model` und `ui` der Module, `ui`, `apps/desktop/src/renderer` und `apps/desktop/src/shared` binden von `extension-api` nur `model` und `ui` ein.

Im Wächter-Test sind 17 Beispiele dazugekommen (3 erlaubte, 14 verbotene) und die zwei Namen der Regeln. Die Proben heißen wie bisher `allowed-<n>` und `forbidden-<n>`; solche Dateien gibt es im Repository nicht. `check.test.ts` ist unverändert.

    Vorher (9afd0ba):
     ✓ tools/checks/imports.test.ts (182 tests)
     ✓ tools/checks/check.test.ts (2 tests)
          Tests  184 passed (184)

    Nachher (2eef969):
     ✓ tools/checks/imports.test.ts (199 tests)
     ✓ tools/checks/check.test.ts (2 tests)
          Tests  201 passed (201)

## 4. Was gebaut wurde

**`@platform/extension-api`**

| Einstieg | Export | Wozu |
| --- | --- | --- |
| `model` | `ModuleModel`, `QueryDef` | Beschreibung eines Moduls: `id`, `kind`, `hideable`, `requires`, Typen, Beziehungen, Kenngrößen, `rules`, `queries`. Sie passt ohne Umbau in `composeSchema` und als `modules` in `createEngine` |
| `engine` | `ModuleEngine` | `id`, `commands`, `migrations` |

**Module**

| Paket | `model` | `engine` |
| --- | --- | --- |
| `@platform/module-kernel` | `kernelModel`: `note`, `view`, `variant`, drei Beziehungen, `defaultPhaseIds`, sechs Regeln (`kernel.root-replaced`, `damaged-line`, `unknown-file`, `faulty-field`, `duplicate-key`, `unknown-field`) | `kernelEngine`: die neun allgemeinen Befehle und `note.create` |
| `@platform/module-architecture` | `architectureModel`: drei Typen, vier Beziehungen, drei Kenngrößen, Regeln `architecture.interface-ends` und `architecture.unplaced-elements`. Dazu einzeln die Abfrage `unplacedElements` (`unplacedElements.run(graph)` gibt die Elemente), `endsOf(graph, id)` und `MIN_ENDS` | `architectureEngine`: `element.create`, `element.move`, `element.delete`, `interface.connect`; `ArchitectureConstraint`: die eigenen Kennungen für Ablehnungen (`not-an-element`, `into-itself`, `into-own-child`) |
| `@platform/module-requirements` | `requirementsModel` (ausblendbar) | `requirementsEngine`: `requirement.derive` |

**`packages/host/src/modules.ts`:** `moduleModels` und `moduleEngines`, in der Reihenfolge kernel, architecture, requirements. Nicht aus `index.ts` herausgegeben, weil nur der Dienst sie braucht.

**`@platform/texts`**

| Export | Wozu |
| --- | --- |
| `messageText({ key, params }, { type?, name? })` | Der Satz zu einem Verweis aus dem Dienst: Befund, Fehler oder Text eines Befehls. `type` ist der Typ des betroffenen Objekts (manche Felder heißen je Typ anders, etwa „Name“ statt „Title“), `name` sein Titel. Einen Schlüssel ohne Text gibt die Funktion unverändert zurück |
| `messageTexts` | alle diese Texte, nach Schlüssel |
| `typeTexts`, `countOf(type, n)` | Namen der Typen in Einzahl und Mehrzahl, „3 elements“ |
| `fieldTexts`, `commonFieldTexts`, `inputFieldTexts`, `fieldName(pfad, typ?)` | Namen der Felder. `fieldName` kommt mit jedem Pfad zurecht, der in Befunden und Fehlern vorkommt (`props.columns.0.width` wird „Columns“) |
| `choiceTexts` | Auswahlwerte nach Typ und Pfad |
| `relationTexts` | beide Lesarten, `forward` und `backward` |
| `moduleTexts` | Architecture, Requirements |
| `defaultNameTexts` | Namen, die die Oberfläche beim Anlegen mitgibt: `firstGraph` („Overview“), `firstTable` je Typ, `view`, `interface` |
| `phaseTexts` | Namen der neun Phasen der Vorgabe, nach Kennung |

**`@platform/testing`:** `CommandBench` und `openProject` (Befehle von Modulen ausführen, siehe Abschnitt 2), `textRefs`.

## 5. Entscheidungen

1. **`note.create` nimmt freiwillig eine `id`.** Die Tabelle in `02-befehle.md`, Abschnitt 7, nennt sie nicht, der Absatz „Kennungen vorgeben“ verlangt sie für jeden Befehl, der etwas anlegt. Ohne sie ließe sich im `batch` nicht auf die neue Notiz verweisen.
2. **`note.create`, Titel:** Leerraum um den ganzen Text und am Rand des Titels fällt weg, weil der Kern ihn sonst ablehnt. Eine erste Zeile mit mehr als 200 Zeichen wird genau dort geteilt, der Rest beginnt die Beschreibung. Ein Zeichen, das zwei Plätze braucht (Emoji), wird nicht zerschnitten. Ein Text ohne Inhalt wird abgelehnt. Mehrfach genannte Objekte in `about` zählen einmal.
3. **`links` im Ergebnis von `element.delete`** zählt die Verknüpfungen der gelöschten Elemente. Damit kommen beim Beispiel der Dokumente (Mainboard) genau die 10 Unterelemente, 64 Verknüpfungen und 11 Schnittstellen heraus, die in `01-datenschema.md`, im Plan und im freigegebenen Design stehen. Tatsächlich verschwinden 71 Verknüpfungen: Sieben hingen nur an den mitgelöschten Schnittstellen. `objects` zählt das Element selbst mit, also 11. Ändern ließe sich das an einer Zeile.
4. **`element.delete` mit `lift` ohne übergeordnetes Element:** Die Unterelemente sind danach nicht eingeordnet. Eine höhere Ebene gibt es nicht.
5. **`element.move` an denselben Ort** ändert nichts und behält die Lage, auch die Größe. Das Wurzelelement lehnt der Befehl immer ab, auch bei `parent: null`.
6. **Ein Ende ist eine Verknüpfung `connects`.** Zwei Enden am selben Element mit getrennten Varianten zählen als zwei (`01-datenschema.md`, Abschnitte 6 und 8.2). `interface.connect` von einem Element zu sich selbst wird abgelehnt.
7. **Kein „Replace or clear it“** beim fehlerhaften Feld auch für `origin`, `review`, `phase`, `phases`, `currency` und `counters` (die letzten vier in `project.json`), aus demselben Grund wie bei `key`: Kein Befehl der Stufe ändert sie. Der Satz endet dort mit „It is kept unchanged.“
8. **Texte sind Funktionen,** wo sie von Angaben abhängen, nicht Muster mit Platzhaltern. Damit braucht es keine eigene kleine Sprache für Einzahl, Mehrzahl und Namen von Feldern.
9. **Fachgebiete** stehen in `kernel` (Filter der Ansicht) und in `architecture` (Element) getrennt, weil Module einander nicht einbinden. Laufen sie auseinander, scheitert der Vergleich mit dem Vergleichsschema.

### Sätze und Namen, die nicht in `docs/design.md` stehen

Gebildet nach den Nachbarzeilen und 17.1. „…“ steht für „It is kept unchanged and left out of the project.“

| Befund | Satz |
| --- | --- |
| `damaged-line.unsupported-value` | Line 9 of links.jsonl holds a value that can’t be read exactly. … |
| `damaged-line.invalid-id` | Line 9 of links.jsonl has no valid ID. … |
| `damaged-line.foreign-type` | Line 9 of links.jsonl has a type that does not belong in this file. … |
| `damaged-line.id-in-two-files` | Line 9 of links.jsonl has an ID that another file uses as well. … |
| `damaged-line.forbidden-ends` | Line 9 of links.jsonl links two objects that this kind of link does not allow. … |
| `damaged-line.same-ends` | Line 9 of links.jsonl links an object to itself. … |
| `damaged-line.root-with-parent` | Line 9 of links.jsonl gives the root element a parent. … |
| `damaged-line.cycle` | Line 9 of links.jsonl links objects in a circle. … |
| `unknown-file` | The file tasks.jsonl is unknown to this version. … |
| `faulty-field`, Feld `key` | The field “Key” has a value that does not fit. It is kept unchanged. |
| `faulty-field`, `unknown-field` an einer Verknüpfung | The field “Port” of a link … |
| `duplicate-key` | The key EL-004 is used by more than one object. |

Die Sätze zu Fehlern sind ganze Sätze, die den Grund nennen und unter einem Feld stehen können. Wo `docs/design.md`, 15.3, einen Satz vorgibt, steht er wörtlich da (Test `approved texts`); die übrigen stehen in `packages/texts/src/errors.ts`, eine Zeile je Schlüssel. Beispiele: „Choose one of the values in the list.“, „The link “Realizes” is not possible between these objects.“, „The variant is still in use. Remove it from all objects and links first.“

Die Sätze aus Runde 1:

| Schlüssel | Satz |
| --- | --- |
| `error.store.disk-failed` | The project files could not be read or written. Check that the disk is not full and that no other program uses them. |
| `error.store.migration-failed` | The update to the new format version failed. Nothing was changed. |
| `error.store.duplicate-project` | Another folder holds the same project. Only the project in that folder can be opened. |
| `error.store.unknown-project` | The project was not found on this computer. |
| `error.store.unknown-backup` | The backup was not found. Choose another one. |
| `error.store.project-in-use` | This project is already open in another window of Platform. (wörtlich aus 15.3) |
| `error.store.project-not-open`, `error.not-found.session` | The project is no longer open. Open it again. |
| `error.store.changed-outside` | This project was changed outside Platform. Nothing was written. |
| `error.store.invalid-name` | The name of a file or a setting is not valid. |
| `error.store.project-exists` | This project already exists on this computer. |
| `error.store.unexpected` | Platform ran into an unexpected error. |
| `error.not-found.method` | The request “gadgets.list” does not exist. |
| `error.conflict.outdated` | The project was changed in the meantime. Try again. |
| `error.internal.connection-closed` | The background service has stopped. Start Platform again. |

**Eine Abweichung vom Wortlaut:** 15.3 sagt „The update to format version 2 failed. Nothing was changed.“ Der Speicher gibt mit `migration-failed` nur die Sicherungskopie an, nicht die Zahl; deshalb steht hier „the new format version“. Gäbe er die Version mit, ließe sich der Satz wörtlich übernehmen. In v0.1a kommt der Fall nicht vor, weil es keine Migration gibt.

Namen von Feldern ohne Zeile in 17.4: „Phase“, „Phases“, „Currency“, „Counters“ (Projekt, nur in Befunden zu `project.json`), „Review flag“ (17.7), „Properties“ (11.2), „Parent element“ (17.7).

## 6. Abweichungen von docs/architecture/

Keine. Die zwei Stellen aus Runde 0 stehen in `02-befehle.md`, Abschnitt 7.

## 7. Neue Abhängigkeiten

Keine fremden. Die drei Module und `texts` binden für ihre Tests `@platform/testing` ein (`devDependencies`); dadurch ändert sich `pnpm-lock.yaml`.

## 8. Nicht geprüft

- **Ob der Speicher und das Protokoll genau diese Schlüssel nennen:** Die Liste ist aus den Berichten und Zweigen von AP5 und AP6a abgelesen. Den Abgleich mit dem echten Code baut AP6b.
- **Schlüssel aus `packages/host/src/host.ts`** (AP1): absichtlich ohne Text, AP6a entfernt sie.
- **Mac und Windows:** nur über die Läufe bei GitHub, nicht selbst bedient.
- **Zeit am großen Projekt:** für die Befehle der Module nicht gemessen. Sie bestehen aus den Schritten, die AP3 gemessen hat.
- **Wirkung in der Oberfläche:** Die Texte hat niemand am Bildschirm gesehen.

## 9. Für die Nachbarn

**AP6b (Dienst)**

- `composeSchema(moduleModels)` gibt das wirksame Schema, `moduleEngines.flatMap((engine) => engine.commands ?? [])` die Befehle, `moduleModels.flatMap((model) => model.rules ?? [])` die Regeln für `evaluateRules`. `modules: moduleModels` passt in `createEngine`.
- Die Phasen für `projects.create` schickt die Oberfläche mit; der Dienst braucht die Liste nicht.
- Die Schlüssel des Speichers und des Protokolls stehen in `textRefs` als Liste von Hand. AP6b sollte sie mit den Kennungen aus `core/ports` und `protocol` vergleichen.
- `kernel` hat für jede Art von Befund eine eigene Regel. Zusammen geben sie dasselbe wie `modelFindings`; beide auszuwerten verdoppelte die Befunde.

**AP5, AP6a:** Neue Schlüssel kommen in `packages/testing/src/text-refs.ts` und nach `packages/texts`; fehlt eines von beidem, scheitert `texts.test.ts`.

**AP7 bis AP9 (Oberfläche)**

- Das Fenster braucht eine eigene Liste der Einstiege `model` aller Module, etwa neben `apps/desktop/src/renderer/module-uis.ts`. `host` gibt `moduleModels` und `moduleEngines` nicht heraus, und das Fenster dürfte `host` auch nicht einbinden.
- Phasen für `projects.create`: `defaultPhaseIds.map((id) => ({ id, title: phaseTexts[id] }))`. `ui` darf Module nicht einbinden; die Liste kommt also vom Fenster (`apps/desktop`) oder aus der Oberflächen-Seite von `kernel`.
- `error.store.project-in-use` hat den Satz für das Öffnen. Beim Entfernen und Einspielen ist das Projekt oft im selben Fenster offen: Dort gelten die Sätze aus 15.3 („Can’t remove “Tangara”: the project is open.“), die AP7 anlegt.
- „Can’t undo: the title was changed in the meantime.“ setzt die Oberfläche zusammen: „Can’t ‹Aktion›: “ und der Satz aus `messageText`, mit kleinem Anfangsbuchstaben. Der Kern sagt nicht, welche Aktion der Nutzer wollte.
- `name` immer mitgeben, wenn `issues[].objectId` ein Objekt nennt: „Can’t move “Mainboard” into one of its own child elements.“ Ohne Namen steht dort „the element“.
- „Genauere Fassungen“ aus 17.6 (etwa „Collapse subsystem“) und Texte für `batch` („Edit 3 elements“) legt das Paket an, das sie braucht, ebenso Kurzformen für Spalten („Qty“).
- Einem Feld von `interface.connect` und `element.create` Leerzeichen am Rand vorher abschneiden.

**AP10 (Systemgraph)**

- Zieht der Nutzer einen Kasten in einen anderen, geht mit der alten Lage auch die festgelegte Größe und der zugeklappte Zustand verloren: `position` kennt nur `view`, `x` und `y`. So steht es in `02-befehle.md`. Wer beides behalten will, schickt `element.move` und `view.setNodes` in einem `batch`.
- `element.move` mit `position` im selben übergeordneten Element ersetzt nur `x` und `y`; Größe und Zuklappen bleiben. `view.setNodes` ersetzt den ganzen Eintrag, also `w`, `h` und `collapsed` immer mitsenden.
- „Nicht eingeordnet“ ist `unplacedElements.run(graph)` aus `@platform/module-architecture/model`.

## 10. Stand

- 22.12., 02:38 `9afd0ba` Berichtsdatei angelegt, erstes Hochladen
- 02:41 Import-Regeln mit Beispielen, Kern-Seiten und Befehle gebaut
- 02:51 `45b7b15`, `f872d71` Tests, Texte, Aufbau des Beispielprojekts; `pnpm check` und `pnpm test` sauber. Lauf auf Linux bei GitHub (50957846118) bestanden
- 02:55 Gegenproben; `stufe-v0.1a` bis `4ddc68b` zusammengeführt
- 02:57 `f697ff7` ein Satz geändert; `pnpm check` und `pnpm test` sauber
- 03:00 Bericht fertig. Der Lauf bei GitHub zu diesem letzten Commit steht in der Abschlussmeldung
- 03:25 Runde 1 begonnen, nach dem Neustart des Rechners fehlte nichts; `stufe-v0.1a` bis `74828cc` zusammengeführt (`660809e`)
- 03:28 `5795f45` Befunde 1 bis 3 und die vier Zusätze
- 03:31 `d8470cb` `pnpm check` und `pnpm test` sauber, Bericht nachgeführt. Der volle Lauf gehört zum letzten Commit und steht in der Abschlussmeldung
