# Auftrag AP6a Protokoll

| | |
| --- | --- |
| Stufe | v0.1a |
| Zweig, den du anlegst | `ap/v0.1a/06a-protokoll` |
| Basis | Zweig `stufe-v0.1a`, mit dem zusammengeführten AP3 (`766c753`). Den genauen Commit nennt dir die Startnachricht; er enthält diesen Auftrag |
| Rolle | Bau-Agent (`builder`), Opus, Denkstufe hoch (`high`) |
| Dein Bericht | `docs/plan/v0.1a/ap06a-bericht.md` in deinem Zweig |
| Runde | 1 (Korrektur nach der Prüfung, siehe Abschnitt „Korrektur, Runde 1“ am Ende) |

## 1. Ziel

Der Vertrag zwischen Fenster und Hintergrund-Dienst steht. Am Ende gibt es in `packages/protocol` jede Nachricht der Stufe aus `02-befehle.md`, Abschnitt 8, als Typ und als Prüfregel: alle Aufrufe mit Eingabe und Ergebnis, alle Ereignisse. Dazu gibt es in `packages/testing` einen Ersatz-Dienst, der diese Nachrichten spricht und Befehle mit dem Fachkern auf einem Modell im Arbeitsspeicher ausführt. Mit ihm bauen die Pakete der Oberfläche (AP7 bis AP11), bevor es den echten Dienst gibt (AP6b). Das Paket ist klein und soll früh fertig sein.

## 2. Zuerst lesen

Pflicht, in dieser Reihenfolge:

1. `CLAUDE.md`
2. `docs/plan/v0.1a.md`, Abschnitt AP6: der Inhalt von Teil a und die Abnahmepunkte A1 bis A3. Teil b gehört nicht dir
3. `docs/architecture/02-befehle.md`, Abschnitt 8 ganz: Transport, Nachrichten, Aufrufe der Stufe mit Eingabe und Ergebnis, „Angaben in `projects.list`“, Ereignisse, die sechs Regeln, Abfragen. Dazu Abschnitt 4 (die Form von `CommandError`) und Abschnitt 5 (der Änderungssatz)
4. `docs/architecture/04-code-aufbau.md`, Abschnitt 3 (wer wen importieren darf, samt „Wie die Tabelle zu lesen ist“: Zod kommt als `z` aus `core/model`), Abschnitt 4 (Prozesse), Abschnitt 7 (Regeln für den Code), Abschnitt 8 (Fehler und Diagnose)
5. `docs/architecture/06-speicher.md`, Abschnitt 7: was `projects.list` je Projekt nennt (`ProjectEntry`)
6. `docs/architecture/05-teststrategie.md`, Abschnitt 2 (T6, T7) und Abschnitt 8
7. `docs/plan/v0.1a/ap03-bericht.md`, Abschnitte „Was gebaut wurde“ und „Für die Nachbarn“, Teil AP6a
8. `docs/plan/v0.1a/ap01-bericht.md`, Abschnitt 4 und Abschnitt 9, Teil AP6: was in `protocol`, `host` und `ui` schon liegt

Bei Bedarf:

- `docs/architecture/01-datenschema.md`, Abschnitte 5 bis 9: die Formen von Objekt, Verknüpfung und Projekt im `snapshot`
- `docs/architecture/03-module.md`, Abschnitt 2: die Form eines Befunds

## 3. Umfang

Enthalten: der Inhalt von AP6 Teil a im Plan, wörtlich. Dazu:

