# Bericht AP2 Kern: Modell

| | |
| --- | --- |
| Zweig | `ap/v0.1a/02-kern-modell` |
| Geprüfter Commit | `6be21fd` (danach nur dieser Bericht) |
| Basis | `stufe-v0.1a` bei `941c044`; für Runde 1 zusammengeführt bis `f5fc936` |
| Runde | 1 |
| Modell | Claude Opus 5.6 (`claude-opus-5-6`), Denkstufe laut `.claude/agents/builder.md`: `high` |

## Runde 1

Alle neun Befunde aus `ap02-pruefung.md` sind behoben. Zu 1 bis 6, 8 und 9 stand zuerst ein Test, der vorher scheiterte. Ausnahme ist Befund 1: Dort war der Code am Zeilenende schon richtig; der neue Test scheiterte vorher nur an dem, was Befund 9 verlangt, und die beiden Gegenproben des Prüf-Agenten fallen jetzt an ihm auf.

| Befund | Geändert | Beleg (Testdatei in `packages/core/src/model/`) |
| --- | --- | --- |
| 1 „Im Wortlaut“ am Rand der Zeile | Nur Test und Probe `kept-to-the-letter` | `broken-projects.test.ts` › `kept-to-the-letter: …`. Gegenprobe 1 (Leerzeichen am Ende fallen weg) scheitert dort, Gegenprobe 2 (neu geschrieben statt Wortlaut) an `line-of-foreign-type`; beides ohne die Zufallstests |
| 2 Doppelter Schlüssel | `parseJsonObject` antwortet `unsupported-value`, auf jeder Ebene, auch bei `"a"` neben `"\u0061"`. `project.json` und `schema.json`: `unreadable-file` | Probe `repeated-field`; `json.test.ts` › `refuses …, which names a key twice in one object`; `broken-projects.test.ts` › `… holds something that would get lost`. Dazu Proben für die zwei anderen Fälle derselben Zeile der Tabelle: `number-out-of-reach`, `nested-too-deep` |
| 3 `id` des Wurzelelements | Alles mit dieser `id` außer der ersten Elementzeile wird beiseitegelegt, bevor die Regel für zwei Dateien greift | Proben `root-id-in-two-files` (A), `root-id-elsewhere` (B), `root-id-on-link` (E); Gruppe `something else with the id of the root element` (5 Tests, jeder öffnet und schreibt zwei weitere Male: kein Ersatz, kein Kürzel, dieselben Bytes) |
| 4 Unveränderlicher Graph | Listen von `objects`, `links`, `objectsWithKey` und `notes` sind eingefroren; `notes` wird dabei kopiert. Kein messbarer Preis, siehe Abschnitt 3 | `graph.test.ts` › `hands out lists and notes that nobody can change` |
| 5 Verstoß wechselt den Platz | `newViolations` zählt, wie oft derselbe Verstoß in einer Liste vorkommt, und sieht vom Platz ab. Damit Plätze erkennbar sind, stehen sie in `path` jetzt als Zahl | `violation.test.ts` › `does not take a violation for new that only moved within its list` |
| 6 Verweise auf eine `id` | Neu: `referencesTo(graph, ids)` | `references.test.ts`; ein Zufallstest vergleicht mit dem, was `objectViolations` und `linkViolations` nach dem Löschen melden |
| 7 Zeitgrenze | 120 s für alle Eigenschaftstests des Kerns; Zahl der Fälle unverändert. Auf dem Mac brauchte der langsamste in Runde 0 4,4 s | Lauf auf allen drei Systemen |
| 8 Zahlen in jeder Schreibweise | Verglichen wird der Zahlenwert, gleich wie geschrieben. Das gilt jenseits der genau zählbaren ganzen Zahlen und ganz nahe an null; dazwischen werden Kommazahlen weiter gekürzt | `json.test.ts` › `refuses the number …`, `accepts the number …` |
| 9 Leerzeile und BOM | Leerzeile nur bei Leerzeichen, Tabulator, CR. BOM nur am Anfang der Datei, und nur einer | Probe `kept-to-the-letter`; `a kept line that begins with a mark stays what it is at the start of a file` |

