# Prüfung AP3 Kern: Befehle

Abgelegt von der leitenden Sitzung am 22.12.2026, im Wortlaut des Prüf-Agenten (Kennung `ae14bfaa282705554`, 274.003 Tokens, 20,8 Minuten). Was die Leitung zu jedem Befund entschieden hat, steht in `ap03-auftrag.md`, Abschnitt „Korrektur, Runde 1“.

| | |
| --- | --- |
| Geprüfter Commit | `b8d8d9b` im Zweig `ap/v0.1a/03-kern-befehle` (Code zuletzt in `95b1d97`) |
| Verglichen mit | `stufe-v0.1a`, gemeinsamer Vorfahr `5e83a9b` |
| Modell | Fable 5.2 (`claude-fable-5-2`); die Denkstufe kenne ich nicht |
| Arbeitsverzeichnis | `/home/user/engineering-platform/.claude/worktrees/agent-ae14bfaa282705554` (am Ende sauber, nichts committet, nichts hochgeladen) |

## 1. Urteil

**Bestanden mit Auflagen.** Der Code hält die Architektur ein, alle acht Abnahmepunkte sind durch Tests belegt, und alle 22 eingebauten Fehler fielen auf. Vor dem Zusammenführen fehlt der Lauf auf dem Mac (abgebrochen, ohne zu starten), und die Leitung muss über die Befunde 2 und 3 entscheiden, bevor AP6a und AP6b darauf bauen.

Selbst ausgeführt auf `b8d8d9b`: `pnpm check` sauber (8 Schritte), `pnpm test` 49 Dateien, 883 Tests, 56,7 s, dazu 24 Selbsttests, Beispielprojekt gültig, 52 Schutzvorrichtungen. Das deckt sich mit dem Bericht.

## 2. Abnahmepunkte

Alle Tests liegen in `/home/user/engineering-platform/.claude/worktrees/agent-ae14bfaa282705554/packages/core/src/engine/`.

| Nr. | Urteil | Test, der es belegt | Bemerkung |
| --- | --- | --- | --- |
| 1 | erfüllt | `commands/*.test.ts` (Erfolg und Tabellen `is refused`), `batch.test.ts`, `undo-bytes.test.ts` | Jede Ablehnungskennung der zehn Befehle kommt in einem Test vor (per Suche geprüft) |
| 2 | erfüllt | `undo-bytes.test.ts` › `restore the bytes`; `command-properties.test.ts` › `undo gives the bytes from before…` | Eigene Probe: 11 weitere Fälle und rund 14.000 zufällige Befehle, immer bytegleich |
| 3 | erfüllt | `command-properties.test.ts` › `the project stays valid…` | „Gültig“ heißt dort: geschrieben, neu gelesen, nichts beiseitegelegt, kein Befund außer `info`, bytegleich. Das ist streng genug. Alle 7 `fc.assert` haben `await` |
| 4 | erfüllt | `preview.test.ts`; `command-properties.test.ts` › `preview says what execute does` | `preview` verbraucht Kennungen aus der Quelle; siehe Abschnitt 6, Nachbarn |
| 5 | erfüllt | `…two runs…give the same bytes`; `engine.test.ts` › `has one time for everything…` | Änderungssätze sind nach Kennung sortiert, nicht nach Schreibreihenfolge |
| 6 | erfüllt | `result-check.test.ts` › drei Gruppen, `counts for links and for the project as well` | |
| 7 | erfüllt | `batch.test.ts` › `creates an object and links it…`, `replaces a name by the same identifier…` | Eigene Probe mit 35 Stapeln: kein Platzhalter bleibt im Modell, auch nicht als Schlüssel einer `map`; Namen wie `__proto__` gehen |
| 9 | erfüllt | `apply-changes.test.ts` › `to another field…`, `refuses and changes nothing` (13 Fälle); `…undo takes back its own fields only, or refuses` | Lücke außerhalb des Wortlauts: Befund 2 |

## 3. Gegenproben