- **Eine Stelle für die Liste.** Jeder Aufruf und jedes Ereignis steht an genau einer Stelle mit Name, Prüfregel der Eingabe, Prüfregel des Ergebnisses beziehungsweise des Inhalts. Die Typen werden aus den Prüfregeln abgeleitet, nicht daneben von Hand geschrieben. Ein Test scheitert, wenn eine Nachricht aus `02-befehle.md`, Abschnitt 8, fehlt oder eine dazukommt, die dort nicht steht.
- **Beide Richtungen prüfen.** Es gibt je eine Funktion, die eine eingehende Anfrage prüft (für den Dienst) und eine, die eine Antwort oder ein Ereignis prüft (für die Oberfläche). Ungültiges wird abgelehnt: Der Dienst antwortet mit `invalid-input`; die Oberfläche bekommt einen Fehler als Wert, nie eine Ausnahme quer durch die Schichten.
- **Fehler.** `ServiceError` und `TextRef` stehen seit AP1 vorläufig in `protocol`. Die endgültige Form ist `CommandError` aus `core` (mit `issues`); `TextRef` kommt aus `core/model`. Stell `protocol` darauf um und pass `host` und `ui` aus AP1 an, soweit sie die vorläufigen Formen benutzen. `cause` eines Fehlers `internal` gehört nie in eine Nachricht.
- **Der Aufruf-Teil der Oberfläche.** `createServiceClient` in `packages/ui` (aus AP1) bekommt typisierte Aufrufe für alle Methoden und prüft Antworten und Ereignisse mit den Regeln aus `protocol`. Die Kopie des Modells und alles Sichtbare gehören AP7.
- **Ersatz-Dienst** in `packages/testing`: beantwortet alle Aufrufe der Stufe, prüft jede Anfrage mit den Regeln aus `protocol`, führt `session.execute`, `session.preview`, `session.undo` und `session.redo` mit dem Fachkern auf einem Modell im Arbeitsspeicher aus und sendet `session.changed` mit steigender Revision. Wer ihn anlegt, gibt Schema, Befehle und Regeln hinein (Vorgabe: das Vergleichsschema und die allgemeinen Befehle), damit spätere Pakete mehr übergeben können. Projekte hält er im Arbeitsspeicher; `projects.list`, `projects.create`, `projects.open`, `projects.close`, `projects.restoreBackup`, `projects.remove`, `local.get`, `local.set`, `session.search`, `session.findings` und `app.saveDiagnostics` antworten in der richtigen Form mit einfachen, festen Inhalten. Er ist ein Ersatz für Tests der Oberfläche, kein zweiter Dienst: keine Dateien, keine Uhr außer der festen aus `testing`.
- **Kein neuer Verstoß in der Oberfläche.** Dass `z` im Fenster unter der strengen Inhaltsrichtlinie läuft, ohne einen Verstoß zu melden, belegt ein Test an der gebauten Anwendung (`pnpm test:app`): Das Fenster aus AP1 prüft die Antwort auf `app.info` mit der Regel aus `protocol`, und die Liste der Verstöße bleibt leer.

Nicht enthalten, auch wenn es naheliegt:

- AP6b: der echte Dienst in `host` (Sitzungen, Speicher, Suche, Befunde, Protokolldatei, Diagnosedatei, Papierkorb), der Anschluss in `apps/desktop`. In `host` änderst du nur, was die Umstellung der Fehlerform verlangt; `app.info` bleibt die einzige Antwort
- AP4 (läuft gleichzeitig): die Befehle und Regeln der Module, alle Texte. Du brauchst keine Texte; Fehler tragen Verweise auf Texte
- AP7: die Kopie des Modells in der Oberfläche, der Fensteraufbau
- Die Suche selbst und die Auswertung der Befunde: Im Ersatz-Dienst genügen einfache, feste Antworten in der richtigen Form

## 4. Dateien

| Du darfst anlegen und ändern | Du darfst nur lesen | Gemeinsame Dateien |
| --- | --- | --- |
| `packages/protocol/**` | alles andere, vor allem `packages/core/**`, `packages/store/**` | `packages/testing/src/index.ts` und `packages/testing/package.json`: nur ergänzen |
| `packages/testing/src/`: neue Dateien für den Ersatz-Dienst und seine Tests. Vorhandene Dateien dort änderst du nicht | `packages/modules/**`, `packages/extension-api/**`, `packages/texts/**` (gehören in dieser Welle AP4) | `packages/host/src/host.ts` und sein Test: nur die Umstellung der Fehlerform. Die Liste der Module und ihre Tests in `packages/host/src/` legt AP4 an; diese Dateien fasst du nicht an |
| `packages/ui/src/service-client.ts` und sein Test | Prüfregeln, `tsconfig/`, `.github/**`, `tools/**` | `apps/desktop/e2e/app.test.ts`: nur der eine Test zur Inhaltsrichtlinie; `apps/desktop/src/renderer/**` nur, soweit das Fenster die geprüfte Antwort benutzen soll |
| `docs/plan/v0.1a/ap06a-bericht.md` | | |