**Was „im Wortlaut“ am Zeilenende heißt.** Eine Zeile reicht bis zum LF. Alle CR unmittelbar vor dem LF gehören zum Zeilenende und fallen weg; geschrieben wird immer nur LF. Alles andere bleibt: Leerzeichen und Tabulatoren am Anfang und am Ende, ein CR mitten in der Zeile, ein BOM am Anfang einer Zeile, die nicht die erste der Datei ist, geschützte Leerzeichen. Ein einzelner BOM ganz am Anfang der Datei gehört zur Datei, nicht zur Zeile.

**Eine Folge von Befund 9, die niemand verlangt hat, die aber nötig war:** Beginnt eine beiseitegelegte Zeile mit einem BOM und rückt beim Schreiben an den Anfang der Datei (weil diese sonst keine Zeile hat), hielte das nächste Lesen ihn für den BOM der Datei. Deshalb steht dann ein zweiter davor. Das ist der einzige Fall, in dem eine geschriebene Datei mit einem BOM beginnt.

**Bestehende Tests:** Eine Stelle geändert, auf Weisung der Leitung, dazu die Zeitgrenzen. `the project opens, and nothing gets lost` in `notation-properties.test.ts` war nachweislich falsch: Der Test zählte eine Zeile nur aus einem BOM oder einem geschützten Leerzeichen als Leerzeile, was `01-datenschema.md`, Abschnitt 3, seit Befund 9 ausschließt. Er erkennt Leerzeilen jetzt mit `/[^ \t\r]/` und nimmt vorher den einen BOM am Anfang der Datei weg, wie es dieselbe Regel verlangt. Zum Wurzelelement musste keine Erwartung geändert werden.

**Gegenproben dieser Runde:** 16 absichtlich eingebaute Fehler an den neuen Stellen, ohne die Zufallstests der Schreibweise: alle fielen auf.

**Rückfrage, beantwortet:** Befunde zu beiseitegelegten Verknüpfungen behalten `objects: []` (`03-module.md`, berichtigt in `ecf3198`).

## 1. Ergebnis

Fertig, alle sieben Abnahmepunkte sind erfüllt, alle Befunde der Prüfung behoben. Offen ist nichts, was AP3 oder AP5 aufhält.

## 2. Abnahmepunkte

Alle Testdateien liegen in `packages/core/src/`.

| Nr. | Punkt, in Stichworten | Test (Datei und Name) | Stand |
| --- | --- | --- | --- |
| 1 | Beispielprojekt lesen und bytegleich schreiben | `model/sample-projects.test.ts` › `the sample project` › `is written with the same bytes, every file` (alle 10 Dateien, verglichen werden Bytes) und `is read without a finding, with all objects and links` (60 Objekte, 110 Verknüpfungen) | erfüllt |
| 2 | Kaputte Projekte: Probedatei und Verhalten je Zeile der Tabelle | `model/broken-projects.test.ts`, Zuordnung unten. Ein Test am Ende scheitert, wenn eine Probedatei von keinem Test benutzt wird | erfüllt |
| 3 | Schreiben und Lesen ergibt dasselbe Modell; Reihenfolge der Eingabe ändert die Bytes nicht | `model/notation-properties.test.ts` › `writing and reading gives the same model`, `reading and writing gives the same bytes`, `the order of lines and fields that were read does not change the bytes` | erfüllt |
| 4 | Produktcode von `core` importiert nur Zod | `pnpm check`, Teil `imports`; dass die Regel greift, belegt `tools/checks/imports.test.ts` aus AP1. Tatsächlich importiert der Kern zurzeit gar kein Paket | erfüllt |
| 5 | Unbekannte Felder bleiben erhalten | `model/unknown-fields.test.ts` (alle vier Tests; einer mit beliebigen JSON-Werten) | erfüllt |
| 6 | Probe-Migration 1 → 2, zwei Schritte verketten, ohne Dateien | `engine/migration.test.ts` › `turns files of version 1 into files of version 2`, `chains two steps, in the order of the versions` | erfüllt |
| 7 | Probeprojekt „Grenzfälle“ bytegleich; `{"10":1,"9":2}` richtig, `{"9":2,"10":1}` falsch | `model/sample-projects.test.ts` › `the project with the edge cases` (bytegleich, alle verlangten Fälle vorhanden); `model/notation.test.ts` › `takes {"10":1,"9":2} as written correctly and {"9":2,"10":1} as wrong` | erfüllt |

