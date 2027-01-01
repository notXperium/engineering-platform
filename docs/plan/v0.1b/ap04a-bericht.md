# Bericht AP4a Kern und Format

| | |
| --- | --- |
| Zweig | `ap/v0.1b/04a-kern-format` |
| Geprüfter Commit | `c07c641` (danach nur Bericht und Messwerte) |
| Basis | `stufe-v0.1b` bei `1b371ee` |
| Runde | 0 |
| Modell | Opus 5.6, Denkstufe hoch |

## 1. Ergebnis

Fertig: Alle sieben Abnahmepunkte sind erfüllt, alle Prüfbefehle sauber, nur auf Linux. Das Modell kennt Dateien und Verweise mit ihren fünf Befehlen, das Dateiformat steht in Version 2, und Nachtragungen stören Undo und Redo nicht. An der Platte geschieht nichts Neues.

## 2. Abnahmepunkte

Abkürzungen: `core/` ist `packages/core/src/`, `resources/` ist `packages/modules/resources/src/`, `host/` ist `packages/host/src/`.

| Nr. | Punkt, in Stichworten | Test (Datei und Name) | Stand |
| --- | --- | --- | --- |
| 1 | Fünf Befehle: Erfolg, jede Ablehnung, Undo bytegleich | `resources/engine/artifact-commands.test.ts`: je Befehl ein Block. Pfad gegen jede Regel („refuses the path …“, 23 Fälle je Befehl), Hash und Größe („refuses …“, 7 Fälle je Befehl), Adresse (8 Fälle je Befehl), „is for files only“, „is for web links only“, „takes a second artifact with the same path“. Undo und Redo bytegleich prüft die Hilfe `CommandBench.run` bei jedem Aufruf; dass eine Nachtragung kein Undo-Schritt wird, `CommandBench.enter`. Titel gleich Dateiname: `expectFile` nach jedem Befehl an einer Datei | erfüllt |
| 2 | Verwaltete Felder | `core/engine/commands/managed-fields.test.ts`: „makes no artifact“, „does not set … at an artifact“ (sechs Eingaben, einzeln und im `batch`), „sets its description and its variants“, „deletes an artifact with its links“, „deletes one that is faulty, too“ | erfüllt |
| 3 | Interne Befehle | `core/engine/internal-commands.test.ts`: „is refused like one that does not exist …“, „is refused inside a batch as well, and nothing of the batch happens“, „is never part of a preview“, „runs together with public ones in a batch, as one step to undo“. Über das Protokoll: `host/internal-commands.test.ts`, „can neither run nor preview …“ für alle drei | erfüllt |
| 4 | Nachtragungen stören Undo nicht | Gesetz: `resources/engine/late-entries.test.ts`, „late entries disturb no undo and no redo“. Feste Fälle: ebenda, „undo of "Add file", after the file has changed“ (fünf). Im Kern: `core/engine/late-entries.test.ts` (neun), darunter derselbe Fall als Nachtragung und als fremde Änderung am selben Feld | erfüllt |
| 5 | Version 1 nach 2, Kette | `host/format-2.test.ts`: „has the bytes that version 2 wants“ und „is opened by the application, after a backup“ (Beispielprojekt und „Grenzfälle“), „goes on to version 3 in the same run“, „is not opened, and nothing is written“ (Version 3). Kette aus zwei Schritten: `core/engine/migration.test.ts`; Probe-Migration 2 nach 3: `packages/store/src/migration.test.ts` und `interruption.test.ts` | erfüllt |
| 6 | Artefakte bytegleich; Prüfwerkzeug | `core/model/sample-projects.test.ts`, „is written with the same bytes, every file“ (jede Art, jede Rolle, Pfad mit Umlaut); erwartete Bytes der Zeile in `artifact-commands.test.ts`, „takes in a file …“ und „adds a web link“. Selbsttest des Werkzeugs: 51 Fälle (vorher 24), dazu Prüfung von Beispielprojekt und „Grenzfälle“ | erfüllt |
| 7 | Kern importiert nur Zod | `pnpm check`, Zeile „imports“; neu im Kern ist nur `engine/late-entries.ts`, ohne fremdes Paket | erfüllt |
| – | Befund `resources.artifact-fields` | `resources/model/rules.test.ts`, „finds …“ (15 Lagen: Feld fehlt, Feld einer anderen Art, falsche Form) | erfüllt |
| – | Gebaute Anwendung stellt ein Projekt aus v0.1a um | am Dienst, mit dem echten Speicher auf einer Platte im Arbeitsspeicher: `host/format-2.test.ts` | erfüllt am Dienst |

