# Auftrag AP6b Dienst

| | |
| --- | --- |
| Stufe | v0.1a |
| Zweig, den du anlegst | `ap/v0.1a/06b-dienst` |
| Basis | Zweig `stufe-v0.1a`, mit den zusammengeführten AP4 (`89c6a12`), AP6a (`340709c`) und AP5 (`b3abc11`). Den genauen Commit nennt dir die Startnachricht; er enthält diesen Auftrag |
| Rolle | Bau-Agent (`builder`), Opus, Denkstufe hoch (`high`) |
| Dein Bericht | `docs/plan/v0.1a/ap06b-bericht.md` in deinem Zweig |
| Runde | 1 (Korrektur nach der Prüfung, siehe „Korrektur, Runde 1“ am Ende) |

## 1. Ziel

Die ganze Anwendung läuft ohne Fenster. Am Ende beantwortet der echte Dienst in `packages/host` jeden Aufruf aus `02-befehle.md`, Abschnitt 8, und sendet jedes Ereignis: Er öffnet Projekte über den Speicher (AP5), führt Befehle mit dem Fachkern und den Modulen aus (AP3, AP4), schreibt atomar, hält Undo und Redo, sucht, liefert Befunde und merkt sich Einstellungen des Rechners je Projekt. In der gebauten Anwendung hängt er am echten Nachrichtenkanal. Die Oberfläche (AP7a bis AP11) wird gegen den Ersatz-Dienst gebaut; dein Dienst muss sich für sie genauso verhalten.

## 2. Zuerst lesen

Pflicht, in dieser Reihenfolge:

1. `CLAUDE.md`
2. `docs/plan/v0.1a.md`, Abschnitt AP6: der Inhalt von Teil b und die Abnahmepunkte 1 bis 9. Teil a ist fertig
3. `docs/architecture/02-befehle.md` ganz, vor allem Abschnitt 6 (Undo und Redo) und Abschnitt 8 (Aufrufe, Ereignisse, die acht Regeln)
4. `docs/architecture/04-code-aufbau.md`, Abschnitte 3 (mit „Wie die Tabelle zu lesen ist“: `host` ohne `node:*`), 4, 5, 7 und 8
5. `docs/architecture/06-speicher.md` ganz: Öffnen, Schreiben, Änderungen von außen (Abschnitt 5), Sicherungskopien, der Port (Abschnitt 7)
6. `docs/architecture/01-datenschema.md`, Abschnitt 3 (Leseregeln, auch „Beiseitegelegte Zeilen und spätere Befehle“) und Abschnitt 10 (`local/`)
7. `docs/architecture/03-module.md`, Abschnitte 2 und 5
8. `docs/architecture/05-teststrategie.md`, Abschnitt 2 (T5, T6, T8), Abschnitt 3 und Abschnitt 8
9. `docs/plan/v0.1a/ap05-bericht.md`: der Port mit allen Funktionen, Fehlerkennungen und Typen, und „Für die Nachbarn“, Teil AP6b
10. `docs/plan/v0.1a/ap06a-bericht.md`, Abschnitte 4, 5, 6 und 9 (Teil AP6b); `docs/plan/v0.1a/ap04-bericht.md`, „Für die Nachbarn“; `docs/plan/v0.1a/ap03-bericht.md`, „Für die Nachbarn“
11. Die Nachträge der Prüfberichte, soweit sie dich nennen: `ap05-pruefung.md` (N4), `ap04-pruefung.md` (N1, N2 der Nachprüfung), `ap06a-pruefung.md` (Hinweise für AP6b)

## 3. Umfang

Enthalten: der Inhalt von AP6 Teil b im Plan, wörtlich. Dazu, aus den Paketen davor gesammelt:

1. **Muster.** Der Ersatz-Dienst (`packages/testing/src/stand-in-service.ts`) zeigt, wie die Aufrufe typsicher verteilt werden (`answer`) und wie Ergebnisse in reines JSON gewandelt werden (`asJson`). Dein Dienst und der Ersatz-Dienst bestehen dieselbe Testreihe über das Protokoll (T5): Lege sie so an, dass sie gegen beide läuft, und behebe im Ersatz-Dienst, was dabei abweicht.
2. **Regeln des Protokolls.** Jede geprüfte Anfrage wird beantwortet, auch nach einem Fehler in einem Befehl oder einer Regel (dann `internal`); Ereignisse gehen vor der Antwort hinaus; die Revision steigt je `session.changed` um genau 1; kein Ereignis ohne Änderung. Ist ein Projekt schon offen, gibt `projects.open` dieselbe Sitzung heraus; `projects.close` schließt sie für alle.
3. **Fehler des Speichers umsetzen.** Jede Fehlerkennung des Ports wird ausdrücklich in einen Fehler des Protokolls umgesetzt (`unknown-…` ist `not-found`, `project-in-use` und `changed-outside` sind `conflict`, `invalid-name` ist `invalid-input`, der Rest `internal`). `cause`, Pfade und Systemmeldungen gelangen nie in eine Nachricht, auch nicht über `problem` in `projects.list`: nur `code` und `message`. Ein Test schickt jeden Fehler des Ports durch den Dienst und prüft die Nachricht nach dem Weg über `structuredClone` (so reist sie in Electron), nicht nur über JSON.
4. **Änderungen von außen** (`06-speicher.md`, Abschnitt 5; Abnahmepunkt 7): prüfen, wenn das Fenster nach vorn kommt und vor jedem Schreiben; neu laden; die gemerkten Änderungssätze der noch nicht gespeicherten Schritte anwenden; `session.reloaded` mit `skipped` für jeden Schritt, der sich nicht anwenden ließ; Undo und Redo danach leer, auch im Abzug.
5. **Beiseitegelegte Zeilen** (`01-datenschema.md`, Abschnitt 3, neu): Hat ein Projekt beiseitegelegte Zeilen, vergleicht der Dienst nach jedem Befehl den Stand im Arbeitsspeicher mit dem, was sich aus den Dateien lesen lässt, die er daraus schreibt. Weichen beide ab, gilt das Gelesene, mit `session.reloaded`. Tests mit den beschädigten Probeprojekten `two-parents` und `duplicate-id` (die Proben stehen in `ap04-pruefung.md`, Befund 4).
6. **Speichern.** Schlägt das Schreiben fehl, bleiben die Änderungen im Arbeitsspeicher, der Dienst sendet `session.saveFailed` und versucht es von selbst wieder; nichts geht still verloren. Neuer Aufruf `session.save { sessionId }`, ohne Ergebnis: versucht sofort zu schreiben; gelingt es, folgt `session.saved`; scheitert es, kommt der Fehler als Antwort. Du baust ihn in `packages/protocol` (Typ, Prüfregel, Fälle), im Ersatz-Dienst und in `host`, und trägst im selben Zweig in `docs/architecture/02-befehle.md`, Abschnitt 8, diese Zeile nach `session.undo`, `session.redo` ein: `| \`session.save\` | \`{ sessionId }\` | –. Versucht sofort, alles noch nicht Gespeicherte zu schreiben. Gelingt es, folgt \`session.saved\`; scheitert es, antwortet der Aufruf mit dem Fehler. Für „Try again“ im Hinweisband (\`docs/design.md\`, 15.3; ergänzt am 22.12.2026 mit AP6b) |`
7. **`projects.reveal`.** `file` darf jeder Dateiname sein, der direkt in `.platform/` oder in `.platform/data/` des Projekts liegt (`project.json`, `schema.json`, jede Datendatei, auch eine unbekannte). Erweitere die Regel in `packages/protocol` entsprechend und schließe alle Steuerzeichen aus (auch `\u007f` bis `\u009f`). Der Dienst nimmt nur Namen an, die im Ordner wirklich liegen, hängt den Namen an den Ordner an und übergibt ihn als Pfad, nie als Adresse. Gezeigt wird über eine Schnittstelle, die `apps/desktop` bereitstellt.
8. **Schnittstellen von `apps/desktop` für den Dienst** (`host` bleibt ohne `node:*` und ohne Electron): der Papierkorb (`projects.remove` mit `deleteFiles`), das Zeigen im Dateiverwalter, der Ort zum Speichern der Diagnosedatei, die Protokolldatei des Dienstes, die Uhr und die Kennungen. Im Test gibt es für jede einen Ersatz. Zeit, Zufall, Platte und Netz nutzt `host` nur über solche Zugänge oder über `store`.
9. **Diagnosedatei.** `app.saveDiagnostics` bekommt keinen Pfad mehr von der Oberfläche: Der Aufruf ist `{ sessionId?, includeProject? }` und liefert `{ saved: boolean }`. Den Ort wählt der Nutzer in einem Dialog des Systems, den `apps/desktop` für den Dienst öffnet; bricht er ab, ist `saved` `false`. So steht kein Pfad in einer Nachricht. Passe `packages/protocol`, den Ersatz-Dienst und die Zeile in `02-befehle.md`, Abschnitt 8, an. Das Archiv ist ein ZIP mit dem Protokoll des Dienstes, den Versionen und, nur mit `includeProject`, dem Ordner `.platform/` ohne `local/` (`04-code-aufbau.md`, Abschnitt 8). `host` stellt nur die Liste zusammen (Name und Bytes); gepackt und geschrieben wird über einen Zugang, den der Einstieg des Dienstes in `apps/desktop/src/service/` übergibt (berichtigt am 22.12.2026: `host` bindet kein npm-Paket ein, die Importregel bleibt unverändert). Nie darin: Zugangsdaten, `local/`, Pfade des Rechners im Protokoll.
10. **Protokolldatei des Dienstes** nach `04-code-aufbau.md`, Abschnitt 8: höchstens 5 Dateien zu je 1 MB; Namen der Befehle, Fehler und Zeiten; keine Inhalte von Projekten, keine Zugangsdaten.
11. **Texte.** Ersetze die von Hand geführte Liste der Schlüssel des Speichers und des Protokolls in `packages/testing/src/text-refs.ts` durch einen Abgleich mit dem, was `store`, `protocol` und `host` wirklich herausgeben: kein Schlüssel ohne Text, kein Text ohne Schlüssel. Der Speicher gibt bei `migration-failed` die Zielversion als Angabe `version` mit (eine Zeile in `packages/store/src/session.ts`); der Text lautet dann wörtlich wie in `docs/design.md`, 15.3, und nennt die Sicherungskopie, wie `06-speicher.md`, Abschnitt 6, es verlangt. Das Beispiel für `backup` bekommt die Form, die der Speicher schreibt (`2026-12-22T08-00-00Z-migration`).
12. **Fristen.** Die Sperre braucht unter Windows bis zu 20 s (`ap05-bericht.md`). Der Dienst setzt für `projects.open`, `projects.create` und verwandte Aufrufe keine kürzere Frist.
13. **Schließen, wenn das Schreiben scheitert** (ergänzt am 22.12.2026). `projects.close` ist `{ sessionId, discardUnsaved?: boolean }`. Ohne die Angabe versucht der Dienst zu schreiben; scheitert das, antwortet er mit einem Fehler der Art `conflict` (eigener Schlüssel), und das Projekt bleibt offen, mit allen Änderungen. Mit `discardUnsaved: true` schließt er und verwirft, was nicht auf der Platte liegt. Beim Beenden der Anwendung bittet der Hauptprozess den Dienst, alle Sitzungen zu schreiben und zu schließen, und wartet darauf; gelingt das Schreiben nicht, beendet sich die Anwendung nicht. Die Rückfrage „trotzdem beenden“ baut AP7b. Die Zeile `projects.close` in `02-befehle.md`, Abschnitt 8, änderst du mit.

