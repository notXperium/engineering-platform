# Bericht AP6a Protokoll

| | |
| --- | --- |
| Zweig | `ap/v0.1a/06a-protokoll` |
| Geprüfter Commit | `50f84e9` (danach nur dieser Bericht) |
| Basis | `stufe-v0.1a` bei `8d24360`; zusammengeführt bis `6d75cac`, mit AP4 |
| Runde | 2 |
| Modell | Claude Opus 5.6 (`claude-opus-5-6`), Denkstufe laut Auftrag `high` |

**Stufen-Zweig mit AP4 geholt:** `5652966` (Stufe bei `89c6a12`). Konflikte in `.dependency-cruiser.mjs`, `tools/checks/imports.test.ts` und `packages/testing/src/index.ts`; überall blieben beide Seiten vollständig. An den Dateien von AP4 ist nichts geändert. Der Test von AP4 `has one for every key, and no key is without use` besteht. Danach noch einmal bis `6d75cac` (nur Dokumente).

## Runde 2

Grundlage: `ap06a-auftrag.md`, „Korrektur, Runde 2“. Zu jedem Punkt stand zuerst ein Test, der vorher scheiterte.

| Befund | Geändert | Beleg |
| --- | --- | --- |
| N1 Fehler eines Zuhörers | Ohne Melder wird die Ursache in einem eigenen Mikroschritt geworfen: Das Fenster meldet sie wie jeden nicht gefangenen Fehler, ein Testlauf scheitert. `reportError` gibt es in Node nicht, deshalb dieser Weg. Dasselbe gilt, wenn ein Melder selbst wirft | `service-client.test.ts` › `is never overlooked: …` und `is not overlooked either if it was to report the errors of others` |
| N2 Phasen | Die Regel fragt `projectViolations` aus `core/model`; die Form ist nicht abgeschrieben. Doppelte Kennungen werden abgelehnt, die Stelle steht im Fehler (`phases.2.id`). Der Ersatz-Dienst prüft das ganze neue Projekt mit den Regeln des Kerns und lehnt sonst mit `invalid-input` ab, auch bei Titel und `viewTitle` | `messages.test.ts` › `names the phase that the core would not take`; `stand-in-service.test.ts` › `do not start with a mistake: …` |
| N3 Steuerzeichen | `\u0000` bis `\u001f` in `file` werden abgelehnt | `messages.test.ts`, `the call projects.reveal` |

## Runde 1

Grundlage: `ap06a-pruefung.md` und `ap06a-auftrag.md`, „Korrektur, Runde 1“. Zu jeder Änderung am Verhalten stand zuerst ein Test, der vorher scheiterte.

| Befund | Geändert | Beleg |
| --- | --- | --- |
| 1 Laufzeit-Import aus `core/engine` | Neue Regel `protocol-uses-only-types-of-the-engine` in `.dependency-cruiser.mjs`. Sonst ist an den Prüfregeln nichts geändert | `tools/checks/imports.test.ts` › `protocol/src/x.ts may not import core/src/engine`; der Import nur von Typen bleibt erlaubt (eigener Fall) |
| 2 Reihenfolge | Der Test-Client schreibt Ereignisse und Antworten in einer Liste mit, wie sie ankommen | `stand-in-service.test.ts` › `tells what changed before it answers, …`. Gegenprobe: Ereignisse nach der Antwort, der Test scheitert |
| 3 `call` lehnt ab | Was beim Prüfen oder Senden geworfen wird, wird zum Fehler `internal`, der wartende Eintrag ist weg | `service-client.test.ts` › `gives an error as a value, too, if it cannot be sent` (Proxy und ein Feld, das beim Lesen wirft) |
| 4 Zuhörer wirft | Jeder Zuhörer wird für sich aufgerufen. Gemeldet wird über einen eigenen Melder `onListenerError(listener)`, weil dort die Ursache mitkommt; `onUnreadable` kennt nur Fehler des Protokolls | `service-client.test.ts`, Gruppe `a listener that throws` |
| 5 Hülle | Die Hülle muss ein einfaches Objekt sein; geerbte Felder zählen nicht | `messages.test.ts`, je Nachricht `is refused if its envelope is no plain object` |
| 6 Aufzählungen | Alle Formen aus `core` sind in beide Richtungen gebunden (`covering` in `forms.ts`), dazu die sechs einfachen Feldtypen. Keine Ausnahme | `forms.test.ts`: Die erwarteten Fehler prüft der Übersetzer. Gegenprobe in `core`, je ein neuer Wert in `Origin`, Fehlerkennungen, `severity`, `Change`, `PropDef` (neuer Typ und neues Feld), `aggregate`, `keys`, `RelationEnd`: `protocol` übersetzt neunmal nicht |
| 7 Rohdaten | Messskript im Zweig: `packages/testing/src/measure-protocol.ts` | Abschnitt 3 |
| 8 Alte Fälle | Jedes Feld der Hülle außer `kind` und `ok` wird bei jeder Nachricht einmal weggelassen, darunter die drei genannten. Das Verhalten stimmte schon, die Tests waren sofort grün | `messages.test.ts` › `is refused without one of the fields of its envelope` |