## 5. Was schon da ist

Aus AP3 (Bericht `docs/plan/v0.1a/ap03-bericht.md`, Abschnitte 4 und 9; dort stehen die genauen Formen):

| Paket und Einstieg | Was es bietet |
| --- | --- |
| `@platform/core/engine` | `createEngine({ commands, clock, ids, modules })` mit `execute(state, { name, input }, origin?)` und `preview(state, calls)`; `ModelState`, `createModelState(graph, rev?)`, `undo(state)`, `redo(state)`; `ChangeSet`, `Change`, `Origin`; `CommandError`, `CommandIssue` und die Kennungen aller Ablehnungen; `kernelCommands` |
| `@platform/core/model` | `z` (der Baustein für Prüfregeln; Typ eines Schemas `z.ZodType<T>`, abgeleiteter Typ `z.infer<typeof schema>`), `Graph`, `ModelObject`, `Link`, `Project`, `Schema`, `Finding`, `TextRef`, `writeProject`, `readProject` |
| `@platform/testing` | feste Uhr, feste Kennungen, Probeprojekte (`loadSampleProject`), `referenceSchema`, `createChannelPair` |

AP5 (Speicher) ist noch nicht zusammengeführt. Den Speicher im Arbeitsspeicher gibt es deshalb in deinem Stand noch nicht; der Ersatz-Dienst hält seine Projekte selbst in einer einfachen Sammlung im Arbeitsspeicher und braucht ihn nicht.

Für dich besonders (aus dem Bericht von AP3, Abschnitt 9, Teil AP6a und AP6b):

- `CommandError` aus `core/engine` ist die endgültige Form von `ServiceError`: dazu gehört `issues` mit `path`, `code`, `message`, `objectId?`. `cause` eines Fehlers `internal` gehört nie in eine Nachricht.
- `changeSet` kann `undefined` sein (der Befehl hat nichts geändert); dann gibt es kein Ereignis, und `session.execute` antwortet mit der alten Revision.
- `error.issues` ist, was `session.preview` als `issues` liefert.
- `preview` verbraucht Kennungen aus der Quelle; ein späteres Ausführen bekommt andere, wenn der Aufrufer sie nicht vorgibt.
- `createEngine` verlangt die Liste der Module (`id`, `hideable`); der Ersatz-Dienst bekommt sie mit Schema, Befehlen und Regeln hinein.

Aus AP1 gilt (Einzelheiten in `docs/plan/v0.1a/ap01-bericht.md`, Abschnitte 4 und 9):

| Was | Wo und wie |
| --- | --- |
| `@platform/protocol` | Hülle der Nachrichten (`Request`, `Response`, `Event`, `PROTOCOL_VERSION`, `isMessage`, `messageId`), `Channel` (ein Ende der Verbindung), `methods`, `isMethod`, `MethodMap`, `AppInfo`; vorläufig `ServiceError`, `TextRef` |
| `@platform/host` | `createHost({ appVersion, os }).serve(channel)`; beantwortet `app.info` |
| `@platform/ui` | `mountApp`, darin `createServiceClient` und die vorläufige Seite |
| `@platform/testing` | `createChannelPair()`: zwei verbundene Enden in einem Prozess; seit AP2 feste Uhr, feste Kennungen, Probeprojekte, das Vergleichsschema |
| Befehle | `pnpm check`, `pnpm test`, `pnpm format`, `pnpm app:build`, `pnpm app:self-test`, `pnpm test:app` (`CLAUDE.md`, Abschnitt 5) |
| Importe | `protocol` bindet nur `core` ein; Zod nie direkt, sondern `import { z } from '@platform/core/model'`. `ui` bindet `core/model`, `protocol`, `extension-api`, `texts` ein, nie `core/engine`. Der Code des Fensters in `apps/desktop/src/renderer` hat eine eigene Regel |
| Kein Test wird übersprungen | `.skip`, `.only`, `.todo`, `skipIf`, `runIf` scheitern in `pnpm check`; ein Test, der nicht läuft, lässt `pnpm test` scheitern |
| Läufe bei GitHub | Die Leitung legt den Pull Request an, sobald dein Zweig das erste Mal hochgeladen ist. Danach startet jedes Hochladen den Lauf auf Linux. Ergebnisse liest du selbst, nur lesend, über `gh api`. Du setzt keine Etiketten und startest nichts von Hand |