22 Fehler, je einzeln eingebaut, je ein Lauf aller Tests in `packages/core/src/engine`. Jeder fiel auf.

| Abnahmepunkt | Was ich im Code verändert habe | Ergebnis |
| --- | --- | --- |
| 9 | `apply-changes.ts`: Undo meldet ein inzwischen geändertes Feld nicht mehr | 11 Tests scheitern, etwa `refuses and changes nothing: the same field` |
| 2, 9 | `apply-changes.ts`: Undo nimmt Zähler zurück | `never set a counter back`, `counters never go back…` |
| 6 | `result-check.ts`: Stufe 3 lehnt auch alte Verstöße ab | `lets its other fields be changed: …` (8 Tests) |
| 6 | `result-check.ts`: Stufe 3 lässt neue Verstöße durch | `refuses a new fault: …` (37 Tests) |
| 7 | `placeholders.ts`: Platzhalter als Schlüssel bleibt stehen; Platzhalter bekommt jedes Mal eine neue Kennung | `replaces a name by the same identifier…` (2 und 9 Tests) |
| 4 | `engine.ts`: `preview` läuft immer als `batch` | `gives the change set that execute gives: …` (5 Tests) |
| 5 | `transaction.ts`: Uhr bei jedem Aufruf gelesen; `change-set.ts`: Änderungen unsortiert | `has one time for everything…`; 2 Tests |
| 3 | `result-check.ts`: keine Prüfung auf Verweise ins Leere; doppelte Kürzel; doppelte Kennung; Phasen und Währung; unbekanntes Feld; zu tiefe Verschachtelung (6 Fehler) | je 1 bis 6 Tests, etwa `is stopped: a short name in use` |
| Abschnitt 6 | `model-state.ts`: Einträge der Anwendung auf dem Undo-Stapel; keine Grenze von 200; Redo bleibt nach neuem Befehl; `apply-changes.ts`: Undo eines Anlegens löscht Geändertes; keine Prüfung des Zusammenhangs (5 Fehler) | je 1 bis 20 Tests, etwa `keeps the last 200 steps` |
| Lagen | `positions.ts`: veraltete Lage bleibt; `objects.ts`: Verweise bleiben nach dem Löschen | 3 und 5 Tests |

## 4. Befunde