Nicht enthalten: alles an der Oberfläche (`packages/ui`, `apps/desktop/src/renderer`, der Kanal für die Schale: AP7a). Git, Dateiüberwachung, Zusammenführen (ab v0.1b und v0.1c).

## 4. Dateien

| Ort | Was |
| --- | --- |
| `packages/host/**` | alles. Die Liste der Module (`modules.ts`, aus AP4) nutzt du und ergänzt sie nur |
| `apps/desktop/src/service/**` | der Einstieg des Dienstes und sein Anschluss an den Nachrichtenkanal |
| `apps/desktop/src/main/service-process.ts` und neue Dateien in `apps/desktop/src/main/` für die Schnittstellen aus Punkt 8 | In `index.ts` nur das Nötige zum Anschließen. Fenster, Menü, Brücke und `window.json` gehören AP7a |
| `apps/desktop/e2e/` | eine neue Testdatei für den Ablauf über den echten Kanal (Abnahmepunkt 5). `app.test.ts` ändert AP7a; fasse sie nicht an |
| `packages/protocol/**`, `packages/testing/src/stand-in-*.ts`, `packages/testing/src/protocol-document.test.ts` | nur die Punkte 6, 7 und 9 und was der gemeinsame Test verlangt |
| `packages/testing/src/**` | neue Dateien für die gemeinsame Testreihe und die Ersatz-Schnittstellen; `text-refs.ts` nach Punkt 11; `index.ts` nur ergänzen |
| `packages/texts/src/errors.ts` mit seinem Test | nur Punkt 11 |
| `packages/store/src/session.ts` mit seinem Test | nur die Angabe `version` aus Punkt 11 |
| `docs/architecture/02-befehle.md`, Abschnitt 8 | nur die drei Zeilen aus den Punkten 6, 9 und 13 |
| `pnpm-lock.yaml`, die `package.json` von `host` und `apps/desktop` | durch das Paket aus Abschnitt 8 |