| Ergänzung | Gebaut | Beleg |
| --- | --- | --- |
| `snapshot` mit `undo` und `redo` | Pflichtfelder in der Form aus `session.changed`; der Ersatz-Dienst füllt sie | `says in every snapshot what can be undone and redone` |
| `session.reloaded` mit `skipped` | freiwillig, Liste von `{ label }`. Dass `undo` und `redo` dort leer sind, sichert der Dienst; die Regel prüft es nicht | `message-cases.ts` |
| `projects.open` mit `backupProblem` | freiwillig. Der Ersatz-Dienst nennt es nur beim ersten Öffnen, nicht wenn die Sitzung schon besteht (`backupProblem` am Probeprojekt) | `open although their daily backup failed, and say so once` |
| `projects.create` mit `phases` | Pflicht, mindestens eine Phase, `id` und `title` nicht leer. Der Ersatz-Dienst kennt keine eigenen Namen mehr | `start with the root element, the phases and a first view` |
| `projects.reveal` | `file` ist ein Dateiname auf `.jsonl` ohne Pfad. Der Ersatz-Dienst merkt sich die Anfragen in `revealed` | `are shown outside of the application, …` |
| Antwort verzögern | `hold(method)` hält Aufrufe dieser Art und alle danach zurück, bis die zurückgegebene Funktion gerufen wird | `holds back a call, …` |
| Aufruf scheitern lassen | `failNext(method, error)`: Der nächste Aufruf bekommt diesen Fehler, sonst geschieht nichts | `lets the next call of a method fail, …` |

## 1. Ergebnis

Fertig. `protocol` beschreibt alle 18 Aufrufe und 5 Ereignisse der Stufe an je einer Stelle; Typen und Prüfung folgen daraus. Der Ersatz-Dienst in `testing` beantwortet alle Aufrufe, und das Beispielprojekt entsteht über den Kanal bytegleich.

## 2. Abnahmepunkte