| Nr. | Stufe | Ort | Befund | Beleg |
| --- | --- | --- | --- | --- |
| 1 | muss (kein Mangel am Code) | Lauf 50943896556 bei GitHub | Der Mac hat für `b8d8d9b` kein Ergebnis: `Checks (macos-15)` stand von 01:22 bis 01:37 UTC in der Warteschlange und wurde abgebrochen, ohne einen Schritt zu starten. Linux und Windows sind grün (Check, Test, gebaute Anwendung) | `gh api …/commits/b8d8d9b…/check-runs`: `macos-15 completed cancelled`, 0 Schritte |
| 2 | sollte | `/home/user/engineering-platform/.claude/worktrees/agent-ae14bfaa282705554/packages/core/src/engine/result-check.ts:61-72` und `:80-83` | Undo, Redo und `applyChanges` lassen einen Verweis ins Leere durch, wenn das Ziel inzwischen fremd gelöscht wurde. Jeder Verstoß der zurückkehrenden Zeile gilt als „bekannt“, auch ein neuer. Eine Verknüpfung ins Leere wird dagegen abgelehnt. Folge: neuer Befund der Stufe `problem`, und der Schutz `variant-in-use` ist umgangen. Entscheidung 5 sagt „Fehler, den sie schon hatte“; der Code nimmt mehr an. Vor AP6b entscheiden: ablehnen wie `missing-end` (so liest sich `06-speicher.md`, Abschnitt 5) oder so lassen und in `02-befehle.md`, Abschnitt 6, festhalten | Probe: Verknüpfung mit `variants: [blue]` löschen, `blue` mit `origin: 'external'` löschen, Undo gelingt, Lesen meldet `finding.faulty-field` (`variants`). Ebenso Ansicht mit `scope`. Ebenso `applyChanges(…, 'forward')` für „Ansicht mit `scope` anlegen“ auf einem Stand ohne das Ziel |
| 3 | sollte | `/home/user/engineering-platform/.claude/worktrees/agent-ae14bfaa282705554/packages/core/src/model/values.ts:5`; Bericht, Abschnitt 9, AP6a | Der Rat „im Fenster beim Start `z.config({ jitless: true })`“ greift so nicht. Zod 4.6.7 probiert `new Function('')` nicht beim ersten Prüfen, sondern wenn das erste Objekt-Schema **beschrieben** wird, also schon beim Laden einer Datei, die oben ein `z.object` stehen hat. Ein Aufruf im Startcode käme danach. Im Fenster (`script-src 'self'`) heißt das: Es läuft weiter, aber jeder Start meldet einen Verstoß gegen die Inhaltsrichtlinie. Kleinste Lösung: `values.ts` stellt `jitless` selbst ein, für alle | Probe in Node mit abgefangenem `Function`: Laden von `core/model` 0 Aufrufe; erstes `z.strictObject` 1 Aufruf; Laden von `core/engine` allein 1 Aufruf; mit `jitless` vorher 0. Kosten: 0,12 statt 0,50 µs je Eingabe von `object.create` (je 200.000 Läufe, zweimal) |
| 4 | sollte | `…/packages/core/src/engine/rules.ts:7-20`, `…/engine/positions.ts:33-56`, `…/engine/index.ts:62-63` | `RuleDef` und `boxOf` liegen in `core/engine`. `03-module.md`, Abschnitt 2, führt `rules` im Einstieg `model` der Module; der darf `core/engine` nicht einbinden. AP4 kann so keine Regel anmelden, ohne die Form zu verdoppeln | Importtabelle `04-code-aufbau.md`, Abschnitt 3; siehe Abschnitt 6, Punkt 4 |
| 5 | sollte | `…/packages/core/src/engine/objects.ts:114-121`, `…/engine/result-check.ts:163-181` | Eine Kennung, die gerade gelöscht wurde, gilt als frei, auch für einen anderen Typ. `01-datenschema.md`, Abschnitt 4: „wird nie wiederverwendet“. Kein Schaden am Modell gefunden (Undo aller Schritte bytegleich); Bedeutung bekommt es beim Zusammenführen in v0.1c | Probe: `object.delete` eines Elements, dann `object.create` mit derselben `id` als `requirement`: angenommen. Im `batch`: `link.delete` und `object.create` mit der Kennung der Verknüpfung: angenommen |
| 6 | sollte | `…/packages/core/src/engine/model-state.ts:84-94` | Lehnt Undo ab, bleibt der Schritt oben auf dem Stapel; alles darunter ist nicht mehr erreichbar. `02-befehle.md`, Abschnitt 6, sagt dazu nichts. AP6b muss wissen, was die Oberfläche dann anbietet | Probe: zwei Befehle, dann fremde Änderung am selben Feld: `undo` gibt dauerhaft `conflict`, Stapel bleibt bei 2 |
| 7 | sollte | Bericht, Abschnitt 3 und 9 | Mehrere Zahlen haben keine Rohdaten im Zweig: „59 eingebaute Fehler“, „31.276 Befehle, 83 s“, „4,2/4,2/4,5 ms“ und „3,3/3,3/3,5 ms“, „rund 20 ms“ für die Befunde. Die große Zeittabelle steht mit allen Läufen im Bericht | Suche im Zweig; Größenordnung von mir nachgemessen (Abschnitt 5) |

## 5. Aussagen des Berichts, nachgeprüft