Braucht der Dienst einen Ordner, den Hauptprozess und Dienst teilen und der Node oder Electron braucht, hältst du an: `apps/desktop/src/shared` lädt auch das Fenster, und ein neuer Ordner bräuchte einen Platz in `tsconfig/` (geschützt).

AP7a arbeitet zur selben Zeit in `packages/ui`, `packages/extension-api/src/ui`, `apps/desktop/src/renderer`, `src/preload`, `src/shared` und an Fenster und Menü im Hauptprozess. Fasse diese Dateien nicht an.

## 5. Was schon da ist

Lies die Dateien selbst; hier steht, wo du anfängst.

| Ort | Was |
| --- | --- |
| `packages/host/src/host.ts` | `createHost({ appVersion, os })` mit `serve(channel)`: prüft Anfragen mit `checkRequest` aus `protocol` und beantwortet bisher nur `app.info`. `HostOptions` wächst um den Speicher und die Zugänge |
| `packages/host/src/modules.ts` | `moduleModels` und `moduleEngines`: die drei Module der Stufe in fester Reihenfolge, mit Tests (`modules.test.ts`, `sample-project.test.ts` baut das Beispielprojekt mit Befehlen auf) |
| `@platform/core/engine` | `createEngine`, `kernelCommands`, die Typen `Change`, `ChangeSet`, `Origin`, `EnginePorts`; Undo und Redo je Schritt; `preview`. Einzelheiten im Bericht von AP3 |
| `@platform/core/model` | Lesen und Schreiben der Dateien (`read-project.ts`, `write-project.ts`), Befunde, `projectViolations`, das wirksame Schema |
| `@platform/core/ports` und `06-speicher.md`, Abschnitt 7 | der Port `ProjectStore` in seiner endgültigen Form: 14 Funktionen, keine wirft; `StoreResult`, `StoreProblem`, `OpenedProject`, `ProjectEntry`, `BackupEntry` |
| `@platform/store` | `createProjectStore({ folder, format, clock })`, `currentFormat(schema, migrations?)` (das wirksame Schema kommt einmal beim Anlegen des Speichers herein), `dataFolder({ platform, env, home }, appName)` |
| `@platform/testing` | `createMemoryStore({ disk?, clock?, format?, processes? })`: der echte Speicher auf einer Platte im Arbeitsspeicher; `MemoryDisk`, `interruptDisk`, `systemError` für Schreibfehler, Abbrüche und Änderungen von außen (Vorbild: `packages/store/src/write-failures.test.ts`); `fixedProcesses`; `loadSampleProject()`, `loadBrokenProject(name)`, `brokenProjectNames`; `createStandInService` mit `hold`, `failNext`, `revealed`; `CommandBench`; `textRefs` |
| `@platform/protocol` | `methods`, `topics`, `checkRequest`, `checkServiceMessage`, `success`, `failure`, `unknownMethod`, die Formen. Die Regeln sind streng: Ein Feld zu viel lässt die ganze Nachricht scheitern |
| `apps/desktop/src/service/index.ts`, `port-channel.ts` | der Einstieg des Hintergrundprozesses: bekommt je Fenster einen Port vom Hauptprozess und ruft `host.serve`. Hier dürfen `node:*` stehen |
| `apps/desktop/src/main/service-process.ts` | startet den Hintergrundprozess und reicht Ports weiter. `apps/desktop/src/shared/connect-message.ts` (die erste Nachricht an den Dienst) darfst du ergänzen; die übrigen Dateien in `src/shared` gehören AP7a |