**Was der Eigenschaftstest getroffen hat** (400 Folgen; Rohdaten: `ap04a-messwerte.md`, Abschnitt 1):

| Fall | Anzahl |
| --- | --- |
| Nachtragungen, die etwas geändert haben | 1.235 |
| davon in einen Schritt auf dem Undo-Stapel eingearbeitet | 445 |
| davon in einen Schritt auf dem Redo-Stapel eingearbeitet | 72 |
| Undo nach irgendeiner Nachtragung | 1.358 von 1.619 |
| Undo von „Add file“ nach einer Nachtragung an dieser Datei | 109 |
| Redo von „Add file“ mit einer Nachtragung an dieser Datei | 85 |
| Undo einer Löschung, mit einer Nachtragung an dieser Datei | 81 |
| Nachtragung an einem Artefakt, das gerade nicht da ist (abgelehnt, nichts ändert sich) | 508 |

Der Test spielt jede Folge zweimal, mit und ohne Nachtragungen. Er verlangt, dass genau dieselben Undo und Redo gelingen und dass der Stand Byte für Byte der ohne Nachtragungen ist, mit den Nachtragungen an allem, was es noch gibt. Er scheitert, wenn einer der Fälle höchstens 50-mal vorkommt.

**Gegenproben:** 24 Fehler einzeln eingebaut, jeder wurde bemerkt (`ap04a-messwerte.md`, Abschnitt 2).

## 3. Prüfbefehle

Ausgeführt auf Commit `c07c641`, Rechner der Sitzung, 01.01.2027:

    $ pnpm check
    ok     types (test) (34.9 s)
    ok     lint (84.8 s)

    $ pnpm test
    Test Files  173 passed (173)
         Tests  5664 passed (5664)
      Duration  361.31s
    51 bestanden, 0 fehlgeschlagen.
    Ergebnis: gueltig, in deterministischer Schreibweise.
    passed: 52, failed: 0

    $ pnpm app:self-test
    SELF-TEST-OK

    $ pnpm test:app
    Test Files  30 passed (30)
         Tests  413 passed (413)
      Duration  1129.71s

| Befehl | Aufruf (UTC) | Wartezeit an der Sperre | Dauer ohne Warten | Ergebnis |
| --- | --- | --- | --- | --- |
| `pnpm test` | 08:29:40 | 41 s | 366 s | bestanden |
| `pnpm check` | 08:39:35 | – | 85 s | sauber |
| `pnpm app:build` | 08:41:00 | – | 7 s | gebaut |
| `pnpm app:self-test` | 08:41:07 | – | 1 s | bestanden |
| `pnpm test:app`, erster Lauf | 08:41:08 | 0 s | 1.130 s | bestanden |
| `pnpm test:app`, zweiter Lauf | 09:02:01 | 0 s | 1.212 s | bestanden |

Kein Test ist nur manchmal gescheitert, keine Messung war „too busy“. Während `pnpm test` liefen meine Gegenproben daneben; der zweite Lauf von `pnpm test:app` lief auf `1fb5dcb`, das sich nur in Bericht und Messwerten unterscheidet.

## 4. Was gebaut ist