Dateien der Schutzliste (`tools/dev/protected-files.ts`) änderst du nicht. Brauchst du dort etwas, hältst du an und meldest es.

## 6. Abnahmepunkte

Maßgeblich ist der Wortlaut in `docs/plan/v0.1a.md`, AP6, Punkte A1 bis A3. Dazu gilt für jedes Arbeitspaket: `pnpm check` und `pnpm test` sind sauber, neue Texte stehen in `packages/texts`.

Hinweise der leitenden Sitzung zu einzelnen Punkten:

- **A1:** Für jede Nachricht je ein Test mit einer gültigen und mit ungültigen Fassungen (falscher Typ, fehlendes Pflichtfeld, unbekanntes Feld, falsche Protokollversion). Dazu ein Eigenschaftstest: Was die Prüfregel annimmt, übersteht den Weg über den Kanal als JSON unverändert.
- **A2:** Der Test, der das Beispielprojekt gegen den Ersatz-Dienst aufbaut, spricht nur über den Kanal (`createChannelPair`), mit Nachrichten, so wie es später die Oberfläche tut; `testing` darf `ui` nicht einbinden, der Test bringt deshalb eine eigene, kleine Aufrufhilfe mit. Er prüft auch: Die Revision steigt je `session.changed` um genau 1; eine Kopie, die nur aus `session.changed` nachgeführt wird, gleicht `session.snapshot`; ein Befehl ohne Änderung ergibt kein Ereignis (`02-befehle.md`, Abschnitt 5).
- **A3:** `pnpm check` belegt es. Der Produktcode von `protocol` bindet dabei aus `core` nur ein, was die Oberfläche laden darf: zur Laufzeit nur `core/model`; aus `core/engine` höchstens Typen.
- **Regel 6** (`02-befehle.md`, Abschnitt 8): Oberfläche und Dienst prüfen beim Start die Protokollversion. Die Prüfung ist Teil von `protocol`; ein Test belegt, dass eine Nachricht mit anderer Version abgelehnt wird.

## 7. Festlegungen seit dem Plan

- Zod bindet nur `core` ein; `protocol` nimmt `z` aus `core/model` (`docs/STATUS.md`, Entscheidung L-17). Dort ist Zod so eingestellt, dass es im Fenster keinen Verstoß gegen die Inhaltsrichtlinie auslöst.
- Ändert ein Befehl nichts, gibt es keinen Änderungssatz und kein `session.changed`; `session.execute` antwortet mit der alten Revision (`02-befehle.md`, Abschnitt 5, Stand 22.12.2026).
- `projects.list` nennt den Zeitpunkt des letzten Öffnens und die Zahl der Objekte, je Sicherungskopie ebenfalls; der Grund, warum ein Projekt nicht zu öffnen ist, ist eine Kennung (`02-befehle.md`, Abschnitt 8).
- AP4 (Module) läuft gleichzeitig. `packages/modules/**`, `packages/extension-api/**`, `packages/texts/**` und die Liste der Module in `packages/host/src/` gehören AP4.

## 8. Erlaubte neue Abhängigkeiten

Keine.

## 9. Wann du anhältst und meldest

- Die Architektur passt nicht zu dem, was du bauen sollst.
- Du brauchst eine Datei außerhalb von Abschnitt 4 oder irgendeine neue Abhängigkeit.
- Ein Abnahmepunkt ist so nicht erfüllbar.
- Eine Nachricht aus `02-befehle.md`, Abschnitt 8, ist dort nicht genau genug beschrieben, um sie zu prüfen (Form des Ergebnisses von `session.search`, `session.findings`, `local.get`). Dann legst du die Form fest, die am besten zu den übrigen Unterlagen passt, nennst sie im Bericht unter „Abweichungen“ als nachzutragen und baust weiter; nur wenn zwei Unterlagen sich widersprechen, hältst du an.
- `z` aus `core/model` reicht für eine Prüfregel nicht.

