# Prüfung AP12 Abnahme der Stufe (Teil des Bau-Agenten)

Abgelegt von der leitenden Sitzung am 23.12.2026, im Wortlaut des Prüf-Agenten (Kennung `a4a21bcc1c525899f`). Entscheidung der Leitung: Runde 1 mit M1, M2, S1 bis S4 (`ap12-auftrag.md`, „Korrektur, Runde 1“); die zwei Zeitgrenzen sind entschieden (L-49, L-50; `05-teststrategie.md`, Abschnitt 6); S5 geht nach v0.1b; S6 und S7 erledigt die Leitung (Dokumente, `docs/STATUS.md`).

| | |
| --- | --- |
| Geprüfter Commit | `0d0e7bc` im Zweig `ap/v0.1a/12-abnahme` (Code zuletzt `51a7a15`) |
| Verglichen mit | `stufe-v0.1a` bei `c56bf15` |
| Modell | Fable 5.2 (`claude-fable-5-2`); Denkstufe von mir nicht nachprüfbar |
| Arbeitsverzeichnis | `/home/user/engineering-platform/.claude/worktrees/agent-a4a21bcc1c525899f` (am Ende sauber auf `0d0e7bc`, Anwendung neu gebaut) |
| Eigene Protokolle | `/tmp/claude-0/s/369326977726/scratchpad/pruef-ap12/` |

Pfade in den Tabellen gelten ab dem Arbeitsverzeichnis.

## 1. Urteil

**Bestanden mit Auflagen.** Der Abnahme-Test baut das Beispielprojekt wirklich nur über das Fenster, vergleicht streng von der Platte, und alle meine Gegenproben an T8, T6, dem Vergleich und den zwei behobenen Fehlern wurden bemerkt. Zwei kleine Lücken halte ich für „muss“: T8 legt keine Sortierung an, und ein Fehler beim Zeichnen einer Komponente lässt keinen Test scheitern.

## 2. Abnahmepunkte

| Nr. | Urteil | Test, der es belegt | Bemerkung |
| --- | --- | --- | --- |
| 1 | erfüllt | `apps/desktop/e2e/acceptance.test.ts` | Hier auf Linux selbst gefahren: grün, 78 s. Mac und Windows nur aus den Protokollen des Laufs 51244709724 gelesen: 59,6 / 74,2 / 64,0 s, stimmt mit dem Bericht. Einschränkung: Befund M1 |
| 2 | erfüllt | `docs/plan/v0.1a/zeitgrenzen.md` | Alle Werte der Zeilen 1 bis 5 und 7 bis 10 und der Vergleichstabelle gegen die Protokolle der drei Aufträge nachgerechnet: keine Abweichung. „Dem Nutzer gemeldet“ ist Schritt der Leitung |
| 4 | Liste geliefert | Bericht, Abschnitt 6 | Stichprobe Nr. 1, 2, 6, 9, 11 stimmt; Ergänzungen in S6 |
| Z5 | erfüllt | T8 wie oben; T6 `packages/host/src/acceptance.test.ts` | Die Meldung nennt Schritt und Abweichung (Abschnitt 3) |
| Z6 | erfüllt | `packages/testing/src/compare-projects.test.ts`, 15 Gegenproben | Dazu vier eigene an T8 und zwei am Vergleich |
| Z7 | erfüllt | `zeitgrenzen.md` | Jede der zehn Zeilen hat je System einen Wert aus Lauf 51209776616 |
| Z8 | erfüllt, kleine Auflagen | `docs/plan/v0.1a/pruefliste.md` | 46 Schritte (A2 bis M5, ohne K, N, H3, D10, C11) an der gebauten Anwendung durchgegangen: alle Wörter und Folgen stimmen. Kleinigkeiten in S4 |
| Umfang 3 | teilweise | `apps/desktop/e2e/window-errors.test.ts` | Nicht gefangene Fehler und die Inhaltsrichtlinie: ja, für echte Anwendung und Schaufenster. Fehler beim Zeichnen: nein (M2) |
| Umfang 7 | erfüllt | Bericht 4.4 | (b): 253 Stellen in 13 Dateien nachgezählt; nach Angleichen von `expect.poll` und Startaufruf bleiben nur Importe und Kommas als Unterschied. Kein Test entfernt, keine Erwartung geändert. (f) offen wie berichtet (S5) |

Geschützte Dateien: der genannte `git diff` ist leer. Keine neue Abhängigkeit, keine Konfiguration geändert, keine Grenze in Code oder Dokument geändert (`graph-speed.test.ts`, `table-speed.test.ts` unberührt). Bestehende Tests außerhalb `e2e`: nur Ergänzungen.

## 3. Gegenproben