Aus dem Vergleich von Speicher und Ersatz-Dienst (`ap05-bericht.md`, „Vergleich mit AP6a“): `problem` und `backupProblem` tragen im Speicher zusätzliche Felder (`file`, `system`, `cause`), die das Protokoll ablehnt; 31 von 35 Probeprojekten ergeben in beiden denselben Eintrag der Liste, die übrigen vier weichen im Ersatz-Dienst ab (Zählen beschädigter Zeilen, leere Titel). Gleiche den Ersatz-Dienst dort an den echten Speicher an.

## 6. Abnahmepunkte

Die Punkte 1 bis 9 aus `docs/plan/v0.1a.md`, AP6, Teil b, wörtlich. Dazu:

- **B10.** Dieselbe Testreihe über das Protokoll läuft gegen den echten Dienst (mit dem Speicher im Arbeitsspeicher und mit dem Speicher auf echter Platte) und gegen den Ersatz-Dienst.
- **B11.** Kein Fehler des Speichers, kein `cause`, kein Pfad und keine Systemmeldung gelangen in eine Nachricht (Punkt 3 des Umfangs), auch nicht nach `structuredClone`.
- **B12.** Schlägt das Schreiben fehl, geht nichts verloren: `session.saveFailed`, weiterarbeiten, `session.save` oder der nächste eigene Versuch schreibt alles; die Platte zeigt danach den Stand des Arbeitsspeichers (Test mit einer Platte, die Schritte verweigert).
- **B13.** In einem Projekt mit beiseitegelegten Zeilen zeigt der Dienst nach jedem Befehl denselben Stand wie ein frisches Öffnen (Punkt 5 des Umfangs; als Eigenschaftstest über die beschädigten Probeprojekte und Folgen von Befehlen).
- **B14.** `app.saveDiagnostics` schreibt ein ZIP mit Protokoll und Versionen; ohne `includeProject` enthält es keinen Projektinhalt, mit `includeProject` den Ordner `.platform/` ohne `local/`; bricht der Nutzer ab, entsteht nichts.
- **B15.** `host` bindet kein `node:*`, kein Electron und kein React ein (`pnpm check`). Uhr, Zufall und Platte kommen nur über Zugänge: Ein Test fährt den Dienst mit fester Uhr und festen Kennungen zweimal und erhält dieselben Bytes.
- **B16.** Öffnen des Beispielprojekts bis zum ersten Abzug und ein Befehl samt Schreiben bleiben unter den Grenzen aus `05-teststrategie.md`, Abschnitt 6; miss es und nenne die Zahlen.