**Zu Punkt 2: Zeile der Tabelle, Probedatei, Test.** Jede Probe ist ein kleines ganzes Projekt in `packages/testing/fixtures/broken/<Name>/`. Zeilen der Tabelle mit mehreren Fällen haben mehrere Proben.

| Zeile der Tabelle | Probe | Test in `broken-projects.test.ts` (Anfang des Namens) |
| --- | --- | --- |
| Zeile ist kein JSON | `line-not-json`; dazu aus `01-datenschema.md`, Abschnitt 3: `line-without-valid-id`, `line-of-foreign-type` | `… is set aside, the project opens` |
| Unbekannter Wert einer Auswahl, falscher Datentyp | `unknown-choice`, `wrong-data-type` | `… the object is loaded, the field stays as it is and is reported`; `… the field can be replaced or cleared, the others changed` |
| Unbekanntes Feld | `unknown-field` | `unknown-field: is loaded, kept and reported` |
| Verknüpfung ins Leere | `dangling-link` | `dangling-link: is set aside and reported` |
| Zwei übergeordnete Elemente, Kreis | `two-parents`, `cycle` | `… is set aside and reported`; `two-parents: the older link stays`; `cycle: only the youngest link is taken out` |
| Doppelte Kennung in einer Datei, doppelte Verknüpfung | `duplicate-id`, `duplicate-link` | `duplicate-id: in one file the first line counts`; `duplicate-link: the one with the smaller id stays`. Getrennte Varianten: `is no damage if the variants …` |
| Dieselbe Kennung in zwei Dateien | `id-in-two-files` | `id-in-two-files: both lines are set aside, the project opens` |
| Wurzelelement beschädigt | `root-line-damaged` | Gruppe `root-line-damaged` (5 Tests: Ersatz, Aufbau, Schreiben und wieder Lesen, Zeile fehlt, `id` gehört etwas anderem) |
| Wurzelelement: etwas anderes trägt seine Kennung (Runde 1) | `root-id-in-two-files`, `root-id-elsewhere`, `root-id-on-link` | Gruppe `something else with the id of the root element` |
| Doppelter Schlüssel, Zahl, mehr als 100 Ebenen (Runde 1) | `repeated-field`, `number-out-of-reach`, `nested-too-deep` | `… is set aside and reported` in `a line that would not come back the same` |
| Wortlaut am Rand der Zeile (Runde 1, Befund 1) | `kept-to-the-letter` | `kept-to-the-letter: …` |
| Doppeltes Kürzel | `duplicate-key` | `duplicate-key: both objects are loaded, one warning names them` |
| Unerlaubte Beziehung | `forbidden-relation` | `forbidden-relation: is set aside and reported` |
| Falsche Reihenfolge, CRLF, BOM | `wrong-order`, `crlf`, `byte-order-mark` | `… is loaded without a finding and becomes strict when written` |
| Neuere Formatversion | `newer-format` | `newer-format: gives the reason and no model` |
| `project.json` fehlt oder ist kein JSON (Sache von AP5) | `project-not-json` | Der Kern gibt den Grund zurück; mitgetestet, aber AP5 prüft das Verhalten des Speichers |

## 3. Prüfbefehle

Ausgeführt auf Commit `b8067fc`; auf `6be21fd` wiederholt, mit demselben Ergebnis (8 von 8, 579 Tests, 52):

    $ pnpm check
    ok     types (web) (2.9 s)
    ok     types (preload) (3.1 s)
    ok     types (pure) (3.3 s)
    ok     imports (3.9 s)
    ok     types (node) (5.7 s)
    ok     format (5.7 s)
    ok     types (test) (6.3 s)
    ok     lint (12.3 s)

    $ pnpm test
     Test Files  33 passed (33)
          Tests  579 passed (579)
       Duration  29.43s
    24 bestanden, 0 fehlgeschlagen.                          (Selbsttest handmodell-check)
    Ergebnis: gueltig, in deterministischer Schreibweise.    (Beispielprojekt)
    passed: 52, failed: 0                                    (Schutzvorrichtungen)