| Aussage | Stimmt? | Wie geprüft |
| --- | --- | --- |
| 2.998 Befehle, 1.438 abgelehnt, 48 % | ja | Zähler im Test ausgegeben: 1.560 angenommen, 1.438 abgelehnt; Datei danach zurückgesetzt |
| `zod` steht nur in einer Datei des Produkts; `core/model` lädt nichts aus `core/engine` | ja | Suche: nur `model/values.ts` (und `tools/handmodell-check`); kein Import von `engine` in `model` |
| Nur zwei bestehende Dateien geändert, beide nur ergänzt; Rahmen für Migrationen unberührt | ja | `git diff --name-status`: geändert nur `engine/index.ts` und `model/index.ts`; kein Test geändert oder gelöscht, keine Regel angefasst |
| Zeit mit 3.398 Lagen: 11 bis 24 ms | ja, bei mir 10 bis 20 ms | Eigenes Skript, 21 Läufe, Median: `view.setNodes` 10,6; `link.delete` 10,2; `object.delete` 19,7; Undo davon 15,6. Mit 500 Lagen 1,3 / 0,0 / 3,5 / 0,3; größter Einzelwert 17,2 (`link.delete` unter der Wurzel). Node 22.23.5, Rechner der Sitzung, Last 0,9 bis 1,2, ein anderer Agent lief mit |
| Großes Projekt in einem `batch`: 2,0 s, Undo 0,14 s, Redo 0,18 s | ja | Je ein Lauf: 1,4 s, 0,10 s, 0,15 s |
| Alle Befunde neu berechnen rund 20 ms | ja | `modelFindings`, 31 Läufe, Median 14,9 ms |
| Zähler: A und B anlegen, beide zurück, A wiederholen, C bekommt die Nummer nach B | ja | Probe: C bekommt `EL-009` |

## 6. Urteil zu den Punkten der Leitung

1. **Zeit.** Die Erklärung stimmt im Kern, ist aber nicht vollständig. Bei `view.setNodes` (10,6 ms) entfallen 3,8 ms auf die Schreibweise der Zeile und 2,7 ms auf ihre Prüfung in `core/model`, dazu 1,3 ms Vergleich in `core/engine`. Bei `object.delete` (19,7 ms) durchläuft und kopiert `core/engine` die Zeile zusätzlich mehrfach (`referencesTo` zweimal, `without`, `mergePatch`). Die Abhilfe in AP2 allein bringt das Löschen also nicht sicher unter 10 ms. Mit 500 Lagen ist alles im Median darunter.
2. **Entscheidung 6** ist richtig und für v0.1a nicht im Weg. Undo und `applyChanges` prüfen das absichtlich nicht, eine Zeile mit unbekannten Feldern kommt also zurück. Vormerken: Ab v0.5 fehlen Angaben abgeschalteter Fachmodule im wirksamen Schema, sind aber keine unbekannten Felder; und Befehle, die Zeilen kopieren oder wiederherstellen (`object.restore`, `variant.split`, Einfügen), würden unbekannte Felder verlieren oder scheitern.
3. **Entscheidungen 4, 5, 8, 9, 12, 13.** Keine widerspricht dem Wortlaut, bis auf 12 in einer Kleinigkeit: Ein Schritt, der nur Zähler erhöht, kommt nicht auf den Stapel und leert Redo nicht; Abschnitt 6 sagt „ein neuer Befehl leert den Redo-Stapel“. Das ist vertretbar, muss aber dort stehen. 4 ist die einzige sinnvolle Lesart. 5 hat die Lücke aus Befund 2. 8 folgt aus `01-datenschema.md`, 7.6 („das erledigt der Befehl, der die Änderung bewirkt“). 9 und 13 entsprechen dem Text. Nachzutragen in `02-befehle.md`: die vier Stellen aus dem Bericht und die Entscheidungen 2, 4, 5, 6 und 12.
4. **`RuleDef` und `boxOf` nach `core/model`:** Nichts spricht dagegen. Beide brauchen nur `GraphReader`, `Finding` und die Konstanten, die schon in `model` liegen. `evaluateRules` sollte mit, es ist ebenso rein. In `engine` bleiben `changeLinks`, `stalePositions` und `dropPositions`, weil sie die Transaktion brauchen. `boxOf` nennt `interface` und `connects` beim Namen; das ist nötig, weil `link.create` des Kerns die Lage entfernen muss.
5. **Kürzel.** Nach Abschnitt 4 gehört das Kürzel zum Typ und zum Zähler, der Nutzer wählt es nie, und eine Nummer wird nicht neu vergeben. „Ersetzen oder leeren“ passt deshalb nicht. Kleinste richtige Lösung: ein Befehl des Kerns, der einem Objekt mit fehlendem, fehlerhaftem oder doppeltem Kürzel die nächste freie Nummer gibt (`tx.nextKey`) und bei Typen ohne Präfix das Kürzel entfernt; für gültige, eindeutige Kürzel lehnt er ab. Das ist dieselbe Regel wie beim Zusammenführen (Regel 2 dort). Bis es ihn gibt, braucht der Befund für das Feld `key` einen eigenen Text.