| Nr. | Punkt, in Stichworten | Test (Datei und Name) | Stand |
| --- | --- | --- | --- |
| A1 | Jede Nachricht hat eine Prüfregel; Ungültiges wird abgelehnt | `packages/protocol/src/messages.test.ts`: je Aufruf, Antwort, Fehler und Ereignis eine Gruppe (`the call …`, `the answer to …`, `the event …`) mit gültigen Fassungen, falschem Typ, fehlendem Feld, unbekanntem Feld, `undefined`, falscher Version, fehlendem und unbekanntem Feld der Hülle. Die Fälle stehen in `message-cases.ts`; fehlt eine Nachricht, übersetzt die Datei nicht | erfüllt |
| A1 | Was die Regel annimmt, bleibt als JSON und über den Kanal unverändert | ebenda, `what a check accepts arrives unchanged, as JSON and through the channel` (4.000 Läufe; der Test verlangt, dass mehr als 1.000 angenommen werden) | erfüllt |
| A1 | Keine Nachricht fehlt, keine ist zu viel | `packages/testing/src/protocol-document.test.ts`: liest die beiden Tabellen in `02-befehle.md`, Abschnitt 8 | erfüllt |
| A2 | Beispielprojekt nur über den Kanal, mit allgemeinen Befehlen | `packages/testing/src/stand-in-service.test.ts` › `is the sample project afterwards, also when it is opened again` (bytegleich, mit Kürzeln, Lagen und Zählern) | erfüllt |
| A2 | Revision steigt um 1; Kopie gleicht `session.snapshot`, auch nach Undo und Redo | ebenda › `gives a copy that equals the model after every step, also of undo and redo` | erfüllt |
| A2 | Befehl ohne Änderung: kein Ereignis | ebenda › `sends no event if a command changes nothing, and keeps the revision` | erfüllt |
| A2 | Jeder Aufruf wird beantwortet und geprüft | ebenda, Gruppen `a session`, `the projects`, `every call`. Der Test prüft jede Nachricht des Ersatz-Dienstes mit `checkServiceMessage` | erfüllt |
| A3 | `protocol` bindet nur `core` ein | `pnpm check`, Schritt `imports`. Zur Laufzeit nur `core/model`; aus `core/engine` nur Typen, seit Runde 1 von einer eigenen Regel erzwungen | erfüllt |
| – | Kein Verstoß durch `z` im Fenster | `apps/desktop/e2e/app.test.ts` › `checks the answers of the service without a violation of the content policy` | erfüllt |
| – | Fehler als Wert in der Oberfläche | `packages/ui/src/service-client.test.ts` | erfüllt |

Gegenproben von Hand aus Runde 0, danach zurückgenommen. Jede ließ die genannten Tests scheitern:

| Änderung | Was scheiterte |
| --- | --- |
| Prüfung auf reines JSON entfernt | 30 Tests in `messages.test.ts` |
| Zod im Fenster ohne `jitless` | der Test zur Inhaltsrichtlinie, mit einem Verstoß `script-src` |
| Ersatz-Dienst meldet Änderungen am Projekt nicht | beide Tests zum Beispielprojekt |
| Ereignis auch ohne Änderung | `sends no event …` |

## 3. Prüfbefehle

Ausgeführt auf Commit `50f84e9`:

    $ pnpm check
    ok     types (preload) (3.8 s)
    ok     imports (5.6 s)
    ok     types (web) (11.7 s)
    ok     types (pure) (12.7 s)
    ok     format (13.1 s)
    ok     types (node) (14.5 s)
    ok     types (test) (17.7 s)
    ok     lint (32.7 s)

    $ pnpm test
     Test Files  64 passed (64)
          Tests  2915 passed (2915)
       Duration  94.68s (tests 90%, import 6%, transform 2%, setup 1%)
    Ergebnis: gueltig, in deterministischer Schreibweise.
    passed: 52, failed: 0

    $ pnpm app:build && pnpm test:app
     Test Files  1 passed (1)
          Tests  10 passed (10)
       Duration  4.58s (tests 72%, import 27%, transform 1%)

Dauer der Prüfung eines ganzen Abzugs (5.000 Objekte, 15.000 Verknüpfungen, Node 22.23.5, `node packages/testing/src/measure-protocol.ts`, 15 Läufe): Median 40 ms; roh 88, 61, 48, 42, 43, 40, 32, 38, 30, 41, 34, 35, 53, 31, 28. Die Grenze für das Übertragen des Abzugs ist 300 ms (`05-teststrategie.md`, Abschnitt 6); im Fenster ist nicht gemessen.

## 4. Was gebaut wurde

**`@platform/protocol`**

