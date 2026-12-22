# Auftrag AP5 Speicher

**Entwurf der leitenden Sitzung vom 21.12.2026.** Er gilt erst, wenn AP2 zusammengeführt ist und Abschnitt 5 und die Basis ausgefüllt sind. Bis dahin startet kein Agent damit.

| | |
| --- | --- |
| Stufe | v0.1a |
| Zweig, den du anlegst | `ap/v0.1a/05-speicher` |
| Basis | Zweig `stufe-v0.1a`, mit dem zusammengeführten AP2. Den genauen Commit nennt dir die Startnachricht; er enthält diesen Auftrag |
| Rolle | Bau-Agent (`builder`), Opus, Denkstufe sehr hoch (`xhigh`) |
| Dein Bericht | `docs/plan/v0.1a/ap05-bericht.md` in deinem Zweig |
| Runde | 0 (erster Auftrag) |

## 1. Ziel

Das Projekt liegt sicher auf der Platte. Am Ende gibt es in `packages/store` den Speicher nach `06-speicher.md`, Abschnitte 1 bis 7: Er legt Projekte an, listet und öffnet sie, schreibt mehrere Dateien atomar, liest nachsichtig, hält Sicherungskopien, führt Migrationen aus, sperrt gegen doppeltes Öffnen und bemerkt Änderungen von außen. Der Kern kennt ihn nur über den Port `ProjectStore`. Denselben Port gibt es im Arbeitsspeicher für Tests; beide bestehen dieselbe Testreihe. Auf diesem Paket baut der Dienst (AP6) auf.

## 2. Zuerst lesen

Pflicht, in dieser Reihenfolge:

1. `CLAUDE.md`
2. `docs/plan/v0.1a.md`, Abschnitt AP5 (Inhalt und Abnahmepunkte 1 bis 12)
3. `docs/architecture/06-speicher.md`, Abschnitte 1 bis 7. Die Abschnitte 8 und 9 sind Grundrisse für v0.1b und v0.1c; lies dort nur die Ausnahmeliste in Abschnitt 8, soweit sie `.platform/` betrifft
4. `docs/architecture/01-datenschema.md`, Abschnitte 1 bis 3 und 10: Dateien eines Projekts, Schreibweise, beschädigte Zeilen, was nur auf dem Rechner liegt (`lock`, `state.json`)
5. `docs/architecture/02-befehle.md`, Abschnitt 8, die Zeilen `projects.list`, `projects.create`, `projects.restoreBackup`, `projects.remove` und der Absatz „Angaben in `projects.list`“: was der Dienst später von dir braucht
6. `docs/architecture/05-teststrategie.md`, Abschnitt 2 (T4, T5), Abschnitt 4 (Probedaten, Tabelle der kaputten Projekte), Abschnitt 6 (Zeitgrenzen), Abschnitt 8 (Regeln)
7. `docs/architecture/04-code-aufbau.md`, Abschnitt 3 (wer wen importieren darf, samt „Wie die Tabelle zu lesen ist“) und Abschnitt 7
8. `docs/plan/v0.1a/ap02-bericht.md`, Abschnitte „Was gebaut wurde“ und „Für die Nachbarn“: Lesen und Schreiben der Dateiinhalte, Befunde, der Rahmen für Migrationen, die Ports für Uhr und Kennungen, die Probedaten

Bei Bedarf:

- `docs/architecture/09-gegenpruefung.md`: die Befunde zum atomaren Schreiben und zur Schreibvormerkung, wenn du wissen willst, warum der Ablauf so ist
- `docs/spikes/`: Versuche der Stufe 0. Daraus lernen, nichts kopieren

## 3. Umfang

Enthalten: der Inhalt von AP5 im Plan, wörtlich. Dazu:

- **Port.** `ProjectStore` nach `06-speicher.md`, Abschnitt 7, in `packages/core/src/ports`, mit den Typen `ProjectEntry`, `ProjectInit`, `ProjectHandle`, `ProjectFiles`, `ChangedFiles`. `ProjectEntry` trägt alles, was `projects.list` nennt, auch den Zeitpunkt des letzten Öffnens, die Zahl der Objekte und die Sicherungskopien mit ihrer Zahl der Objekte. Der Grund, warum ein Projekt nicht zu öffnen ist, ist eine Kennung, nie ein Satz.
- **Was der Dienst sonst braucht.** Sicherungskopie einspielen (nach einer Kopie des jetzigen Stands; schlägt die fehl, wird nichts eingespielt). Ein Projekt aus der Liste nehmen und wieder aufnehmen (Kennungen in `settings.json` des Datenverzeichnisses, `06-speicher.md`, Abschnitt 1). Das Löschen der Dateien über den Papierkorb baut AP6.
- **Datenverzeichnis.** Welches Verzeichnis je Betriebssystem gilt, rechnet eine Funktion aus Angaben, die man ihr gibt (System, Umgebung, Heimatordner). Der Speicher selbst bekommt das Verzeichnis beim Anlegen genannt. Kein Test schreibt in das echte Datenverzeichnis des Rechners.
- **Uhr und Kennungen** kommen über die Ports aus AP2, auch für Tageskopien und Zeitstempel. Die echte Uhr gibt später der Dienst hinein.
- **Speicher im Arbeitsspeicher** und die **Vertragstestreihe** (T5) in `packages/testing`. Die Reihe läuft in den Tests von `store` gegen den Speicher auf der Platte und in `testing` gegen den im Arbeitsspeicher.
- **Öffnen schreibt nur in `local/`** (Sperre, `state.json`), außer bei einer Migration. Die Liste der Projekte schreibt nichts.

Nicht enthalten, auch wenn es naheliegt:

- AP2 (fertig): Schreibweise, Prüfung der Zeilen, Isolieren beschädigter Zeilen im Modell, der Rahmen für Migrationen. Du rufst sie auf und reichst Dateiinhalte als Text
- AP3 (läuft gleichzeitig): Befehle, Änderungssätze. Du bekommst geänderte Dateiinhalte, nicht Befehle
- AP6: Sitzungen, das Speichern 250 ms nach der letzten Änderung, die Ereignisse `session.saved`, `session.saveFailed`, `session.reloaded`, das erneute Anwenden nicht gespeicherter Schritte, der Papierkorb, die Protokolldatei. Du baust, worauf das aufsetzt: Schreiben, das Bemerken von Änderungen von außen, klare Fehler als Werte
- v0.1b und v0.1c: Arbeitsdateien unter `files/`, Dateiüberwachung, Git

## 4. Dateien

| Du darfst anlegen und ändern | Du darfst nur lesen | Gemeinsame Dateien |
| --- | --- | --- |
| `packages/store/**` | alles andere, vor allem `packages/core/src/model/**` und `packages/core/src/engine/**` (gehört in dieser Welle AP3) | `packages/core/package.json` und `packages/core/src/ports/index.ts`: nur Zeilen für deine Exporte hinzufügen, nichts umformatieren |
| `packages/core/src/ports/**`: der Port `ProjectStore` und seine Typen. Die Ports aus AP2 änderst du nicht | Prüfregeln, `tsconfig/`, `.github/**` | `packages/testing/src/index.ts` und `packages/testing/package.json`: nur ergänzen |
| `packages/testing/**`: Speicher im Arbeitsspeicher, Vertragstestreihe, Probedaten für den Speicher. Was AP2 dort angelegt hat, änderst du nicht | | |
| `docs/plan/v0.1a/ap05-bericht.md` | | |

Brauchst du eine Funktion in `core/model`, die fehlt: nicht selbst ergänzen, sondern melden. AP3 läuft gleichzeitig.

## 5. Was schon da ist

Aus AP2 (Stand seines Berichts; ändert die Korrektur daran etwas, steht es in der Startnachricht):