| Abnahmepunkt | Was ich verändert habe | Ergebnis |
| --- | --- | --- |
| Z5, Z6 (T8) | Im Test eine Verknüpfung „Realized by“ weggelassen | scheitert in „everything is there“: „realizes from element EL-003 to function FN-001: is missing“ |
| Z5, Z6 (T8) | Titel einer Funktion anders getippt | scheitert ebenda: „function FN-001: title is "… x" instead of …“ |
| Z5, Z6 (T8) | Stückzahl von EL-012 als 3 getippt | scheitert ebenda: „element EL-012: props.quantity is 3 instead of 2“ |
| 1 (T8, Lagen) | Nach der Aufnahme einen Kasten verschoben, Dateivergleich entfernt | scheitert in „nothing has changed“: Lage auf dem Bildschirm und gespeichertes x (312 statt 400) |
| 1 (T8, Dialog) | `dialog.tsx` vom alten Stand, Anwendung neu gebaut | T8 scheitert auf Linux in „elements in the graph, with the keys“, wie am Mac |
| Dialog | `dialog.tsx` vom alten Stand | `closing-dialog.test.ts` 3 von 3 rot; `overlays.test.tsx` 5 rot, wie berichtet |
| Beschriftung | `labels.ts` vom alten Stand | `labels.test.ts` 2 rot; `arranged-label.test.ts` 2 von 2 rot, mit 186, 191, 198, 28 und 627 bis 1.374 Bildpunkten wie im Bericht |
| Umfang 3 | Verstoß gegen die Inhaltsrichtlinie in `app-window.tsx`, neu gebaut | `table-restart.test.ts` (echte Anwendung) und `field-keys.test.ts` (Schaufenster) scheitern mit „Blocked by the content policy“ |
| Umfang 3 | `throw` beim Zeichnen in `start-page.tsx`, neu gebaut | **kein Test scheitert** (M2) |
| Z6 (Vergleich) | Status ausgelassen; Angaben der Verknüpfungen ausgelassen | „tells a status“ und „tells what a link says about its end“ scheitern |
| Z5 (T6) | `view.setNodes` nicht gesendet; Varianten nicht geschrieben | T6 scheitert mit 25 und mit 3 Unterschieden |
| Rest (d) | `end-of-work.ts` fragt auch während des Schreibens | beide neuen Tests scheitern |
| Rest (f) | In `use-editing.ts` den Teil „in derselben Zeile“ gestrichen | kein Test scheitert, alle 185 grün (bekannt, S5) |

## 4. Befunde

**M1, muss (klein): T8 legt keine Sortierung an.**
`/home/user/engineering-platform/.claude/worktrees/agent-a4a21bcc1c525899f/apps/desktop/e2e/acceptance.test.ts`, Zeilen 488 bis 533. Die Funktion `tableView` klickt auf keinen Spaltenkopf. Das erwartete `sort: [{ field: 'key', dir: 'asc' }]` (Zeile 531) ist die Voreinstellung jeder Tabelle (`packages/ui/src/table/object-table.tsx`, Zeilen 37 und 79). `05-teststrategie.md`, Abschnitt 5, und der Auftrag, Umfang 1, verlangen „Sortierung angelegt und verglichen“. Der Bericht (4.2) sagt, der Test lege sie „mit einer Sortierung an“; das stimmt so nicht. Behebung: einmal auf „Priority“ klicken und `[{ field: 'props.priority', dir: 'asc' }]` erwarten; `look()` liest `aria-sort` schon. Das Risiko für die Anwendung ist klein, weil `table-restart.test.ts` das Sortieren über den Neustart prüft.

**M2, muss nach der Regel für grüne Gegenproben: Ein Fehler beim Zeichnen fällt keinem Test auf.**
`/home/user/engineering-platform/.claude/worktrees/agent-a4a21bcc1c525899f/apps/desktop/e2e/launch.ts`, Zeilen 37 bis 64, hört nur auf `pageerror` und auf Konsolenzeilen mit „Content Security Policy“. Wirft eine Komponente beim Zeichnen, fängt das die `ErrorBoundary` (`packages/ui/src/window/unexpected-error.tsx`, Zeilen 53 bis 66). Der Nutzer sieht dann denselben Dialog „Something went wrong“ wie bei einem nicht gefangenen Fehler, aber es gibt kein `pageerror`. Beleg: mit `throw` in `StartPage` zeigt das Fenster den Dialog, die Startseite ist leer, `takeMistakes()` gibt `[]`, und `window-errors.test.ts` besteht mit 2 von 2. Nach dem Wortlaut des Auftrags („nicht gefangener Fehler“) ist Umfang 3 erfüllt; die Leitung entscheidet, ob das ein „muss“ bleibt. Behebung: in `launch.ts` nach jedem Test auch prüfen, ob dieser Dialog erschienen ist, oder die Fehlerzeile von React mitnehmen; dazu ein dritter Fall in `window-errors.test.ts`.

**S1, sollte: Die Zeilen 1 bis 5 der Zeitgrenzen prüft kein Test.**
`apps/desktop/e2e/service-speed.test.ts`, Zeilen 118 f. und 221 f., druckt nur. Frühere Pakete verweisen auf AP12 („the limits are checked in AP12“: `packages/store/src/measure.test.ts`, Zeile 4; `packages/testing/src/measure-core.ts`, Zeile 2). `zeitgrenzen.md` sagt das offen. Sobald die Leitung über die zwei Grenzen entschieden hat, sollte der Test den Median gegen die Grenze halten; sonst fällt eine Verschlechterung nicht auf.

**S2, sollte: Zahlen ohne Rohdaten im Zweig.**
- `zeitgrenzen.md`, Zeile 63: 1,3 / 2,7 / 7,1 / 12,3 ms im Kern.
- `zeitgrenzen.md`, Zeile 65: „rund 7“ unter Windows ist gerechnet, nicht gemessen.
- `ap12-bericht.md`, Zeilen 125 bis 131: Bildzeiten vorher und nachher.
- `ap12-bericht.md`, Zeilen 141, 142, 150: „5 bis 19 ms“, „6 von 6“, „0 von 4“, „224 ms“, „16 von 20“.
- `ap12-bericht.md`, Zeile 78: 97 bis 99 s unter Last.

Die Abstände der Beschriftung (Zeilen 110 bis 119) habe ich dagegen selbst nachgestellt.

**S3, sollte: Zeile 4 der Zeitgrenzen, erster Wert unter Windows.**
Auftrag 158173237687, Protokollzeile 2097: der erste von neun Werten ist 424 ms, die Grenze 300. Beim Öffnen eines Projekts bekommt der Nutzer genau diesen ersten Wert. Im späteren Lauf waren es 116 als erster und 210 als größter Wert. Das Dokument schreibt „Median gehalten“ und nennt es im Hinweis 1; im Ergebnis-Satz („acht halten“) fehlt der Vorbehalt.