| Export | Wozu |
| --- | --- |
| `methods`, `topics` | Die zwei Listen: je Aufruf die Regeln `params` und `result`, je Ereignis die Regel des Inhalts |
| `Method`, `MethodMap`, `Topic`, `TopicMap`, `isMethod`, `isTopic` | Daraus abgeleitete Typen und Abfragen |
| `checkRequest(message)` | Für den Dienst: `{ ok: true, request }` oder `{ ok: false, id?, error }`. Fehlt `id`, wartet niemand auf eine Antwort |
| `checkServiceMessage(message, methodOf)` | Für die Oberfläche: `{ ok: true, message }` oder `{ ok: false, id?, error }`. `methodOf(id)` nennt den wartenden Aufruf |
| `Request`, `Response`, `Success`, `Failure`, `Event`, `Rejected` | Die Hüllen, je Aufruf oder Ereignis typisiert |
| `success(id, result)`, `failure(id, error)`, `unknownMethod(method)`, `PROTOCOL_VERSION` | Zum Antworten |
| `CommandError`, `CommandIssue`, `TextRef` | Typen aus `core`, weitergereicht, weil `ui` `core/engine` nicht einbinden darf |
| `AppInfo`, `OsInfo`, `ProjectEntry`, `BackupEntry`, `SearchHit`, `Snapshot` | Einzelne Formen |

`ServiceError`, `isMessage` und `messageId` gibt es nicht mehr. Bekommt eine Form in `core` (`CommandError`, `Finding`, `Schema`, `Change` …) ein neues Feld, einen neuen Wert oder eine neue Art, übersetzt `protocol` nicht, bis die Regel es kennt.

**`@platform/testing`:** `createStandInService({ schema?, commands?, modules?, rules?, clock?, ids?, projects?, onCrash? })` mit `serve(channel)`, `send(topic, payload)` für Ereignisse, die ein Test braucht, etwa `session.saveFailed`, `hold(method)`, `failNext(method, error)` und `revealed` (siehe „Runde 1“). `projects` nimmt Dateien (`loadSampleProject()`, `loadBrokenProject(name)`), auch beschädigte, und Sicherungskopien.

**`@platform/ui`:** `createServiceClient(channel)` mit `call(method, params)` (liefert immer `{ ok: true, result }` oder `{ ok: false, error }`), `on(topic, listener)`, `onUnreadable(listener)` und `onListenerError(listener)`. Was der Dienst ablehnen würde, geht gar nicht erst hinaus.

**`@platform/host`:** `host.ts` nutzt `checkRequest`; `app.info` bleibt die einzige Antwort. Sein Test ist unverändert.

**Dateien außerhalb der Tabelle**

- `packages/ui/src/mount-app.tsx`: die eine Aufrufstelle von `app.info`, erlaubt von der leitenden Sitzung. Verhalten der Seite wie zuvor.
- `.dependency-cruiser.mjs` und `tools/checks/imports.test.ts` (Runde 1): die eine Regel mit ihren zwei Fällen, erlaubt von der leitenden Sitzung.
- `pnpm-lock.yaml`: vier Zeilen, weil `protocol` jetzt `@platform/testing` für seine Tests nennt.

**Geänderte Tests:** `messages.test.ts` ist neu geschrieben und `methods.test.ts` darin aufgegangen; `service-client.test.ts` ist umgestellt. Sie prüften die vorläufigen Formen aus AP1 (`isMessage`, `isParams`, `isResult`, abgelehnte Versprechen), die dieser Auftrag ersetzt. Die alten Fälle sind in den neuen enthalten, seit Runde 1 vollständig.

## 5. Entscheidungen