## 10. Fertig

Wie in deiner Agenten-Datei beschrieben. Deine Abschlussmeldung: höchstens 15 Zeilen.

## Korrektur, Runde 1

Stand: 22.12.2026, nach dem Prüfbericht `docs/plan/v0.1a/ap06a-pruefung.md` (Urteil „bestanden mit Auflagen“). Die Architektur ist eingehalten, A1 bis A3 sind erfüllt, der volle Lauf auf `9418383` ist auf Linux, Mac und Windows grün. Der Pull Request trägt jetzt die Etiketten `voll` und `regeln`.

**Zuerst:** Führe `origin/stufe-v0.1a` in deinen Zweig zusammen (`git merge`, kein `rebase`). Dort haben sich nur Dokumente geändert, darunter `docs/architecture/02-befehle.md`, Abschnitt 8: Deine festgelegten Formen stehen jetzt dort, dazu fünf Ergänzungen des Protokolls und zwei neue Regeln (7 und 8). Lies diesen Abschnitt und den Prüfbericht ganz.

**Regeln für diese Runde:** Jede Behebung beginnt mit einem Test, der die Lücke zeigt und vorher scheitert. Je Befund die kleinste Änderung. Die Nummern sind die des Prüfberichts.

| Befund | Stufe | Verlangt |
| --- | --- | --- |
| 1 | muss | Neue Regel in `.dependency-cruiser.mjs`: `protocol` nutzt von `core/engine` nur Typen, nach dem Muster von `extension-api-uses-only-types-of-react`, mit einem Fall in `tools/checks/imports.test.ts`, der scheitert. Das ist eine geschützte Datei; die Leitung erlaubt genau diese eine Regel und ihren Test (Etikett `regeln`). Nichts wird gelockert. AP4 ändert dieselben zwei Dateien an anderer Stelle (zwei Regeln zu `extension-api`); halte deine Änderung so klein, dass sie sich leicht zusammenführen lässt |
| 2 | sollte, wird behoben | Der Test zur Reihenfolge belegt sie wirklich: Antworten und Ereignisse werden in der Folge mitgeschrieben, in der sie ankommen. Die Gegenprobe des Prüf-Agenten (Ereignisse erst nach der Antwort) muss danach scheitern. Die Reihenfolge ist jetzt Regel 7 in `02-befehle.md`, Abschnitt 8 |
| 3 | sollte, wird behoben | `call` lehnt nie ab, auch nicht, wenn das Senden wirft: Fehler als Wert, der Eintrag des wartenden Aufrufs wird entfernt; Test mit der Probe des Prüf-Agenten |
| 4 | sollte, wird behoben | Wirft ein Zuhörer, bekommen die übrigen Zuhörer das Ereignis trotzdem, und nichts entweicht in den Kanal; der Fehler wird gemeldet (über `onUnreadable` oder einen eigenen Melder; entscheide und nenne es im Bericht) |
| 5 | sollte, wird behoben | Die Hülle wird wie ihr Inhalt auf reines JSON geprüft (keine geerbten Felder) |
| 6 | sollte, wird behoben, wenn klein | Die Aufzählungen in `forms.ts` (`Origin`, Fehlerkennungen, `severity`, die Arten von `Change`) sind so an die Typen aus `core` gebunden, dass ein neuer Wert dort das Übersetzen scheitern lässt. Geht das für eine davon nicht klein, nenne im Bericht, welche und warum |
| 7 | sollte, wird behoben | Die Dauer ohne Rohdaten im Bericht streichen oder das Skript in den Zweig legen |
| 8 | sollte, wird behoben | Die drei alten Fälle ohne Nachfolger kommen als Tests zurück: Anfrage ohne `params`, Fehlschlag ohne `error`, Ereignis ohne `topic` |

### Zusätzlich, von der Leitung: das Protokoll wird um fünf Stellen ergänzt

