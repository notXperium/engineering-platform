# Bericht AP2 Kern: Modell

| | |
| --- | --- |
| Zweig | `ap/v0.1a/02-kern-modell` |
| Geprüfter Commit | `a1cb1d9` (danach nur dieser Bericht) |
| Basis | `stufe-v0.1a` bei `941c044` |
| Runde | 0 |
| Modell | Claude Opus 5.6 (`claude-opus-5-6`), Denkstufe laut `.claude/agents/builder.md`: `high` |

## 1. Ergebnis

Fertig, alle sieben Abnahmepunkte sind erfüllt. Fünf Beobachtungen zur Architektur stehen in Abschnitt 6; keine hat den Bau aufgehalten, eine davon (dieselbe `id` des Wurzelelements in zwei Dateien) braucht eine Entscheidung vor AP5.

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

**Zu Punkt 2: Zeile der Tabelle, Probedatei, Test.** Jede Probe ist ein kleines ganzes Projekt in `packages/testing/fixtures/broken/<Name>/`. Zeilen der Tabelle mit zwei Fällen haben zwei Proben.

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
| Doppeltes Kürzel | `duplicate-key` | `duplicate-key: both objects are loaded, one warning names them` |
| Unerlaubte Beziehung | `forbidden-relation` | `forbidden-relation: is set aside and reported` |
| Falsche Reihenfolge, CRLF, BOM | `wrong-order`, `crlf`, `byte-order-mark` | `… is loaded without a finding and becomes strict when written` |
| Neuere Formatversion | `newer-format` | `newer-format: gives the reason and no model` |
| `project.json` fehlt oder ist kein JSON (Sache von AP5) | `project-not-json` | Der Kern gibt den Grund zurück; mitgetestet, aber AP5 prüft das Verhalten des Speichers |

## 3. Prüfbefehle

Ausgeführt auf Commit `a1cb1d9`:

    $ pnpm check
    ok     types (web) (3.6 s)
    ok     types (pure) (3.8 s)
    ok     types (preload) (4.0 s)
    ok     imports (4.5 s)
    ok     types (node) (6.2 s)
    ok     format (6.3 s)
    ok     types (test) (7.0 s)
    ok     lint (13.6 s)

    $ pnpm test
     Test Files  32 passed (32)
          Tests  531 passed (531)
       Duration  37.65s
    24 bestanden, 0 fehlgeschlagen.                          (Selbsttest handmodell-check)
    Ergebnis: gueltig, in deterministischer Schreibweise.    (Beispielprojekt)
    passed: 52, failed: 0                                    (Schutzvorrichtungen)

**Weitere Belege, von Hand ausgeführt**

- Unabhängige Gegenprobe: `node tools/handmodell-check/src/check.ts` meldet das Probeprojekt „Grenzfälle“ als gültig und richtig geschrieben. Die Proben unter `broken/` meldet es alle, bis auf `unknown-field` (dort nur Hinweise, wie vorgesehen); an `byte-order-mark` und `project-not-json` bricht es mit einem JSON-Fehler ab.
- Die Probedaten sind nicht mit der Schreibfunktion des Kerns erzeugt, sondern mit einem Wegwerfskript, das die Reihenfolge fest vorgibt.
- Die Eigenschaftstests einmal mit 15.000 statt 300 Fällen je Gesetz und einem anderen Startwert: bestanden.
- Absichtlich eingebaute Fehler: 29 verschiedene Änderungen am Code, je ein Testlauf. 22 fielen sofort auf. Fünf deckten Lücken in den Tests auf; die Lücken sind geschlossen, und alle fünf fallen jetzt auf. Eine traf überflüssigen Code; er ist entfernt. Eine betrifft nur eine Beschleunigung ohne Wirkung auf das Ergebnis.

**Zeit, früher Wert** (großes Projekt: 5.000 Objekte, 15.000 Verknüpfungen, 3,2 MB, fester Startwert; Rechner der Sitzung, 4 Kerne Xeon 2,1 GHz, Node 22.23.5, Commit `a1cb1d9`). Millisekunden, ein Lauf mit 15 Wiederholungen:

| Was | Median | Rohdaten |
| --- | --- | --- |
| Lesen, einschließlich aller Prüfungen und Befunde | 281 | 406, 356, 352, 338, 228, 241, 348, 300, 256, 281, 271, 322, 241, 227, 211 |
| Schreiben, alle Dateien | 51 | 50, 54, 51, 49, 61, 50, 48, 51, 53, 52, 51, 54, 56, 87, 87 |
| Schreiben, nur `links.jsonl` (2,0 MB) | 48 | 51, 39, 48, 40, 47, 48, 48, 49, 48, 49, 50, 47, 47, 49, 49 |
| Schreiben, nur `elements.jsonl` (0,7 MB) | 21 | 23, 23, 22, 20, 22, 18, 16, 14, 23, 21, 22, 21, 17, 22, 21 |
| 500 einzelne Änderungen nacheinander am Graphen | 21 | 28, 26, 24, 21, 21, 26, 21, 21, 19, 18, 18, 19, 23, 20, 19 |

Für das Öffnen zählt der erste Wert (406 ms), weil dort noch nichts aufgewärmt ist. Die Grenze für das Laden ist 1 s, einschließlich der Zeit für die Platte.

## 4. Was gebaut wurde

**`@platform/core/model`**

| Export | Wozu |
| --- | --- |
| `readProject(files, schema)` | Liest Dateiinhalte (`ProjectFiles`: Name relativ zu `.platform`, etwa `data/elements.jsonl`, und Text). Ergebnis: Graph, Befunde und, falls nötig, `rootReplacement`; oder `ok: false` mit Grund (`missing-file`, `unreadable-file`, `invalid-project`, `newer-format`, `older-format`) |
| `readFormatVersion(files)` | Nur die Formatversion, für jede Version |
| `writeProject(graph)`, `writeDataFile(graph, name)`, `writeProjectFile`, `writeSchemaFile` | Schreiben. `writeDataFile` gibt `undefined`, wenn die Datei nicht existieren darf |
| `createGraph(content)`, `Graph`, `GraphReader`, `GraphChange` | Der unveränderliche Graph. `with(change)` gibt einen neuen und teilt alles Unveränderte mit dem alten. Lesen: `object`, `link`, `objects(type?)`, `links(type?)`, `objectsWithKey`, `linksOf(id, {type, direction})`, `neighbors`, `reachable`, `path`; dazu `schema`, `project`, `notes` (beiseitegelegte Zeilen, unbekannte Dateien, Inhalt von `schema.json`). Alle Listen aufsteigend nach `id` |
| `objectViolations`, `linkViolations`, `projectViolations` | Verstöße einer Zeile: Feldpfad, Art, Wert. `newViolations(vorher, nachher)` gibt die neuen; `fieldOf` das Feld dazu |
| `linkProblem(graph, link)`, `variantsOverlap` | Die Regel, die eine Verknüpfung im Zusammenhang verletzt: Enden, Wurzelelement, Doppelte, zweites übergeordnetes Element, Kreis |
| `modelFindings(graph)` und einzeln `damagedLineFindings`, `rootReplacedFindings`, `faultyFieldFindings`, `duplicateKeyFindings`, `unknownFieldFindings` | Befunde als reine Funktionen über den Graphen. AP4 macht daraus die Regeln von `kernel` |
| `composeSchema(contributions)`, `Schema`, `schemaIndex`, `allowsType`, `dataFileNames`, `TypeDef`, `RelationDef`, `PropDef`, `MetricDef`, `SchemaContribution` | Schema als Daten, das wirksame Schema und das Nachschlagen darin. Doppelte Kennungen, Dateinamen, Präfixe und Eigenschaften kommen als Fehlerliste zurück |
| `ModelObject`, `Link`, `Project`, dazu `titleOf`, `keyOf`, `statusOf`, `descriptionOf`, `propsOf`, `variantsOf`, `currencyOf`, `phaseIdsOf`, `counterOf`, `raiseCounter` | Zeilen im Speicher sehen aus wie in der Datei. Weil ein Feld fehlerhaft sein darf, sind alle Felder außer `id`, `type`, `source`, `target` und `root` als „irgendein JSON-Wert“ typisiert; die Funktionen geben nur heraus, was den richtigen Datentyp hat |
| `isId`, `creationTime`, `formatKey`, `parseKey`, `nextKey` | Kennungen und Kürzel |
| `normalizeObject`, `normalizeLink`, `normalizeProject`, `compactJson`, `prettyJson`, `compareText` | Die eine Schreibweise. `Graph.with` ruft das Normalisieren selbst auf |
| `Finding`, `TextRef`, `FORMAT_VERSION`, `ROOT_TYPE`, `STRUCTURE_RELATION` | gemeinsame Formen und Festwerte |

