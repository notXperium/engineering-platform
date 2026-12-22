# Auftrag AP5 Speicher

| | |
| --- | --- |
| Stufe | v0.1a |
| Zweig, den du anlegst | `ap/v0.1a/05-speicher` |
| Basis | Zweig `stufe-v0.1a`, mit dem zusammengeführten AP2 (`eeb16eb`). Den genauen Commit nennt dir die Startnachricht; er enthält diesen Auftrag |
| Rolle | Bau-Agent (`builder`), Opus, Denkstufe sehr hoch (`xhigh`) |
| Dein Bericht | `docs/plan/v0.1a/ap05-bericht.md` in deinem Zweig |
| Runde | 1 (Korrektur nach rotem Lauf und Prüfung, siehe Abschnitt „Korrektur, Runde 1“ am Ende) |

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

Aus AP2:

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

## Korrektur, Runde 1

Stand: 22.12.2026. Zwei Dinge kommen in dieser Runde zusammen: der rote Lauf unter Windows auf `13a6f91` (dazu hast du am 22.12. um 01:41 UTC schon eine Nachricht bekommen) und der Prüfbericht `docs/plan/v0.1a/ap05-pruefung.md` (Urteil „nicht bestanden“: Der Ablauf des atomaren Schreibens ist richtig gebaut und sehr gut getestet, die Architektur ist eingehalten, aber vier Befunde der Stufe „muss“ bleiben, dazu fünf „sollte“). Die leitende Sitzung hat die vier Stellen der Befunde 2 bis 5 im Code nachgelesen; sie stimmen.

**Zuerst:** Führe `origin/stufe-v0.1a` in deinen Zweig zusammen (`git merge`, kein `rebase`); dort haben sich nur Dokumente geändert. Lies den Prüfbericht ganz, auch den Absatz „Zu den zwei Auswegen bei der Zeit“ und „Für AP6b“.

**Regeln für diese Runde:** Jede Behebung beginnt mit einem Test, der die Lücke zeigt und vorher scheitert. Je Befund die kleinste Änderung. Kein bestehender Test wird geändert, außer er ist nachweislich falsch; dann steht im Bericht, welcher und warum. Die Nummern sind die des Prüfberichts.

### Muss

| Befund | Verlangt |
| --- | --- |
| 1 | Wie in der Nachricht vom 22.12., 01:41 UTC: Ursache beider Fehler unter Windows finden und belegen; Zeitgrenzen dort, wo ein Test auf der echten Platte viel schreibt, ausdrücklich und großzügig; kein Test der Vertragstestreihe hängt vom Ausgang eines anderen ab (läuft einer in die Zeitgrenze, darf er nicht weiterlaufen und den nächsten verstellen); der volle Lauf ist zweimal hintereinander auf allen drei Systemen grün |
| 2 | Ein Test zeigt je System, dass die echte Platte wirklich zwingt: Für Datei und Ordner wird der Aufruf des Systems gemacht und gelingt, unter Windows für den Ordner roh und ohne Dulden. Die Gegenproben des Prüf-Agenten (Ordner wird nie gezwungen; `syncFile` tut nichts) müssen danach scheitern. `EISDIR` kommt aus der Liste der geduldeten Fehler, oder im Code steht ein belegter Grund, auf welchem System er wann auftritt |
| 3 | Nach dem Schreiben hält der Speicher eine fremde Fassung nie für seine eigene: Eine Änderung von außen zwischen dem Umbenennen und dem Ende des Schreibvorgangs wird beim nächsten Prüfen bemerkt, und das nächste Schreiben antwortet `changed-outside`. Die Probe des Prüf-Agenten wird zum Test. Im Bericht steht danach genau, welche Lücke bleibt |
| 4 | `list()` scheitert nie als Ganzes, und `open()` wirft nie: Auch ein Fehler, den Node selbst meldet (Kennung mit `ERR_`, etwa eine Datei über 2 GiB), kommt als Wert zurück; das betroffene Projekt steht in der Liste als „nicht zu öffnen“ mit Kennung, alle anderen stehen normal da. Geh dafür alle Funktionen des Ports durch: Keine gibt eine abgelehnte Zusage zurück. Die Probe mit der großen Datei wird zum Test (als dünn belegte Datei, damit sie keinen Platz braucht) |

### Sollte, von der Leitung entschieden: wird behoben

| Befund | Verlangt |
| --- | --- |
| 5 | `create` prüft die Dateinamen wie `write`: nichts außerhalb des Projektordners, nichts unter `local/`, nicht `pending.json`, nur Dateien, die zum Format gehören. Die Proben des Prüf-Agenten werden zu Tests. Für die Leitung zählt dieser Befund wie ein „muss“: Ein Aufruf darf nie außerhalb seines Ordners schreiben |
| 6 | `describeOn` nimmt nur `linux`, `darwin`, `win32` und mindestens einen Eintrag; alles andere scheitert schon in der Typprüfung oder beim Laden |
| 7 | Eine kleine gemeinsame Testreihe für `Disk`, jede Funktion mit ihren Fehlerkennungen, läuft gegen die echte Platte und gegen die im Arbeitsspeicher. Der gefundene Unterschied (einen Ordner lesen) wird angeglichen, und `open` hängt nie endlos, wenn an der Stelle der Sperre ein Ordner liegt |
| 8 | Unter Linux hängt die Sperre nicht mehr an der Uhr: Die Startzeit steht so in der Sperre, dass ein Vorstellen der Uhr einen laufenden Prozess nicht als beendet erscheinen lässt (etwa Ticks seit dem Hochfahren). Schreib im Bericht, was auf jedem System geschieht, wenn die Abfrage dauerhaft scheitert, und was der Nutzer dann tun kann; der Satz „ein Neustart behebt das“ wird berichtigt |
| 9 | Scheitert eine Migration, legt ein weiterer Versuch keine weitere volle Kopie desselben Stands an |