**Weitere Belege, von Hand ausgeführt** (Runde 0, wo nichts anderes steht)

- Unabhängige Gegenprobe: `node tools/handmodell-check/src/check.ts` meldet das Probeprojekt „Grenzfälle“ als gültig und richtig geschrieben. Die Proben unter `broken/` meldet es alle, bis auf `unknown-field` (dort nur Hinweise, wie vorgesehen); an `byte-order-mark` und `project-not-json` bricht es mit einem JSON-Fehler ab.
- Die Probedaten sind nicht mit der Schreibfunktion des Kerns erzeugt, sondern mit einem Wegwerfskript, das die Reihenfolge fest vorgibt.
- Die Eigenschaftstests einmal mit 15.000 statt 300 Fällen je Gesetz und einem anderen Startwert: bestanden. In Runde 1 noch einmal mit 6.000 Fällen, mit der genaueren Regel für Leerzeilen: bestanden.
- Absichtlich eingebaute Fehler: 29 verschiedene Änderungen am Code, je ein Testlauf. 22 fielen sofort auf. Fünf deckten Lücken in den Tests auf; die Lücken sind geschlossen, und alle fünf fallen jetzt auf. Eine traf überflüssigen Code; er ist entfernt. Eine betrifft nur eine Beschleunigung ohne Wirkung auf das Ergebnis.

**Zeit, früher Wert.** Befehl, im Wurzelordner:

    node packages/testing/src/measure-core.ts

Großes Projekt: 5.000 Objekte, 15.000 Verknüpfungen, 3,24 MB, fester Startwert. Rechner der Sitzung, 4 Kerne Xeon 2,1 GHz, Node 22.23.5. Millisekunden. „Vorher“ ist der Code von `a7f463c`, „nachher“ `b8067fc`, je drei Läufe mit 15 Wiederholungen; die Rohdaten sind die des letzten Laufs.

| Was | Vorher, Median der drei Läufe | Nachher, Median der drei Läufe | Rohdaten nachher |
| --- | --- | --- | --- |
| Lesen, einschließlich aller Prüfungen und Befunde | 196, 191, 186 | 197, 191, 190 | 251, 211, 215, 200, 189, 186, 190, 195, 195, 178, 174, 179, 175, 181, 206 |
| Schreiben, alle Dateien | 51, 48, 45 | 46, 45, 44 | 45, 45, 44, 45, 44, 45, 48, 43, 43, 43, 43, 52, 45, 43, 44 |
| Schreiben, nur `links.jsonl` (2,0 MB) | 29, 28, 26 | 26, 25, 25 | 25, 25, 26, 25, 25, 25, 26, 25, 26, 28, 25, 27, 28, 25, 25 |
| Schreiben, nur `elements.jsonl` (0,7 MB) | 13, 12, 13 | 12, 11, 12 | 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12, 12 |
| 500 einzelne Änderungen nacheinander am Graphen | 18, 18, 17 | 16, 28, 16 | 21, 19, 19, 17, 16, 25, 18, 16, 16, 16, 15, 15, 16, 16, 16 |

Nichts ist spürbar langsamer geworden. Der eine Wert von 28 ms trat in den anderen Läufen nicht wieder auf, auch nicht in einem vierten (16 ms). `referencesTo` für 100 Objekte: 1 ms, erster Aufruf 3 ms. Die Werte aus Runde 0 (Lesen 281 ms) stammen aus einem Lauf im Testwerkzeug und sind mit diesen nicht vergleichbar. Für das Öffnen zählt der erste Wert, 242 bis 263 ms, weil dort noch nichts aufgewärmt ist. Die Grenze für das Laden ist 1 s, einschließlich der Zeit für die Platte.

## 4. Was gebaut wurde

**`@platform/core/model`**