- **Nachtragungen.** Nach der Antwort der Leitung: Nachtragung ist ein Änderungssatz der Herkunft `external` aus einem internen Befehl oder aus einem `batch`, der nur solche enthält. Erkennbar ist sie daran, dass sie ihren Befehl in `command` nennt. Ein öffentlicher Befehl mit `external` verhält sich wie in v0.1a. Ein **gemischter `batch`** mit `external` gilt ebenfalls wie in v0.1a als fremde Änderung (kein `command`, nicht eingearbeitet); Test: „can be several in a batch, but one public command makes it a foreign change“.
- **Einarbeiten** (`core/engine/late-entries.ts`): Hält ein Schritt für ein Feld den Wert, den es bis eben hatte, hält er danach den neuen. Weil das für alle Schritte gleich geschieht, bleibt gleich, was vorher gleich war; deshalb wird kein Undo neu abgelehnt. Schritte, die das Feld nicht kennen, bleiben dieselben Objekte. Angelegte oder gelöschte Zeilen arbeitet der Kern nicht ein; die zwei Befehle tun beides nicht.
- **Erlaubnis.** `Engine.execute` hat eine vierte, freiwillige Angabe `{ internal: true }`. `preview` hat sie nicht: Eine Vorschau führt nie einen internen Befehl aus.
- **Modul `resources`** mit `model` und `engine`, im Dienst angemeldet. Für AP4b: `faultyFields(artifact)` sagt, welche Felder ein Artefakt fehlerhaft machen (leer heißt: nimmt am Abgleich teil), `pathFault(path)`, was an einem Pfad nicht stimmt.
- **Probedateien** `packages/testing/fixtures/migrations/1-2/`: „vorher“ mit `git archive main` aus dem Hauptzweig (`30ddc26`) geholt. `loadMigration(1, …)` lädt sie.
- `tools/handmodell-check/src/build.ts` erzeugt das Beispielprojekt weiter Byte für Byte so, wie es im Zweig liegt (ausgeführt, `git status` leer).

## 5. Entscheidungen und Abweichungen

1. **Leerraum am Rand eines Namens.** Regel 4 nennt das Leerzeichen. `pathFault` lehnt jeden Leerraum am Rand ab (etwa ein geschütztes Leerzeichen), in jedem Teil des Pfads: Der Titel einer Datei ist ihr Name, und das Format erlaubt an seinem Rand keinen Leerraum (`01-datenschema.md`, 12). Sonst sagte `pathFault` ja und der Befehl nein. Vorschlag: in 7.9, Regel 4, „Leerzeichen“ durch „Leerraum“ ersetzen.
2. **Der Text je Befehl.** `02-befehle.md`, 7, nennt als Beispiel „Add file “case-front.step”“, `docs/design.md`, 17.6, den Wortlaut „Add file“. Gebaut ist 17.6; der Dateiname steht als Angabe `name` im Verweis auf den Text bereit. Vorschlag: das Beispiel in `02-befehle.md` angleichen.
3. **Länge der Adresse.** Die 2.000 Zeichen stehen als `max` im Schema; die Ablehnung kommt aus Stufe 3 (`constraint`, „Use 2000 characters or fewer.“), nicht aus dem Befehl selbst.
4. **Adresse.** `https://` allein, ohne etwas dahinter, lehnt der Befehl auch ab.
5. **`artifact.updateReference`** gilt für `url` und `cloud`. Ein `repo` lehnt er ab wie eine Datei; dafür gibt es in v0.1b keine Bedienung.
6. **`artifact.relink`** mit nur `size` oder nur `hash` wird abgelehnt (`invalid-input`).
7. **Fehlende oder unbekannte Art.** Das meldet schon der Kern als fehlerhaftes Feld; `resources.artifact-fields` meldet es nicht ein zweites Mal. `faultyFields` nennt dann `kind`.
8. **Mitglieder eines Bündels.** Ob `hash` und `path` in `members` ihre Form haben, prüft die Regel nicht, nur dass die Felder da sind (Schema). Die Architektur sagt dazu nichts; Bedienung kommt in v0.5.
9. **Das Prüfwerkzeug** prüft über den Auftrag hinaus je Artefakt die Felder seiner Art, die Form von `hash` und `url`, den Anfang von `path` und den Titel. So bleibt es eine unabhängige Gegenprobe, wenn AP6a Artefakte ins Beispielprojekt bringt.
10. **Protokollversion** bleibt 1: `02-befehle.md`, 8, Regel 6, verlangt eine neue nur bei einer unverträglichen Änderung; die drei Angaben sind freiwillig, und Fenster und Dienst kommen aus demselben Build.

**Texte, die weder im Design noch im Auftrag wörtlich stehen**, nach den Regeln aus 15.3 („Fälle ohne eigenen Text“) und 17.1 gebildet; bitte ansehen:

- Befund `resources.artifact-fields`: „This file has a field that is missing or does not fit. It is kept unchanged.“
- Verwaltetes Feld: „The field “Path” can’t be changed here.“
- Adresse: „Enter an address that starts with https:// or http://.“
- „This works only with files. Choose a file.“; „This works only with web links. Choose a web link.“ (Muster: „This works only with elements. Choose an element.“)
- Neun Sätze zu einem Pfad in `packages/texts/src/errors.ts` (`error.invalid-input.path-…`), etwa „The name “aux.h” is reserved on Windows. Choose another one.“