**Nachbarn.** Für AP4 reicht es, wenn Befund 4 erledigt ist. Für AP6a gilt Befund 3. Für AP6b reicht die Form von `applyChanges`; offen sind Befund 2 und 6. Drei Hinweise fehlen im Bericht: `preview` verbraucht Kennungen aus der Quelle, ein späteres Ausführen bekommt also andere, wenn die Oberfläche sie nicht vorgibt. `view.setNodes` ersetzt die Lage ganz, AP10 muss `w`, `h` und `collapsed` mitsenden. `project.setModules` prüft nicht, ob es ein Modul gibt oder ob es sich ausblenden lässt.

## 7. Nicht geprüft

- **Mac:** kein Lauf, siehe Befund 1. Ich darf keine Läufe starten.
- **`z` im Fenster:** nur am Code von Zod gelesen und in Node nachgestellt, nicht in der gebauten Anwendung. AP3 hat keine Oberfläche; die Anwendung habe ich nicht gestartet.
- **Die zehnfachen Eigenschaftstests mit Startwert 90125 und die 59 Fehler des Bau-Agenten:** nicht wiederholt. Stattdessen eigene 22 Fehler und ein eigener Zufallstest (9 Startwerte, rund 14.000 angenommene und 15.000 abgelehnte Befehle, nach jedem Schritt geschrieben und neu gelesen): kein neuer Befund, keine beiseitegelegte Zeile, kein Fehler `internal`.
- **Speicherbedarf von 200 Undo-Schritten** und **`read-only`:** nicht geprüft; kein Befehl meldet `read-only`.
- **`core/model` aus AP2** habe ich nur so weit gelesen, wie Stufe 3 darauf beruht.
- Meine Probedateien lagen nur im Arbeitsverzeichnis und sind gelöscht.

---

# Nachtrag zur Prüfung AP3 Kern: Befehle (Runde 1)

Abgelegt von der leitenden Sitzung am 22.12.2026, im Wortlaut des Prüf-Agenten (derselbe Agent, fortgesetzt). Zu N1 bis N3 hat die Leitung entschieden: bleiben für später vorgemerkt (`docs/STATUS.md`, „Was offen bleibt“); keiner verhindert das Zusammenführen.

Geprüft: `941ab82` im Zweig `ap/v0.1a/03-kern-befehle` (Code zuletzt `a04b1bd`), verglichen mit `b8d8d9b`. Architektur: `02-befehle.md` auf `origin/stufe-v0.1a` bei `4908426`. Modell: Fable 5.2 (`claude-fable-5-2`). Arbeitsverzeichnis `/home/user/engineering-platform/.claude/worktrees/agent-ae14bfaa282705554`, am Ende sauber, nichts committet, nichts hochgeladen.

## 1. Urteil

**Bestanden.** Alle Befunde der ersten Prüfung sind zu oder so entschieden, wie der Auftrag es sagt, und der Lauf auf `941ab82` ist auf Linux, Mac und Windows grün. Die Runde hat nichts aufgerissen: 26 eingebaute Fehler fielen alle auf, und ein Zufallstest mit fremden Änderungen fand weder einen neuen Befund noch eine Ablehnung zu Unrecht.

