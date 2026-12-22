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

---

# Nachtrag: Nachprüfung AP6a Protokoll, Runde 1

Abgelegt von der leitenden Sitzung am 22.12.2026, im Wortlaut des Prüf-Agenten (derselbe Agent wie oben; 332.266 Tokens insgesamt). Entscheidung der Leitung: N1, N2 und N3 behebt der Bau-Agent gleich mit, während er den Stufen-Zweig holt (`ap06a-auftrag.md`, „Korrektur, Runde 2“).

| | |
| --- | --- |
| Geprüfter Commit | `cc3c600` im Zweig `ap/v0.1a/06a-protokoll` (Code zuletzt in `a728639`); mein voriger Stand war `9418383` |
| Modell | Fable 5.2 (`claude-fable-5-2`); die Denkstufe wird mir nicht angezeigt |
| Arbeitsverzeichnis | `/home/user/engineering-platform/.claude/worktrees/agent-a7378dbf1a0db1188` (Pfade unten relativ dazu; am Ende `git status` leer) |

## 1. Urteil

**Bestanden.** Alle acht Befunde sind behoben, jede wiederholte Gegenprobe scheitert jetzt, und die fünf Ergänzungen stimmen mit `02-befehle.md`, Abschnitt 8, überein. Drei neue Befunde der Stufe „sollte“ unten; keiner verhindert das Zusammenführen.

Selbst ausgeführt auf `cc3c600`: `pnpm check` sauber (8 Schritte); 8 Testdateien mit 1.854 Tests grün (`protocol`, `ui`, `host`, Ersatz-Dienst, `protocol-document`, `tools/checks/imports.test.ts`); `pnpm app:build` und `pnpm test:app` 10 von 10. Den ganzen `pnpm test` habe ich nicht wiederholt.

## 2. Befunde aus Runde 0

| Nr. | Stand | Wie geprüft |
| --- | --- | --- |
| 1 Importregel | behoben | `git diff 9418383 cc3c600 -- .dependency-cruiser.mjs tools/`: genau eine neue Regel `protocol-uses-only-types-of-the-engine`, nichts gelockert; im Test ein erlaubter Fall (Typ-Import), ein verbotener (Laufzeit-Import) und der Regelname in der Liste. Gegenproben siehe 4 |
| 2 Reihenfolge | behoben | Der Test-Client schreibt Antworten und Ereignisse in einer Liste mit. Meine Gegenprobe scheitert jetzt |
| 3 `call` lehnt ab | behoben | Probe mit Proxy: `{ ok: false, error: internal }`; der nächste Aufruf läuft normal, nichts bleibt in `waiting` |
| 4 Zuhörer wirft | behoben, mit neuem Befund N1 | Probe: Der zweite Zuhörer bekommt das Ereignis, nichts entweicht, ein Aufruf danach wird beantwortet. `onListenerError` ist sauber getrennt von `onUnreadable`. Ein werfender Melder macht nichts kaputt: Er wird verschluckt, die übrigen Melder bekommen die Ursache, eine Schleife ist ausgeschlossen (`packages/ui/src/service-client.ts:75`) |
| 5 Hülle | behoben | Probe: Hülle mit geerbten Feldern wird bei Anfrage, Antwort und Ereignis mit `not-json` abgelehnt, eine Klasseninstanz ebenso. Eine Hülle ohne Prototyp geht durch; das ist richtig, sie übersteht JSON |
| 6 Aufzählungen | behoben | Sechs Gegenproben in `core`, jede lässt `types (pure)` in `packages/protocol/src/forms.ts` scheitern, siehe 4 |
| 7 Rohdaten | erledigt | `packages/testing/src/measure-protocol.ts` liegt im Zweig, die Messreihe steht im Bericht, Abschnitt 3. Mein Lauf: Median 34 ms (Bericht: 40 ms) |
| 8 Alte Fälle | erledigt | `messages.test.ts` › `is refused without one of the fields of its envelope` lässt je Nachricht jedes Feld der Hülle einmal weg, darunter `params`, `error`, `topic` |

## 3. Die fünf Ergänzungen und die zwei Hilfen