Maßgeblich ist `docs/architecture/02-befehle.md`, Abschnitt 8, Stand 22.12.2026. Baue Typen, Prüfregeln und Tests dazu, und führe den Ersatz-Dienst nach:

1. `snapshot` trägt `undo` und `redo` in der Form aus `session.changed`.
2. `session.reloaded` trägt freiwillig `skipped: [{ label }]`.
3. `projects.open` liefert freiwillig `backupProblem: { code, message }`; ist das Projekt schon offen, gibt der Dienst dieselbe Sitzung heraus (deine Entscheidung 2, jetzt im Dokument).
4. `projects.create` verlangt `phases: [{ id, title }]`, wie `viewTitle`; der Ersatz-Dienst nimmt die Namen nicht mehr aus dem Beispielprojekt.
5. Neuer Aufruf `projects.reveal { projectId, file? }`, ohne Ergebnis. Der Ersatz-Dienst merkt sich nur, was verlangt wurde, damit ein Test es prüfen kann.

Dazu, als Hilfe für AP7 bis AP11 (Hinweis des Prüf-Agenten): Der Ersatz-Dienst kann auf Wunsch eines Tests eine Antwort verzögern und einen Aufruf gezielt scheitern lassen, damit sich Wartezustände und Fehlermeldungen der Oberfläche prüfen lassen. Halte das klein: eine Angabe beim Anlegen oder eine Funktion am Ersatz-Dienst, mit je einem Test.

### Bericht und Abschluss

- Kopfzeile „Runde 1“, neuer geprüfter Commit; oben ein Abschnitt „Runde 1“ mit einer Zeile je Befund und je Ergänzung; Abschnitte 4, 6 und 9 nachführen (auch der Hinweis für AP6b zu `lastOpened`: eine ungültige Zeit aus `local/state.json` lässt AP6b weg, sonst scheitert die Projektliste in der Oberfläche).
- Die neuen Schlüssel für Texte, die AP4 anlegt, als vollständige Liste im Bericht (die vier aus Runde 0 und was in dieser Runde dazukommt).
- Fertig bist du, wenn `pnpm check`, `pnpm test` und `pnpm test:app` sauber sind, der volle Lauf auf deinem allerletzten Commit auf Linux, Mac und Windows grün ist und dein Zweig `origin/stufe-v0.1a` enthält. Abschlussmeldung: höchstens 12 Zeilen, mit dem letzten Commit.

## Korrektur, Runde 2

Stand: 22.12.2026, nach der Nachprüfung (`docs/plan/v0.1a/ap06a-pruefung.md`, Nachtrag „Nachprüfung AP6a Protokoll, Runde 1“; Urteil „bestanden“). Drei neue, kleine Befunde werden gleich mit behoben, während du den Stufen-Zweig mit AP4 holst, mit einem gemeinsamen vollen Lauf am Ende. Jede Behebung beginnt mit einem Test, der vorher scheitert.

| Befund | Verlangt |
| --- | --- |
| N1 | Der Fehler eines Zuhörers verschwindet nie spurlos: Ist kein Melder über `onListenerError` angemeldet, geht die Ursache an die Umgebung (etwa `reportError(cause)`), ohne den Kanal zu stören. Ein Test belegt, dass ein werfender Zuhörer ohne Melder auffällt |
| N2 | `projects.create`: Die Kennung einer Phase hat die Form, die der Fachkern verlangt (dieselbe Regel wie in `core/model`, nicht abgeschrieben, wenn sie sich einbinden lässt), und doppelte Kennungen werden abgelehnt. Der Ersatz-Dienst legt kein Projekt an, das sofort einen Befund trägt |
| N3 | `projects.reveal`: Steuerzeichen (`\u0000` bis `\u001f`) in `file` werden abgelehnt |

Im Bericht oben ein Abschnitt „Runde 2“ mit einer Zeile je Befund. Für AP6b in Abschnitt 9 ergänzen: `projects.reveal` hängt den Namen nur an den Ordner an und übergibt ihn als Pfad, nie als Adresse; am sichersten nimmt der Dienst nur Namen an, die im Ordner wirklich liegen.
