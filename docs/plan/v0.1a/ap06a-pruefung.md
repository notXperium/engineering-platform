# Prüfung AP6a Protokoll

Abgelegt von der leitenden Sitzung am 22.12.2026, im Wortlaut des Prüf-Agenten (Kennung `a7378dbf1a0db1188`, 247.199 Tokens, 13,9 Minuten). Was die Leitung zu jedem Befund entschieden hat, steht in `ap06a-auftrag.md`, Abschnitt „Korrektur, Runde 1“. Zur Frage im Prüfbericht: Die Änderung an `mount-app.tsx` hat die Leitung dem Bau-Agenten am 22.12. erlaubt.

| | |
| --- | --- |
| Geprüfter Commit | `9418383` im Zweig `ap/v0.1a/06a-protokoll` (Code zuletzt geändert in `b0e8954`) |
| Verglichen mit | `stufe-v0.1a`, gemeinsamer Vorfahr `4ddc68b` |
| Modell | Fable 5.2 (`claude-fable-5-2`); die Denkstufe wird mir nicht angezeigt |
| Arbeitsverzeichnis | `/home/user/engineering-platform/.claude/worktrees/agent-a7378dbf1a0db1188` (alle Pfade unten relativ dazu; am Ende `git status` leer) |

## 1. Urteil

**Bestanden mit Auflagen.** Der Code des Zweigs hält die Architektur ein, A1 bis A3 sind erfüllt, und neun von elf Gegenproben haben einen Test scheitern lassen. Zwei blieben grün: Befund 1 (stuft sich nach deinen Regeln als „muss“ ein) liegt in einer geschützten Datei und geht an die Leitung, nicht an den Bau-Agenten; Befund 2 ist ein Test, der die behauptete Reihenfolge nicht belegt.

Läufe bei GitHub auf `9418383` (nur gelesen, Lauf 50959260769): `Checks` auf ubuntu-24.04, macos-15 und windows-2025 grün, je mit Check, Test, Bau und Test der gebauten Anwendung; `Protected files` grün.

## 2. Abnahmepunkte

| Nr. | Urteil | Test, der es belegt | Bemerkung |
| --- | --- | --- | --- |
| A1 Regel je Nachricht, Ungültiges abgelehnt | erfüllt | `packages/protocol/src/messages.test.ts` mit `message-cases.ts`; `packages/testing/src/protocol-document.test.ts` | 17 Aufrufe und 5 Ereignisse, Zeile für Zeile mit `02-befehle.md`, Abschnitt 8, verglichen: nichts fehlt, nichts zu viel. Eigene Probe mit 57 ungültigen Fassungen, siehe unten |
| A1 Eigenschaftstest | erfüllt | ebenda, `what a check accepts arrives unchanged…` | 1.556 von 4.000 Läufen angenommen (selbst gezählt, zwei Läufe gleich). Eine Lücke im Erzeuger: Befund 5 |
| A2 Ersatz-Dienst, Beispielprojekt | erfüllt | `packages/testing/src/stand-in-service.test.ts` | Nur über den Kanal, nur allgemeine Befehle, Vergleich über geschriebene Bytes. Alle 17 Aufrufe werden beantwortet |
| A2 Revision +1, Kopie gleich Abzug, kein Ereignis ohne Änderung | erfüllt | ebenda | Je eine Gegenprobe, alle bemerkt |
| A3 `protocol` bindet nur `core` ein | erfüllt | `pnpm check`, Schritt `imports` | Aus `core/engine` nur `import type` (alle Importe gelesen). Den Zusatz der Leitung „zur Laufzeit nur `core/model`“ erzwingt keine Prüfung: Befund 1 |
| Kein Verstoß durch `z` im Fenster | erfüllt | `apps/desktop/e2e/app.test.ts` | Gegenprobe an der gebauten Anwendung bemerkt |
| Fehler als Wert in der Oberfläche | erfüllt, mit zwei Randfällen | `packages/ui/src/service-client.test.ts` | Befunde 3 und 4 |

Selbst ausgeführt: `pnpm check` sauber (8 Schritte). `pnpm test`: 52 Dateien, 2.313 Tests, 127,8 s. `pnpm app:build`, `pnpm app:self-test` (SELF-TEST-OK), `pnpm test:app`: 10 von 10. Bild `apps/desktop/dist/pictures/app-info.png` angesehen: Die Seite zeigt die vier Angaben, die Antwort wurde also von der Regel angenommen.

