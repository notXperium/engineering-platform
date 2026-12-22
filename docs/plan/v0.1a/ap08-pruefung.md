# Prüfung AP8 Inspector

Abgelegt von der leitenden Sitzung am 22.12.2026, im Wortlaut des Prüf-Agenten (Kennung `a3346e5e68616a33d`; 333.992 Tokens, 27,4 Minuten). Entscheidungen der Leitung zu den Befunden: `docs/plan/v0.1a/ap08-auftrag.md`, „Korrektur, Runde 1“.

| | |
| --- | --- |
| Geprüfter Commit | `9459846` im Zweig `ap/v0.1a/08-inspector` (Code zuletzt in `d3d5d4a`) |
| Verglichen mit | `stufe-v0.1a`, gemeinsamer Vorfahr `7de0494` |
| Modell | Fable 5.2 (`claude-fable-5-2`); die Denkstufe kann ich nicht nachprüfen |
| Arbeitsverzeichnis | `/home/user/engineering-platform/.claude/worktrees/agent-a3346e5e68616a33d` (alle Pfade unten liegen darunter); am Ende `git status` leer |
| Protokolle | `/tmp/claude-0/s/369326977726/scratchpad/pruef-ap08/` |

## 1. Urteil

**Nicht bestanden.** Alles läuft, die Bilder gleichen Muster und Skizze, und jede Änderung geht als Befehl über `session.execute`. Drei Befunde der Stufe „muss“ bleiben, alle klein: ein unerlaubtes Ziel bei mehreren Objekten, ein ungewolltes Schreiben bei „Mixed values“ und ein fehlender Test für ausgeblendete Module.

Selbst ausgeführt auf `9459846`: `pnpm check` sauber (8 Schritte), `pnpm test` 129 Dateien, 4.621 Tests, dazu 52 des Prüfwerkzeugs, `pnpm app:build`, `pnpm app:self-test` (SELF-TEST-OK), `pnpm test:app` 10 Dateien, 90 Tests. Last dabei 7 bis 13.

## 2. Abnahmepunkte

| Nr. | Urteil | Test, der es belegt | Bemerkung |
| --- | --- | --- | --- |
| 1 | erfüllt | `inspector.test.tsx` „can each be changed in one step …“ (5 Typen); `e2e/inspector-restart.test.ts` (echter Dienst, echter Neustart) | Der Neustart-Test lief bei mir im vollen Lauf grün |
| 2 | erfüllt | derselbe; „take a change all at once, as one step“ | Gegenprobe 1 |
| 3 | **nicht erfüllt** | `link-choices.test.ts`; „show at the field why …“ | Für ein Objekt stimmt es. Bei mehreren Objekten wird ein unerlaubtes Ziel angeboten (Befund 1). Der Grund am Feld ist belegt (Gegenprobe 2) |
| 4 | erfüllt | „that only the schema knows appear and can be changed“ | Die Probe-Felder kommen über `extendTypes` an einen fremden Typ (Ganzzahl, Auswahl, Verweis, Ja/Nein). Unbekannte Felder aus der Datei: Gegenprobe 6 |
| 5 | erfüllt | Gruppe „a value that does not fit in the file“ | Eigener Versuch: fehlerhaftes `quantity` ersetzt, fehlerhaftes `label` und unbekanntes `legacyNote` daneben bleiben |
| I6 | erfüllt | `e2e/inspector.test.ts`, Gruppe „looks like the pattern“ | 22 Bilder hell und dunkel angesehen, gegen Skizze 3 verglichen: die Leiste ist gleich. Gegenprobe 9 |
| I7 | **teilweise** | „is offered exactly if the service accepts it“ | Für ein Objekt genau wie der Dienst; für eine Notiz selbst nachgemessen, stimmt. Ausgeblendete Module ungetestet (Befund 3), mehrere Objekte falsch (Befund 1) |
| I8 | erfüllt | Gruppen „the keyboard alone“, „what was typed is not lost“; e2e „with real keys“ | Fokus nach dem Löschen einer Verknüpfung: Befund 6 |
| I9 | erfüllt | Gruppe „a change from elsewhere“ | Der `patch` trägt nur das eine Feld (`saving.ts:13-20`, `patchOf`) |
| I10 | erfüllt | e2e „brings no style block along …“ | Gegenprobe 10; auch mit 1.600 Zeilen Text keine Beschwerde, kein `<style>` |
| N3 | erfüllt | `value-text.test.ts` „thousands never begin with a zero“ | Gegenprobe 7. „5,000“ bleibt abgelehnt (L-37, Test unverändert grün) |
| N4 | erfüllt | drei Tests laut Bericht | Wortlaut in Tabelle und Inspector gesehen |