**S4, sollte: Prüfliste, Kleinigkeiten.**
- C11 nennt „EL-002 Mainboard“. Nach C9 („Arrange“) steht im Kopf des Rahmens „EL-002 Main…“ (Bild `/tmp/claude-0/s/369326977726/scratchpad/pruef-ap12/liste/11-C9.png`).
- J1 und J3 erwähnen die Wahl „Delete the child elements too“ / „Keep the child elements“ nicht, die im Dialog steht.
- Kein Schritt legt eine Funktion an („Functions“ ist ein Typ der Stufe).
- Teil G heißt „Suchen und Befehle“, führt aber keinen Befehl aus der Palette aus; das kommt erst in P8 und P11.
- Tasten für Mac und Windows stimmen mit `docs/design.md`, 14.4. Alle Punkte aus `docs/STATUS.md`, „Was offen bleibt“, mit dem Vermerk „Prüfliste“ stehen in Teil P.

**S5, sollte: Rest (f).**
`packages/ui/src/inspector/use-editing.ts`, Zeilen 84 f.: Der Teil `row.current?.contains(activeElement) === false` ist durch keinen Test belegt, wie der Bericht sagt. Ob er toter Code ist, zeigen die Tests nicht. In v0.1b streichen oder mit einem Fall belegen.

**S6, sollte: Liste der Abweichungen ergänzen.**
1. `05-teststrategie.md`, Abschnitt 2, T10 „Messwerte gegen feste Grenzen“: Für die Zeilen 1 bis 5 gibt es nur gedruckte Werte (S1).
2. Nr. 2 genauer fassen: Es gibt keinen nachgeführten Index, aber einen Zwischenspeicher je Objekt (`packages/core/src/model/search.ts`, Zeile 31).
3. Abschnitt 6, „150 sichtbare Kästen“: Gemessen sind 141 (Protokoll: `150 of 5,000 … "boxes":141`; Test aus AP10).
4. Abschnitt 5, Schritt 4: T8 vergleicht nach dem Neustart, was auf der Platte steht. Im Fenster selbst prüft er danach nur die Tabelle der Anforderungen und drei Kästen (`acceptance.test.ts`, Zeilen 536 bis 567). Das Laden im Dienst belegt T6.

**S7, sollte: offene Punkte aus dem Bericht in `docs/STATUS.md` aufnehmen.**
Die Punkte aus 5.2 und 5.3 stehen bisher nur im Bericht. Die zwei Zeilen „AP12 sammelt“ aus STATUS (Tooltip per Tastatur; Name eines Knotenpunkts) nennt der Bericht nicht; sie standen auch nicht im Auftrag.

## 5. Einschätzungen, nach denen die Leitung gefragt hat

**Beschriftung (`labels.ts`).**
- Die Ursache stimmt: Die alte Abfrage lief nach einer Änderung noch einmal mit dem alten Verlauf, und diese Antwort blieb je Linie gespeichert.
- Die Behebung ist eng (13 Zeilen); `placeLabel` und damit die Regeln aus L-39 sind unverändert.
- Der Speicher wächst nicht: `createLabels` entsteht mit jedem neuen Verlauf neu (`editor.ts`, Zeilen 325 bis 328), ein Stand hält höchstens zwei Einträge je Linie, und der Vorgänger wird nur als eine Karte weitergegeben. Das habe ich gelesen, nicht gemessen.

**Dialog (`dialog.tsx`).**
- Ich habe alle zehn Stellen angesehen (`graph-header.tsx`, `projects/dialogs.tsx` sechsmal, `unexpected-error.tsx`, `delete-selection.tsx`, `view-bar.tsx`). Die Änderung ist für jede richtig.
- „Close without saving?“ ist unberührt: Ob gefragt wird, liest `projects.ts`, Zeile 229, aus dem eigenen Zustand, nicht aus `openDialogs`.
- Solange ein Dialog offen ist, zählt er; der Test mit zwei Dialogen belegt es.
- Ich habe keinen Fall gefunden, in dem der Fokus jetzt verloren geht, wo er vorher zurückkam. Ist das Ziel verschwunden oder war es `body`, fällt er wie bisher nach dem Ausblenden auf `body`.
- Der Wechsel von einem Projekt-Dialog zum nächsten ist besser als vorher: Früher konnte der alte Dialog dem neuen den Fokus nachträglich wegnehmen.
- Die zwei offenen Punkte stimmen. Radix vergleicht wirklich mit `includes`, und die Bewegungen heißen `appear` und `disappear` (`packages/ui/src/styles/base.css`, Zeilen 59 und 64). Beides wiegt leicht: Ein `Esc` in 220 ms geht verloren; sehr schnell geschlossene Flächen blenden nicht aus. Es jetzt nicht zu ändern, halte ich für richtig, weil es sichtbar wäre.
- Nicht geprüft: Während des Ausblendens bleibt der Rest des Fensters für Vorleseprogramme noch verborgen, obwohl der Fokus schon dort steht.

**Zeitgrenzen, meine Empfehlung.**
- Befehl an großer Ansicht: Vorschlag annehmen (10 ms bis 1.000 gespeicherte Lagen, darüber 50). Der größte gemessene Wert ist 35,0. Vorher sollte `service-speed.test.ts` einmal bei 1.000 Lagen messen, weil die „rund 7“ nur gerechnet sind. Die Werte sind je der erste Befehl nach frischem Öffnen, also eher zu hoch. Die Ursache im Kern habe ich nicht am Code nachgelesen.
- Schreiben unter Windows: 200 annehmen und in v0.1b das gleichzeitige Schreiben versuchen. Die Werte schwanken je zugeteiltem Rechner (113 und 134 gegen 76 und 88); eine geprüfte Grenze von 100 würde Läufe zufällig rot machen.

