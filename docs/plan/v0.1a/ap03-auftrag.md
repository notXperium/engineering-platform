# Auftrag AP3 Kern: Befehle

| | |
| --- | --- |
| Stufe | v0.1a |
| Zweig, den du anlegst | `ap/v0.1a/03-kern-befehle` |
| Basis | Zweig `stufe-v0.1a`, mit dem zusammengeführten AP2 (`eeb16eb`). Den genauen Commit nennt dir die Startnachricht; er enthält diesen Auftrag |
| Rolle | Bau-Agent (`builder`), Opus, Denkstufe sehr hoch (`xhigh`) |
| Dein Bericht | `docs/plan/v0.1a/ap03-bericht.md` in deinem Zweig |
| Runde | 1 (Korrektur nach der Prüfung, siehe Abschnitt „Korrektur, Runde 1“ am Ende) |

## 1. Ziel

Jede Änderung am Modell ist ein Befehl. Am Ende gibt es in `packages/core/src/engine` den Teil des Fachkerns, der Befehle ausführt: mit Prüfung in drei Stufen, Änderungssatz, Undo und Redo, Stapelbefehl und Vorschau. Dazu die zehn allgemeinen Befehle. Alles ist reines TypeScript ohne Dateien, Uhr und Zufall. Auf diesem Teil bauen die Module (AP4), der Dienst (AP6) und später die KI auf.

## 2. Zuerst lesen

Pflicht, in dieser Reihenfolge:

1. `CLAUDE.md`
2. `docs/plan/v0.1a.md`, Abschnitt AP3
3. `docs/architecture/02-befehle.md`, Abschnitte 1 bis 7: Form eines Befehls, Körnung, Prüfung, Änderungssatz, Undo und Redo, Liste der Befehle. Abschnitt 8 (Protokoll) gehört zu AP6
4. `docs/architecture/01-datenschema.md`, Abschnitt 3 (deterministische Schreibweise), Abschnitt 4 (Kennungen und Kürzel; Zähler gehen nie zurück)
5. `docs/architecture/03-module.md`, Abschnitt 2: die Form eines Befunds (`Finding`), die Tabelle der Befunde der Stufe, und wie ein Modul später Befehle und Regeln anmeldet. Du baust die Stelle, an der sie angemeldet werden, nicht die Module
6. `docs/architecture/05-teststrategie.md`, Abschnitt 2 (T1, T2), Abschnitt 3 (Gesetze für Eigenschaftstests), Abschnitt 8 (Regeln; Regel 8 zu `await fc.assert`)
7. `docs/architecture/04-code-aufbau.md`, Abschnitt 3 (wer wen importieren darf, samt „Wie die Tabelle zu lesen ist“) und Abschnitt 7
8. `docs/plan/v0.1a/ap02-bericht.md`, Abschnitte „Was gebaut wurde“ und „Für die Nachbarn“: die Exporte von `core/model`, auf denen du aufbaust

Bei Bedarf:

- `docs/architecture/06-speicher.md`, Abschnitt 5: wie der Dienst (AP6) nach einer Änderung von außen deine Änderungssätze je Feld neu anwendet
- `docs/architecture/09-gegenpruefung.md`, Befunde 3, 6, 10 und 22: Dort steht, warum einige Regeln so sind, wie sie sind

## 3. Umfang

Enthalten: der Inhalt von AP3 im Plan, wörtlich. Das sind diese zehn Befehle: `project.update`, `project.setModules`, `object.create`, `object.update`, `object.delete`, `link.create`, `link.update`, `link.delete`, `view.setNodes`, `batch`. Dazu `preview` und die Auswertung der Regeln zu Befunden.

Nicht enthalten, auch wenn es naheliegt:

- AP4: `note.create`, `element.create`, `element.move`, `element.delete`, `interface.connect`, `requirement.derive`, die Regeln „nicht eingeordnet“ und „Interface-Enden“, alle Texte für Typen und Befehle. Du baust die Stelle, an der ein Modul Befehle und Regeln anmeldet, und testest sie mit einem Probe-Befehl und einer Probe-Regel, die nur im Test existieren
- AP2 (fertig): der Rahmen für Migrationen. Er liegt schon in `packages/core/src/engine`; du änderst ihn nicht
- AP5: Dateien lesen und schreiben, Sicherungskopien, das Ausführen einer Migration auf der Platte
- AP6: Sitzungen, Revision über den Nachrichtenkanal, Suche. Die Revision im Änderungssatz gehört zu dir
- Zusammenführen zweier Stände: kommt mit v0.1c

## 4. Dateien

| Du darfst anlegen und ändern | Du darfst nur lesen | Gemeinsame Dateien |
| --- | --- | --- |
| `packages/core/src/engine/**`, außer den Dateien des Rahmens für Migrationen aus AP2 | alles andere, vor allem `packages/core/src/model/**` | `packages/core/package.json` und die Einstiegsdatei `packages/core/src/engine/index.ts`: nur Zeilen für deine Exporte hinzufügen, nichts umformatieren |
| `docs/plan/v0.1a/ap03-bericht.md` | `packages/core/src/ports/**` und `packages/testing/**` (gehören in dieser Welle AP5) | |

Brauchst du eine Lesefunktion in `core/model` oder eine Testhilfe in `packages/testing`, die fehlt: nicht selbst ergänzen, sondern melden. AP5 läuft gleichzeitig und arbeitet in `ports` und `testing`. Testhilfen, die nur deine Tests brauchen (etwa der Erzeuger für Befehlsfolgen), legst du neben deine Tests in `packages/core/src/engine/`.

## 5. Was schon da ist

Aus AP2:

| Paket und Einstieg | Was es bietet |
| --- | --- |
| `@platform/core/model` | `readProject(files, schema)` und `writeProject(graph)`, `writeDataFile`, `writeProjectFile`, `writeSchemaFile`: Dateiinhalte als Text lesen und in der einen Schreibweise schreiben. `createGraph`, `Graph`, `GraphReader`, `GraphChange`: der unveränderliche Graph; `graph.with(change)` gibt einen neuen. Lesefunktionen `object`, `link`, `objects(type?)`, `links(type?)`, `objectsWithKey`, `linksOf`, `neighbors`, `reachable`, `path`, dazu `referencesTo(graph, ids)`. Verstöße einer Zeile: `objectViolations`, `linkViolations`, `projectViolations`, `newViolations(vorher, nachher)`, `fieldOf`; im Zusammenhang `linkProblem`, `variantsOverlap`. Befunde: `modelFindings(graph)` und die einzelnen Funktionen. Schema: `composeSchema`, `Schema`, `schemaIndex`, `TypeDef`, `RelationDef`, `PropDef`, `MetricDef`, `SchemaContribution`. Zeilen: `ModelObject`, `Link`, `Project` mit `titleOf`, `keyOf`, `statusOf`, `propsOf`, `variantsOf`, `counterOf`, `raiseCounter`. Kennungen und Kürzel: `isId`, `creationTime`, `formatKey`, `parseKey`, `nextKey`. Dazu `Finding`, `TextRef`, `FORMAT_VERSION`, `ROOT_TYPE`, `STRUCTURE_RELATION` |
| `@platform/core/ports` | `Clock` (`now()`: Text wie in den Dateien) und `IdSource` (`next()`: ULID, aufsteigend) |
| `@platform/core/engine` | `migrateFiles(files, { steps, target? })` und `MigrationStep`: der Rahmen für Migrationen, Fehler als Wert |
| `@platform/testing` | `referenceSchema`, `referenceContributions` (das Vergleichsschema), `loadSampleProject`, `loadEdgeCases`, `loadBrokenProject`, `brokenProjectNames`, `loadProjectFiles(ordner)`, `createFixedClock`, `createFixedIds`, `fixedId(n)`, `arbitraryGraph()`, `arbitraryJson`, `createLargeProject({ objects, links, seed? })`, `hasOnlyValidLinks` |