| Ergänzung | Urteil | Bemerkung |
| --- | --- | --- |
| `snapshot` mit `undo`, `redo` | stimmt | Pflicht und streng: ohne `undo` oder `redo`, mit Feld zu viel, mit `can` als Text abgelehnt (Probe). Der Ersatz-Dienst füllt beides aus den Stapeln, auch beim zweiten `projects.open`. Abzüge des Beispielprojekts und aller öffenbaren beschädigten Projekte werden weiter angenommen |
| `session.reloaded` mit `skipped` | stimmt | Freiwillig; `null`, Eintrag ohne `label` und Feld zu viel abgelehnt. Dass `undo` und `redo` dort leer sind, prüft die Regel nicht (steht so im Bericht); ein `snapshot` mit `undo: { can: true }` geht durch |
| `projects.open` mit `backupProblem` | stimmt | Freiwillig, nur `code` und `message`; `system` als Feld, `null` und leerer `code` abgelehnt. Der Ersatz-Dienst nennt es nur beim ersten Öffnen |
| `projects.create` mit `phases` | stimmt mit dem Dokument; neuer Befund N2 | Pflicht, mindestens eine Phase, Felder streng. Der Ersatz-Dienst nimmt genau die gegebenen Phasen in ihrer Reihenfolge |
| `projects.reveal` | stimmt; kleiner Befund N3 | 18 Aufrufe, der Abgleich mit dem Dokument ist grün. Ergebnis nur `null`; ein Feld `path` in der Eingabe wird abgelehnt. **Kein Pfad kommt durch `file`:** `/`, `\` und `:` sind ausgeschlossen, also auch `../x.jsonl`, `..\x.jsonl`, `/x.jsonl`, `C:x.jsonl`, `data/elements.jsonl`; das Zeilenende hinter dem Namen ebenfalls |
| `hold` | tut, was der Bericht sagt | Hält den Aufruf und alle danach. Zwei Halte auf derselben Art müssen beide gelöst sein; doppeltes Lösen schadet nicht; Lösen nach geschlossenem Kanal wirft nicht (Probe) |
| `failNext` | tut, was der Bericht sagt | Trifft genau den nächsten gültigen Aufruf dieser Art, der Befehl läuft nicht; eine ungültige Anfrage davor verbraucht ihn nicht (Probe) |

**Kann ein Test einen Aufruf für immer offen lassen, ohne es zu merken?** Ja, in einem Fall: Der Test löst den Halt nie und wartet auf keinen Aufruf mehr. Dann beschwert sich niemand; der Ersatz-Dienst prüft am Ende nichts. Wartet der Test auf irgendeinen späteren Aufruf, läuft er in die Zeitgrenze von 5 Sekunden und fällt auf, weil der Halt alle späteren Aufrufe mit anhält. Das reicht für den Zweck; kein Befund.

## 4. Gegenproben

| Zu | Was ich verändert habe | Ergebnis |
| --- | --- | --- |
| Befund 1 | Laufzeit-Import aus `core/engine` in `protocol`, vier Fassungen: einfacher Import, gemischt mit `type`, Weiterreichen aus `index.ts`, `import()` | `imports` scheitert jedes Mal mit der neuen Regel |
| Befund 1 | ein weiterer reiner Typ-Import aus `core/engine` | bleibt erlaubt |
| Befund 2 | Ereignisse erst nach der Antwort | `tells what changed before it answers…` scheitert |
| Befund 6 | in `core`: neuer Wert in `Origin`; neues freiwilliges Feld am einfachen Typ `number`; neue `severity`; neue Fehlerkennung; neues Feld in `Finding.source`; neues Feld in `CommandError` | `protocol` übersetzt sechsmal nicht |
| `snapshot` | `undo` und `redo` vertauscht; immer „nichts“ | `says in every snapshot…` scheitert beide Male |
| `backupProblem` | bei jedem Öffnen genannt | `open although their daily backup failed, and say so once` scheitert |
| `phases` | Ersatz-Dienst ersetzt die erste Phase | 2 Tests scheitern |
| `projects.reveal` | `file` wird nicht gemerkt | `are shown outside of the application…` scheitert |
| `hold` | hält nichts; lässt spätere Aufrufe anderer Art vorbei | `holds back a call…` scheitert beide Male |
| `failNext` | gilt für immer; führt den Aufruf trotzdem aus | `lets the next call of a method fail…` scheitert beide Male |

## 5. Neue Befunde

| Nr. | Stufe | Ort | Befund | Beleg |
| --- | --- | --- | --- | --- |
| N1 | sollte | `packages/ui/src/service-client.ts:69-78` | Ist kein Melder über `onListenerError` angemeldet, verschwindet der Fehler eines Zuhörers spurlos. Vor der Runde ließ er wenigstens den Testlauf scheitern („Unhandled Error“). Ein Fehler in der Kopie des Modells bliebe in den Tests von AP7 bis AP11 unsichtbar. Der Bericht nennt es selbst (Abschnitt 9: „immer anmelden“), verlässt sich aber auf eine Absprache. Behebung: ohne Melder die Ursache an die Umgebung geben, ohne den Kanal zu stören (`reportError(cause)` oder ein eigener Mikroschritt, der wirft); oder `mountApp` meldet einen an, mit Test | Probe: Zuhörer wirft, kein Melder, Lauf grün ohne jede Meldung |
| N2 | sollte | `packages/protocol/src/methods.ts`, Regel `phases` in `projects.create`; `packages/testing/src/stand-in-projects.ts`, `newProject` | Die Regel nimmt jede nicht leere `id` einer Phase an, der Fachkern verlangt aber die Form `^[a-z0-9]+(-[a-z0-9]+)*$` (`packages/core/src/model/violation.ts:106`). So entsteht ein neues Projekt, das vom ersten Augenblick an einen Befund trägt. Doppelte `id` gehen ebenfalls durch. Behebung: dieselbe Form in der Regel und doppelte Kennungen ablehnen; oder der Dienst prüft das neue Projekt mit `projectViolations` und lehnt mit `invalid-input` ab, dann auch im Ersatz-Dienst | Probe über den Kanal: `phases: [{ id: 'Not Valid!' }, { id: 'dup' }, { id: 'dup' }]` wird angelegt; `projectViolations` meldet `wrong-form` an `phases.0.id` |
| N3 | sollte, klein | `packages/protocol/src/methods.ts`, Regel `dataFile` | Steuerzeichen gehen durch `file`: `"a\u0000.jsonl"`, `"a\nb.jsonl"`. Aus dem Ordner führt das nicht hinaus, aber ein Dateiname ist es nicht. Behebung: `\u0000-\u001f` ausschließen. Für AP6b, wenn die Regel auf alle Dateinamen in `.platform/` erweitert wird: den Namen nur an den Ordner anhängen und als Pfad übergeben, nie als Adresse (`file://`), sonst würde `%2e%2e%2fx.jsonl` entschlüsselt; am sichersten nur Namen annehmen, die im Ordner wirklich liegen | Probe: beide Namen ACCEPTED; `%2e%2e%2fx.jsonl`, `..jsonl`, `CON.jsonl` ebenfalls (als Namen harmlos) |