## 7. Festlegungen seit dem Plan

- `host` ohne `node:*` (L-11); was der Dienst auf die Platte schreibt, geht über `store` oder einen Zugang von `apps/desktop`.
- Die Formen der Nachrichten stehen in `packages/protocol`; `02-befehle.md`, Abschnitt 8, nennt sie. Änderst du eine Form, ändert sich beides im selben Commit, und der Test `protocol-document.test.ts` bleibt grün.
- `projects.create` bekommt `phases` und `viewTitle` von der Oberfläche; der Dienst erfindet keine Texte.
- Eine ungültige Zeit in `lastOpened` lässt der Speicher seit AP5 weg; verlass dich nicht darauf, dass sie da ist.

## 8. Erlaubte neue Abhängigkeiten

`fflate` in der Version aus `docs/architecture/07-pakete.md`, in `apps/desktop` (Einstieg des Dienstes), als Zugang für `host`. Sonst keine.

## 9. Wann du anhältst und meldest

- Die Architektur passt nicht zu dem, was du bauen sollst, oder zwei Unterlagen widersprechen sich.
- Du brauchst eine Datei außerhalb von Abschnitt 4, eine geschützte Datei oder ein weiteres Paket.
- Ein Abnahmepunkt ist so nicht erfüllbar.
- Der Port des Speichers reicht für einen Aufruf nicht.
- Ersatz-Dienst und echter Dienst lassen sich in einem Punkt nicht gleich verhalten.

## 10. Fertig

Wie in deiner Agenten-Datei beschrieben. Zusätzlich im Bericht: jede Abweichung, die du im Ersatz-Dienst behoben hast; was die Pakete der Oberfläche wissen müssen; die gemessenen Zeiten. Deine Abschlussmeldung: höchstens 15 Zeilen.

## Korrektur, Runde 1

Stand: 22.12.2026, nach dem Prüfbericht `docs/plan/v0.1a/ap06b-pruefung.md` (Urteil „bestanden mit Auflagen“: 2 „muss“, 11 „sollte“). Der Dienst hält die Architektur ein, alle Abnahmepunkte sind belegt, der volle Lauf auf `663e794` ist auf Linux, Mac und Windows grün.

**Zuerst:** Führe `origin/stufe-v0.1a` in deinen Zweig zusammen (`git merge`, kein `rebase`); dort haben sich nur Dokumente geändert. Lies den Prüfbericht ganz, auch Abschnitt 7.

**Regeln für diese Runde:** Jede Behebung beginnt mit einem Test, der die Lücke zeigt und vorher scheitert. Je Befund die kleinste Änderung. Die Nummern sind die des Prüfberichts.