Die genauen Formen stehen im Code und in `docs/plan/v0.1a/ap02-bericht.md`, Abschnitt 4. Lies dort auch Abschnitt 9: Er sagt, was dein Paket von AP2 wissen muss.

Für dich besonders (aus dem Bericht von AP2, Abschnitt 9):

- `graph.with(…)` prüft nichts und normalisiert. Was im Änderungssatz stehen soll, deshalb aus dem neuen Graphen lesen, nicht aus der Eingabe.
- Stufe 3 für eine berührte Zeile: `newViolations(objectViolations(alt, vorher), objectViolations(neu, nachher))`, für Verknüpfungen dazu `linkProblem(neu, link)`. Ein geänderter fehlerhafter Wert gilt als neuer Verstoß, ein unveränderter nicht.
- Löschen: `referencesTo(graph, ids)` gibt alle Verweise auf diese Kennungen in Feldern, die das Schema kennt (Datentyp `ref`, Schlüssel einer `map` mit `id`, also die Lage in Ansichten, und `variants`), an Objekten und Verknüpfungen. Form je Verweis: `{ target, kind: 'object' | 'link', id, path }`. Ein Aufruf geht alle Zeilen durch; beim Löschen vieler Objekte alle Kennungen auf einmal übergeben. Nicht enthalten: Ausgang und Ziel einer Verknüpfung (dafür `linksOf`), `root` in `project.json`, unbekannte Felder.
- Deine Sache bleiben: eindeutige Kürzel (`objectsWithKey`) und dass das Wurzelelement bestehen bleibt.
- Ein alter Verstoß, der in einer Liste nur den Platz wechselt, gilt in `newViolations` nicht als neu. Plätze in Listen stehen im Feldpfad eines Verstoßes als Zahl. Die Kehrseite, bekannt und so gewollt: Verschwindet im selben Befehl ein gleicher Verstoß (gleiche Art, gleicher Wert) an anderer Stelle derselben Liste, geht ein neuer als alt durch. Die Zahl der Verstöße steigt dabei nie, und das Feld war vorher schon fehlerhaft (Prüfbericht AP2, Nachtrag, N1).
- Alles, was der Graph herausgibt, ist eingefroren, auch die Listen. Wer eine Liste sortieren oder ergänzen will, kopiert sie zuerst.
- Zähler: `nextKey`, dann `raiseCounter` in derselben Änderung. `raiseCounter` senkt nie.
- `arbitraryGraph()` liefert gültige Modelle für Eigenschaftstests. fast-check begrenzt Listen von sich aus auf etwa zehn Einträge; für mehr braucht es `size: 'max'`.

Aus AP1 gilt (Einzelheiten in `docs/plan/v0.1a/ap01-bericht.md`, Abschnitt 9):

| Was | Wo und wie |
| --- | --- |
| Befehle | `pnpm check`, `pnpm test`, `pnpm format` (`CLAUDE.md`, Abschnitt 5) |
| Typen im Kern | `packages/core/src` wird ohne Node und ohne Browser geprüft. `Date`, Zeitgeber, `crypto`, `Math.random` und die Umwege über `globalThis` sind im Kern verboten. Uhr und Kennungen kommen über die Ports |
| Tests | Vitest findet jede Datei `*.test.ts` unter `packages/`. Testdateien dürfen zusätzlich Vitest, fast-check und `@platform/testing` einbinden. Fester Startwert für alle Eigenschaftstests in `tools/checks/test-setup.ts`. fast-check 5: `import * as fc from 'fast-check'`, und immer `await fc.assert(…)` |
| Kein Test wird übersprungen | `.skip`, `.only`, `.todo`, `skipIf`, `runIf` scheitern in `pnpm check`; ein Test, der nicht läuft, lässt `pnpm test` scheitern |
| Importe | Innerhalb eines Pakets mit Endung (`./x.ts`). `core/model` importiert nie `core/engine`. Quelldateien enden auf `.ts`. Keine Default-Exporte. `eslint-disable` nur für eine Zeile, mit Regel und Grund |
| Läufe bei GitHub | Die Leitung legt den Pull Request an, sobald dein Zweig das erste Mal hochgeladen ist. Danach startet jedes Hochladen den Lauf auf Linux. Ergebnisse liest du selbst, nur lesend, über `gh api`. Du setzt keine Etiketten und startest nichts von Hand |