| Paket und Einstieg | Was es bietet |
| --- | --- |
| `@platform/core/model` | `readProject(files, schema)` und `writeProject(graph)`, `writeDataFile`, `writeProjectFile`, `writeSchemaFile`: Dateiinhalte als Text lesen und in der einen Schreibweise schreiben. `createGraph`, `Graph`, `GraphReader`, `GraphChange`: der unveränderliche Graph; `graph.with(change)` gibt einen neuen. Lesefunktionen `object`, `link`, `objects(type?)`, `links(type?)`, `objectsWithKey`, `linksOf`, `neighbors`, `reachable`, `path`, dazu `referencesTo(graph, ids)`. Verstöße einer Zeile: `objectViolations`, `linkViolations`, `projectViolations`, `newViolations(vorher, nachher)`, `fieldOf`; im Zusammenhang `linkProblem`, `variantsOverlap`. Befunde: `modelFindings(graph)` und die einzelnen Funktionen. Schema: `composeSchema`, `Schema`, `schemaIndex`, `TypeDef`, `RelationDef`, `PropDef`, `MetricDef`, `SchemaContribution`. Zeilen: `ModelObject`, `Link`, `Project` mit `titleOf`, `keyOf`, `statusOf`, `propsOf`, `variantsOf`, `counterOf`, `raiseCounter`. Kennungen und Kürzel: `isId`, `creationTime`, `formatKey`, `parseKey`, `nextKey`. Dazu `Finding`, `TextRef`, `FORMAT_VERSION`, `ROOT_TYPE`, `STRUCTURE_RELATION` |
| `@platform/core/ports` | `Clock` (`now()`: Text wie in den Dateien) und `IdSource` (`next()`: ULID, aufsteigend) |
| `@platform/core/engine` | `migrateFiles(files, { steps, target? })` und `MigrationStep`: der Rahmen für Migrationen, Fehler als Wert |
| `@platform/testing` | `measure-core.ts` (Messskript für die Zeitwerte des Kerns: `node packages/testing/src/measure-core.ts`), `referenceSchema`, `referenceContributions` (das Vergleichsschema), `loadSampleProject`, `loadEdgeCases`, `loadBrokenProject`, `brokenProjectNames`, `loadProjectFiles(ordner)`, `createFixedClock`, `createFixedIds`, `fixedId(n)`, `arbitraryGraph()`, `arbitraryJson`, `createLargeProject({ objects, links, seed? })`, `hasOnlyValidLinks` |

Die genauen Formen stehen im Code und in `docs/plan/v0.1a/ap02-bericht.md`, Abschnitt 4. Lies dort auch Abschnitt 9: Er sagt, was dein Paket von AP2 wissen muss.

Für dich besonders (aus dem Bericht von AP2, Abschnitt 9):

- Den BOM nicht selbst entfernen; das macht der Kern. `TextDecoder` entfernt ihn ungefragt, außer mit `ignoreBOM: true`. Nimmt der Speicher einen weg und der Kern noch einen, ändert sich in einem Sonderfall eine beiseitegelegte Zeile (`01-datenschema.md`, Abschnitt 3, Absatz „Lesen“).
- `project.json` oder `schema.json` mit doppeltem Schlüssel oder mit einer Zahl, die sich nicht unverändert halten lässt: Der Kern antwortet `unreadable-file`; das Projekt wird nicht geöffnet und steht in der Liste als „nicht zu öffnen“.
- Dateien als UTF-8 lesen und dabei auf ungültige Bytes achten. Node ersetzt sie sonst stillschweigend durch `U+FFFD`; dann bleibt eine beschädigte Zeile nicht mehr im Wortlaut. Ein Test dazu gehört zu Abnahmepunkt 3.
- `project.json` in älterer Version: `readProject` antwortet `older-format`; dann `migrateFiles`, dann noch einmal `readProject`. Eine Datei, die im Ergebnis fehlt, wird gelöscht.
- Dateien, die `graph.notes.unknownFiles` nennt, nicht löschen und nicht schreiben.
- `readProject` gibt bei einem beschädigten Wurzelelement `rootReplacement` zurück; daraus macht AP6 den Änderungssatz. Der Speicher reicht es durch.
- Die Namen in `ProjectFiles` sind relativ zu `.platform`, etwa `data/elements.jsonl`.