1. **Reihenfolge:** Der Ersatz-Dienst sendet `session.changed` vor der Antwort auf den Aufruf. Kommt die Antwort an, ist die Kopie schon nachgeführt. Seit dem 22.12. Regel 7 in `02-befehle.md`, Abschnitt 8.
2. **Projekt schon offen:** `projects.open` gibt dieselbe Sitzung noch einmal heraus. Grundlage: eine Sitzung je geöffnetem Projekt, mehrere Fenster möglich (`04-code-aufbau.md`, Abschnitt 4). Steht jetzt in `02-befehle.md`.
3. **Unbekannter Aufruf** bleibt `not-found` wie in AP1, nicht `invalid-input`; der Test in `host` verlangt es.
4. **Unlesbares vom Dienst** ist für die Oberfläche `internal` mit dem allgemeinen Text; die Stellen stehen in `issues`. Wartet ein Aufruf darauf, endet er damit, sonst meldet es `onUnreadable`.
5. **`undefined` wird abgelehnt,** auch in der Eingabe eines Befehls (`not-json`). Nachrichten sind reines JSON. `-0` gilt als `0`.
6. **Der Ersatz-Dienst kann etwas mehr als feste Antworten:** Projekte bleiben über Schließen und Öffnen, die Suche findet Teiltexte in Kürzel, Titel und Beschreibung, Befunde kommen aus den übergebenen Regeln. So können AP7 bis AP11 Abläufe prüfen. Er sendet auch `session.saved` und, wenn sich die Befunde ändern, `session.findingsChanged`.

## 6. Abweichungen von docs/architecture/

Keine. Die Formen aus Runde 0 stehen in `02-befehle.md`, Abschnitt 8 („Festgelegte Formen“), die Lücken aus Runde 0 sind dort als Ergänzungen entschieden und hier gebaut. Drei Einzelheiten stehen nur im Code:

- `projects.list`: `id` ist eine beliebige Zeichenkette, keine ULID, weil AP5 bei beschädigter `project.json` den Namen des Ordners nennt.
- `projects.reveal`: `file` endet auf `.jsonl`. `project.json` und `schema.json` lassen sich so nicht zeigen, obwohl Befunde des Kerns auch diese Dateien als `source` nennen. Soll „Show in Finder“ dort erscheinen, muss die Regel sie zulassen.
- `projects.create`: `phases` ist nie leer (`01-datenschema.md`, Abschnitt 9.1, verlangt Phasen), jede Kennung hat die Form aus dem Kern und kommt nur einmal vor.

## 7. Neue Abhängigkeiten

Keine.

## 8. Nicht geprüft

- Mac und Windows nur über die Läufe bei GitHub, nicht von Hand.
- Der volle Lauf bei GitHub auf dem letzten Commit gehört nicht in diese Datei, weil jeder Eintrag einen neuen Commit ergäbe; das Ergebnis steht in der Abschlussmeldung.
- Die Dauer der Prüfung großer Abzüge im Fenster selbst.
- Das Zusammenspiel mit AP5: Die Formen für `projects.list` sind am Zweig `ap/v0.1a/05-speicher` nur abgelesen, nicht zusammen gebaut.

## 9. Für die Nachbarn

**AP4, neue Schlüssel für Texte, vollständige Liste.** Runde 1 und 2 haben keine dazugebracht. AP4 hat die Texte angelegt.

| Schlüssel | Angaben | Wann |
| --- | --- | --- |
| `error.not-found.method` | `method` | Der Dienst kennt den Aufruf nicht |
| `error.not-found.session` | keine | Die Sitzung ist geschlossen oder unbekannt |
| `error.conflict.outdated` | keine | `baseRev` weicht ab |
| `error.internal.connection-closed` | keine | Der Dienst ist weg |

Sonst nutzen `protocol`, `ui` und der Ersatz-Dienst nur vorhandene Schlüssel:

- aus AP3: `error.internal` und `error.invalid-input.` mit `not-json`, `missing`, `wrong-type`, `wrong-value`, `invalid-id`, `unknown-field` (Angabe `field`; fehlt, wenn die ganze Nachricht gemeint ist)
- aus AP5: `error.store.unknown-project`, `error.store.unknown-backup`, `error.store.project-in-use`
- aus AP2: `error.open-project.*`