## 3. Gegenproben

| Nr. | Punkt | Was ich verändert habe | Ergebnis |
| --- | --- | --- | --- |
| 1 | 2 | `saving.ts`: mehrere Objekte einzeln statt als `batch` | „take a change all at once, as one step“ scheitert |
| 2 | 3 | `saving.ts`: der Grund aus `atFields` kommt nicht ans Feld | 5 Tests scheitern |
| 3 | 3, I7 | `add-link.tsx:23`: das Pluszeichen liest das ganze Modell, also auch Objekte ausgeblendeter Module | **kein Test scheitert** (101 grün) |
| 4 | 3, I7 | `link-to.tsx:40`: dasselbe für „Link to“ | **kein Test scheitert** |
| 5 | 15.5 | `link-choices.ts`: die wieder angelegte Verknüpfung verliert `props` | „go with the cross, and the message brings exactly this one back“ scheitert |
| 6 | 4, 5 | `object-inspector.tsx`: unbekannte Felder werden nicht gezeigt | „is found wherever it stands …“ scheitert |
| 7 | N3 | `value-text.ts`: alter Ausdruck | 3 Tests scheitern |
| 8 | I8 | `memory.ts`: begonnene Notiz für alle Objekte unter einem Namen | „that were begun wait with their object …“ scheitert |
| 9 | I6 | `inspector.css`: Beschriftung 8 px breiter, Anwendung neu gebaut | „with the named sizes …“ scheitert |
| 10 | I10 | `markdown-editor.tsx`: `document.head` wird nicht verborgen, neu gebaut | 6 Tests scheitern, darunter „brings no style block along“ |

## 4. Befunde