| Export | Wozu |
| --- | --- |
| `readProject(files, schema)` | Liest Dateiinhalte (`ProjectFiles`: Name relativ zu `.platform`, etwa `data/elements.jsonl`, und Text). Ergebnis: Graph, Befunde und, falls nötig, `rootReplacement`; oder `ok: false` mit Grund (`missing-file`, `unreadable-file`, `invalid-project`, `newer-format`, `older-format`) |
| `readFormatVersion(files)` | Nur die Formatversion, für jede Version |
| `writeProject(graph)`, `writeDataFile(graph, name)`, `writeProjectFile`, `writeSchemaFile` | Schreiben. `writeDataFile` gibt `undefined`, wenn die Datei nicht existieren darf |
| `createGraph(content)`, `Graph`, `GraphReader`, `GraphChange` | Der unveränderliche Graph. `with(change)` gibt einen neuen und teilt alles Unveränderte mit dem alten. Lesen: `object`, `link`, `objects(type?)`, `links(type?)`, `objectsWithKey`, `linksOf(id, {type, direction})`, `neighbors`, `reachable`, `path`; dazu `schema`, `project`, `notes` (beiseitegelegte Zeilen, unbekannte Dateien, Inhalt von `schema.json`). Alle Listen aufsteigend nach `id`. Zeilen, die Listen von `objects`, `links`, `objectsWithKey` und `notes` sind eingefroren: Wer sie sortieren will, kopiert sie zuerst |
| `objectViolations`, `linkViolations`, `projectViolations` | Verstöße einer Zeile: Feldpfad, Art, Wert. Der Feldpfad (`FieldPath`) ist eine Liste aus Namen und, seit Runde 1, Zahlen für Plätze in Listen: `['props', 'columns', 0, 'width']`. `newViolations(vorher, nachher)` gibt die neuen; `fieldOf` das Feld dazu |
| `referencesTo(graph, ids)`, `Reference` (neu in Runde 1) | Welche Zeilen in ihren Feldern auf diese `id` verweisen; Form in Abschnitt 9, AP3 |
| `linkProblem(graph, link)`, `variantsOverlap` | Die Regel, die eine Verknüpfung im Zusammenhang verletzt: Enden, Wurzelelement, Doppelte, zweites übergeordnetes Element, Kreis |
| `modelFindings(graph)` und einzeln `damagedLineFindings`, `rootReplacedFindings`, `faultyFieldFindings`, `duplicateKeyFindings`, `unknownFieldFindings` | Befunde als reine Funktionen über den Graphen. AP4 macht daraus die Regeln von `kernel` |
| `composeSchema(contributions)`, `Schema`, `schemaIndex`, `allowsType`, `dataFileNames`, `TypeDef`, `RelationDef`, `PropDef`, `MetricDef`, `SchemaContribution` | Schema als Daten, das wirksame Schema und das Nachschlagen darin. Doppelte Kennungen, Dateinamen, Präfixe und Eigenschaften kommen als Fehlerliste zurück |
| `ModelObject`, `Link`, `Project`, dazu `titleOf`, `keyOf`, `statusOf`, `descriptionOf`, `propsOf`, `variantsOf`, `currencyOf`, `phaseIdsOf`, `counterOf`, `raiseCounter` | Zeilen im Speicher sehen aus wie in der Datei. Weil ein Feld fehlerhaft sein darf, sind alle Felder außer `id`, `type`, `source`, `target` und `root` als „irgendein JSON-Wert“ typisiert; die Funktionen geben nur heraus, was den richtigen Datentyp hat |
| `isId`, `creationTime`, `formatKey`, `parseKey`, `nextKey` | Kennungen und Kürzel |
| `normalizeObject`, `normalizeLink`, `normalizeProject`, `compactJson`, `prettyJson`, `compareText` | Die eine Schreibweise. `Graph.with` ruft das Normalisieren selbst auf |
| `Finding`, `TextRef`, `FORMAT_VERSION`, `ROOT_TYPE`, `STRUCTURE_RELATION` | gemeinsame Formen und Festwerte |

**`@platform/core/ports`**: `Clock` (`now()`: Text wie in den Dateien, `2026-12-21T20:15:00Z`), `IdSource` (`next()`: ULID, aufsteigend).