**`@platform/core/ports`**: `Clock` (`now()`: Text wie in den Dateien, `2026-12-21T20:15:00Z`), `IdSource` (`next()`: ULID, aufsteigend).

**`@platform/core/engine`**: `migrateFiles(files, { steps, target? })` und `MigrationStep` (`from`, `migrate(files)`). Mehrere Schritte derselben Version (einer je Modul) laufen nacheinander; die Zahl in `project.json` setzt der Rahmen. Fehlt ein Schritt oder scheitert einer, kommt ein Fehler als Wert zurück und nichts Halbes.

**`@platform/testing`**: `referenceSchema`, `referenceContributions` (das Vergleichsschema, nach Modulen aufgeteilt und zusammengesetzt), `loadSampleProject`, `loadEdgeCases`, `loadBrokenProject`, `brokenProjectNames`, `loadProjectFiles(ordner)`, `createFixedClock`, `createFixedIds`, `fixedId(n)`, `arbitraryGraph()`, `arbitraryJson` (Erzeuger für Eigenschaftstests), `createLargeProject({ objects, links, seed? })`, `hasOnlyValidLinks`.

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
4. **Zahlen, die JavaScript nicht unverändert halten kann** (etwa `12345678901234567890` oder `1e999`), und Werte, die tiefer als 100 Ebenen verschachtelt sind: Die ganze Zeile wird beiseitegelegt (`unsupported-value`), sonst stünde nach dem Schreiben etwas anderes da. Kommazahlen mit überflüssigen Stellen werden dagegen gekürzt, wie Abschnitt 3 es will.
5. **Verweise in Feldern.** Zeigen `scope` oder `variants` auf nichts, ist das ein fehlerhaftes Feld. Fehlt dagegen ein Objekt, dessen Lage in einer Ansicht steht, meldet `objectViolations` das für AP3 (`missing-object-of-entry`), aber es entsteht kein Befund: Die beschädigte Zeile ist schon gemeldet, und „ersetzen oder leeren“ würde alle Lagen kosten.
6. **Befund für eine unbekannte Datendatei** (`data/tasks.jsonl` ohne Typ im Schema): Stufe `problem`, ohne Zeile. Die Datei wird nie geschrieben. Die Tabelle in `03-module.md` kennt den Fall nicht.
7. **Befund zu einer Verknüpfung**: `objects` nennt ihre beiden Enden, die Kennung der Verknüpfung steht in `params.link`. Befunde zu `project.json` und `schema.json` haben `source` ohne Zeile. `source.file` ist der reine Dateiname (`elements.jsonl`), wie im Satz des Designs.
8. **`project.json` ohne gültige `id`, `root` oder `formatVersion`** öffnet nicht (`invalid-project`). Andere fehlerhafte Felder darin sind Befunde.
9. **Datum und Zeitpunkt** werden auch auf den Kalender geprüft (kein 30. Februar).
10. **`nextKey`** überspringt Kürzel, die schon vergeben sind. Das greift nur, wenn der Zähler von außen beschädigt wurde.
11. **`packages/core/package.json`** hat `@platform/testing` unter `devDependencies`, wie `host` es hat; ohne das finden die Tests das Paket nicht. Dadurch änderte sich auch `pnpm-lock.yaml`.

## 6. Abweichungen von docs/architecture/

Keine gebaut. Beobachtungen für die Leitung:

1. **Entscheidung nötig vor AP5: `id` des Wurzelelements in zwei Dateien.** Nach der Regel werden beide Zeilen beiseitegelegt, und ein Ersatz entsteht. Wird er gespeichert, steht dieselbe `id` beim nächsten Öffnen wieder in zwei Dateien, und auch der Ersatz wird beiseitegelegt. So kommt mit jedem Öffnen und Speichern eine Zeile dazu und ein Kürzel wird verbraucht (nachgestellt: EL-005, EL-006, EL-007), und was der Nutzer am Ersatz geändert hat, wirkt nach dem nächsten Öffnen nicht mehr. Verloren geht nichts. Vorschlag: Für die `id` aus `root` gilt die Zeile in `elements.jsonl`, nur die andere wird beiseitegelegt. Gebaut ist die Regel, wie sie dasteht.
2. **`01-datenschema.md`, Abschnitt 12** nennt den Datentyp `phase` nicht, den Abschnitt 7.1 („Phasenkennung“) und das Vergleichsschema benutzen. Vorschlag: Zeile ergänzen.
3. **Länge von `string` ohne Grenze:** Das Prüfwerkzeug begrenzt solche Texte auf 500 Zeichen (`validate.ts`) und den Titel des Projekts auf 200; `01-datenschema.md` nennt dafür keine Grenze. Der Kern folgt dem Dokument.
4. **`limit` an der Anforderung** steht in Abschnitt 7.4 („ab v0.3“), nicht im Vergleichsschema. Der Kern meldet es bis dahin als unbekanntes Feld.
5. **`03-module.md`, Abschnitt 2**: Die Tabelle der Befunde kennt die Fälle aus Abschnitt 5, Punkte 3, 4 und 6, nicht. Vorschlag: nachtragen.

Der Satz für `04-code-aufbau.md`, Abschnitt 3, den der Plan von AP2 verlangt, steht dort seit AP1 („`testing` reicht außerdem das Vergleichsschema … an Tests weiter“). Er stimmt so, nichts ist nachzutragen.

## 7. Neue Abhängigkeiten

Keine fremden. `core` bindet `@platform/testing` für Tests ein (Abschnitt 5, Punkt 11).

## 8. Nicht geprüft

- **Mac und Windows:** nicht gelaufen. Der Kern kennt weder Pfade noch Dateien. Dateien lesen nur die Hilfen in `packages/testing/src/sample-projects.ts`; sie wandeln den Trenner der Pfade um, gesehen habe ich das nur auf Linux.
- **Doppelte Schlüssel in einer Zeile** (`{"title":"a","title":"b"}`): `JSON.parse` behält den letzten, der erste geht beim Schreiben ohne Befund verloren. `01-datenschema.md` regelt den Fall nicht.
- **Dass eine Zeile, die der Speicher schon falsch entschlüsselt hat,** erhalten bleibt: siehe Abschnitt 9, AP5.
- **Wirkung einer Migration auf ein echtes späteres Format:** Es gibt nur die Probe im Test. Probedateien „vorher und nachher“ unter `fixtures/migrations/` gibt es erst mit der ersten echten Migration.
- **Speicherbedarf** des Graphen: nicht gemessen.

## 9. Für die Nachbarn

- **AP3**
  - `graph.with(…)` prüft nichts und normalisiert. Was im Änderungssatz stehen soll, deshalb aus dem neuen Graphen lesen, nicht aus der Eingabe.
  - Stufe 3 für eine berührte Zeile: `newViolations(objectViolations(alt, vorher), objectViolations(neu, nachher))`, für Verknüpfungen dazu `linkProblem(neu, link)`. Ein geänderter fehlerhafter Wert gilt als neuer Verstoß, ein unveränderter nicht.
  - Nicht darin enthalten und Sache von AP3: eindeutige Kürzel (`objectsWithKey`), Verweise auf ein gelöschtes Objekt in Zeilen, die der Befehl nicht berührt, und dass das Wurzelelement bestehen bleibt.
  - Zähler: `nextKey`, dann `raiseCounter` in derselben Änderung. `raiseCounter` senkt nie.
  - `arbitraryGraph()` liefert gültige Modelle für Eigenschaftstests.
- **AP4**
  - Module melden ihre Teile als `SchemaContribution`. `cost` bekommt seine Einheit immer aus `project.json`, gleich was unter `units` steht.
  - Der Vergleich mit dem Vergleichsschema (Abnahmepunkt 7 dort) geht gegen `referenceSchema`.
- **AP5**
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