| Nr. | Stufe | Ort | Befund | Beleg |
| --- | --- | --- | --- | --- |
| 1 | muss | `packages/ui/src/inspector/link-choices.ts:104-108`, `link-to.tsx:121` | Bei mehreren Objekten wird jedes Paar einzeln geprüft, nicht der Schritt als Ganzes. Zwei Elemente gewählt, „Link to“ → „Contains“: ein nicht eingeordnetes Element wird angeboten, der Dienst lehnt den Stapel ab („The element already has a parent element.“). Betrifft jede Beziehung, deren Ziel nur eine solche Verknüpfung haben darf (`maxIn`). Widerspricht Abnahmepunkt 3 | Eigener Test in jsdom, wieder entfernt: Eintrag „Contains“ nicht aus, angeboten „EL-023 Loose part“, Revision unverändert, Meldung wie zitiert |
| 2 | muss | `packages/ui/src/inspector/property-row.tsx:41` (mit `fields/field-input.tsx:312-341`) | Bei „Mixed values“ bekommt die Auswahl den Text „Mixed values“ als Wert. Er passt zu keinem Eintrag, also ist der erste markiert. Zeile öffnen mit `↵` und noch einmal `↵` schreibt den ersten Eintrag in alle gewählten Objekte. Bei einem Objekt ändert dieselbe Tastenfolge nichts. Kein Test deckt es | jsdom und echtes Fenster: REQ-001 „approved“ und REQ-004 „draft“ → beide „draft“, Revision +1. Bei freiwilligen Feldern ist der erste Eintrag „None“: beide Werte gelöscht. Ein Undo-Schritt holt es zurück |
| 3 | muss | `packages/ui/src/inspector/inspector.test.tsx:986-1047` | Kein Test prüft, dass die Objektauswahl Objekte ausgeblendeter Module weglässt (8.9 „Nie“). Der Code ist richtig (`useGraph()`), aber ungesichert | Gegenproben 3 und 4 |
| 4 | sollte | `object-inspector.tsx:107-118`; `link-choices.ts:38-56` und `170-175`; `link-rows.tsx:87` | `packages/ui` nennt Dinge einzelner Module beim Namen: die Regeln `architecture.unplaced-elements` und `architecture.interface-ends`, die Reihenfolge der Beziehungen, die vier Gruppen „ohne Verknüpfung zeigen“ samt Typen, und `props.role`. `04-code-aufbau.md`, Abschnitt 3: „Das Paket `ui` kennt kein einzelnes Modul.“ Importiert wird nichts Verbotenes; `pnpm check` merkt es deshalb nicht. Vorbild gab es schon (`components/object-ref.tsx:49`). Sauber wäre ein Beitrag der Oberflächen-Seite des Moduls; das braucht `extension-api`. Dazu: `03-module.md`, Abschnitt 4, nennt „Properties“ und „Links“ als Beitrag von `kernel`, gebaut sind sie fest in `ui` (der Auftrag erlaubte es); die Tabelle dort anpassen | Code gelesen |
| 5 | sollte | `link-choices.ts:111-120`, Aufruf in `link-to.tsx:51-54` | Die Suche nach Zielen läuft im Zeichnen, das Fenster steht so lange. Eigene Messung, 5.000 Objekte, Last 2,7: „Relates to“ 1 Objekt 32 ms, 50 Objekte 650 ms, 100 Objekte 1.522 ms. Die 3,3 s aus dem Bericht haben keine Rohdaten im Zweig und keinen Test. Ursache: je Paar zwei Abfragen der Verknüpfungen; je gewähltem Objekt einmal die Nachbarn sammeln würde reichen | Eigener Test mit `createLargeProject({ objects: 5000, links: 15000 })`, wieder entfernt |
| 6 | sollte | `link-rows.tsx:163-185` | Nach dem Löschen einer Verknüpfung per Tastatur liegt der Fokus auf `body`. `⇥` geht in Chromium bei der nächsten Zeile weiter, aber die Zone hat keinen Fokus mehr. Nach „Clear“ und „Add note“ liegt er richtig | Eigener Test am Schaufenster: „BODY“, danach `⇥` → nächste Zeile |
| 7 | sollte | `link-choices.ts:180-186` | Das Wiederanlegen nimmt nur `id`, `type`, `source`, `target`, `props`, `variants`. Unbekannte Felder der Zeile, `origin` und `review` gingen verloren, sobald nach dem Löschen anderes geschah. In v0.1a trifft das nur unbekannte Felder | Code gelesen; mit und ohne `props` wieder gleich angelegt (eigener Test) |
| 8 | sollte | `packages/ui/src/fields/markdown-editor.tsx:132-141` | Der Weg hängt an einer inneren Bedingung von `style-mod` 4.1.5 (`!root.head && root.adoptedStyleSheets`). Er ist begrenzt und gesichert (siehe Abschnitt 5). Zwei Lücken: Nichts erzwingt, dass nur diese Datei einen Editor anlegt; und `07-pakete.md` sagt nicht, dass ein Wechsel der Version den Test zu I10 braucht | Quelle von `style-mod` gelesen, Gegenprobe 10 |
| 9 | sollte | `packages/modules/kernel/src/ui/notes-section.tsx:19` | Die Typen mit Abschnitt „Notes“ stehen von Hand da. Ein neuer Typ einer späteren Stufe bekäme keinen, obwohl `concerns` jedes Objekt erlaubt | Code gelesen |
| 10 | sollte | `apps/desktop/e2e/inspector.test.ts:412-415` | Die Prüfung „`⌫` meint kein Objekt“ kann heute nicht scheitern: Bis AP10 meldet niemand „Delete“ an. Im Aufbau stimmt es (kein `objectArea` im Inspector). Nach dem Zusammenführen mit AP10 noch einmal ansehen | `window/reach.ts` gelesen |
| 11 | sollte | `markdown-editor.tsx:72` und `92` | Je Tastendruck wird der ganze Text zweimal zur Zeichenkette. Bei 118.000 Zeichen etwa 50 ms je Zeichen; Einfügen dieser Menge 7,2 s (bei 29.000 Zeichen 0,5 s). Für gewöhnliche Beschreibungen ohne Folgen | Eigener Test am Schaufenster, Last 7 |
| 12 | sollte | Bericht, Abschnitt 6 | `fields/fields.css` fehlt in der Liste (nur Regeln des Editors; `field-sizing` entfiel mit dem alten Feld). In `field-input.test.tsx:350-355` prüft der geänderte Test die Art `refusal` der Meldung nicht mehr | Diff gelesen |

