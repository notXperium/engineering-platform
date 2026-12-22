# Bericht AP6a Protokoll

| | |
| --- | --- |
| Zweig | `ap/v0.1a/06a-protokoll` |
| Geprüfter Commit | `b0e8954` (danach nur dieser Bericht) |
| Basis | `stufe-v0.1a` bei `8d24360`; zusammengeführt bis `4ddc68b` |
| Runde | 0 |
| Modell | Claude Opus 5.6 (`claude-opus-5-6`), Denkstufe laut Auftrag `high` |

## 1. Ergebnis

Fertig. `protocol` beschreibt alle 17 Aufrufe und 5 Ereignisse der Stufe an je einer Stelle; Typen und Prüfung folgen daraus. Der Ersatz-Dienst in `testing` beantwortet alle Aufrufe, und das Beispielprojekt entsteht über den Kanal bytegleich.

## 2. Abnahmepunkte

| Nr. | Punkt, in Stichworten | Test (Datei und Name) | Stand |
| --- | --- | --- | --- |
| A1 | Jede Nachricht hat eine Prüfregel; Ungültiges wird abgelehnt | `packages/protocol/src/messages.test.ts`: je Aufruf, Antwort, Fehler und Ereignis eine Gruppe (`the call …`, `the answer to …`, `the event …`) mit gültigen Fassungen, falschem Typ, fehlendem Feld, unbekanntem Feld, `undefined`, falscher Version, Feld zu viel in der Hülle. Die Fälle stehen in `message-cases.ts`; fehlt eine Nachricht, übersetzt die Datei nicht | erfüllt |
| A1 | Was die Regel annimmt, bleibt als JSON und über den Kanal unverändert | ebenda, `what a check accepts arrives unchanged, as JSON and through the channel` (4.000 Läufe, davon rund 1.500 angenommen; der Test verlangt mehr als 1.000) | erfüllt |
| A1 | Keine Nachricht fehlt, keine ist zu viel | `packages/testing/src/protocol-document.test.ts`: liest die beiden Tabellen in `02-befehle.md`, Abschnitt 8 | erfüllt |
| A2 | Beispielprojekt nur über den Kanal, mit allgemeinen Befehlen | `packages/testing/src/stand-in-service.test.ts` › `is the sample project afterwards, also when it is opened again` (bytegleich, mit Kürzeln, Lagen und Zählern) | erfüllt |
| A2 | Revision steigt um 1; Kopie gleicht `session.snapshot`, auch nach Undo und Redo | ebenda › `gives a copy that equals the model after every step, also of undo and redo` | erfüllt |
| A2 | Befehl ohne Änderung: kein Ereignis | ebenda › `sends no event if a command changes nothing, and keeps the revision` | erfüllt |
| A2 | Jeder Aufruf wird beantwortet und geprüft | ebenda, Gruppen `a session`, `the projects`, `every call`. Der Test prüft jede Nachricht des Ersatz-Dienstes mit `checkServiceMessage` | erfüllt |
| A3 | `protocol` bindet nur `core` ein | `pnpm check`, Schritt `imports`. Zur Laufzeit nur `core/model`; aus `core/engine` nur `import type` | erfüllt |
| – | Kein Verstoß durch `z` im Fenster | `apps/desktop/e2e/app.test.ts` › `checks the answers of the service without a violation of the content policy` | erfüllt |
| – | Fehler als Wert in der Oberfläche | `packages/ui/src/service-client.test.ts` | erfüllt |

Gegenproben von Hand, danach zurückgenommen. Jede ließ die genannten Tests scheitern:

| Änderung | Was scheiterte |
| --- | --- |
| Prüfung auf reines JSON entfernt | 30 Tests in `messages.test.ts` |
| Zod im Fenster ohne `jitless` | der Test zur Inhaltsrichtlinie, mit einem Verstoß `script-src` |
| Ersatz-Dienst meldet Änderungen am Projekt nicht | beide Tests zum Beispielprojekt |
| Ereignis auch ohne Änderung | `sends no event …` |

## 3. Prüfbefehle

Ausgeführt auf Commit `b0e8954`:

    $ pnpm check
    ok     types (preload) (7.8 s)
    ok     imports (10.0 s)
    ok     format (21.4 s)
    ok     types (web) (23.0 s)
    ok     types (pure) (23.2 s)
    ok     types (node) (25.1 s)
    ok     types (test) (28.4 s)
    ok     lint (43.9 s)

    $ pnpm test
     Test Files  52 passed (52)
          Tests  2313 passed (2313)
       Duration  94.55s (tests 93%, import 5%, transform 1%, setup 1%)
    Ergebnis: gueltig, in deterministischer Schreibweise.
    passed: 52, failed: 0

    $ pnpm app:build && pnpm test:app
     Test Files  1 passed (1)
          Tests  10 passed (10)
       Duration  2.51s (tests 81%, import 18%, transform 1%)