## 6. Neue Fehler durch die Runde

- **Tests:** keiner gelockert oder entfernt. Zahl der `it` je Datei vorher und nachher: `messages.test.ts` 14 und 16, `stand-in-service.test.ts` 19 und 24, `service-client.test.ts` 8 und 11, `host.test.ts`, `app.test.ts`, `protocol-document.test.ts` unverändert. Geändert sind nur Erwartungen, die die Ergänzungen verlangen (`phases`, `undo` und `redo` im Abzug, der Test zur Reihenfolge).
- **Prüfwerkzeug:** außer `.dependency-cruiser.mjs` und `tools/checks/imports.test.ts` ist nichts unter `tools/`, `tsconfig/`, an ESLint oder Vitest geändert.
- **Fensterbündel:** neu gebaut und durchsucht. Keine Zeichenkette aus `core/engine` (`nothing-to-undo`, `object.create`, `link.create`, `view.setNodes`, `error.constraint`, `root-element`, `kernelCommands` je 0 Treffer); aus `core` stehen nur `model/identifiers.ts` und `model/values.ts` darin. Die neuen Nachrichten sind enthalten (`projects.reveal`, `backupProblem`, `skipped`).

## 7. Nicht geprüft

- Der ganze `pnpm test` und Mac und Windows: laut Auftrag bei der Leitung.
- Von den neun Gegenproben des Bau-Agenten zu Befund 6 habe ich sechs eigene gemacht, nicht seine neun wiederholt.
- Das Zusammenspiel mit AP4 und AP5 ist weiter nicht zusammen gebaut.
- Ob doppelte Kennungen von Phasen im Fachkern ein Befund sein sollten: Das ist eine Frage an `core`, nicht an diesen Zweig.

---

# Nachtrag: Nachprüfung AP6a Protokoll, Runde 2

Abgelegt von der leitenden Sitzung am 22.12.2026, im Wortlaut des Prüf-Agenten (361.300 Tokens insgesamt, drei Durchgänge). Die zwei Hinweise gehen in die Aufträge von AP7a (nicht gefangene Fehler im Fenster in den Tests der gebauten Anwendung bemerken) und AP6b (weitere Steuerzeichen in `file`).

**Bestanden.** N1 bis N3 sind behoben, der Zusammenschluss mit AP4 hat keine Regel und keinen Fall verloren, und in Runde 2 ist kein Test gelockert. Neue Befunde gibt es nicht, nur zwei Hinweise für spätere Aufträge.

Geprüft: `3b34b26` (Code zuletzt in `50f84e9`), mein voriger Stand `cc3c600`. Der Zweig enthält den Stufen-Zweig bis `805867f`, also einen Commit weiter als genannt (nur Dokumente der Leitung). Modell: Fable 5.2 (`claude-fable-5-2`). Arbeitsverzeichnis `/home/user/engineering-platform/.claude/worktrees/agent-a7378dbf1a0db1188`, am Ende `git status` leer.