## 5. Antworten auf die Fragen der Leitung

- **Befehle im Inspector:** `object.update`, `link.create`, `link.update`, `link.delete`, `batch`. Das sind allgemeine Befehle. `note.create` steht richtig in der Oberflächen-Seite von `kernel`. `interface.connect`, `requirement.derive`, `element.move` nutzt der Inspector nicht.
- **„Part of“ umhängen:** Nichts spricht dagegen. `link.create` mit `contains` räumt die Lage in den Ansichten wie `element.move` auf (`core/engine/objects.ts:79-93`). Drei Bedingungen: `element.move` kommt von der Oberflächen-Seite von `architecture` (wie `create` bei `NotesSection`), nicht als Name in `ui`. Die Ziele rechnet `linkProblem` mit der Kennung der bestehenden Verknüpfung; dann zählt sie bei „höchstens ein übergeordnetes Element“ nicht mit. Am Wurzelelement wird nichts angeboten. Heute zeigt das Pluszeichen „No matching objects. Only objects that this link allows are listed.“
- **Eingaben:** Wechsel des Objekts, Zuklappen von Leiste oder Abschnitt gehen denselben Weg (das Feld verschwindet, der Wert wird gespeichert); getestet ist nur der Wechsel. Wird das Objekt gelöscht, ist die Eingabe weg, Meldung „The object does not exist.“ Die begonnene Notiz liegt im Speicher des Fensters, je Sitzung und Kennung des Objekts, bis das Projekt schließt; sie landet nicht beim falschen Objekt (Gegenprobe 8).
- **Editor, Robustheit:** `finally` stellt `document.head` auch bei einem Fehler wieder her. Entschieden wird einmal je Seite; ein zweiter Editor ist gefahrlos. Entstünde der erste Editor anderswo, schriebe die Bibliothek für die ganze Laufzeit `<style>`, die Richtlinie sperrte es. Eine neue Version fällt am Test zu I10 auf. Die Bibliothek sieht zwei eigene Wege vor: `EditorView.cspNonce` (braucht einen Eintrag in der Richtlinie) und `root` mit Shadow DOM (die Gründe des Bau-Agenten dagegen stimmen). `apps/desktop/src` ist unverändert. 4.3 und 11.4 sind eingehalten, die Schnittstelle ist dieselbe wie bei AP9.
- **Undo im Editor:** Kein Undo des Modells geht verloren oder wirkt doppelt. Mit leerem Verlauf dreimal `⌘Z`: Revision und Text unverändert. Mehr Undo als Schritte: Text wie am Anfang, Redo geht.
- **Markdown gelesen:** Nichts kam durch. `javascript:`, `data:`, `file:`, Verweis über Namen, Bild, `<script>`, `<img onerror>`: nur Text; zwei Verweise mit `https` blieben; keine Beschwerde der Richtlinie.
- **Löschen einer Verknüpfung, eine Fassung mit AP10:** kleinster Weg: `packages/ui/src/delete/` gibt eine Funktion für eine Liste von Kennungen heraus, das Kreuz ruft sie auf. Zu wählen sind Text und Verhalten. AP8 legt wieder an und hält damit 15.5, Regel 5; AP10 lehnt nach späteren Schritten ab.
- **`use-fallback-action.ts`:** dasselbe wie `use-standing-action.ts` aus AP10, nur ohne `enabled`. Das von AP10 behalten.
- **AP11:** `LinkTo` und `object.link-to` reichen mit zwei Grenzen: `LinkTo` braucht ein Element als Anker, und bei zugeklappter Leiste gibt es die Aktion nicht, solange keine Ansicht sie anmeldet.
- **Vorschläge für „Label“ und „Role“:** 17.4 nennt sie; weder Schema noch Texte noch ein Baustein führen sie, und 8.3 beschreibt kein Aussehen. Kleinster Baustein: die Werte in `texts`, im Textfeld eine Liste wie bei der Auswahl (8.4), freier Text bleibt erlaubt. Gehört zu den Feldern.
- **„Undo wechselt das Objekt“:** Die Beschreibung stimmt (`state/app.ts:137-146`: gewählt wird das erste betroffene Objekt, wenn die aktive Ansicht keinen der Typen zeigt). Der Vorschlag ist richtig.
- **Abgeleitete Texte:** passen zu 17.1 und 17.6.