Dauer der Prüfung eines ganzen Abzugs (5.000 Objekte, 15.000 Verknüpfungen, `checkServiceMessage` unter Node, eine Messreihe mit 8 Läufen, Skript nicht aufgehoben): erster Lauf 81 ms, danach 28 bis 48 ms. Die Grenze für das Übertragen des Abzugs ist 300 ms (`05-teststrategie.md`, Abschnitt 6); im Fenster ist nicht gemessen.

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

`ServiceError`, `isMessage` und `messageId` gibt es nicht mehr. Bekommt eine Form in `core` (`CommandError`, `Finding`, `Schema`, `Change` …) ein neues Feld, übersetzt `protocol` nicht, bis die Regel es kennt.

**`@platform/testing`:** `createStandInService({ schema?, commands?, modules?, rules?, clock?, ids?, projects?, onCrash? })` mit `serve(channel)` und `send(topic, payload)` für Ereignisse, die ein Test braucht, etwa `session.saveFailed`. `projects` nimmt Dateien (`loadSampleProject()`, `loadBrokenProject(name)`), auch beschädigte, und Sicherungskopien.

**`@platform/ui`:** `createServiceClient(channel)` mit `call(method, params)` (liefert immer `{ ok: true, result }` oder `{ ok: false, error }`), `on(topic, listener)` und `onUnreadable(listener)`. Was der Dienst ablehnen würde, geht gar nicht erst hinaus.

**`@platform/host`:** `host.ts` nutzt `checkRequest`; `app.info` bleibt die einzige Antwort. Sein Test ist unverändert.

**Dateien außerhalb der Tabelle**

- `packages/ui/src/mount-app.tsx`: die eine Aufrufstelle von `app.info`, erlaubt von der leitenden Sitzung. Verhalten der Seite wie zuvor.
- `pnpm-lock.yaml`: vier Zeilen, weil `protocol` jetzt `@platform/testing` für seine Tests nennt.

**Geänderte Tests:** `messages.test.ts` ist neu geschrieben und `methods.test.ts` darin aufgegangen; `service-client.test.ts` ist umgestellt. Sie prüften die vorläufigen Formen aus AP1 (`isMessage`, `isParams`, `isResult`, abgelehnte Versprechen), die dieser Auftrag ersetzt. Die alten Fälle sind in den neuen enthalten.

## 5. Entscheidungen

1. **Reihenfolge:** Der Ersatz-Dienst sendet `session.changed` vor der Antwort auf den Aufruf. Kommt die Antwort an, ist die Kopie schon nachgeführt. Die Architektur legt das nicht fest; AP6b sollte es genauso machen.
2. **Projekt schon offen:** `projects.open` gibt dieselbe Sitzung noch einmal heraus. Grundlage: eine Sitzung je geöffnetem Projekt, mehrere Fenster möglich (`04-code-aufbau.md`, Abschnitt 4).
3. **Unbekannter Aufruf** bleibt `not-found` wie in AP1, nicht `invalid-input`; der Test in `host` verlangt es.
4. **Unlesbares vom Dienst** ist für die Oberfläche `internal` mit dem allgemeinen Text; die Stellen stehen in `issues`. Wartet ein Aufruf darauf, endet er damit, sonst meldet es `onUnreadable`.
5. **`undefined` wird abgelehnt,** auch in der Eingabe eines Befehls (`not-json`). Nachrichten sind reines JSON. `-0` gilt als `0`.
6. **Der Ersatz-Dienst kann etwas mehr als feste Antworten:** Projekte bleiben über Schließen und Öffnen, die Suche findet Teiltexte in Kürzel, Titel und Beschreibung, Befunde kommen aus den übergebenen Regeln. So können AP7 bis AP11 Abläufe prüfen. Er sendet auch `session.saved` und, wenn sich die Befunde ändern, `session.findingsChanged`.

## 6. Abweichungen von docs/architecture/

Keine Abweichung. Nachzutragen in `02-befehle.md`, Abschnitt 8, weil dort die Form fehlte:

| Nachricht | Festgelegt |
| --- | --- |
| Aufruf ohne Eingabe oder ohne Ergebnis | `null` |
| `projects.list` | Liste von `{ id, name, formatVersion?, problem?: { code, message }, lastOpened?, objectCount?, backups: [{ id, time, reason, objectCount }] }`. `id` ist eine beliebige Zeichenkette, weil AP5 bei beschädigter `project.json` den Namen des Ordners nennt. `code` ist offen |
| `projects.create` | `modules` wie bei `project.setModules`: `{ hidden?, enabled? }` |
| `session.execute` | `result` ist `null`, wenn der Befehl kein Ergebnis hat |
| `session.preview` | `changes` mit vollem Stand vorher und nachher. Werden die Befehle abgelehnt, ist `changes` leer und `issues` nennt die Gründe |
| `session.search` | Liste von `{ id, type, title, matches: [{ field, start, length }] }`, das Beste zuerst. Mit Stelle und Länge lässt sich der gefundene Teil hervorheben (`docs/design.md`, 8.19) |
| `session.findings` | Liste von Befunden in der Form aus `03-module.md` |
| `local.get`, `local.set` | `get` liefert den Wert oder `null`; `set` verlangt `value`, `null` entfernt. `key` ist ein Name aus Buchstaben, Ziffern und Bindestrich, höchstens 64 Zeichen (wie in AP5) |
| `session.changed` | je Änderung `{ kind, id, after }`, beim Projekt `{ kind, after }` |