Die drei Schlüssel aus AP1 (`error.invalid-message`, `error.unknown-method`, `error.invalid-input` ohne Zusatz) gibt es nicht mehr. Für `projects.create` braucht die Oberfläche außerdem Texte, die keine Fehler sind: die Namen der neun Phasen und den Titel der ersten Ansicht.

**AP6b**

- Muster für das typsichere Verteilen der Aufrufe: `answer` in `packages/testing/src/stand-in-service.ts`.
- Ergebnisse von Befehlen können `undefined` sein, auch in den `results` von `batch`. Vor dem Senden in JSON wandeln (`asJson` ebenda).
- `cause` nie mitschicken: Die Oberfläche lehnt die ganze Antwort sonst ab.
- Aus dem Speicher nur `code` und `message` in `problem` übernehmen, nicht `file` oder `system`; die Regel lehnt weitere Felder ab. Dasselbe gilt für `backupProblem`.
- `lastOpened` und die Zeiten der Sicherungskopien müssen die Form `2026-12-21T20:15:00Z` haben. AP5 reicht aus `local/state.json` jede Zeichenkette durch. Eine ungültige Zeit weglassen, sonst lehnt die Oberfläche die ganze Projektliste ab.
- Bei `session.reloaded` sind `undo` und `redo` im `snapshot` leer (`{ can: false }`).
- Jede geprüfte Anfrage beantworten, auch nach einem Absturz im Befehl (Regel 8). Die Oberfläche hat keine Zeitgrenze.
- `projects.reveal` hängt den Namen nur an den Ordner an und übergibt ihn als Pfad, nie als Adresse (`file://`). Am sichersten nimmt der Dienst nur Namen an, die im Ordner wirklich liegen.
- `projects.create`: Die Regel prüft nur die Phasen gegen den Kern. Titel und `viewTitle` mit Leerzeichen am Rand, Zeilenumbruch oder mehr als 200 Zeichen lehnt der Dienst selbst mit `invalid-input` ab. Vorlage: `newProject` in `packages/testing/src/stand-in-projects.ts`.
- `projects.close` schließt die Sitzung für alle Fenster, die sie halten.

**AP7 bis AP11**

- `client.call` lehnt nie ab, auch nicht beim Senden. ESLint verlangt trotzdem `await` oder einen zweiten Zweig bei `then`.
- Nach `onUnreadable` den Stand mit `session.snapshot` neu holen: Es kann ein Ereignis verloren sein.
- `onListenerError` anmelden, um Fehler in Zuhörern dem Nutzer zu zeigen; ohne Anmeldung meldet sie nur das Fenster. Betrifft er die Kopie des Modells, ist sie veraltet: ebenfalls neu holen.
- Wartezustände mit `hold`, Fehlermeldungen mit `failNext` prüfen.
- Felder mit dem Wert `undefined` vor dem Senden weglassen.
- Ein Fehler in einem Befehl oder einer Regel kommt als `internal` an; der Ersatz-Dienst druckt die Ursache oder gibt sie an `onCrash`.

## 10. Stand

- 02:37 `434e64f` Berichtsdatei angelegt, Tests zugeordnet
- 02:49 `9573bc0` Prüfregeln, Ersatz-Dienst, Aufruf-Teil und Test zur Inhaltsrichtlinie fertig; `pnpm check` sauber
- 02:56 `b0e8954` Stand der Stufe (`4ddc68b`) geholt, alle Prüfungen darauf sauber. Fertig; als Nächstes die Prüfung
- 03:29 `a728639` Runde 1: acht Befunde und fünf Ergänzungen fertig, alle Prüfungen sauber; Stand der Stufe (`74828cc`) geholt
- 04:08 `50f84e9` Stufen-Zweig mit AP4 geholt, Runde 2 fertig, alle Prüfungen sauber