## 6. Aussagen des Berichts, nachgeprüft

| Aussage | Stimmt? | Wie geprüft |
| --- | --- | --- |
| 4.621 und 90 Tests, alles sauber | ja | selbst ausgeführt |
| „Relates to“ für 100 Objekte 3,3 s | nicht belegt | keine Rohdaten im Zweig; eigene Messung 1,5 s bei Last 2,7 |
| Parser für HTML, CSS, JavaScript nicht im Fenster | ja | Bündel durchsucht, ihre Knotennamen fehlen. Größe vorher 1.900.527, nachher 2.605.273 Bytes |
| Alle neuen Pakete MIT mit Lizenztext | ja | 22 Einträge in `apps/desktop/dist/THIRD-PARTY-NOTICES.txt`; Versionen wie in `07-pakete.md` |
| Geschützte Dateien unberührt | ja | Diff leer; sonst nur die im Bericht genannten Dateien und `fields.css` |
| Lauf bei GitHub grün | ja | Lauf 51057406101 auf `9459846`: Linux, Mac, Windows „success“ |
| „Abweichungen von `docs/architecture/`: keine“ | mit Einschränkung | Befund 4 |
| Geänderte Tests begründet | ja | bis auf die Kleinigkeit in Befund 12 |

## 7. Nicht geprüft

- Mac und Windows selbst; nur das Ergebnis des Laufs gelesen. Den Auftrag „Protected files“ habe ich in diesem Lauf nicht gesehen.
- „Delete“ und „Show in graph“ zusammen mit AP10.
- Ein Verweis bis in den Browser des Systems; gelesen ist nur die Stelle im Hauptprozess (`main-window.ts:41-42`).
- Der erste Editor aus der Tabelle heraus; beide Wege nutzen denselben Baustein.
- Eingaben aus mehreren Tasten (etwa Japanisch), Vorleseprogramme, Kontrastmodus, die kleinste Breite der Leiste.
- Zuklappen von Leiste und Abschnitt während einer Eingabe als eigener Versuch; nur am Code nachvollzogen.

---

# Nachtrag zur Prüfung AP8 Inspector, Runde 1