**`@platform/core/engine`**: `migrateFiles(files, { steps, target? })` und `MigrationStep` (`from`, `migrate(files)`). Mehrere Schritte derselben Version (einer je Modul) laufen nacheinander; die Zahl in `project.json` setzt der Rahmen. Fehlt ein Schritt oder scheitert einer, kommt ein Fehler als Wert zurück und nichts Halbes.

**`@platform/testing`**: `referenceSchema`, `referenceContributions` (das Vergleichsschema, nach Modulen aufgeteilt und zusammengesetzt), `loadSampleProject`, `loadEdgeCases`, `loadBrokenProject`, `brokenProjectNames`, `loadProjectFiles(ordner)`, `createFixedClock`, `createFixedIds`, `fixedId(n)`, `arbitraryGraph()`, `arbitraryJson` (Erzeuger für Eigenschaftstests), `createLargeProject({ objects, links, seed? })`, `hasOnlyValidLinks`. Nicht herausgegeben: das Messskript `src/measure-core.ts`.

**Schlüssel der Texte, die AP4 anlegt**

| Schlüssel | Angaben |
| --- | --- |
| `finding.damaged-line.` mit `not-an-object`, `unsupported-value`, `invalid-id`, `foreign-type`, `duplicate-id`, `id-in-two-files`, `missing-end`, `forbidden-ends`, `same-ends`, `root-with-parent`, `duplicate-link`, `too-many-incoming`, `cycle` | `file`, `line` |
| `finding.unknown-file` | `file` |
| `finding.root-replaced` | keine |
| `finding.faulty-field`, `finding.unknown-field` | `field` (Feldpfad, etwa `props.quantity`), bei Verknüpfungen auch `link` |
| `finding.duplicate-key` | `key` |
| `error.open-project.` mit `missing-file`, `unreadable-file`, `invalid-project`, `newer-format`, `older-format` | `file` |

## 5. Entscheidungen

1. **Prüfregeln ohne Zod.** Sie werden direkt aus der Beschreibung ausgeführt. So trägt jeder Verstoß Ort, Art und Wert, wie AP3 es zum Vergleichen braucht, ohne Übersetzung aus den Meldungen von Zod. Zod bleibt für die Eingaben der Befehle (`02-befehle.md`, Abschnitt 2). Umkehrbar: nur `violation.ts`.
2. **Kreise in `runs-on` und `derives-from`** werden beim Lesen behandelt wie in `contains`. Die Tabelle nennt nur `contains`, Abschnitt 8 verbietet Kreise aber auch dort.
3. **Verknüpfung, die dem Wurzelelement ein übergeordnetes Element gibt, und Verknüpfung mit sich selbst**: werden beiseitegelegt. Die Tabelle nennt beide nicht; erlaubt sind sie nach Abschnitt 6 und 8.1 nicht.
4. **Zahlen, die JavaScript nicht unverändert halten kann** (etwa `12345678901234567890`, `9007199254740993.0` oder `1e999`), doppelte Schlüssel in einem Objekt und Werte, die tiefer als 100 Ebenen verschachtelt sind: Die ganze Zeile wird beiseitegelegt (`unsupported-value`), sonst stünde nach dem Schreiben etwas anderes da. Kommazahlen mit überflüssigen Stellen werden dagegen gekürzt, wie Abschnitt 3 es will.
5. **Verweise in Feldern.** Zeigen `scope` oder `variants` auf nichts, ist das ein fehlerhaftes Feld. Fehlt dagegen ein Objekt, dessen Lage in einer Ansicht steht, meldet `objectViolations` das für AP3 (`missing-object-of-entry`), aber es entsteht kein Befund: Die beschädigte Zeile ist schon gemeldet, und „ersetzen oder leeren“ würde alle Lagen kosten.
6. **Befund für eine unbekannte Datendatei** (`data/tasks.jsonl` ohne Typ im Schema): Stufe `problem`, ohne Zeile. Die Datei wird nie geschrieben. Die Tabelle in `03-module.md` kennt den Fall nicht.
7. **Befund zu einer Verknüpfung**: `objects` nennt ihre beiden Enden, die Kennung der Verknüpfung steht in `params.link`. Befunde zu `project.json` und `schema.json` haben `source` ohne Zeile. `source.file` ist der reine Dateiname (`elements.jsonl`), wie im Satz des Designs.
8. **`project.json` ohne gültige `id`, `root` oder `formatVersion`** öffnet nicht (`invalid-project`). Andere fehlerhafte Felder darin sind Befunde.
9. **Datum und Zeitpunkt** werden auch auf den Kalender geprüft (kein 30. Februar).
10. **`nextKey`** überspringt Kürzel, die schon vergeben sind. Das greift nur, wenn der Zähler von außen beschädigt wurde.
11. **`packages/core/package.json`** hat `@platform/testing` unter `devDependencies`, wie `host` es hat; ohne das finden die Tests das Paket nicht. Dadurch änderte sich auch `pnpm-lock.yaml`.