**Strenge gegen Nachsicht des Modells:** kein Befund. Abzug und Befunde des Beispielprojekts, aller 25 öffenbaren beschädigten Projekte (auch `unknown-field`, `kept-to-the-letter`, `number-out-of-reach`, `nested-too-deep`) und der Randfälle habe ich durch `checkServiceMessage` geschickt, direkt und nach dem Weg über JSON: alle angenommen. Die Regeln für Zeilen verlangen genau das, was auch `read-project.ts` verlangt (`id`, `type`, bei Verknüpfungen beide Enden).

**Ungültiges, das abgelehnt wird (eigene Probe):** fehlendes `params`, `result`, `error`, `topic`, `payload`; `v` als Text; `id` 1,5 und 2^53; `baseRev` und `limit` 1e21; `__proto__` und `constructor` als eigenes Feld in strengen Formen und in der Hülle; zusätzliche Felder in `os`, `modules`, `command`; `cause` im Fehler und in `issues`; Klasseninstanz; Zeit mit Millisekunden; 31. Februar; Schlüssel mit Zeilenende; Tiefe 300. Die Formen aus Bericht, Abschnitt 6, passen zu `docs/design.md` 7.7 und 8.19, zu `03-module.md` und zu `ProjectEntry` im Zweig von AP5.

## 3. Gegenproben

| Abnahmepunkt | Was ich im Code verändert habe | Ergebnis |
| --- | --- | --- |
| A3 | `protocol/src/forms.ts`: Laufzeit-Import `kernelCommands` aus `@platform/core/engine` | **kein Test, keine Prüfung scheitert** (`imports`, `types (pure)`, `lint` grün) |
| Entscheidung 1 | Ersatz-Dienst sendet Ereignisse erst nach der Antwort (am Kanal nachgewiesen: `response 3`, dann `session.changed`, `session.saved`) | **kein Test scheitert** (47 Tests in `stand-in-service.test.ts`, `service-client.test.ts`) |
| A2 Revision | `session.changed` doppelt gesendet | 4 Tests scheitern, dazu die Prüfung im Test-Client |
| A2 Kopie | Löschungen fehlen in `session.changed` | `gives a copy that equals the model…` scheitert |
| A2 kein Ereignis | Ereignis auch ohne Änderung | `sends no event…` scheitert |
| A2 Prüfung der Anfragen | Ersatz-Dienst antwortet ohne `checkRequest` | `is checked with the rules of the protocol` scheitert |
| A1 | `commandError` lässt unbekannte Felder durch | 5 Tests scheitern |
| A1, Regel 6 | `v` ist irgendeine Zahl | je Nachricht `is refused in another version…` scheitert |
| A1 | Zeilen im Abzug streng statt nachsichtig; `id` der Zeile ungeprüft; `undo`/`redo` nicht streng | 5, 12 und 2 Tests scheitern |
| A1 Liste | ein Ereignis mehr als im Dokument | `has every event of the document…` scheitert |
| Fehler als Wert | Oberfläche schließt den Aufruf bei unlesbarer Antwort nicht | 3 Tests laufen in die Zeitgrenze |
| Inhaltsrichtlinie | `jitless: false`, neu gebaut, `pnpm test:app` | Test scheitert mit `script-src app`; danach sauber neu gebaut, 10 von 10 |

## 4. Befunde