**„Beobachtet, nicht behoben“ (5.3).**
- Punkt 1 wiegt am schwersten: Nach der Leertaste im Graph können „Delete“ und „Link to“ ein Objekt treffen, das der Nutzer nicht sieht. Die Prüfliste wählt überall mit der Maus, dort tritt es nicht auf. Empfehlung: in STATUS aufnehmen und früh in v0.1b beheben.
- Punkt 2 ist gering.
- Für die Abnahme durch den Nutzer ist keiner von beiden ein Hindernis.

**Diagnose in der Meldung (`describeWindow`).**
Sie schreibt Kürzel, Namen von Klassen und Tasten außerhalb von Feldern, keine Pfade und nichts Getipptes aus Feldern. Die Unterschiede in der Meldung nennen Titel aus dem Beispielprojekt, das öffentlich ist.

**Ehrlichkeit von T8.**
Keine festen Pausen. Kein Aufruf des Dienstes, kein Schreiben in Dateien. Beendet wird über `app.quit()` im Hauptprozess. Kästen bekommen den Fokus über `focus()` statt über `Tab`; das ist eine kleine Abkürzung, kein Zugang zum Modell. Das Warten auf den ganz erschienenen Dialog ist nötig, weil ein früher geschlossener Dialog sofort verschwindet und der Fehler dann vom Tempo des Rechners abhing.

## 6. Was ich nicht geprüft habe, und warum

- **`pnpm check`, `pnpm test` und `pnpm test:app` als Ganzes:** auf Anweisung der Leitung nicht wiederholt. Gefahren habe ich einzeln: T8 (mehrfach), `closing-dialog`, `arranged-label`, `window-errors`, `table-restart`, `field-keys`, T6, `compare-projects.test.ts`, `end-of-work.test.ts`, `boundaries.test.ts`, `object-table.test.tsx`, `labels.test.ts`, `overlays.test.tsx` und den Ordner `inspector`. Die Importgrenzen habe ich nur an den Importzeilen der neuen Dateien gelesen.
- **Mac und Windows:** nur aus den Protokollen der Läufe 51209776616 und 51244709724. Die Zahlen der Tests dort stimmen mit dem Bericht (5.086/370, 5.080/376, 5.080/370). Den Lauf 51249965902 auf `0d0e7bc` habe ich nicht angesehen.
- **Prüfliste:** K (Farbschema über das Menü), N (Diagnosedatei), H3, D10, C11, Teil O und Teil P nicht durchgegangen. Die Aussage in P2 („Link to“, „Part of“, „None“) ist nicht nachgeprüft. Die Zeitangabe ist nicht prüfbar.
- **Abweichungen Nr. 3, 4, 5, 7, 8, 10, 12** und ein eigener vollständiger Abgleich von `docs/architecture/` mit dem Code.
- **Bildzeiten vorher und nachher** (Bericht 5.1) nicht nachgemessen; der Rechner war wegen der Eingangskontrolle nicht ruhig (Last zeitweise 3 bis 4).
- **Eine eigene Beobachtung, nicht weiter verfolgt:** Tippt ein Skript sofort nach dem Menüpunkt „New interface“, geht der erste Buchstabe verloren (aus „I2S audio“ wurde „2S audio“, Bild `/tmp/claude-0/s/369326977726/scratchpad/pruef-ap12/liste/` vom ersten Durchgang überschrieben, im Protokoll `liste.log` nicht mehr enthalten). Ein Mensch ist dafür zu langsam; es ist dieselbe Art Lücke wie in 5.2.

---

# Nachtrag zur Prüfung AP12, Nachprüfung der Runde 1

Abgelegt von der leitenden Sitzung am 23.12.2026, im Wortlaut des Prüf-Agenten (insgesamt 397.072 Tokens). Entscheidung der Leitung: zusammenführen, sobald der letzte Stand des Zweigs auf allen drei Systemen grün ist. Die vier Kleinigkeiten in den Dokumenten hat die Leitung am selben Tag berichtigt.

| | |
| --- | --- |
| Geprüfter Commit | `e1620b8` im Zweig `ap/v0.1a/12-abnahme`; Teil B: `stufe-v0.1a` bei `f970bba` |
| Modell | Fable 5.2 (`claude-fable-5-2`) |
| Protokolle | `/tmp/claude-0/s/369326977726/scratchpad/pruef-ap12/` (Dateien `r1-*.log`, Ordner `liste2/`, `logs/`) |

## 1. Urteil

**Bestanden.** M1, M2 und S1 bis S4 sind behoben; jede meiner Gegenproben wird jetzt bemerkt. Die nachgetragenen Dokumente stimmen mit dem Code überein; es bleiben vier Kleinigkeiten ohne Gewicht für das Zusammenführen (Abschnitt 4). Offen ist nur der Mac auf `e1620b8`: Der Auftrag 158346802315 wurde abgebrochen, bevor er lief.

## 2. Teil A, je Befund

| Befund | Stand | Beleg |
| --- | --- | --- |
| M1 | behoben | T8 klickt auf „Priority“ und prüft nach dem Neustart Platte und `aria-sort`. T8 hier grün (76 s). Gegenprobe ohne den Klick: scheitert in „a view of a table“, erwartet `props.priority`, gefunden `key` |
| M2 | behoben | Gegenprobe wie in Runde 0 (`throw` beim Zeichnen in `start-page.tsx`, neu gebaut): `window-errors`, `table-restart`, `service.test` und `projects-service` scheitern mit „An error in the console: … Thrown while drawing“. Der dritte Fall in `window-errors.test.ts` scheitert mit dem alten `launch.ts` |
| S1 | behoben | Zahlen im Test gleich dem Dokument: 1.000 / 10 / 50 / 100, Windows 200 / 50 / 300, Median. `process.platform === 'win32'` ist richtig. Gegenprobe mit vier gesenkten Grenzen: alle fünf Tests scheitern, darunter die halbierte Grenze von 50 auf 25 (hier 33,8 ms) |
| S2 | behoben | `ap12-messwerte.md` hat die Rohdaten. Drei Zeilen gegen die Protokolle von GitHub verglichen: gleich. Die Zahlen aus dem Kern und zum Dialog stammen aus Wegwerf-Skripten, die nicht im Zweig liegen; das steht dabei |
| S3 | behoben | Vorbehalt zu Zeile 4 und Verweis auf L-49 und L-50 stehen in `zeitgrenzen.md`, Abschnitte 1 und 2 |
| S4 | behoben | C11, D11, E1, G4 und L5 an der gebauten Anwendung durchgegangen: stimmen (Bilder in `liste2/`). J1 und J3 stimmen mit dem Dialog aus Runde 0 |
| Tests, geschützte Dateien | sauber | `git diff 0d0e7bc e1620b8 -- apps packages`: nur die fünf genannten Dateien, alle strenger als vorher. Gegen `d47da8c` ist unter `docs/architecture/`, `docs/design.md`, `CLAUDE.md`, `tools/`, `.github/` und in der Konfiguration nichts geändert |