Dateien der Schutzliste (`tools/dev/protected-files.ts`) änderst du nicht. Brauchst du dort etwas, hältst du an und meldest es.

## 6. Abnahmepunkte

Maßgeblich ist der Wortlaut in `docs/plan/v0.1a.md`, AP3, Punkte 1 bis 9 (Punkt 8 entfällt). Dazu gilt für jedes Arbeitspaket: `pnpm check` und `pnpm test` sind sauber, neue Texte stehen in `packages/texts`.

Hinweise der leitenden Sitzung zu einzelnen Punkten:

- **Punkte 2 und 5 („bytegleich“):** Verglichen werden die Bytes, die `core/model` für den Stand schreibt, nicht Objekte im Arbeitsspeicher. Die einzige erlaubte Abweichung sind die Zähler der Kürzel in `project.json`.
- **Punkt 3 (Eigenschaftstest):** Der Erzeuger für Befehlsfolgen erzeugt auch Befehle, die abgelehnt werden. Sonst prüft der zweite Satz des Punkts nichts. Nenne im Bericht, welcher Anteil der erzeugten Befehle abgelehnt wurde.
- **Punkt 6:** Dafür gibt es in den Probedaten von AP2 Objekte mit einem schon fehlerhaften Feld. Der Test zeigt alle drei Fälle: anderes Feld ändern geht, das fehlerhafte Feld ersetzen oder leeren geht, ein neuer Verstoß wird abgelehnt.
- **Punkt 9 (Undo nach einer fremden Änderung):** Undo wendet nur den Unterschied je Feld an (`02-befehle.md`, Abschnitt 6). Der Dienst (AP6) nutzt dieselbe Funktion, um nach einer Änderung von außen noch nicht gespeicherte Schritte neu anzuwenden. Leg ihre Form deshalb früh fest, nenne sie im Bericht unter „Für die Nachbarn“ und ändere sie danach nicht mehr ohne Meldung.
- **Befunde:** Die Auswertung der Regeln liefert Befunde in der Form aus `03-module.md`, Abschnitt 2. Die Befunde, die schon das Lesen meldet, baut AP2; du wertest die Regeln aus, die das Schema und später die Module beitragen.
- **Texte:** AP3 hat keine Texte der Oberfläche. Fehlermeldungen sind Verweise auf Texte (`TextRef`); die Texte selbst legt AP4 an. Die Schlüssel, die du verwendest, stehen im Bericht als Liste.
- **Zeit:** Miss am großen Projekt (5.000 Objekte, 15.000 Verknüpfungen, fester Startwert), wie lange ein Befehl samt Prüfung dauert, und nenne die Werte mit Rohdaten im Bericht. Die Grenze von 10 ms prüft AP12; hier geht es um einen frühen Wert.

## 7. Festlegungen seit dem Plan

- AP5 läuft gleichzeitig. In dieser Welle gehören `packages/core/src/ports/**` und `packages/testing/**` AP5, `packages/core/src/engine/**` gehört dir.
- Befunde der Stufe mit Stufe und Bezug: `docs/architecture/03-module.md`, Abschnitt 2, Stand 21.12.2026 (`docs/STATUS.md`, Entscheidung L-6).