## 6. Dateien außerhalb von Abschnitt 4 des Auftrags

Jede mit Freigabe der Leitung vom 01.01.2027.

| Datei | Was | Grund |
| --- | --- | --- |
| `packages/protocol/src/forms.ts` | `managed`, `hidden`, `format` als freiwillige Angaben | Die Form des Schemas ist streng; ohne sie übersetzt der Code nicht |
| `packages/protocol/src/message-cases.ts` | je ein gültiger Fall, drei ungültige | Tests dazu |
| `packages/ui/src/inspector/link-choices.ts`, `add-link.tsx`, `use-link-sides.ts` | `canBeAdded`: Eine Beziehung mit Pflichtangabe wird nicht zum Anlegen angeboten; vorhandene Verknüpfungen stehen weiter da | „Link to“ böte sonst etwas an, das `link.create` ablehnt |
| `packages/ui/src/graph/link-options.ts` | derselbe Filter, eine Zeile | „Link to“ im Graph hat eine eigene Auswahl. Die Freigabe nennt sie nicht; ich lese sie als mitgemeint („die Oberfläche soll an keinem Stand etwas anbieten, das `link.create` ablehnen würde“) |
| `packages/ui/src/inspector/required-details.test.tsx` (neu) | vier Tests dazu | |

In `packages/ui` kommen dadurch 34 Zeilen Code dazu, 7 entfallen. Die Regel steht an einer Stelle und kommt aus dem Schema; `packages/ui` nennt weder die Beziehung noch das Modul.

`methods.ts` in `protocol` und `extension-api` brauchten keine Änderung.

## 7. Geänderte bestehende Tests

Kein Test ist gelöscht oder übersprungen. Zeilen im geprüften Commit.

**Formatversion 1 oder Probe-Migration von 1 nach 2** (Auftrag, Abschnitt 7):

| Datei | Zeilen |
| --- | --- |
| `packages/core/src/model/graph.test.ts` | 35, 206 |
| `packages/core/src/model/link-rules.test.ts` | 56 |
| `packages/core/src/model/new-project.test.ts` | 15 |
| `packages/core/src/model/notation.test.ts` | 32, 69, 196 |
| `packages/core/src/engine/migration.test.ts` | 3, 36: liest „vorher“ jetzt aus den Probedateien der Version 1, sonst unverändert |
| `packages/host/src/diagnostics.test.ts`, `host.test.ts` | 34; 24 |
| `packages/store/src/files-on-disk.test.ts` | 262 |
| `packages/store/src/interruption.test.ts` | 237 bis 240, 311 |
| `packages/store/src/migration.test.ts` | 53, 57, 67, 85, 101, 107, 112, 113, 128, 166, 190, 196: je eine Version weiter |
| `packages/testing/src/stand-in-service.test.ts` | 2 bis 9, 58 |
| `packages/ui/src/projects/projects.test.tsx` | 475 |

Dazu die Hilfen und Verträge `store-contract.ts`, `service-contract.ts`, `graph-project.ts`, `arbitrary-project.ts`, `large-project.ts` (in `testing`) und `test-bench.ts` (im Kern): `FORMAT_VERSION` statt 1.

**Ergänzt nach der Freigabe der Leitung** (Typ, Beziehung, Modul, fünf neue Objekte in „Grenzfälle“):

| Datei, Zeile | Was |
| --- | --- |
| `packages/core/src/engine/command-properties.test.ts`, 377 | `read-only` in der Liste der Fehlercodes |
| `packages/core/src/engine/undo-bytes.test.ts`, 14, 175 bis 179 | Bei einem Typ mit verwaltetem Titel (aus dem Schema) ändert die Schleife die Beschreibung |
| `packages/core/src/model/sample-projects.test.ts`, 60 | 11 statt 10 Dateien |
| `packages/core/src/model/schema.test.ts`, 147 | Datendatei `artifacts` |
| `packages/store/src/files-on-disk.test.ts`, 182, 191, 201, 206; `migration.test.ts`, 53, 61 | 23 statt 18 Objekte |
| `packages/host/src/modules.test.ts`, 8, 12, 59, 84, 96, 97, 119 bis 125, 139 bis 154, 167 bis 170 | Modul, Aufruf je Befehl, Gründe der Ablehnung |
| `packages/texts/src/approved-names.test.ts`, 32, 94 bis 101, 155, 166 bis 178, 183 bis 187, 206, 262 bis 269 | Namen und Texte je Befehl |
| `packages/texts/src/texts.test.ts`, 48 bis 52, 117 bis 121, 127, 229 bis 234 | Versteckte Eigenschaften ausgenommen; Auswahlwerte an Beziehungen werden jetzt auch verlangt; Satz „Pfad zu lang“ |
| `packages/ui/src/inspector/link-choices.test.ts`, 165 | `artifact` in der Liste „beliebig“ |
| `packages/ui/src/projects/projects.test.tsx`, 635 bis 637 | „always on“ steht zweimal; die zweite Zeile ist „Resources“ |