**Zu den Fragen bei M2.**
- „Jede Fehlerzeile der Konsole“ halte ich nicht für zu weit. Die Tests am Schaufenster verlangen seit Langem, dass die Konsole ganz leer bleibt (`complaints`), auf allen drei Systemen. Der Lauf 51262222103 ist damit auf Linux und Windows grün. Für den Mac fehlt der Beleg noch.
- Zu eng ist es auch nicht: Was die Anwendung fängt und nicht in die Konsole schreibt, zeigt sie in einer Meldung; das ist kein Fehler der Anwendung.
- `app.test.ts` nimmt nur Zeilen mit „load local resource: file:///etc“ heraus. Das ist genau die Meldung zu dem `window.open('file:///etc/hosts')`, das der Test selbst auslöst. Seine Erwartungen sind unverändert.

**Zur Messung bei 1.000 Lagen.** Sie ist ehrlich: Die Ansicht hat genau 1.000 gespeicherte Lagen, der Test prüft das nach den Befehlen noch einmal, und der verschobene Kasten gehört zu diesen 1.000. Bei genau 1.000 gelten 10 ms, erst darüber 50. Die große Ansicht hat 3.398 Lagen; das habe ich nachgezählt.

## 3. Teil B, Dokumente gegen den Code

| Stelle | Urteil |
| --- | --- |
| `01-datenschema.md`, Abschnitt 10 (Zeile 456) | stimmt. Schlüssel und Inhalt gegen `state/session.ts:103`, `state/frame-state.ts:8-27`, `graph/graph-page.tsx:53,73-80`, `table/use-table-view.ts:59`, `inspector/memory.ts:18-19` geprüft; Dateiname ist Schlüssel plus `.json` (`packages/store/src/project-store.ts:343-347`) |
| `02-befehle.md`, Abschnitt 3, Punkt 6 (Zeile 79) | stimmt |
| `02-befehle.md`, Abschnitt 5 (Zeile 140) | stimmt (`packages/core/src/model/search.ts:31`; 5 bis 9 ms sind die Mediane 5,0 bis 9,3). Dazu Kleinigkeit 1 |
| `03-module.md`, Abschnitt 3, Skizze (Zeilen 118 bis 127) | stimmt mit `packages/extension-api/src/ui/index.ts`. Dazu Kleinigkeit 2 |
| `03-module.md`, Abschnitt 4 (Zeile 158) | stimmt (`packages/ui/src/palette`; `search.ts:52` ruft `session.search`) |
| `04-code-aufbau.md` (Zeile 158), `CLAUDE.md` (Zeile 134) | stimmt |
| `05-teststrategie.md`, T8 und T10 (Zeilen 26, 28), Abschnitt 7 (157 bis 160) | stimmt (`checks.yml`: Etikett `voll` für drei Systeme, `app:build` und `test:app`; `test-build.yml`: nur `macos-15` und `windows-2025`, misst nichts) |
| `05-teststrategie.md`, Migrationen (Zeile 61) | stimmt (`packages/testing/src/sample-migration.ts` ist da, der Ordner `fixtures/migrations` nicht) |
| `05-teststrategie.md`, Abschnitt 5, Schritt 4 und Zeile „Tabellen-Ansicht“ (104, 113) | stimmt, seit M1 behoben ist |
| `05-teststrategie.md`, Abschnitt 6 | stimmt in Grenzen und Zahlen (3.398, 20,5 / 23,7 / 30,9, 141, 424). Dazu Kleinigkeit 3 |
| `06-speicher.md`, Abschnitt 1 (Zeilen 24, 31, 34) | stimmt (`apps/desktop/src/service/log-file.ts:7-11`: fünf Dateien, `service.log` und `service.1.log` bis `service.4.log`). Dazu Kleinigkeit 4 |
| `07-pakete.md` (Zeilen 45, 67, 104) | stimmt: Weder `minisearch` noch `ulid` steht in einer `package.json`; `apps/desktop/src/service/ids.ts` ist die eigene Fassung |

Alle 16 Abweichungen (zwölf aus dem Bericht, vier aus S6) sind nachgetragen. `ui.json` und „vor jeder Testversion“ stehen nur noch in den Vermerken der Berichtigung und beim Bau der Testversion; „Suchindex“ kommt nicht mehr vor.

## 4. Neu

Vier Kleinigkeiten in den Dokumenten, alle „sollte“:

1. `docs/architecture/README.md`, Zeile 42, sagt weiter: „Undo, Speichern, Suche und Oberfläche hängen am Änderungssatz.“ Für die Suche gilt das in v0.1a nicht mehr.
2. `docs/architecture/03-module.md`, Zeile 144, zitiert den Kommentar der Skizze noch im alten Wortlaut („oben: für Befehlspalette und Kontextmenü“). Die Skizze sagt jetzt „späteren Stufen vorbehalten“.
3. `docs/architecture/05-teststrategie.md`, Abschnitt 6, „gemessen 76 bis 138 ms“ mischt Mediane (76 bis 134) mit einem größten Einzelwert (138).
4. `docs/architecture/06-speicher.md`, Zeile 31, nennt nur `packages/store/src/data-folder.ts`. Verlegt wird der Ort über das Startargument `--user-data-dir` (`apps/desktop/src/main/data-folder.ts`, Zeile 15); das kann jeder benutzen, nicht nur ein Test. Außerdem nennt `docs/architecture/08-klaerungen.md`, Zeile 196, die Warnung bei 150 Zeichen weiter ohne „ab v0.1b“.

Zwei Beobachtungen, keine Befunde:

- **Abstand zur Grenze bei 1.000 Lagen.** Lauf 51262222103: Linux 6,8 ms (größter Wert 8,1), Windows 6,4 (6,7), Grenze 10. Auf meinem Rechner unter Last waren es 8,4. Der Abstand ist rund ein Drittel. Die Rechner von GitHub schwankten bei anderen Zeilen stärker: Schreiben auf Linux 42 und 69 ms, unter Windows 76 und 134. Ein zufällig roter Lauf an dieser Zeile ist also möglich, bisher aber nicht vorgekommen. Der Wert vom Mac fehlt.
- **Lauf 51262222103 auf `e1620b8`.** Linux grün (5.086 und 372 Tests, T8 67,2 s), Windows grün (5.080 und 372, T8 64,2 s). Unter Windows war ein Einzelwert des Abzugs 304 ms, der Median 62,8.

## 5. Nicht geprüft

- **Mac auf `e1620b8`:** kein Lauf vorhanden. Das betrifft die neue Regel für Fehlerzeilen der Konsole und die Zeile bei 1.000 Lagen.
- **Volle Läufe** (`pnpm check`, `pnpm test`, `pnpm test:app`): auf Anweisung nicht wiederholt. Einzeln gefahren: `acceptance`, `service-speed`, `window-errors`, `app.test`, dazu die Gegenproben.
- **Prüfliste:** nur die neuen und geänderten Schritte.
- **Konzept-Dokument:** nicht gegen die Änderungen gelesen; verglichen habe ich `docs/architecture/`, `CLAUDE.md`, `docs/arbeitsweise/`, `docs/testversionen.md` und `docs/design.md`.
- **`ap12-messwerte.md`:** stichprobenweise, nicht Zeile für Zeile.

Das Arbeitsverzeichnis `/home/user/engineering-platform/.claude/worktrees/agent-a4a21bcc1c525899f` steht sauber auf `e1620b8`, die Anwendung ist vom unveränderten Stand neu gebaut.

---

# Nachtrag 2 zur Prüfung AP12, Nachprüfung der Runde 2

Abgelegt von der leitenden Sitzung am 23.12.2026, im Wortlaut des Prüf-Agenten. Entscheidung der Leitung: Die Kritik an L-52 trifft zu. Teil (b) bleibt, ergänzt um das grobe Netz (über dem Doppelten der Grenze scheitert der Test überall); Teil (a) wird enger gefasst: 15 statt 20 ms je 1.000 Lagen (L-53). T8 wird im Helfer berichtigt (Weg 1); die Behebung in der Anwendung kommt in v0.1b mit einem Test zuerst.

Geprüft: `bb02fce` im Zweig `ap/v0.1a/12-abnahme` gegen `stufe-v0.1a` bei `31faff7`. Modell: Fable 5.2 (`claude-fable-5-2`). Protokolle: `/tmp/claude-0/s/369326977726/scratchpad/pruef-ap12/` (`r2-*.log`, `logs/`).

## Urteil

**Die Runde 2 selbst: bestanden. Neu ein „muss“ außerhalb der Runde: T8 ist vom Tempo des Rechners abhängig.** Der rote Linux-Auftrag 158481521753 kommt nicht aus der Runde 2, sondern aus dem bekannten offenen Punkt „`Esc` wird 220 ms lang vom ausblendenden Dialog abgefangen“. Ich habe ihn hier nachgestellt.

## Neu, muss: T8 scheitert, wenn der Rechner schnell genug ist

- **Was geschah:** Nach „Create project“ blendet der Dialog 220 ms aus. T8 wählt in dieser Zeit EL-001, legt mit `Ctrl+N` EL-002 an (der neue Kasten ist dann ausgewählt) und drückt `Esc`. Der ausblendende Dialog fängt dieses `Esc` und das nächste ab, die Auswahl bleibt. Die Leertaste auf EL-002 wählt den Kasten deshalb ab statt aus, und T8 wartet vergeblich auf den Inspector.
- **Beleg bei GitHub:** Meldung des Auftrags: `542 keydown Escape … (1 selected, 1 dialogs)`, `547 keydown Escape …`, `551 keydown Space …`, `558 now 0 selected`, beide `Escape was taken`, danach „Once more, the space bar selects it“. Der erste Durchgang dauerte dort rund 95 ms.
- **Beleg hier:** Ein Wegwerf-Test mit derselben Tastenfolge direkt nach „Create project“ zeigte beim üblichen Ausblenden: nach dem neuen Kasten `selected ["EL-002"]`, nach `Esc` weiter `["EL-002"]`, nach `Esc` und Leertaste `[]`, solange `fading dialogs 1` (`r2-esc.log`).
- **Stelle:** `apps/desktop/e2e/acceptance.test.ts`, `createProject` (Zeilen 129 bis 137) und `elementsInTheGraph`; Ursache in `packages/ui/src/components/dialog.tsx` zusammen mit `packages/ui/src/graph/use-graph-keys.ts`, Zeilen 48 f. (ein abgefangenes `Esc` gilt als vergeben).
- **Behebung, zwei Wege:** (1) Im Test nach „Create project“ warten, bis der Dialog aus der Seite ist. Das ist ehrlich, weil kein Mensch in 220 ms `Esc` drückt, lässt den Fehler der Anwendung aber stehen. (2) In der Anwendung: Ein beantworteter Dialog nimmt kein `Esc` mehr. Der Bau-Agent hält das im Baustein für nicht sauber lösbar; ich habe es nicht versucht. Ich empfehle (1) jetzt und (2) mit einem Test zuerst in v0.1b.
- **Berichtigung an mir:** In Runde 0 habe ich diesen Punkt als „wiegt leicht“ eingestuft. Für die Stabilität von T8 war das falsch.