**Lücken im Protokoll, die AP6b braucht.** Nicht gebaut, weil `02-befehle.md` sie nicht nennt; bitte vor AP6b entscheiden:

1. `session.reloaded` kann nicht sagen, welche Schritte nicht übernommen wurden. `06-speicher.md`, Abschnitt 5, und AP6b, Punkt 7, verlangen das.
2. `session.snapshot` nennt nicht, was sich zurücknehmen lässt. Holt die Oberfläche nach einer Lücke den ganzen Stand, kennt sie `undo` und `redo` erst beim nächsten Ereignis. Dasselbe gilt für ein zweites Fenster nach Entscheidung 2.
3. `projects.open` kann nicht melden, dass die Tageskopie fehlschlug (`backupProblem` in AP5, Stand des Zweigs vom 22.12.).
4. `projects.create` bekommt die Namen der neun Phasen nicht mit. Nach `04-code-aufbau.md`, Abschnitt 7, erfindet der Dienst keine Texte. Der Ersatz-Dienst nimmt die Namen aus dem Beispielprojekt.

## 7. Neue Abhängigkeiten

Keine.

## 8. Nicht geprüft

- Mac und Windows: nur Linux. Den vollen Lauf stößt die leitende Sitzung an.
- Der Lauf bei GitHub auf dem letzten Commit. Auf `9573bc0` waren `Checks` (Linux) und `Protected files` grün; danach kamen ein Kommentar, der Stand der Stufe (nur Dokumente) und dieser Bericht dazu.
- Die Dauer der Prüfung großer Abzüge im Fenster selbst.
- Das Zusammenspiel mit AP4 und AP5: Die Formen für `projects.list` sind am Zweig `ap/v0.1a/05-speicher` nur abgelesen, nicht zusammen gebaut.

## 9. Für die Nachbarn

**AP4, neue Schlüssel für Texte.** Die Fehler der Eingabe nutzen die Schlüssel `error.invalid-input.*` aus AP3. Dazu kommen:

| Schlüssel | Angaben | Wann |
| --- | --- | --- |
| `error.not-found.method` | `method` | Der Dienst kennt den Aufruf nicht |
| `error.not-found.session` | keine | Die Sitzung ist geschlossen oder unbekannt |
| `error.conflict.outdated` | keine | `baseRev` weicht ab |
| `error.internal.connection-closed` | keine | Der Dienst ist weg |

Die drei Schlüssel aus AP1 (`error.invalid-message`, `error.unknown-method`, `error.invalid-input` ohne Zusatz) gibt es nicht mehr. Für Projekte nutzt der Ersatz-Dienst `error.store.unknown-project`, `error.store.unknown-backup` und `error.store.project-in-use` aus AP5.

**AP6b**

- Muster für das typsichere Verteilen der Aufrufe: `answer` in `packages/testing/src/stand-in-service.ts`.
- Ergebnisse von Befehlen können `undefined` sein, auch in den `results` von `batch`. Vor dem Senden in JSON wandeln (`asJson` ebenda).
- `cause` nie mitschicken: Die Oberfläche lehnt die ganze Antwort sonst ab.
- Aus dem Speicher nur `code` und `message` in `problem` übernehmen, nicht `file` oder `system`; die Regel lehnt weitere Felder ab.

**AP7 bis AP11**

- `client.call` lehnt nie ab. ESLint verlangt trotzdem `await` oder einen zweiten Zweig bei `then`.
- Nach `onUnreadable` den Stand mit `session.snapshot` neu holen: Es kann ein Ereignis verloren sein.
- Felder mit dem Wert `undefined` vor dem Senden weglassen.
- Ein Fehler in einem Befehl oder einer Regel kommt als `internal` an; der Ersatz-Dienst druckt die Ursache oder gibt sie an `onCrash`.

## 10. Stand

- 02:37 `434e64f` Berichtsdatei angelegt, Tests zugeordnet
- 02:49 `9573bc0` Prüfregeln, Ersatz-Dienst, Aufruf-Teil und Test zur Inhaltsrichtlinie fertig; `pnpm check` sauber
- 02:56 `b0e8954` Stand der Stufe (`4ddc68b`) geholt, alle Prüfungen darauf sauber. Fertig; als Nächstes die Prüfung