## 8. Erlaubte neue Abhängigkeiten

Keine. `core` importiert nur Zod. fast-check ist für Tests schon da.

## 9. Wann du anhältst und meldest

- Die Architektur passt nicht zu dem, was du bauen sollst.
- Du brauchst eine Datei außerhalb von Abschnitt 4 oder irgendeine neue Abhängigkeit.
- Ein Abnahmepunkt ist so nicht erfüllbar.
- `02-befehle.md` und `01-datenschema.md` widersprechen sich an einer Stelle, die du brauchst.
- Die Prüfung in Stufe 3 („kein neuer Verstoß“) lässt sich nicht so bauen, dass ein Befehl auf 5.000 Objekten unter 10 ms bleibt (`05-teststrategie.md`, Abschnitt 6). Dann zuerst richtig bauen, die Zeit messen und melden.

## 10. Fertig

Wie in deiner Agenten-Datei beschrieben. Deine Abschlussmeldung: höchstens 15 Zeilen.

## Korrektur, Runde 1

Stand: 22.12.2026, nach dem Prüfbericht `docs/plan/v0.1a/ap03-pruefung.md` (Urteil „bestanden mit Auflagen“) und der Stichprobe der leitenden Sitzung. Die Architektur ist eingehalten, alle acht Abnahmepunkte sind belegt, alle 22 eingebauten Fehler des Prüf-Agenten fielen auf. Der Pull Request trägt das Etikett `voll`: Jedes Hochladen startet Linux, Mac und Windows. Der Mac-Lauf auf `b8d8d9b` wurde bei GitHub abgebrochen, bevor er anfing; mit deinem nächsten Hochladen läuft er neu.

**Zuerst:** Führe `origin/stufe-v0.1a` in deinen Zweig zusammen (`git merge`, kein `rebase`). Dort haben sich nur Dokumente geändert, darunter `docs/architecture/02-befehle.md`, Abschnitte 2, 4, 5 und 6: Deine vier Stellen aus dem Bericht, Abschnitt 6, und deine Entscheidungen 2, 4, 5, 6 und 12 stehen jetzt dort, Entscheidung 5 in der engeren Fassung von Befund 2. Lies diese Stellen und den Prüfbericht ganz.

**Regeln für diese Runde:** Jede Behebung beginnt mit einem Test, der die Lücke zeigt und vorher scheitert. Je Befund die kleinste Änderung. Kein bestehender Test wird geändert, außer er prüft etwas, das diese Runde ausdrücklich ändert; dann steht im Bericht, welcher und warum. Die Nummern sind die des Prüfberichts.