## Die fünf Punkte

1. **Grenzen stimmen mit dem Dokument.** `time-limits.ts`: 1.000 / 100, Windows 200 / 50 / 300; Befehl 10 bis 500 Lagen, darüber `20 * Lagen / 1000`. Bei 500 gilt 10, bei 501 gilt 10,02, bei 3.398 gilt 67,96. Der Test misst bei genau 500 Lagen und prüft die Zahl nach den Befehlen noch einmal.
2. **Der Prüfweg arbeitet.**
   - `GITHUB_ACTIONS` ist die richtige Erkennung: GitHub setzt es in jedem Schritt auf jedem System auf `true`.
   - Im Lauf 51302703728 steht auf Linux und Windows je fünfmal „one over it fails here“. Der Mac lief noch.
   - `time-limits.test.ts` zeigt beide Wege. Ohne das Scheitern bei GitHub werden zwei seiner Tests rot; scheitert er überall, wird einer rot.
   - Eigene Gegenprobe mit halbierter Schreibgrenze (50): ohne die Variable besteht `service-speed` und nennt vier Zeilen mit `!!! OVER THE LIMIT`; mit `GITHUB_ACTIONS=true` scheitern vier Tests.
   - Rest an Risiko: Fällt die Variable einmal weg, zeigt das nur die gedruckte Zeile, kein Test.
3. **Die Entscheidung L-52 ist vertretbar, aber großzügiger als nötig.**
   - Teil (b), nur bei GitHub scheitern, halte ich für richtig: Die Grenzen sind für diese Rechner gemessen, und vor jedem Zusammenführen müssen dort alle drei Systeme grün sein. Der Preis: Ein örtlicher Lauf und der Prüfstand halten eine Verschlechterung nicht mehr auf.
   - Teil (a) war für die Läufe bei GitHub nicht nötig: Die große Ansicht darf jetzt 68 statt 50 ms brauchen, obwohl der höchste Median dort 31,0 war und selbst der langsame Rechner der Sitzung mit 43,1 unter 50 blieb.
   - 20 ms je 1.000 Lagen sind das 2,2- bis 3,6-Fache der Messwerte (500 Lagen: 2,8 und 3,6 gegen 10; 3.398 Lagen: 21,2 und 31,0 gegen 68). Eine Verschlechterung auf das Doppelte fällt also nicht mehr auf.
   - Es ist der dritte Wert für dieselbe Zeile an einem Tag (10, 50, 68), jedes Mal nach einem roten Test. Das ist keine abgeschaltete Regel, und es steht offen mit Grund im Dokument. Dem Nutzer würde ich es bei der Übergabe trotzdem genau so sagen.
   - Was ich stattdessen täte: (b) behalten und örtlich ein grobes Netz dazu (über dem Doppelten der Grenze scheitert der Test überall). In v0.1b die festen Zahlen durch ein Maß ersetzen, das im selben Lauf an einer Vergleichsmessung geeicht wird; dann kann der Test wieder auf jedem Rechner scheitern.
   - Die Zahlen im Abschnitt 6 stimmen: 68; 6 bis 10 ms je 1.000 Lagen; 5,9 bis 6,8 und 10,3; 42 bis 69; 76 bis 134 und 138; 424, 304 und 460 (alle in den Protokollen gefunden). Eine Kleinigkeit: „Mediane von 62 bis 91 ms“ beim Abzug; im Linux-Auftrag 158346802888 war der Median 93,3.
4. **Sonst ist nichts gelockert.** `git diff 31faff7 bb02fce -- apps packages` zeigt nur die drei genannten Dateien; `table-speed.test.ts` und `graph-speed.test.ts` sind unverändert. Geschützte Dateien und `docs/architecture/` hat der Bau-Agent nicht berührt.
5. **Neu:** der Befund oben. Dazu Werte bei 500 Lagen im Lauf 51302703728: Linux 2,8 ms (größter Wert 3,2), Windows 3,6 (3,7); große Ansicht 21,2 und 31,0. Auf meinem Rechner unter Last: 5,2 und 38,6; das Schreiben lag mit 101 bis 105 ms über der Grenze und wurde nur genannt.

## Nicht geprüft

- **Mac im Lauf 51302703728:** lief noch.
- **Volle Läufe:** auf Anweisung nicht wiederholt. Gefahren: `time-limits`, `service-speed` (dreimal), zwei Fassungen von T8.
- **Ob T8 mit dem Warten aus Weg (1) wirklich stabil ist:** Mein Versuch dazu war nicht aussagekräftig, weil der Dialog in dieser Fassung gar nicht ausblendete.
- **`docs/STATUS.md`:** Der Punkt mit `Esc` steht dort schon (Zeile 439 im Stufen-Zweig); die Folge für T8 fehlt.

Das Arbeitsverzeichnis `/home/user/engineering-platform/.claude/worktrees/agent-a4a21bcc1c525899f` steht sauber auf `bb02fce`.

---

# Nachtrag 3 zur Prüfung AP12, letzte Nachprüfung