Abgelegt von der leitenden Sitzung am 22.12.2026, im Wortlaut des Prüf-Agenten (insgesamt 425.753 Tokens). Entscheidung der Leitung: zusammenführen. „Neu“ 1 (in der Objektauswahl mit „None“ ist beim Öffnen nichts markiert; L-44) und 2 (`date` der Notiz nicht fest in `ui`) gehen als kleine Reste an AP11; 3 hat die Leitung in `01-datenschema.md`, Abschnitt 10, nachgetragen; 4 ist ein Hinweis.

| | |
| --- | --- |
| Geprüfter Commit | `4c12341` im Zweig `ap/v0.1a/08-inspector` |
| Verglichen mit | `stufe-v0.1a` bei `79caebd` (mit AP10 und AP7b); Runde 1 gegen `9459846` |
| Modell | Fable 5.2 (`claude-fable-5-2`); die Denkstufe kann ich nicht nachprüfen |
| Arbeitsverzeichnis | `/home/user/engineering-platform/.claude/worktrees/agent-a3346e5e68616a33d`, am Ende `git status` leer |
| Protokolle | `/tmp/claude-0/s/369326977726/scratchpad/pruef-ap08/` (Dateien `r1-*`) |

## Urteil

**Bestanden mit Auflagen.** Die drei „muss“ sind behoben und jetzt durch Tests gesichert; meine alten Gegenproben scheitern. Offen sind eine Entscheidung zu „None“ in der Objektauswahl und drei Kleinigkeiten (unten, „Neu“).

Selbst ausgeführt, ohne volle Läufe: 14 Testdateien der berührten Bereiche (`inspector/`, `delete/`, `fields/`, `components/`, `window.test.tsx`), 469 Tests grün, Last 12. Am Schaufenster nach `pnpm app:build`: `inspector.test.ts`, `field-keys.test.ts`, `graph-actions.test.ts`, 45 Tests grün. Lauf 51103111781 auf `4c12341` gelesen: Linux, Mac, Windows „success“.

## Je Befund