Selbst ausgeführt: `pnpm check` sauber, `pnpm test` 51 Dateien, 913 Tests, 54,2 s, dazu 24 Selbsttests, Beispielprojekt gültig, 52 Schutzvorrichtungen. Das deckt sich mit dem Bericht.

## 2. Befunde der ersten Prüfung

| Befund | Stand | Wie geprüft |
| --- | --- | --- |
| 1 Mac | zu | Lauf 50951401293 auf `941ab82`: `ubuntu-24.04`, `macos-15`, `windows-2025` je Check, Test, Bau, Start und Test der gebauten Anwendung bestanden |
| 2 Verweis ins Leere bei Undo | zu | Meine drei Proben und fünf weitere werden jetzt abgelehnt (`missing-object`, `missing-object-of-entry`), auch Redo und `applyChanges` vorwärts. Alte Fehler kehren zurück: zehn Befehle an einem beschädigten Projekt, Undo jedes Mal bytegleich, Redo geht. `missing` war im heilen Projekt nie gesetzt |
| 3 `new Function` | zu | `Function` abgefangen: 0 Aufrufe beim Laden von `core/model`, beim Beschreiben und Prüfen von Objekt-Schemas und aller neun Eingaben des Kerns; ebenso, wenn `core/engine` zuerst geladen wird |
| 4 `RuleDef`, `evaluateRules`, `boxOf` | zu | Liegen in `model/rules.ts` und `model/boxes.ts`; `core/model` bindet nichts aus `core/engine` ein; `engine/index.ts` gibt sie nicht mehr heraus; `zod` steht weiter nur in `model/values.ts` |
| 5 Gelöschte Kennung ist frei | offen, so entschieden | Steht in `02-befehle.md`, Abschnitt 4. Folge daraus: neuer Befund N2 |
| 6 Schritt bleibt auf dem Stapel | zu | Test `keeps a step that cannot be undone on top, until it can` ist da; `model-state.test.ts` nur ergänzt |
| 7 Rohdaten | zu | `node packages/testing/src/measure-commands.ts` läuft und gibt alle Läufe aus; der Bericht nennt die übrigen Zahlen als von Hand ermittelt |
| `project.setModules` | zu | Unbekanntes Modul und Ausblenden eines nicht ausblendbaren werden abgelehnt, auch `kernel`, ein Fachmodul und Namen wie `__proto__`. Was in der Liste steht, bleibt. Kein Umweg gefunden: `batch` (auch „erst leeren, dann wieder eintragen“), `project.update` und das Verschieben zwischen den Listen werden abgelehnt. Undo bringt ein entferntes unbekanntes Modul zurück; das ist richtig |

**Zu den sieben Fragen im Einzelnen**

- **`missing`:** richtig gefüllt, aus dem Stand vorher und nachher. Der Zufallstest lief über 12 Startwerte, je zur Hälfte am heilen und am beschädigten Projekt: rund 24.000 Befehle des Nutzers, 12.000 fremde, 8.700 Undo, 1.180 Redo, 124 Ablehnungen wegen eines Verweises. Jede Ablehnung betraf ein Objekt, das es beim Befehl gab und jetzt nicht mehr gibt. Undo direkt nach einem Befehl war immer bytegleich.
- **Geänderte Tests:** Die Gründe im Bericht stimmen. Nur eine Erwartung ist ersetzt, in `project-commands.test.ts`: `wrong-form` wird `unknown-module`, und der Test prüft jetzt zusätzlich Pfad und Angaben des Textes. `rules.test.ts` ist umgezogen und baut sein Projekt selbst, die Erwartungen sind dieselben. In `engine.test.ts`, `module-command.test.ts` und `command-properties.test.ts` kam nur `modules` dazu. `apply-changes.test.ts` und `model-state.test.ts` haben keine Zeile verloren. Nichts ist schwächer geworden.
- **Gegenproben:** 13 aus der ersten Prüfung an `apply-changes.ts`, `result-check.ts`, `change-set.ts` und `transaction.ts` wiederholt, dazu 13 neue: Befund 2 wieder geöffnet; alter Fehler darf nicht zurück; Lagen nicht als Verweis gezählt; `missing` nur von einer Seite, nicht für Verknüpfungen, ohne Schlüssel, ohne Listen; die drei Regeln von `setModules`; `jitless` entfernt; `boxOf` mit dem äußersten Kasten; `evaluateRules` unsortiert. Alle 26 fielen in benannten Tests auf.
- **Dateien:** Die eigenen Commits des Bau-Agenten ändern nur `core/engine`, die erlaubten neuen Dateien in `core/model`, dort `index.ts` und `values.ts`, das Messskript und den Bericht.