| Nr. | Stufe | Ort | Befund | Beleg |
| --- | --- | --- | --- | --- |
| 1 | muss (Leitung; Datei ist geschützt) | `.dependency-cruiser.mjs:54` | Die Regel für `protocol` erlaubt ganz `core`, auch Laufzeit-Importe aus `core/engine`. Damit lüde die Oberfläche `core/engine` mittelbar, ohne dass `pnpm check` es merkt. Der Zweig selbst ist sauber. Behebung: Regel „`protocol` nutzt von `core/engine` nur Typen“ nach dem Muster von `extension-api-uses-only-types-of-react`, mit Fall in `tools/checks/imports.test.ts` | Gegenprobe A3. Fensterbündel durchsucht: keine Zeichenkette aus `core/engine` (`nothing-to-undo`, `object.create`, `error.constraint` je 0 Treffer) |
| 2 | sollte | `packages/testing/src/stand-in-service.test.ts:269` | Der Test „tells what changed before it answers“ belegt die Reihenfolge nicht: `answer.then(...)` läuft erst mehrere Schritte nach Eingang der Antwort, dann sind die Ereignisse immer schon da. AP7 bis AP11 verlassen sich laut Bericht 5.1 und 9 darauf. Behebung: Antworten und Ereignisse im Test-Client in einer Liste mitschreiben und die Folge prüfen. Kein Abnahmepunkt, deshalb „sollte“ | Gegenprobe Entscheidung 1 |
| 3 | sollte | `packages/ui/src/service-client.ts:108` | `call` lehnt doch ab: Enthält die Eingabe einen Proxy, nimmt `checkRequest` sie an (`protocol/src/check.ts`, `isPlain`), `channel.send` wirft im Promise-Körper, der Eintrag bleibt in `waiting`. Widerspricht dem Kommentar in Zeile 12 und Bericht 9. Behebung: `send` abfangen, Fehler als Wert, Eintrag löschen, Test | Probe: `value: new Proxy({}, {})` ergibt `REJECTED: DataCloneError: #<Object> could not be cloned`. `zustand` aus `07-pakete.md` nutzt von sich aus keine Proxys, daher „sollte“ |
| 4 | sollte | `packages/ui/src/service-client.ts:73` | Wirft ein Zuhörer, bekommen die folgenden Zuhörer desselben Ereignisses es nicht, und die Ausnahme entweicht in den Kanal. Behebung: je Zuhörer abfangen und melden | Probe: zweiter Zuhörer sah `[]`, Vitest meldet `Unhandled Error: listener broke` |
| 5 | sollte | `packages/protocol/src/messages.ts:94`, `:120`, `:127` | Die Hülle wird nur mit `formProblems` geprüft, nicht auf reines JSON. `checkRequest(Object.create(gültigeAnfrage))` wird angenommen, `JSON.stringify` ergibt `{}`. Über einen Kanal nicht erreichbar, aber ein Gegenbeispiel zum Eigenschaftstest. Behebung: `problemsOf` auf die ganze Nachricht | Probe „envelope with inherited fields: ACCEPTED“ |
| 6 | sollte | `packages/protocol/src/forms.ts:129` und die Aufzählungen dort | Der Schutz beim Übersetzen ist schwächer als Bericht 4 sagt: `plainPropDef` prüft sechs Typen nur gegen `text`; ein neuer Wert in `Origin`, `CommandErrorCode`, `severity` oder eine neue Art in `Change` übersetzt weiter und wird erst zur Laufzeit von der Oberfläche abgelehnt. Heute stimmen alle Listen | Mit `core` verglichen; AP4 und AP5 ändern diese Dateien nicht (`git diff --stat` leer) |
| 7 | sollte | Bericht, Abschnitt 3 | Die Dauer „81 ms, danach 28 bis 48 ms“ hat keine Rohdaten im Zweig („Skript nicht aufgehoben“). Ablegen oder streichen | Eigene Messung, 8 Läufe, 5.000 Objekte, 15.000 Verknüpfungen: 45, 29, 28, 22, 22, 22, 22, 22 ms. Größenordnung stimmt |
| 8 | sollte | `packages/protocol/src/message-cases.ts` | „Die alten Fälle sind in den neuen enthalten“ stimmt nicht ganz: Anfrage ohne `params`, Fehlschlag ohne `error`, Ereignis ohne `topic` haben keinen Nachfolger. Das Verhalten stimmt | Alte und neue Tests nebeneinander gelesen; eigene Probe: alle drei mit `missing` abgelehnt |

## 5. Aussagen des Berichts, nachgeprüft