Die Tests von v0.1a zur fremden Änderung (`model-state`, `apply-changes`, `engine`, die Eigenschaftstests mit `external`) sind unverändert und grün.

## 8. Für die Nachbarn

- **AP4b:** `faultyFields` und `pathFault` sind da; der Abgleich und die Befunde aus dem Dateizustand nicht.
- **AP5a, AP6a:** Ein Name in einer anderen Normalform als NFC wird abgelehnt; wer den Befehl ruft, bringt ihn vorher in NFC. Aufruf eines internen Befehls: `engine.execute(state, call, 'external', { internal: true })`, beim Aufnehmen mit `'user'`. Der Text für mehrere Dateien ist `command.artifact.register` mit der Angabe `count` („Add 14 files“). Der Dienst hebt noch nicht gespeicherte Änderungssätze auf und wendet sie nach einer Änderung von außen neu an; Nachtragungen laufen dort als gewöhnliche Schritte mit.
- **AP7:** Das Fenster meldet `resources` noch nicht an. Öffnet jemand ein Projekt, das schon Artefakte hat, zeigt der Inspector heute alle ihre Felder als änderbar, auch `hash` und `members`, und der Dienst lehnt jede Änderung ab. Aus dem Fenster heraus kann heute kein Artefakt entstehen. Sobald das Fenster das Modul anmeldet, stehen in den Einstellungen des Projekts und im Dialog „Create project“ zwei Zeilen „always on“.
- **AP8:** Wenn „Link to“ und das Pluszeichen die Rolle mitgeben, kommt `has-file` dort wieder hinein, indem `canBeAdded` angepasst wird. `required-details.test.tsx`, „leaves out nothing of the modules but the link to a file“, hält den heutigen Stand fest.

## 9. Nicht geprüft

- Mac und Windows: nur auf Linux gelaufen. Im neuen Code hängt nichts am Betriebssystem; die Probedateien liegen unter dem Muster `-text` in `.gitattributes`.
- Die gebaute Anwendung hat ein Projekt der Version 1 nicht selbst geöffnet; belegt ist das am Dienst, mit demselben Speicher und denselben Modulen.
- Wie ein Artefakt im Fenster aussieht (Tabelle, Suche, Graph), habe ich nicht angesehen; das ist AP7 und AP8.
- Eine Kennung, die ein Aufrufer vorgibt und nach dem Löschen noch einmal vergibt, kommt im Eigenschaftstest zu den Nachtragungen nicht vor. Dass keine Kennung wiederkehrt, sichert nach `02-befehle.md`, Abschnitt 4, die Quelle der Kennungen.
- Zeit: Das Einarbeiten geht je Nachtragung alle Schritte beider Stapel durch (je höchstens 200). Gemessen habe ich das nicht; die vorhandenen Messtests sind im vollen Lauf bestanden.

## Stand

| Uhrzeit (UTC, 01.01.2027) | Teilschritt | Commit |
| --- | --- | --- |
| 08:19 | Kern, Modul, Formatversion 2, Texte, Probedaten | `f324579` |
| 08:27 | Tests zu internen Befehlen, Nachtragungen, verwalteten Feldern, Migration; Prüfwerkzeug; „Link to“ | `e87468f` |
| 08:29 | Stil der Tests; Stand der Prüfläufe | `c07c641` |
| 08:52 | Bericht und Messwerte, Läufe noch unterwegs | `1fb5dcb` |
| 09:22 | Alle Läufe bestanden; Bericht fertig | der letzte Commit des Zweigs |