## 6. Abweichungen von docs/architecture/

Keine. Die fünf Beobachtungen aus Runde 0 hat die Leitung in `01-datenschema.md`, `03-module.md` und `05-teststrategie.md` eingetragen (Entscheidung L-14).

Zwei Anmerkungen, beide ohne Folgen für den Bau:

1. Der zweite BOM aus „Runde 1“ steht seit `f5fc936` in `01-datenschema.md`, Abschnitt 3.
2. `limit` an der Anforderung (Abschnitt 7.4, „ab v0.3“) meldet der Kern bis dahin als unbekanntes Feld.

## 7. Neue Abhängigkeiten

Keine fremden. `core` bindet `@platform/testing` für Tests ein (Abschnitt 5, Punkt 11).

## 8. Nicht geprüft

- **Mac und Windows von Hand:** nur über die Läufe bei GitHub (Abschnitt 10), nicht selbst bedient.
- **Einfrieren des Schemas:** `graph.schema` ist das Objekt, das der Aufrufer übergibt; es ist nicht eingefroren und nicht kopiert. Befund 4 nannte es nicht.
- **Dass eine Zeile, die der Speicher schon falsch entschlüsselt hat,** erhalten bleibt: siehe Abschnitt 9, AP5.
- **Wirkung einer Migration auf ein echtes späteres Format:** Es gibt nur die Probe im Test. Probedateien „vorher und nachher“ unter `fixtures/migrations/` gibt es erst mit der ersten echten Migration.
- **Speicherbedarf** des Graphen: nicht gemessen.

## 9. Für die Nachbarn

- **AP3**
  - `graph.with(…)` prüft nichts und normalisiert. Was im Änderungssatz stehen soll, deshalb aus dem neuen Graphen lesen, nicht aus der Eingabe.
  - Stufe 3 für eine berührte Zeile: `newViolations(objectViolations(alt, vorher), objectViolations(neu, nachher))`, für Verknüpfungen dazu `linkProblem(neu, link)`. Ein geänderter fehlerhafter Wert gilt als neuer Verstoß, ein unveränderter nicht.
  - Löschen: `referencesTo(graph, ids)` gibt alle Verweise auf diese Kennungen in Feldern, die das Schema kennt: Datentyp `ref`, Schlüssel einer `map` mit `id` (die Lage in Ansichten) und `variants`, an Objekten und Verknüpfungen. Form je Verweis: `{ target, kind: 'object' | 'link', id, path }`. `target` ist die gesuchte Kennung, `id` die Zeile, die verweist. `path` nennt die Stelle: `['props', 'scope']`, `['variants', 0]` oder bei einer `map` den ganzen Eintrag, `['props', 'nodes', '<id>']`. Reihenfolge: Objekte, dann Verknüpfungen, je nach `id`.
  - Ein Aufruf geht alle Zeilen durch. Beim Löschen vieler Objekte alle Kennungen auf einmal übergeben, nicht einzeln.
  - Nicht enthalten: Ausgang und Ziel einer Verknüpfung (dafür `linksOf`), `root` in `project.json`, unbekannte Felder.
  - Sache von AP3 bleiben: eindeutige Kürzel (`objectsWithKey`) und dass das Wurzelelement bestehen bleibt.
  - Zähler: `nextKey`, dann `raiseCounter` in derselben Änderung. `raiseCounter` senkt nie.
  - `arbitraryGraph()` liefert gültige Modelle für Eigenschaftstests.