Abgelegt von der leitenden Sitzung am 23.12.2026, im Wortlaut des Prüf-Agenten (insgesamt 450.585 Tokens nach Nachtrag 2). Entscheidung der Leitung: zusammenführen, sobald der Lauf auf `b2515d6` auf allen drei Systemen grün ist. Die Delle zwischen 501 und 666 Lagen: Das Dokument sagt jetzt „mindestens 10 ms“; die eine Zeile im Test (`Math.max`) ist als kleiner Rest vorgemerkt, sie hat heute keine Folge. Was T8 seit dem berichtigten Helfer weniger zeigt, steht in `ap12-leitung.md`.

Geprüft: `b2515d6` im Zweig `ap/v0.1a/12-abnahme` gegen `bb02fce`; Dokument im Zweig `stufe-v0.1a` bei `82dfada`. Modell: Fable 5.2 (`claude-fable-5-2`). Protokolle: `/tmp/claude-0/s/369326977726/scratchpad/pruef-ap12/` (`r3-*.log`, `logs/`).

## Urteil

**Bestanden.** Der Befund aus Nachtrag 2 ist behoben, die Grenzen stimmen mit dem Dokument, und nichts sonst ist gelockert. Eine Kleinigkeit ist neu (Punkt 5). Der Lauf 51314707955 auf `b2515d6` lief noch, als ich abschloss; ich habe ihn nicht gesehen.

## Die fünf Punkte

1. **T8 hängt nicht mehr vom Tempo ab, und bleibt ehrlich.**
   - Nachgestellt mit einem Ausblenden von 3 Sekunden für jeden Dialog, also so, als wäre der Rechner beliebig schnell: Der alte Helfer scheitert in „elements in the graph, with the keys“ wie im Auftrag 158481521753. Der neue besteht 2 von 2, das unveränderte T8 ebenfalls 2 von 2 (69 und 74 s). Die 60 von 60 des Bau-Agenten habe ich nicht wiederholt.
   - Keine feste Pause: Das Warten von höchstens 500 ms in `escape` endet, sobald die Wirkung da ist. Kein Zugang am Fenster vorbei; der Vergleich ist unverändert.
   - Die drei weiteren Stellen sind richtig berichtigt, dazu `Enter` in Auswahllisten nur noch bei mehreren Werten. Eine vierte Stelle von Gewicht habe ich nicht gefunden. `selectRows` mit einem einzigen Kürzel wartet nicht auf den Inspector; das ist harmlos, weil der Klick die Auswahl sofort setzt.
   - **Was T8 jetzt weniger zeigt:** `escape` drückt `Esc` so oft, bis die Wirkung da ist. Ein erstes verlorenes `Esc` fällt in T8 deshalb nirgends mehr auf, auch nicht bei „Columns“ oder einer neuen Tabellenzeile. `selectBox` drückt außerdem keine Taste, wenn der Kasten schon ausgewählt ist. Das ist so gewollt und steht im Kommentar; es gehört in den Bericht als bewusste Grenze.
2. **`closing-dialog.test.ts` reicht für die verlorenen Tasten, nicht für `Esc`.**
   - Test und `dialog.tsx` sind seit `0d0e7bc` unverändert. Mit dem alten `dialog.tsx` scheiterten dort 3 von 3 (Runde 0). Der Test verlängert das Ausblenden selbst auf 3 Sekunden und hängt so nicht vom Tempo ab.
   - Er deckt Leertaste, Löschtaste und `⌘K` nach einem Dialog ab. Das abgefangene `Esc` während des Ausblendens prüft kein Test; es ist der bekannte offene Punkt und nicht behoben.
3. **`time-limits.ts` stimmt mit dem Dokument.** 15 ms je 1.000 Lagen über 500 (bei 3.398 sind es 50,97, im Dokument 51); bei GitHub scheitert der Test an der Grenze, sonst erst über dem Doppelten. Genau das Doppelte wird nur genannt. `time-limits.test.ts` zeigt die drei Fälle. Gegenproben: ohne Netz wird ein Test rot, mit dem Netz schon an der Grenze drei, mit 20 statt 15 einer.
4. **`zeitgrenzen.md` stimmt mit den Protokollen des Laufs 51302703728.** 500 Lagen: Linux 2,8 (3,2), Mac 2,3 (4,0), Windows 3,6 (3,7). Große Ansicht: 21,2 (25,2), 20,1 (37,9), 31,0 (33,9). Die endgültige Fassung und die drei Fassungen des Tages stehen dort.
5. **Nichts sonst gelockert; eine Kleinigkeit neu.**
   - `git diff bb02fce b2515d6 -- apps packages` zeigt nur die vier genannten Dateien. Geschützte Dateien und `docs/architecture/` hat der Bau-Agent nicht berührt.
   - **Neu, sollte:** Die Regel hat zwischen 501 und 666 Lagen eine Delle. Bei 500 Lagen gelten 10 ms, bei 501 nur noch 7,5, erst ab 667 wieder mehr als 10 (`apps/desktop/e2e/time-limits.ts`, Zeile 16; `docs/architecture/05-teststrategie.md`, Zeile 125 und Abschnitt 6). Eine Ansicht mit einer Lage mehr hat also die strengere Grenze. Gemeint ist wohl „mindestens 10“, also `Math.max(10, 15 * Lagen / 1000)`. Folgen hat es heute keine: Kein Test misst in diesem Bereich, und die Werte dort lägen bei rund 2 bis 6 ms.

## Nicht geprüft

- **Lauf 51314707955 auf `b2515d6`:** Linux und Windows liefen, der Mac wartete auf einen Rechner.
- **Volle Läufe:** auf Anweisung nicht wiederholt. Gefahren: T8 fünfmal in drei Fassungen, `time-limits` mit drei Gegenproben.
- **`closing-dialog.test.ts` mit altem `dialog.tsx`:** nicht noch einmal gebaut; der Beleg stammt aus Runde 0 auf denselben Dateien.

Das Arbeitsverzeichnis `/home/user/engineering-platform/.claude/worktrees/agent-a4a21bcc1c525899f` steht sauber auf `b2515d6`.