| Nr. | Stand | Beleg |
| --- | --- | --- |
| 1 (muss) | behoben | `link-choices.ts:143-164` prüft die letzte Verknüpfung mit allen anderen zusammen. Test „is offered to two objects exactly if the service accepts the step“: sieben Paare, alle gemeinsamen Beziehungen, gegen den Stapel beim Dienst. Gegenprobe (Schritt nicht als Ganzes gefragt): zwei Tests scheitern. Im echten Fenster: zwei Elemente, „Link to“ → „Contains“ ist aus |
| 2 (muss) | behoben | Im echten Fenster: „approved“ und „draft“, `↵`, `↵`: nichts markiert, Revision unverändert. `↓` und `↵` wählt bewusst. Gegenprobe (`select.tsx` wie in der Stufe): „are not changed by opening a field and closing it with Enter“ scheitert |
| 2, `select.tsx` | eng | 18 Zeilen. Anders ist nur ein Fall: eine einfache Auswahl, deren Wert kein Eintrag ist (auch ein fehlerhafter Wert in einer Zelle, ein Pflichtfeld ohne Wert). Dort ist nichts markiert, `↵` schließt ohne zu schreiben; vorher schrieb `↵` den ersten Eintrag. Wert in der Liste, kein Wert, Mehrfachauswahl, Zeiger, Suche: wie zuvor. Die Tests in `components/` sind grün; einen eigenen Test für den neuen Zweig gibt es dort nicht, er hängt am Test des Inspectors |
| 3 (muss) | behoben | Test „are offered neither by the plus nor by "Link to"“. Meine Gegenproben 3 und 4 scheitern jetzt beide |
| 4 | behoben | Suche in `packages/ui/src/inspector/`: kein Modul, keine Beziehung, keine Regel, kein Typ mehr; ein Rest unter „Neu“, Punkt 2. `boundaries.test.ts` sichert es (Gegenprobe: `'connects'` in `link-rows.tsx` → scheitert). `extension-api`: 54 Zeilen, nur ergänzt (`LinkLook`, `StateLook`, `Suggestions`, `CommandCall`; `types` freiwillig). Die Module nennen nur eigene Beziehungen, Regeln und Typen; Importe erlaubt (`extension-api/ui`, `core/model`, `texts`, eigenes Paket) |
| 5 | behoben | Jede Abfrage je Suche einmal (`lookingUpOnce`). Rohdaten im Bericht: 13, 158, 318 ms für 1, 50, 100 Objekte bei Last 1,8. Bei mir, Last 12: 18, 362, 587 ms. Vorher 32, 650, 1.522 ms. Grenze jetzt 100. Der Test druckt die Zeiten; seine Grenze (5 s) fängt nur groben Rückfall |
| 6 | behoben | Im echten Fenster: nach dem Löschen per Tastatur liegt der Fokus auf der nächsten Zeile. Gegenprobe scheitert |
| 7 | behoben | `delete/delete-links.ts`: letzter Schritt → gewöhnliches Undo; sonst Wiederanlegen mit Kennung, `props`, `variants`; trägt die Zeile anderes, Ablehnung „Can’t undo: there are newer changes. Undo them first.“ Gegenprobe: zwei Tests scheitern |
| 8 | behoben | `boundaries.test.ts`: nur `fields/markdown-editor.tsx` bindet `@codemirror/*` ein und legt einen Editor an |
| 9 | behoben | `kernel` nennt keine Typen mehr, `NotesSection` fragt das Schema; Test „are there for a type that nobody has thought of yet“ |
| 10 | behoben | `e2e/inspector.test.ts:461-488`: `⌫` und `⌦` auf jedem Halt der Leiste mit echtem „Delete“, dazu die Gegenkontrolle in der Tabelle |
| 11 | behoben | einmal statt zweimal je Tastendruck (`markdown-editor.tsx`, `told`); kein eigener Test |
| 12 | behoben | `fields.css` steht im Bericht; der Test prüft wieder `refusal` |

## Fragen und Nachträge

- **„Part of“ hängt um:** Der Befehl kommt von `architecture` (`inspector-looks.ts`, `graphCommands.move`). Am Wurzelelement fehlt die Gruppe. „None“ löst.
- **„None“ ist beim Öffnen markiert:** stimmt, und im Graph ebenso (derselbe Baustein, `fields/object-picker.tsx:76`, im Graph `graph/link-menu.tsx:124`). Im echten Fenster: Pluszeichen an „Part of“, `↵` ohne Tippen → Revision +1, „Not placed“. 8.9 nennt „None“ gar nicht; dort verknüpft `↵`. Empfehlung: beim Öffnen das erste Objekt markieren, „None“ mit `↑` erreichbar. Das passt zur Entscheidung bei Befund 2 (nichts wird geschrieben, bevor der Nutzer gewählt hat). Kleine Änderung an einer Stelle, wirkt in Graph, Inspector und im Feld für Verweise.
- **Vorschläge für „Label“ und „Role“:** Im echten Fenster: `↵` allein ändert nichts; „Sys“ und `↵` ergibt „Sys“; zweimal `↓` und `↵` ergibt „Subsystem“; `↓` und `Esc` ändert nichts. Wörter in `texts`, Zuordnung bei `architecture`.
- **Undo wechselt das Objekt nicht:** zwei Zeilen in `state/app.ts`, sonst nichts dort. Gegenprobe scheitert.
- **Nach AP10:** ein Helfer (`use-standing-action.ts`), eine Funktion für das Löschen von Verknüpfungen in Graph und Inspector. Die drei geänderten Tests von AP10 sind begründet, nicht gelockert: der Wortlaut der Meldung; aus „eine Verknüpfung kommt nicht zurück“ wurde „kommt allein zurück“, und die Ablehnung wird jetzt an einem gelöschten Objekt geprüft; in `graph.test.ts` steht statt „EL-001 zuerst“ jetzt „zuletzt Gewähltes zuerst, EL-001 dabei, kein None“.
- **Nach AP7b:** Gegenprobe (Merkmal `data-refused-input` an der Notiz entfernt): „stops at a note that was refused“ scheitert. Die übrigen Tests der Gruppe sind grün.
- **`⇥` in der Zelle:** Gegenprobe am Schaufenster (Sprung des Browsers nicht angehalten): zwei der vier Fälle der Tabelle scheitern, die vier des Inspectors bleiben grün.
- **Begonnene Notiz:** Sie liegt nur in den Einstellungen des Rechners (`local.set` an den Dienst, Schlüssel `inspector-drafts`, also `.platform/local/`), nie in den Projektdateien, nie im Kanal der Schale. Die Diagnosedatei lässt `local/` aus, auch mit Projektinhalt (`host/src/diagnostics.ts:24`). Sie hängt an der Kennung des Objekts; Einträge gelöschter Objekte fallen beim Laden weg. Gespeichert wird beim Verlassen des Felds; das Schließen des Projekts verlässt es zuerst. Gegenprobe scheitert.
- **Geänderte Tests gegen die Stufe:** kein Test entfernt, keine Erwartung gelockert, kein `skip`. Geschützte Dateien: Unterschied leer. Außerhalb des Auftrags nur `components/select.tsx`, `state/app.ts`, `delete/`, `extension-api/src/ui/index.ts`, alle freigegeben.