- **AP4**
  - Module melden ihre Teile als `SchemaContribution`. `cost` bekommt seine Einheit immer aus `project.json`, gleich was unter `units` steht.
  - Der Vergleich mit dem Vergleichsschema (Abnahmepunkt 7 dort) geht gegen `referenceSchema`.
- **AP5**
  - Den BOM nicht selbst entfernen; das macht der Kern. `TextDecoder` entfernt ihn ungefragt, außer mit `ignoreBOM: true`; `readFile(…, 'utf8')` lässt ihn stehen. Nimmt der Speicher einen weg und der Kern noch einen, ändert sich im Sonderfall aus „Runde 1“ eine beiseitegelegte Zeile.
  - `project.json` oder `schema.json` mit doppeltem Schlüssel oder nicht haltbarer Zahl: `unreadable-file`, also nicht öffnen.
  - Dateien als UTF-8 lesen und dabei auf ungültige Bytes achten. Node ersetzt sie sonst stillschweigend durch `U+FFFD`; dann bleibt eine beschädigte Zeile nicht mehr im Wortlaut.
  - `project.json` in älterer Version: `readProject` antwortet `older-format`; dann `migrateFiles`, dann noch einmal `readProject`. Eine Datei, die im Ergebnis fehlt, wird gelöscht.
  - Dateien, die `graph.notes.unknownFiles` nennt, nicht löschen.
- **AP6**
  - `rootReplacement` enthält Ersatz und Projekt vor der Änderung des Zählers; daraus entsteht der Änderungssatz mit `origin: 'external'`. Mit dem nächsten Speichern müssen `elements.jsonl` und `project.json` geschrieben werden.
  - Beiseitegelegte Zeilen rücken beim Schreiben ans Ende ihrer Datei. `line` in `graph.notes.setAside` stammt vom Lesen und stimmt danach nicht mehr; die neue Nummer ist die Zahl der gültigen Zeilen dieser Datei plus der Platz in der Liste. Der Befund nennt sonst die falsche Zeile. Mit `graph.with({ notes })` lässt sich das nachführen.
  - `TextRef` steht jetzt auch in `core/model`; die vorläufige Fassung in `protocol` kann darauf verweisen.
- **Alle**
  - `packages/testing/src/reference-schema.ts` darf es nicht geben: `tools/checks/check.test.ts` legt in seiner Kopie des Repositorys eine Datei unter diesem Namen an und überschreibt sie. Deshalb heißt sie `comparison-schema.ts`.
  - fast-check begrenzt Listen von sich aus auf etwa zehn Einträge, auch bei größerem `maxLength`; für mehr braucht es `size: 'max'`.

## 10. Stand

- 23:08 `1b31749` Berichtsdatei angelegt
- 23:19 `b11fe4d` Schema, Graph, Schreibweise, Lesen und Schreiben, Probeprojekte; Punkte 1, 2, 3, 7
- 23:23 `8adbd41` Rahmen für Migrationen, Tests für Graph, Regeln, Verstöße; Punkte 5, 6. Lauf bei GitHub gescheitert: Name einer Datei stieß mit den Proben von `check.test.ts` zusammen
- 23:35 `a1cb1d9` Name geändert, Tests nach den eingebauten Fehlern nachgeschärft; `pnpm check` und `pnpm test` sauber, Lauf auf Linux bei GitHub (50926562755) bestanden
- 23:38 Bericht fertig
- 22.12., 00:01 `46c1fc1` Runde 1 begonnen, `stufe-v0.1a` zusammengeführt (`ecf3198`), Ausgangswerte gemessen
- 00:06 `b8067fc` alle neun Befunde behoben, Messskript; `pnpm check` und `pnpm test` sauber
- 00:14 `6be21fd` Zufallstest zur Leerzeile berichtigt, `stufe-v0.1a` bis `f5fc936` zusammengeführt