### Zusätzlich, von der Leitung

- **Uhr mit anderer Genauigkeit:** Liefert die Uhr des Dienstes etwas anderes als Sekunden, dürfen Sicherungskopien nicht unsichtbar werden (Hinweis „Für AP6b“ im Prüfbericht). Entweder der Speicher bringt den Zeitpunkt selbst auf Sekunden, oder er lehnt einen anderen ab; ein Test dazu.
- **Zeit unter Windows:** Von den zwei Auswegen ist nur einer ganz sicher (Prüfbericht, „Zu den zwei Auswegen“). Bau in dieser Runde nur, was dort als sicher gilt und klein ist: `.platform/` nach dem Umbenennen nur zwingen, wenn dort etwas getauscht oder gelöscht wurde. Mehr nicht; ob es reicht, misst AP12.
- **Texte:** Die Schlüssel `error.store.*` legt AP4 an. Liste sie im Bericht in einer Tabelle auf (Schlüssel, Angaben), wie AP2 und AP3 es getan haben.
- **Bericht.** Kopfzeile „Runde 1“, neuer geprüfter Commit; oben ein Abschnitt „Runde 1“ mit einer Zeile je Befund (was geändert, welcher Test es belegt), dazu die Ursache der beiden Fehler unter Windows mit Beleg; Abschnitte 4, 6 und 9 nachführen.
- **Fertig** bist du, wenn `pnpm check` und `pnpm test` sauber sind, der volle Lauf auf deinem allerletzten Commit auf Linux, Mac und Windows grün ist (und der Lauf davor auf demselben Stand der Tests ebenfalls), und dein Zweig `origin/stufe-v0.1a` enthält. Abschlussmeldung: höchstens 12 Zeilen, mit dem letzten Commit und den Nummern der zwei grünen Läufe.

## Korrektur, Runde 2

Stand: 22.12.2026, nach der Nachprüfung (`docs/plan/v0.1a/ap05-pruefung.md`, Nachtrag „Nachprüfung AP5 Speicher, Runde 1“; Urteil „bestanden mit Auflagen“). Alle neun Befunde aus Runde 0 sind geschlossen. Drei neue Befunde werden vor dem Zusammenführen behoben, weil zwei davon im schlimmsten Fall Daten kosten. Diese Runde läuft zusammen mit dem Holen des Stufen-Zweigs (AP4), mit einem gemeinsamen vollen Lauf am Ende.

**Regeln:** Jede Behebung beginnt mit einem Test, der die Lücke zeigt und vorher scheitert. Je Befund die kleinste Änderung.

| Befund | Verlangt |
| --- | --- |
| N1 | Vierter Fall „erst Absturz, dann Stromausfall“: Stürzt die Anwendung beim Anlegen zwischen dem Umbenennen des Projektordners und dem Zwingen von `projects/` ab und fällt später der Strom aus, darf kein Projekt verschwinden, in dem schon gearbeitet wurde. Behebung nach dem Grundsatz „Was eine abgestürzte Anwendung hinterlassen hat, gilt als noch nicht auf der Platte; wer darauf aufbaut, zwingt es zuerst“: beim Öffnen `projects/` zwingen (und, wo nötig, den Namen des Datenverzeichnisses beim ersten Start). Der Test in `interruption.test.ts`, der diesen Fall heute überspringt (`if (!again.ok) continue`), prüft ihn danach. Prüfe mit der Probe des Prüf-Agenten: Abbruch nach dem Umbenennen, dann öffnen, schreiben, Kopie, schließen, Stromausfall; das Projekt steht in jedem Zustand in der Liste, mit seinen Dateien. Miss, was das Zwingen beim Öffnen kostet (Öffnen bleibt unter 1 s) |
| N2 | Die Sperre gilt nur dann wegen des Hochfahrens als verwaist, wenn beide Seiten ein Hochfahren nennen und es verschieden ist. Nennt nur eine Seite eines, entscheidet weiter die Frage nach dem Prozess. Tests für beide Mischfälle mit laufendem Prozess (Ergebnis `project-in-use`) und ein Test für „die Prozesstabelle ist ausgeblendet“ |
| N3 | Die gelockerte Erwartung in `lock.test.ts` (`tell the start of this process like the process itself`: 60 s nach unten statt 10 s) entweder zurück auf 10 s oder im Bericht unter „Geänderte Tests“ mit Grund nennen. Der Satz „keine Erwartung wurde geändert“ im Bericht wird berichtigt |

Nicht in dieser Runde: N4 (`cause` nie weiterreichen) baut AP6b. Die Angabe der Zielversion bei `migration-failed` baut ebenfalls AP6b.

**Bericht und Abschluss:** oben ein Abschnitt „Runde 2“ mit einer Zeile je Befund; in Abschnitt 6 den Grundsatz und den vierten Fall für `06-speicher.md`, Abschnitt 4, ergänzen. Fertig bist du, wenn `pnpm check` und `pnpm test` sauber sind, dein Zweig `origin/stufe-v0.1a` mit AP4 enthält und der volle Lauf auf deinem allerletzten Commit auf Linux, Mac und Windows grün ist. Abschlussmeldung: höchstens 10 Zeilen, mit dem letzten Commit und der Nummer des Laufs.
