# Bericht AP4 Kern-Seiten der Module

| | |
| --- | --- |
| Zweig | `ap/v0.1a/04-module` |
| Geprüfter Commit | `f697ff7` (danach nur dieser Bericht) |
| Basis | `stufe-v0.1a` bei `8d24360`; zusammengeführt bis `4ddc68b` (nur Dokumente) |
| Runde | 0 |
| Modell | Claude Opus 5.6 (`claude-opus-5-6`), Denkstufe laut Auftrag `high` |

## 1. Ergebnis

Alle sieben Abnahmepunkte sind erfüllt. Offen ist ein Teil der Texte: Die Schlüssel `error.store.*` aus AP5 fehlen noch, weil AP5 nicht zusammengeführt ist. Das ganze Beispielprojekt ließ sich mit den Befehlen der Stufe aufbauen; es fehlt keiner.

## 2. Abnahmepunkte

| Nr. | Punkt, in Stichworten | Test (Datei und Name) | Stand |
| --- | --- | --- | --- |
| 1 | Beispielprojekt nur mit Befehlen | `packages/host/src/sample-project.test.ts` › `is the same as the files, by short name, title, properties and links`. Beginnt mit einem Projekt, in dem nur das Wurzelelement steht. Verglichen wird alles außer den Kennungen: 60 Objekte, 110 Verknüpfungen, dazu Status, Beschreibung, Varianten, Lagen und die Zähler in `project.json` | erfüllt |
| 2 | `element.move`, `element.delete` | `packages/modules/architecture/src/engine/element-commands.test.ts`. Kreis: `is refused: into one of its own child elements`, `refuses a circle over several levels`. Lage: `drops the old position in every graph view`. Unterelemente: `deletes the elements inside as well, over all levels`, `lifts the elements inside by one level and drops their positions`. Schnittstellen: `keeps an interface with two or more ends left, and takes only the end`, `counts what goes with it: …`. Wurzelelement: `is refused: the root element` je Befehl | erfüllt |
| 3 | `note.create` | `packages/modules/kernel/src/engine/note-commands.test.ts` › `makes the first line the title, sets the time and links, all in one step` | erfüllt |
| 4 | Einstieg `model` importiert nur `core/model` und `extension-api` | `pnpm check`, Teil `imports`; Beispiele in `tools/checks/imports.test.ts` | erfüllt |
| 5 | Kein Modul importiert ein anderes; doppelte Kennungen | `tools/checks/imports.test.ts` › `modules/kernel/src/model/x.ts may not import modules/architecture/src/model` und ebenso für `engine` und `ui`. Kennungen: `packages/host/src/modules.test.ts` › `does not come about if a … has the name of another one`, `give no name twice to a command, a rule or a query` | erfüllt |
| 6 | Texte vollständig | `packages/texts/src/texts.test.ts`, Gruppen `names from the schema` und `texts that the service refers to`, jeweils in beide Richtungen. Befehle: `packages/host/src/modules.test.ts` › `have a text for every command` | erfüllt |
| 7 | Wirksames Schema gleich dem Vergleichsschema | `packages/host/src/modules.test.ts` › `is the reference schema, field by field` | erfüllt |

**Undo und Redo:** Jeder Befehl, der in diesen Tests gelingt, läuft über die Prüfbank `CommandBench` (`packages/testing`). Sie nimmt ihn zurück und wiederholt ihn, und sie scheitert, wenn die Dateien danach nicht bytegleich sind (beim Undo ohne die Zähler). Das gilt auch für jeden Schritt beim Aufbau des Beispielprojekts.

**Wie Punkt 6 zusammenhängt:** `texts` darf keine Module einbinden und `host` keine Texte. Deshalb steht die Liste aller Verweise auf Texte in `packages/testing/src/text-refs.ts`. Die Tests von `texts` vergleichen sie mit der Sammlung, in beide Richtungen. Die Prüfbank scheitert, wenn ein Befehl oder eine Ablehnung einen Schlüssel nennt, der dort fehlt. Für die Kennungen aus dem Kern übersetzt die Datei nicht, wenn eine fehlt.

## 3. Prüfbefehle

Ausgeführt auf Commit `f697ff7`:

    $ pnpm check
    ok     types (preload) (4.2 s)
    ok     types (web) (4.2 s)
    ok     imports (5.5 s)
    ok     types (pure) (9.2 s)
    ok     format (11.2 s)
    ok     types (node) (11.4 s)
    ok     types (test) (12.6 s)
    ok     lint (21.9 s)

    $ pnpm test
     Test Files  60 passed (60)
          Tests  1210 passed (1210)
       Duration  57.61s
    24 bestanden, 0 fehlgeschlagen.                          (Selbsttest handmodell-check)
    Ergebnis: gueltig, in deterministischer Schreibweise.    (Beispielprojekt)
    passed: 52, failed: 0                                    (Schutzvorrichtungen)

**Gegenproben, von Hand und nicht im Zweig belegt** (auf `f872d71`): 31 absichtlich eingebaute Fehler in Befehlen, Schema, Regeln und Texten, alle aufgefallen. Dazu jede der zwei neuen Importregeln einzeln abgeschaltet: Der Wächter-Test scheitert beide Male, mit 6 und mit 10 Fällen.

### Geschützte Dateien