## 3. Neue Befunde

| Nr. | Stufe | Ort | Befund | Beleg |
| --- | --- | --- | --- | --- |
| N1 | sollte | `/home/user/engineering-platform/.claude/worktrees/agent-ae14bfaa282705554/packages/core/src/engine/commands/project-commands.ts:49-50` | `enabled` nimmt jedes bekannte Modul an, auch `kernel` oder ein Kernmodul; dasselbe Modul darf zugleich in `hidden` und `enabled` stehen. `01-datenschema.md` nennt `enabled` „aktivierte Fachmodule“. `KnownModule` kennt die Art eines Moduls nicht. Der Auftrag verlangte das nicht; zu entscheiden, bevor es Fachmodule gibt (v0.5) | Probe: `{ enabled: ['kernel'] }`, `{ enabled: ['requirements'] }` und `{ enabled: ['planning'], hidden: ['planning'] }` werden angenommen |
| N2 | sollte | `…/packages/core/src/engine/result-check.ts:104-111` | Folge des offenen Befunds 5: Trägt inzwischen ein Objekt anderer Art die Kennung eines gelöschten, gilt der zurückkehrende Verweis als alter Fehler, weil es „ein Objekt gibt“. Undo gelingt mit neuem Befund `problem`. Mit v0.1c zusammen mit Befund 5 ansehen | Probe: `scope` einer Ansicht von Element E auf ein anderes gesetzt; fremd E gelöscht und eine Notiz mit der Kennung von E angelegt; Undo gelingt, Lesen meldet `finding.faulty-field` (`props.scope`) |
| N3 | sollte | `…/packages/core/src/engine/change-set.ts:93-106`, `:115` | Für AP12: Der langsame Fall ist bei mir langsamer als in Runde 0, und `missingFrom` durchläuft je Änderung alle Lagen einer Ansicht zweimal. Sauber trennen kann ich das nicht, weil die Last verschieden war. Daneben: `missing` nennt dieselbe Kennung mehrfach (im Probelauf viermal); das stört nichts | Messskript des Zweigs, 3.398 Lagen, Median, Last 1,8: `view.setNodes` 13,8 ms, `link.delete` 13,7, `object.delete` 25,2, Undo davon 19,3. Runde 0 mit meinem Skript, Last 0,9: 10,6 / 10,2 / 19,7 / 15,6. Mit 500 Lagen 1,5 / 0,0 / 3,6 / 0,4, also wie zuvor |

Keiner davon verhindert das Zusammenführen.

## 4. Nicht geprüft

- Die 18 Gegenproben des Bau-Agenten habe ich nicht wiederholt, sondern eigene gemacht.
- `z` im Fenster der gebauten Anwendung: nicht ausprobiert, nur in Node mit abgefangenem `Function`. Bindet jemand `zod` an `core/model` vorbei ein, gilt die Einstellung für ihn erst nach dem Laden von `core/model`; das verbietet `pnpm check`.
- `applyChanges` mit einem Änderungssatz, dessen `missing` jemand von Hand setzt: nicht geprüft. Der Dienst reicht nur Änderungssätze des Kerns weiter.
- Die Dokumente der Leitung, die mit dem Zusammenführen in den Zweig kamen, habe ich nur gelesen, wo ich gegen sie prüfe (`02-befehle.md`, Abschnitte 2, 4, 5, 6, 7; `03-module.md`, Abschnitt 5).
- Meine Probedateien lagen nur im Arbeitsverzeichnis und sind gelöscht.