| Befund | Stufe | Verlangt |
| --- | --- | --- |
| 1 | muss | Ein Test hält die 250 ms aus `06-speicher.md`, Abschnitt 3, mit der Zahl fest, nicht mit der Konstanten. Die Gegenprobe des Prüf-Agenten (5000 ms) scheitert danach |
| 2 | muss | Regel 7 in `docs/architecture/02-befehle.md`, Abschnitt 8, bekommt diesen Wortlaut (du änderst die Zeile in deinem Zweig, weil du den Abschnitt schon änderst): „7. Ereignisse, die das Modell ändern (`session.changed`, `session.reloaded`), gehen vor der Antwort auf den Aufruf hinaus. Kommt die Antwort an, ist die Kopie der Oberfläche schon nachgeführt. `session.findingsChanged` und das von selbst gesendete `session.saved` und `session.saveFailed` können danach kommen; bei `session.save` und `projects.close` kommen sie davor (festgelegt am 22.12.2026 nach AP6a, genauer gefasst nach AP6b).“ Ein Test hält genau das fest. Der Bericht nennt es unter „Abweichungen“ |
| 3 | sollte, wird behoben | Die Abfrage `session.findings` überschreibt nicht mehr, was zuletzt gemeldet wurde: Ein zweites Fenster bekommt `session.findingsChanged` auch dann, wenn ein anderes zwischen Befehl und Nachprüfung fragt |
| 4 | sollte, wird behoben | Ersatz-Dienst und echter Dienst verhalten sich gleich: (a) `projects.list` hat in beiden dieselbe, festgelegte Reihenfolge (nach `id`), und `02-befehle.md` sagt in der Zeile dazu: „Die Reihenfolge trägt keine Bedeutung; die Oberfläche ordnet selbst.“; (b) ein beschädigtes Projekt zeigt nach einem Befehl in beiden die neuen Zeilennummern und sendet `session.findingsChanged`; (c) die Suche liefert in beiden dieselben Fundstellen, auch bei Buchstaben, deren Kleinform länger ist; (d) `projects.reveal` lehnt im Ersatz-Dienst Namen wie `constructor`, `toString`, `__proto__` ab. Die gemeinsame Testreihe bekommt je einen Fall dazu |
| 5 | sollte, wird behoben | Nach einem Schreibfehler löst eine neue Änderung wieder einen Versuch aus, spätestens 250 ms nach ihr; der längere Abstand gilt nur für die selbsttätigen Wiederholungen ohne neue Änderung. Der Test, der das alte Verhalten festschreibt, wird berichtigt und im Bericht unter „Geänderte Tests“ genannt |
| 6 | sollte, wird behoben | In `packages/host/src` verbietet eine Regel in `eslint.config.mjs` für den Produktcode `Date`, `Math.random`, `crypto` und `performance`, wie im Kern. Das ist eine geschützte Datei; erlaubt ist genau diese strengere Regel (der Pull Request trägt `regeln`). Ausgabe vorher und nachher in den Bericht |
| 7 | sollte, wird behoben, soweit klein | Fachlogik steht nur einmal: Die Suche mit ihrer Rangfolge und das Zusammenstellen der Dateien eines neuen Projekts werden reine Funktionen in `packages/core/src/model` (neue Dateien, mit Tests; `index.ts` nur ergänzen), und `host` und der Ersatz-Dienst nutzen dieselbe. Für Abzug und Ereignis gilt dasselbe, wenn es ohne großen Umbau geht (ein Ort, den beide einbinden dürfen); sonst nenne im Bericht, warum nicht |
| 8 | sollte, wird behoben | Ein Test für eine Änderung von außen in einem Projekt mit beiseitegelegten Zeilen; die Gegenprobe M4d scheitert danach |
| 9 | sollte, wird behoben | Die Kennung des Systems steht nicht mehr in den Angaben der Meldung: Der Speicher gibt bei `disk-failed` `system` nur als eigenes Feld mit, nicht in `message.params` (eine Stelle in `packages/store/src/problems.ts` mit ihrem Test); `host` reicht aus `message` nur Angaben weiter, die der Text braucht. Die Protokolldatei darf die Kennung nennen |
| 10 | – | Nicht in dieser Stufe (ein Fenster). Die Leitung merkt es für die Stufe mit mehreren Fenstern vor |
| 11 | sollte, wird behoben | Zahlen ohne Rohdaten im Bericht streichen oder die Rohdaten in den Zweig legen |
| 12 | sollte, wird behoben | In `02-befehle.md`, Abschnitt 8, nachziehen: `file` bei `projects.reveal` ist jeder Dateiname direkt in `.platform/` oder in `data/`; `session.reloaded` erhöht die Revision um 1 |
| 13 | sollte, wird behoben | Die vier abgeleiteten Texte bekommen die Form aus `docs/design.md`, 15.3 („Can’t ‹Aktion›: ‹Grund›.“), und sagen, wo es etwas zu tun gibt, was der Nutzer tun kann (17.1) |

### Zusätzlich, von der Leitung