Selbst ausgeführt: Importprüfung sauber (215 Module); 10 Testdateien mit 1.901 Tests grün (`protocol`, `ui`, `host`, Ersatz-Dienst, `protocol-document`, `tools/checks/imports.test.ts`); `pnpm app:build` und `pnpm test:app` 10 von 10. `pnpm check` und den ganzen `pnpm test` habe ich nicht wiederholt.

| Punkt | Urteil | Beleg |
| --- | --- | --- |
| N1 ohne Melder | behoben | Eigene Probe: Zuhörer wirft, kein Melder angemeldet. Vitest meldet „Unhandled Errors“ und endet mit Fehler; der zweite Zuhörer bekommt beide Ereignisse, ein Aufruf danach wird beantwortet |
| N1 mit Melder | behoben | Zwei Melder angemeldet: jeder wird genau einmal gerufen, nichts geht an die Umgebung |
| N1 in der gebauten Anwendung | unschädlich | Eigene Probe am gebauten Fenster: Fehler in einem eigenen Schritt geworfen. Es entsteht ein `pageerror`, sonst nichts: Seite bleibt bereit, ein Fenster, Dienst läuft, Neuladen geht |
| N2 Regel | behoben | Falsche Form (`Not Valid!`, `Concept`, `a-`, `a_b`) und doppelte Kennung abgelehnt, mit Stelle (`phases.2.id`). Fehlgeformte Eingaben (`[null]`, `[{}]`, Text statt Liste) werden abgelehnt, die Regel wirft dabei nicht |
| N2 Form aus dem Fachkern | eingebunden, nicht abgeschrieben | `packages/protocol/src/methods.ts` ruft `projectViolations` aus `core/model` |
| N2 Ersatz-Dienst | behoben | Roh am Kanal, an der Oberfläche vorbei: beide Fälle `invalid-input`, danach kein Projekt in der Liste |
| N2 neun Phasen aus AP4 | angenommen | `defaultPhaseIds` aus `packages/modules/kernel/src/model` eingelesen und durch Regel und Ersatz-Dienst geschickt |
| N3 | behoben | `\u0000`, `\n`, `\t`, `\u001f` in `file` abgelehnt; `Kopie von elements.jsonl` geht weiter durch |

**Zusammenschluss mit AP4:**

- `git diff` gegen den Stufen-Zweig für `.dependency-cruiser.mjs` und `tools/` zeigt nur die eine Regel von AP6a (`protocol-uses-only-types-of-the-engine`) und ihre drei Stellen im Test. Die zwei Regeln von AP4 zu `extension-api` stehen in Datei und Test.
- Der Konflikt im Merge-Commit `5652966` ist so gelöst, dass beide Seiten ganz erhalten sind (kombinierten Diff gelesen). Nichts gelockert.
- Dateien von AP4 sind inhaltlich unverändert: `packages/texts`, `packages/modules`, `packages/extension-api`, `packages/host/src/modules*`, `packages/testing/src/text-refs.ts` und `packages/core` sind gleich dem Stufen-Zweig. Vom Stufen-Zweig weichen nur die eigenen Dateien von AP6a ab, auch unter `docs/` nur der Bericht.

**Tests in Runde 2:** keiner entfernt. Zahl der `it`: `messages.test.ts` 16 auf 17, `stand-in-service.test.ts` 24 auf 25, `service-client.test.ts` 11 auf 13. Ein bestehender Test ist geändert: In `keeps no event from the others, and is reported` ist der werfende Melder durch einen sammelnden ersetzt. Der Fall ist nicht verloren; er steht jetzt im neuen Test `is not overlooked either if it was to report the errors of others`, weil ein werfender Melder seit dieser Runde an die Umgebung geht.

**Fensterbündel:** weiter ohne `core/engine`. Darin liegen 6 Dateien aus `core/model` (neu `violation.ts` und was sie braucht), 4 aus `protocol`, 10 aus `texts`, 3 aus `ui`. Zeichenketten wie `object.create` und `error.constraint` kommen jetzt vor, aber aus `packages/texts` (AP4); `createEngine`, `defineCommand`, `applyChangeSet` je 0 Treffer.

**Hinweise, keine Befunde:**

- Für AP7 und AP12: Ein nicht gefangener Fehler im Fenster erscheint in den Tests der gebauten Anwendung nur als `pageerror`. `apps/desktop/e2e/app.test.ts` sammelt bisher nur Konsolenzeilen und würde ihn nicht bemerken.
- Für AP6b: `\u007f` und `\u0085` gehen in `file` noch durch. Verlangt waren nur `\u0000` bis `\u001f`.

**Nicht geprüft:** Mac und Windows, `pnpm check` und der ganze `pnpm test` (bei der Leitung).