| Aussage | Stimmt? | Wie geprüft |
| --- | --- | --- |
| 52 Dateien, 2.313 Tests; `test:app` 10 Tests | ja | selbst ausgeführt |
| „rund 1.500 angenommen“ | ja, 1.556 | Zähler eingebaut, wieder entfernt |
| Vier Gegenproben des Bau-Agenten | ja für drei | „ohne `jitless`“, „Ereignis ohne Änderung“ und eine Entsprechung zu „Änderungen nicht gemeldet“ wiederholt; „JSON-Prüfung entfernt“ nicht wiederholt |
| `host.test.ts` unverändert; `testing/src/index.ts` nur ergänzt; kein Test übersprungen | ja | `git diff` |
| `ServiceError`, `isMessage`, `messageId` gibt es nicht mehr | ja | Suche in `packages` und `apps`: kein Treffer |
| `cause` gelangt nie in eine Nachricht | ja | Regel streng, Test mit `toEqual`, Gegenprobe; `problem` in `projects.list` trägt nur `code` und `message` |
| Ersatz bleibt Ersatz | ja | keine Datei, keine Uhr, kein Zufall in `stand-in-*.ts` (Suche); Importe nur `core`, `protocol` |
| `mount-app.tsx` „erlaubt von der leitenden Sitzung“ | nicht prüfbar | steht nur im Bericht; die Änderung selbst ist nötig und richtig (4 Zeilen) |

**Fünf Entscheidungen (Bericht 5):** keine ist falsch. Zu 1: gehört als Regel nach `02-befehle.md`, Abschnitt 8, sonst baut AP6b es womöglich anders (dazu Befund 2). Zu 2: gut für das Neuladen des Fensters; Folge für AP6b: `projects.close` schließt die Sitzung für alle, die sie halten.

**Lücken im Protokoll (Bericht 6): alle vier sind echt.** Kleinste richtige Ergänzung je Lücke:

| Lücke | Beleg | Ergänzung |
| --- | --- | --- |
| 1 `session.reloaded` nennt die ausgelassenen Schritte nicht | `06-speicher.md`, Abschnitt 5 | `skipped?: [{ label: TextRef }]` |
| 2 Abzug ohne Undo-Auskunft | Regel 2 und Neuladen des Fensters, also schon in v0.1a | `undo` und `redo` in der Form aus `session.changed` in `snapshot` selbst; bei `session.reloaded` beide `can: false` |
| 3 Tageskopie fehlgeschlagen | `OpenedProject.backupProblem` im Zweig von AP5 | `projects.open`: `backupProblem?: { code, message }` |
| 4 Namen der neun Phasen | `04-code-aufbau.md`, Abschnitt 7; `ProjectInit` in AP5 nimmt fertige Dateien | `projects.create`: `phases: [{ id, title }]` als Pflicht wie `viewTitle` |
| 5 neu von mir: „Show in Finder“ | `docs/design.md` 7.7; kein Aufruf dafür, Pfade dürfen in keine Nachricht | `projects.reveal { projectId }`, über eine Schnittstelle von `apps/desktop` wie beim Papierkorb |

**Für die Nachbarn (Bericht 9):** reicht zum Bauen. Drei Hinweise für die Aufträge:

- **AP6b:** Die Regel für `lastOpened` ist streng (`packages/protocol/src/methods.ts:18`, `:51`), der Speicher im Zweig von AP5 reicht aber jede Zeichenkette aus `local/state.json` durch (`packages/store/src/project-store.ts:122-126` dort). Eine beschädigte `state.json` ließe die ganze Projektliste in der Oberfläche scheitern. AP6b muss eine ungültige Zeit weglassen.
- **AP7 bis AP11:** Der Ersatz-Dienst kann keine Antwort verzögern und keinen Aufruf gezielt scheitern lassen. Für Wartezustände (`docs/design.md` 8.20) fehlt das.
- **Offener Aufruf:** Ein Aufruf bleibt nur offen, wenn der Dienst bei offenem Kanal nie antwortet; eine Zeitgrenze gibt es nicht. AP6b muss deshalb jede geprüfte Anfrage beantworten, auch nach einem Absturz im Befehl. Zweite Antwort, Antwort ohne Aufruf und Unlesbares gehen an `onUnreadable` (Probe).

## 6. Nicht geprüft

- Mac und Windows selbst: nur die Läufe gelesen.
- Das Zusammenspiel mit AP4 und AP5: nicht zusammen gebaut, nur die Formen am Zweig von AP5 abgelesen.
- Die Dauer der Prüfung großer Abzüge im Fenster.
- Ob die Leitung die Änderung an `mount-app.tsx` erlaubt hat.
- Die Gegenprobe „JSON-Prüfung entfernt“ des Bau-Agenten.