1. **`session.reloaded` nennt den Grund.** Neues Pflichtfeld `reason`: `'outside'` (Dateien wurden von außen geändert) oder `'damaged-lines'` (nach einem Befehl gilt in einem Projekt mit beiseitegelegten Zeilen das Gelesene). In `protocol`, `host` und im Ersatz-Dienst (der beide Fälle senden kann); die Zeile in `02-befehle.md`, Abschnitt 8, änderst du mit. Die Oberfläche zeigt „changed outside“ dann nur bei `'outside'` (das baut AP7b).
2. **B16 bleibt, wie es ist.** Die Dauer eines Befehls in einem großen Projekt mit beiseitegelegten Zeilen nimmt die Leitung für v0.1a hin; die Abkürzung über berührte Kennungen ist laut Prüfung nicht sicher. Miss und nenne im Bericht weiter beide Fälle. `05-teststrategie.md` trägt die Leitung nach.
3. **Datenverzeichnis:** AP7a stellt in seiner Korrekturrunde auf `dataFolder` aus `@platform/store` um, mit einer dünnen Hülle in `apps/desktop/src/main/data-folder.ts` für Tests. Ist AP7a vor dir zusammengeführt, holst du den Stufen-Zweig und nutzt diese Datei; sonst hältst du deine Fassung so klein, dass sie sich leicht ersetzen lässt.

### Bericht und Abschluss

- Kopfzeile „Runde 1“, neuer geprüfter Commit; oben ein Abschnitt „Runde 1“ mit einer Zeile je Befund und Zusatz; „Für die Nachbarn“ um die fünf Punkte aus Abschnitt 7 des Prüfberichts ergänzen.
- Fertig bist du, wenn `pnpm check`, `pnpm test`, `pnpm app:build`, `pnpm app:self-test` und `pnpm test:app` sauber sind und der volle Lauf auf deinem allerletzten Commit auf Linux, Mac und Windows grün ist. Abschlussmeldung: höchstens 12 Zeilen, mit dem letzten Commit und der Nummer des Laufs.

## Korrektur, Runde 2

Stand: 22.12.2026, nach der Nachprüfung (`docs/plan/v0.1a/ap06b-pruefung.md`, Nachtrag; Urteil „bestanden“). Dein Zweig enthält den Stufen-Zweig bis `10238e6`; inzwischen ist dort die zweite Runde von AP7a dazugekommen (`49c5886`). Vor dem Zusammenführen holst du ihn noch einmal und behebst dabei zwei kleine neue Punkte. Ein voller Lauf am Ende für alles zusammen.

1. `git merge origin/stufe-v0.1a` (kein `rebase`). Konflikte sind in den zwei Tests von `packages/ui` möglich, in denen du `reason` ergänzt hast; beide Seiten bleiben vollständig erhalten. Der Wächter-Test `tools/checks/fixed-values.test.ts` ist dort neu gefasst; fasse ihn nicht an.
2. **N1:** `readBack` in `packages/core/src/model` wirft nicht mehr; es gibt das Scheitern als Wert zurück (`04-code-aufbau.md`, Abschnitt 7), und `host` behandelt ihn wie bisher. `readBack` in `core` und `snapshotOf`, `changedEvent`, `asJson` in `packages/protocol` bekommen Tests im eigenen Paket; die Gegenproben K5 und P1 des Prüf-Agenten scheitern danach dort, nicht erst in `host`.
3. **N2:** Lädt der Dienst wegen eines Schreibens im Hintergrund neu, prüft er die Befunde gleich danach und sendet `session.findingsChanged`, wenn sie sich geändert haben, nicht erst beim nächsten Aufruf. Zuerst der Test, der vorher scheitert.

Im Bericht oben ein Abschnitt „Runde 2“. Fertig bist du, wenn `pnpm check`, `pnpm test`, `pnpm app:build`, `pnpm app:self-test` und `pnpm test:app` sauber sind und der volle Lauf auf deinem allerletzten Commit auf Linux, Mac und Windows grün ist. Abschlussmeldung: höchstens 8 Zeilen, mit dem letzten Commit und der Nummer des Laufs.