**Für `03-module.md`, Abschnitt 3:** `ModuleUi` hat drei freiwillige Einträge mehr: `links` (je Beziehung und Richtung: Platz der Gruppe, an welchen Typen sie auch leer dasteht, welches Feld der Verknüpfung am Zeilenende steht, und für eine Beziehung, die ein Objekt nur einmal haben kann, der Befehl zum Umhängen), `states` (welche Regel welchen Zustand unter dem Titel zeigt) und `suggestions` (Wörter für ein freies Textfeld je Typ oder Beziehung); `types` an `InspectorSection` ist freiwillig, ohne Angabe gilt der Abschnitt für jeden Typ. Das Paket `ui` kennt Namen von Beziehungen, Regeln und Feldern nur aus diesen Beiträgen; die Wörter stehen in `texts`.

## Neu

| Nr. | Stufe | Ort | Befund |
| --- | --- | --- | --- |
| 1 | sollte | `packages/ui/src/fields/object-picker.tsx:76` | „None“ ist beim Öffnen markiert, `↵` löst das Element sofort aus der Einordnung (siehe oben). Die Leitung entscheidet |
| 2 | sollte | `packages/ui/src/inspector/notes-section.tsx:42` | Ein Rest zu Befund 4: `propsOf(other)['date']` nennt das Feld der Notiz fest. Der Grenztest sieht es nicht, weil dort nur `'date'` steht |
| 3 | sollte | `docs/architecture/01-datenschema.md`, Abschnitt 10 | Unter `.platform/local/` liegt jetzt auch Text des Nutzers (begonnene Notizen). Die Tabelle dort nennt nur Reiter, Breiten und Ähnliches |
| 4 | Hinweis | `inspector/links-section.tsx` | Nach dem Lösen verschwindet die Gruppe „Part of“. Wieder einordnen geht nur über „Link to“. So steht es in 11.5; an einem Element mit „Not placed“ fällt es auf |

## Nicht geprüft

- `pnpm check`, `pnpm test`, `pnpm test:app` als volle Läufe, wie verlangt.
- `e2e/graph.test.ts` (ein geänderter Test) und `e2e/inspector-restart.test.ts` selbst; nur Diff und Ergebnis des Laufs bei GitHub.
- Mac und Windows selbst. Den Auftrag „Protected files“ habe ich im Lauf nicht gesehen.