| Befund | Stufe | Verlangt |
| --- | --- | --- |
| 1 | muss | Der volle Lauf ist auf deinem letzten Commit auf Linux, Mac und Windows grün. Wird ein Auftrag bei GitHub wieder abgebrochen, ohne zu starten, melde es; starte nichts von Hand |
| 2 | sollte, wird behoben | Undo, Redo und `applyChanges` lehnen eine zurückkehrende Zeile ab, wenn eines ihrer Felder auf ein Objekt verweist, das es jetzt nicht mehr gibt (`variants`, `scope`, jeder Datentyp `ref`, Schlüssel einer `map` mit `id`), so wie sie eine Verknüpfung ins Leere ablehnen. Ein Fehler, den die Zeile schon hatte, bevor sie verschwand, bleibt erlaubt (`02-befehle.md`, Abschnitt 6, neue Fassung). Die drei Proben des Prüf-Agenten werden zu Tests |
| 3 | sollte, wird behoben | `packages/core/src/model/values.ts` stellt Zod selbst so ein, dass es nie `new Function` probiert (`jitless`), für alle, die `z` von dort nehmen. Ein Test belegt: `core/model` laden, ein Objekt-Schema beschreiben und prüfen ruft `Function` nicht auf. Der Hinweis für AP6a im Bericht wird entsprechend geändert |
| 4 | sollte, wird behoben | `RuleDef`, `evaluateRules` und `boxOf` ziehen nach `core/model` um (neue Dateien dort, Export über `model/index.ts`); `core/engine` nimmt sie von dort und gibt sie nicht noch einmal heraus. In `engine` bleibt, was die Transaktion braucht (`changeLinks`, `stalePositions`, `dropPositions`). Du darfst dafür in `packages/core/src/model/` neue Dateien anlegen und `index.ts` ergänzen; vorhandene Dateien dort änderst du nicht |
| 5 | sollte, wird nicht behoben | Eine gelöschte Kennung gilt als frei. Der Kern sieht nicht, was früher einmal vergeben war; das steht jetzt so in `02-befehle.md`, Abschnitt 4, und wird für v0.1c noch einmal angesehen |
| 6 | sollte, kein Code | Lehnt Undo ab, bleibt der Schritt oben auf dem Stapel. So steht es jetzt in `02-befehle.md`, Abschnitt 6. Halte es mit einem Test fest, falls es noch keinen gibt |
| 7 | sollte, wird behoben | Die Zeitwerte brauchen Rohdaten im Zweig: Lege das Messskript als Datei ab (`packages/testing/src/measure-commands.ts`, nicht Teil von `pnpm test`; die Datei darfst du neu anlegen, sonst bleibt `packages/testing` unberührt), nenne im Bericht den Befehl und die Werte nach dieser Runde. Für die übrigen Zahlen ohne Rohdaten (59 eingebaute Fehler, zehnfache Eigenschaftstests) genügt im Bericht der Satz, dass sie von Hand ermittelt und nicht im Zweig belegt sind |

### Zusätzlich, von der Leitung

- **`project.setModules`** prüft nicht, ob es ein Modul gibt und ob es sich ausblenden lässt (Hinweis des Prüf-Agenten, Abschnitt 6). Der Kern kennt die Module nicht; gib `createEngine` deshalb die bekannten Module mit (Kennung und ob ausblendbar), und `project.setModules` lehnt ein unbekanntes Modul und das Ausblenden eines nicht ausblendbaren ab (`03-module.md`, Abschnitt 5). Tests für beide Ablehnungen. Wer die Liste übergibt, ist später der Dienst.
- **Hinweise für die Nachbarn** im Bericht, Abschnitt 9, ergänzen: `preview` verbraucht Kennungen aus der Quelle (ein späteres Ausführen bekommt andere, wenn die Oberfläche sie nicht vorgibt); `view.setNodes` ersetzt die Lage ganz (AP10 sendet `w`, `h` und `collapsed` mit); die neuen Orte von `RuleDef`, `evaluateRules`, `boxOf`.
- **Kürzel reparieren:** In v0.1a gibt es dafür keinen Befehl. Der Befund für das Feld `key` bekommt in AP4 einen eigenen Satz ohne „Replace or clear it“. Du baust dazu nichts.
- **Zeit:** Die Werte mit 3.398 Lagen bleiben, wie sie sind. Ob dort nachgebessert oder die Grenze für diesen Fall anders gefasst wird, entscheidet sich in AP12. Du baust dazu nichts.
- **Bericht.** Kopfzeile „Runde 1“, neuer geprüfter Commit; oben ein Abschnitt „Runde 1“ mit einer Zeile je Befund; Abschnitte 4 und 9 nachführen. AP4 und AP6a starten nach dem Zusammenführen und lesen diese Abschnitte.
- **Fertig** bist du, wenn `pnpm check` und `pnpm test` sauber sind, der volle Lauf auf deinem letzten Commit auf Linux, Mac und Windows grün ist und dein Zweig `origin/stufe-v0.1a` enthält. Warte den Lauf auf dem allerletzten Commit ab, bevor du meldest. Abschlussmeldung: höchstens 12 Zeilen, mit dem letzten Commit.