Aus AP1 gilt (Einzelheiten in `docs/plan/v0.1a/ap01-bericht.md`, Abschnitt 9):

| Was | Wo und wie |
| --- | --- |
| Befehle | `pnpm check`, `pnpm test`, `pnpm format` (`CLAUDE.md`, Abschnitt 5) |
| `@platform/store` | leere Hülle mit einem Einstieg. Darf `core`, `node:*` und eigene Bibliotheken einbinden; nie Electron, React, `ui`, `host`, Module |
| `@platform/testing` | darf `core`, `protocol`, `store`, `node:*` und das Testwerkzeug einbinden, sonst keine npm-Bibliothek |
| Probedaten | `packages/testing/fixtures/**` behält seine Bytes (`.gitattributes`, auch CRLF und BOM); Prettier fasst den Ordner nicht an |
| Tests | Vitest findet jede Datei `*.test.ts` unter `packages/`. Fester Startwert für Eigenschaftstests in `tools/checks/test-setup.ts`. fast-check 5: `import * as fc from 'fast-check'`, und immer `await fc.assert(…)` |
| Kein Test wird übersprungen | `.skip`, `.only`, `.todo`, `skipIf`, `runIf` scheitern in `pnpm check`; ein Test, der nicht läuft, lässt `pnpm test` scheitern. Es gibt keine Ausnahme |
| Importe | Innerhalb eines Pakets mit Endung (`./x.ts`). Zwischen Paketen nur über den Namen und die Einstiege in `exports`. Quelldateien enden auf `.ts`. Keine Default-Exporte |
| Läufe bei GitHub | Die Leitung legt den Pull Request an, sobald dein Zweig das erste Mal hochgeladen ist, und setzt für dieses Paket früh das Etikett `voll`: Dann laufen Linux, Mac und Windows bei jedem Hochladen. Ergebnisse liest du selbst, nur lesend, über `gh api`. Du setzt keine Etiketten und startest nichts von Hand |

Dateien der Schutzliste (`tools/dev/protected-files.ts`) änderst du nicht. Brauchst du dort etwas, hältst du an und meldest es.

## 6. Abnahmepunkte

Maßgeblich ist der Wortlaut in `docs/plan/v0.1a.md`, AP5, Punkte 1 bis 12. Dazu gilt für jedes Arbeitspaket: `pnpm check` und `pnpm test` sind sauber, neue Texte stehen in `packages/texts`.

Hinweise der leitenden Sitzung zu einzelnen Punkten:

- **Punkt 1 und Tests, die nur auf einem System gelten.** Schreib jeden Test so, dass er auf allen drei Systemen läuft, wo immer das geht. Ein langer Pfad lässt sich auch auf Linux und Mac anlegen. Geht ein Test auf einem System wirklich nicht, wird er dort nicht übersprungen, sondern nur auf den passenden Systemen angemeldet, über eine benannte Hilfe in `packages/testing` (zum Beispiel `describeOn(['win32'], …)`). Jeder solche Test steht im Bericht in einer Liste, mit dem System und der Zeile aus dem Protokoll des Laufs bei GitHub, die zeigt, dass er dort wirklich lief.
- **Punkt 2:** Der Abbruch wird an jeder Stelle des Ablaufs aus `06-speicher.md`, Abschnitt 4, erzwungen: vor und nach jedem Schreiben, Auf-die-Platte-Zwingen, Umbenennen und Löschen. Danach öffnet ein frischer Speicher den Ordner und findet den alten oder den neuen Stand aller Dateien. Der Test nennt, wie viele Stellen er durchläuft; eine neue Stelle im Ablauf darf nicht unbemerkt ungetestet bleiben.
- **Auf die Platte zwingen:** Nenne im Bericht, was auf jedem der drei Systeme wirklich geschieht (auch für Ordner; unter Windows geht das nicht wie unter Linux und Mac) und warum das genügt.
- **Punkt 6:** Die Vertragstestreihe prüft Verhalten, nicht nur, dass Funktionen da sind: anlegen, listen, öffnen, schreiben, erneut öffnen, Sicherungskopie, Änderung von außen, Sperre, schließen.
- **Punkt 7:** Umlaute auch in zerlegter Form (NFD), wie ein Mac sie liefern kann. Dateien mit CRLF und mit BOM werden so behandelt, wie `01-datenschema.md`, Abschnitt 3, es sagt.
- **Punkt 8:** Die erste Stufe (Größe und Änderungszeit) reicht nicht immer: Ein Test ändert eine Datei so, dass Größe und Änderungszeit gleich bleiben, und nennt im Bericht, ob und wie der Speicher das bemerkt. Bemerkt er es nach der Architektur nicht, steht das als Grenze im Bericht.
- **Punkt 10:** Welcher Tag gilt (Ortszeit oder Weltzeit), steht in `06-speicher.md` nicht. Nimm den Tag in Weltzeit und nenne es im Bericht; die Leitung trägt es nach.
- **Punkt 11:** Die Sperre erkennt einen beendeten Prozess auf allen drei Systemen. Bedenke, dass eine Prozessnummer neu vergeben werden kann, und beschreibe im Bericht, was dann geschieht.
- **Windows:** Umbenennen mit bis zu fünf Wiederholungen bei wachsender Pause (`06-speicher.md`, Abschnitt 4). Die Pause kommt nicht aus einer echten Uhr im Test.
- **Zeit:** Miss am großen Projekt (5.000 Objekte, 15.000 Verknüpfungen), wie lange Öffnen und das Schreiben der betroffenen Dateien nach einer Änderung dauern, auf dem Rechner der Sitzung und in den Läufen bei GitHub, und nenne die Werte mit Rohdaten im Bericht. Die Grenzen (1 s und 100 ms) prüft AP12; hier geht es um frühe Werte.

## 7. Festlegungen seit dem Plan

- AP3 läuft gleichzeitig. In dieser Welle gehören `packages/core/src/ports/**` und `packages/testing/**` dir, `packages/core/src/engine/**` gehört AP3.
- `projects.list` nennt den Zeitpunkt des letzten Öffnens (aus `local/state.json`) und die Zahl der Objekte, je Sicherungskopie ebenfalls; beide Zahlen werden gezählt, nie gespeichert (`docs/STATUS.md`, D-1 und L-6; `02-befehle.md`, Abschnitt 8).
- `host` bindet kein `node:*` ein (`04-code-aufbau.md`, Abschnitt 3). Alles, was der Dienst später auf der Platte braucht, kommt deshalb aus `store` oder von `apps/desktop`. Bau den Einstieg von `store` so, dass der Dienst ihn ohne eigene Dateizugriffe benutzen kann.

## 8. Erlaubte neue Abhängigkeiten

Keine. Prüfsummen, Dateien und Prozesse kommen aus `node:*`. Brauchst du doch ein Paket, steht es zuerst als Vorschlag im Bericht, mit Lizenz und Datum der letzten Veröffentlichung.

## 9. Wann du anhältst und meldest

- Die Architektur passt nicht zu dem, was du bauen sollst.
- Du brauchst eine Datei außerhalb von Abschnitt 4 oder irgendeine neue Abhängigkeit.
- Ein Abnahmepunkt ist so nicht erfüllbar, etwa weil ein System etwas nicht kann, das `06-speicher.md`, Abschnitt 4, verlangt.
- Der Port aus `06-speicher.md`, Abschnitt 7, reicht nicht für das, was `02-befehle.md`, Abschnitt 8, vom Dienst verlangt. Dann den Vorschlag in den Bericht, melden, und erst nach der Antwort ändern.
- Du brauchst von AP2 etwas, das fehlt oder anders ist, als sein Bericht sagt.

## 10. Fertig

Wie in deiner Agenten-Datei beschrieben. Deine Abschlussmeldung: höchstens 15 Zeilen.