Geändert sind `.dependency-cruiser.mjs` und `tools/checks/imports.test.ts`, mit dem Ja der Leitung (L-19). Es kommen zwei Regeln dazu; keine vorhandene Regel ist geändert:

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
| `@platform/module-kernel` | `kernelModel`: `note`, `view`, `variant`, drei Beziehungen, sechs Regeln (`kernel.root-replaced`, `damaged-line`, `unknown-file`, `faulty-field`, `duplicate-key`, `unknown-field`) | `kernelEngine`: die neun allgemeinen Befehle und `note.create` |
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

Namen von Feldern ohne Zeile in 17.4: „Phase“, „Phases“, „Currency“, „Counters“ (Projekt, nur in Befunden zu `project.json`), „Review flag“ (17.7), „Properties“ (11.2), „Parent element“ (17.7).

## 6. Abweichungen von docs/architecture/

Keine. Zwei Stellen in `02-befehle.md`, Abschnitt 7, bitte nachtragen: die freiwillige `id` bei `note.create` (Entscheidung 1) und was `links` bei `element.delete` zählt (Entscheidung 3).

## 7. Neue Abhängigkeiten

Keine fremden. Die drei Module und `texts` binden für ihre Tests `@platform/testing` ein (`devDependencies`); dadurch ändert sich `pnpm-lock.yaml`.

## 8. Nicht geprüft

- **Texte zu `error.store.*`:** nicht angelegt, AP5 ist nicht zusammengeführt. Sie kommen nach `packages/texts/src/errors.ts` und in `text-refs.ts`.
- **Schlüssel aus `packages/host/src/host.ts`** (`error.invalid-message`, `error.unknown-method`, `error.invalid-input`): kein Text. Sie stammen aus AP1, stehen in keinem der drei Berichte und gehören zurzeit AP6a.
- **Mac und Windows:** nicht gelaufen, nur Linux.
- **Zeit am großen Projekt:** für die Befehle der Module nicht gemessen. Sie bestehen aus den Schritten, die AP3 gemessen hat.
- **Wirkung in der Oberfläche:** Die Texte hat niemand am Bildschirm gesehen.

## 9. Für die Nachbarn

**AP6b (Dienst)**

- `composeSchema(moduleModels)` gibt das wirksame Schema, `moduleEngines.flatMap((engine) => engine.commands ?? [])` die Befehle, `moduleModels.flatMap((model) => model.rules ?? [])` die Regeln für `evaluateRules`. `modules: moduleModels` passt in `createEngine`.
- **`projects.create` braucht die neun Phasen der Vorgabe samt Titel** (`01-datenschema.md`, Abschnitt 9.1). Sie stehen bisher nur in `tools/handmodell-check` und in `docs/design.md`, 17.4; kein Modul und kein Text enthält sie, weil kein Auftrag sagt, wo sie wohnen sollen. Bitte vor AP6b festlegen.
- `kernel` hat für jede Art von Befund eine eigene Regel. Zusammen geben sie dasselbe wie `modelFindings`; beide auszuwerten verdoppelte die Befunde.

**AP5:** Neue Schlüssel kommen in `packages/testing/src/text-refs.ts` und nach `packages/texts`; fehlt eines von beidem, scheitert `texts.test.ts`.

**AP7 bis AP9 (Oberfläche)**

- „Can’t undo: the title was changed in the meantime.“ setzt die Oberfläche zusammen: „Can’t ‹Aktion›: “ und der Satz aus `messageText`, mit kleinem Anfangsbuchstaben. Der Kern sagt nicht, welche Aktion der Nutzer wollte.
- `name` immer mitgeben, wenn `issues[].objectId` ein Objekt nennt: „Can’t move “Mainboard” into one of its own child elements.“ Ohne Namen steht dort „the element“.
- „Genauere Fassungen“ aus 17.6 (etwa „Collapse subsystem“) und Texte für `batch` („Edit 3 elements“) legt das Paket an, das sie braucht, ebenso Kurzformen für Spalten („Qty“).
- Einem Feld von `interface.connect` und `element.create` Leerzeichen am Rand vorher abschneiden.

**AP10 (Systemgraph)**

- Zieht der Nutzer einen Kasten in einen anderen, geht mit der alten Lage auch die festgelegte Größe und der zugeklappte Zustand verloren: `position` kennt nur `view`, `x` und `y`. So steht es in `02-befehle.md`. Wer beides behalten will, schickt `element.move` und `view.setNodes` in einem `batch`.
- „Nicht eingeordnet“ ist `unplacedElements.run(graph)` aus `@platform/module-architecture/model`.

## 10. Stand

- 22.12., 02:38 `9afd0ba` Berichtsdatei angelegt, erstes Hochladen
- 02:41 Import-Regeln mit Beispielen, Kern-Seiten und Befehle gebaut
- 02:51 `45b7b15`, `f872d71` Tests, Texte, Aufbau des Beispielprojekts; `pnpm check` und `pnpm test` sauber. Lauf auf Linux bei GitHub (50957846118) bestanden
- 02:55 Gegenproben; `stufe-v0.1a` bis `4ddc68b` zusammengeführt
- 02:57 `f697ff7` ein Satz geändert; `pnpm check` und `pnpm test` sauber
- 03:00 Bericht fertig. Der Lauf bei GitHub zu diesem letzten Commit steht in der Abschlussmeldung
