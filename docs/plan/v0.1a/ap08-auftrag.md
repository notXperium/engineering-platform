# Auftrag AP8 Inspector

| | |
| --- | --- |
| Stufe | v0.1a |
| Zweig, den du anlegst | `ap/v0.1a/08-inspector` |
| Basis | Zweig `stufe-v0.1a`, mit den zusammengeführten AP7a, AP6b und AP9 (Merge-Commit `a285819`). Den genauen Commit nennt dir die Startnachricht; er enthält diesen Auftrag |
| Rolle | Bau-Agent (`builder`), Opus, Denkstufe hoch (`high`) |
| Dein Bericht | `docs/plan/v0.1a/ap08-bericht.md` in deinem Zweig |
| Runde | 0 (erster Auftrag) |

## 1. Ziel

Jedes Objekt zeigt und ändert seine Angaben am selben Ort: in der rechten Leiste. Am Ende zeigt der Inspector für jedes ausgewählte Objekt den Kopf, die Eigenschaften aus dem Schema, die Verknüpfungen, die Abschnitte der Module und die Notizen, nach `docs/design.md`, Abschnitt 11, dem Muster `docs/design/muster/05-inspector.html` und der Skizze `docs/skizzen/v0.1a/03-inspector`. Jede Änderung ist ein Befehl und ein Undo-Schritt.

Gebaut und geprüft wird gegen den Ersatz-Dienst und am Schaufenster.

## 2. Zuerst lesen

Pflicht, in dieser Reihenfolge:

1. `CLAUDE.md`
2. `docs/plan/v0.1a.md`, Abschnitt AP8
3. `docs/design.md`: „Wie diese Datei zu lesen ist“, „Änderungen seit der Design-Runde“; Abschnitt 11 ganz; 4.3 (Markdown-Text); 7.4; aus Abschnitt 8 die Bausteine, die du nutzt, und 8.9 (Objektauswahl zum Verknüpfen); Abschnitte 13, 14, 15.1 bis 15.3, 16; 17.1 bis 17.7; „Hinweise für den Bau“, Zeilen 13, 14 und 18
4. `docs/design/muster/05-inspector.html` mit `bausteine.css`; die Skizze `docs/skizzen/v0.1a/03-inspector.html` mit den zwei Bildern
5. `docs/plan/v0.1a/ap07a-bericht.md`, Abschnitte 4, 5 und 9; `docs/plan/v0.1a/ap09-bericht.md`: wie der Inspector die Felder je Datentyp einbindet
6. `docs/architecture/03-module.md`, Abschnitte 3 und 5; `04-code-aufbau.md`, Abschnitte 3, 5, 6 und 7
7. `docs/architecture/02-befehle.md`, Abschnitt 7 (`object.update`, `link.create`, `link.update`, `link.delete`, `interface.connect`, `note.create`, `requirement.derive`) und Abschnitt 8
8. `docs/architecture/01-datenschema.md`: Abschnitt 5 (Felder, unbekannte und fehlerhafte), Abschnitt 6 (Verknüpfung), 7.5 (Notiz), 7.8 (Kenngrößen, „Gesamtwert“), Abschnitt 8 (Beziehungen und erlaubte Enden, 8.2 Enden einer Schnittstelle), Abschnitt 12
9. `docs/plan/v0.1a/ap04-bericht.md`, „Für die Nachbarn“

## 3. Umfang

Enthalten: der Inhalt von AP8 im Plan, wörtlich. Dazu:

1. **Kopf** (11.1): Symbol, Kennung, Titel; er bleibt beim Rollen stehen. Der Titel ist dort änderbar. „More actions“ bietet die Aktionen des Objekts aus der Liste der Aktionen an (etwa „Delete“, „Show in graph“); ist eine davon noch nicht angemeldet, ist ihr Eintrag deaktiviert.
2. **Properties** (11.2 bis 11.4): die Felder aus dem Schema in der Reihenfolge aus 17.4, mit den Bausteinen je Datentyp aus AP9. Du baust den Schalter „Total value“ an einer Kenngröße und den Zeitpunkt einer Notiz. Ein neues Feld im Schema erscheint ohne Änderung am Code der Oberfläche (Abnahmepunkt 4).
3. **Der Texteditor für Markdown** (11.4, 4.3): Du ersetzst den einen Baustein, den AP9 dafür angelegt hat, durch einen Editor mit CodeMirror: zurückgenommene Zeichen der Auszeichnung, übernehmen mit `⌘↵` oder beim Verlassen. Seine Schnittstelle bleibt, damit die Tabelle nichts ändern muss. Farben und Schrift kommen aus den Tokens. Die Inhaltsrichtlinie wird nicht gelockert: Prüfe am Schaufenster, dass der Editor keinen `<style>`-Block zur Laufzeit anlegt (`showcase.complaints`); legt er einen an und gibt es keinen Weg ohne Lockerung, hältst du an und meldest es, und das gewöhnliche Feld aus AP9 bleibt.
4. **Links** (11.5, 11.7): gruppiert nach Beziehung und Richtung, mit den Lesarten aus 17.5; Anlegen über die Objektauswahl (8.9; es gibt sie seit AP9 als `ObjectPicker`), die nur erlaubte Ziele anbietet und, von dir ergänzt, zuletzt Benutztes zuerst nennt (das merkt sich das Fenster); Entfernen; die Angaben am Ende einer Schnittstelle; was gilt, wenn eine Verknüpfung selbst ausgewählt ist. Verknüpfungen zu Objekten ausgeblendeter Module stehen als Zahl „hidden“ da.
5. **Abschnitte der Module** (11.2, Punkt 3): am Element der Abschnitt „Requirements“ aus der Oberflächen-Seite von `requirements`; er fehlt, wenn das Modul ausgeblendet ist. Der Titel einer Anforderung wird dort gekürzt, weil rechts der Stand als Wort steht.
6. **Notes** (11.6): die Notizen zu diesem Objekt, das Feld zum Anlegen, „nichts gewählt“, „mehreres gewählt“ („Mixed values“).
7. **Fehler am Feld:** Lehnt der Dienst einen Befehl ab, steht der Grund am Feld (15.3); ein fehlerhaftes Feld aus der Datei wird mit seinem Wortlaut gezeigt und lässt sich ersetzen oder leeren.
8. **Zwei kleine Reste aus der Nachprüfung von AP9** (`ap09-pruefung.md`, letzter Nachtrag), weil der Inspector dieselben Felder nutzt: N3: Bei „0,500“ lautet der Vorschlag am Feld „Enter 0500 or 0.5.“; eine Eingabe mit führender Null ist kein angezeigter Tausenderwert und wird als Dezimalzahl gelesen (0,5). N4: Die Meldung, wenn ein Feld mit einer unpassenden Eingabe verschwindet, nennt das betroffene Objekt (`docs/design.md`, 17.1, Regel 7), in Tabelle und Inspector.

Nicht enthalten: Tabellen und Felder je Datentyp (AP9; du änderst dort nur den Baustein für Markdown), Graph und die Aktion „Delete“ (AP10), Suche, Befehlspalette, Einträge des Kontextmenüs, „Copy key“ (AP11), Projektliste (AP7b).

## 4. Dateien

| Ort | Was |
| --- | --- |
| `packages/ui/src/inspector/**` | der Inspector |
| `packages/ui/src/fields/` | nur der eine Baustein für Markdown (Editor statt Feld), mit seinem Test. Sonst änderst du dort nichts; steckt ein Fehler in einem Feld, meldest du ihn |
| `packages/ui/src/components/` | nur neue Dateien für Bausteine, die noch fehlen. Vorhandene änderst du nicht |
| `packages/ui/src/fields/object-picker.tsx` | nur die Ordnung „zuletzt benutzt“ (8.9), mit Test |
| `packages/ui/src/fields/value-text.ts`, `packages/texts/src/tables.ts` | nur die zwei Reste N3 und N4 aus Punkt 8, mit Tests |
| `packages/modules/*/src/ui/**` | neue Dateien für die Abschnitte der Module; in vorhandenen Dateien nur die Zeile, die sie anmeldet |
| `packages/texts/src/**` | eine neue Datei für die Texte des Inspectors; vorhandene Dateien nur ergänzen |
| `apps/desktop/e2e/` | neue Testdateien für das Schaufenster; vorhandene Dateien nicht ändern |
| `packages/ui/package.json`, `pnpm-lock.yaml` | durch die Pakete aus Abschnitt 8 |

In `packages/ui/src/index.ts`, `packages/texts/src/index.ts` und den `index.ts` der Module nur ergänzen, nichts umstellen. Geschützte Dateien fasst du nicht an. Brauchst du eine, hältst du an.

## 5. Was schon da ist

Alles aus `@platform/ui`, wenn nichts anderes dasteht. Einzelheiten: `ap07a-bericht.md`, Abschnitt 9; `ap09-bericht.md`, Abschnitt 9; `ap10-bericht.md`, „Für die Nachbarn“.

| Was | Wo | Hinweis |
| --- | --- | --- |
| Einstieg des Inspectors | `packages/ui/src/inspector/inspector-content.tsx` (AP7a) | wird gezeigt, sobald etwas ausgewählt ist; „Nothing selected“ gibt es schon |
| Felder je Datentyp | `fieldsOf(graph, type)` (Reihenfolge nach 17.4, Beschreibung zuletzt), `valueAt`, `faultOf(whole, object, field)`, `<FieldValue>`, `<FieldInput>`, `patchOf`, `unknownFieldsOf` (AP9) | `FieldInput` hat keinen Rahmen und keine Meldung; beides zeichnet deine Zeile. `faultOf` immer mit dem ganzen Modell (`useSessionState((state) => state.graph)`), nie mit `useGraph()` |
| Übernehmen | `onFinish(by, wert)` von `FieldInput` | ohne Wert: nichts ändern. `by` ist auch `'gone'`: Das Feld verschwindet mit etwas Neuem darin; dann speicherst du den Wert ebenfalls (`docs/design.md`, 8.3 und 11.3). Sonst `execute('object.update', { id, patch: patchOf(…) }, [field.path])`; der Grund einer Ablehnung steht in `atFields[field.path]` |
| „Total value“ | `FieldInput` lässt `basis` stehen | dein Schalter schickt `{ …value, basis: 'total' }` oder den Wert ohne `basis` |
| Baustein für Markdown | `packages/ui/src/fields/markdown-editor.tsx` | Schnittstelle: `label`, `value`, `onEdit(value)`, `onCommit()` bei `⌘↵`, `onCancel()` bei `Esc`, `errorId`, `readOnly`. Er nimmt den Fokus selbst; das Verlassen merkt, wer ihn einbindet |
| Objektauswahl | `ObjectPicker` (AP9) | es gibt aus AP10 einen zweiten Baustein für dasselbe (`packages/ui/src/components/picker.tsx`); was daraus wird, steht in der Startnachricht |
| Lesen | `useGraph()` (ohne ausgeblendete Module), `useVisibleModel().hiddenLinks(id, filter)`, `useSelection()` (Objekte und Verknüpfungen) | |
| Schreiben | `useSession().execute(name, input, fields)` | Gründe zu den genannten Feldern in `atFields`, alles andere steht schon als Meldung da |
| Aktionen | `useAction(id, { run, enabled })`; „Delete“ und „Show in graph“ aus AP10 (`packages/ui/src/delete/`) | Kürzel ohne Haupttaste meinen im Inspector kein Objekt (`objectArea` setzt du nicht) |
| Fokus | `app.zones.focus('inspector')` | „Show“ an einem Befund und „Open“ setzen den Fokus hierher |
| Schaufenster | `openShowcase({ theme })`, `showcase.picture(name)`, `showcase.service` (`hold`, `failNext`, `send`), `showcase.complaints` | Tests mit Maßen gehören ans Schaufenster; jsdom hat keine Größen (`completeBrowser()` ergänzt Fehlendes) |

## 6. Abnahmepunkte

Die Punkte 1 bis 5 aus `docs/plan/v0.1a.md`, AP8, wörtlich. Was an Punkt 1 einen Neustart braucht, wird gegen den Ersatz-Dienst als „schließen und wieder öffnen“ geprüft und mit AP6b geschlossen. Dazu:

- **I6.** Bilder am Schaufenster in Hell und Dunkel für ein Element (wie in Skizze 3: „Enclosure“), eine Anforderung, eine Schnittstelle mit ihren Enden, eine Notiz, „nichts gewählt“, „mehreres gewählt“, ein abgelehntes Feld und ein fehlerhaftes Feld. Sie gleichen dem Muster `05-inspector.html` und der Skizze 3. Ein Test misst Breite der Beschriftung, Zeilenhöhe und Kopf gegen die benannten Werte.
- **I7.** Die Objektauswahl bietet für jede Beziehung der Stufe genau die Ziele an, die das Schema erlaubt (Test über alle Beziehungen und Typen); eine unerlaubte Verknüpfung lässt sich über die Oberfläche nicht anlegen.
- **I8.** Der Inspector ist ganz per Tastatur bedienbar (Abschnitt 14); kein Feld verliert eine Eingabe, wenn das ausgewählte Objekt wechselt, ohne sie zu übernehmen oder zu verwerfen, wie 11.3 es sagt.
- **I9.** Ändert sich das Objekt von anderswo (Tabelle, Graph, Undo, `session.reloaded`), zeigt der Inspector den neuen Stand; ein Feld, das gerade bearbeitet wird, behält die Eingabe des Nutzers, bis er übernimmt oder verwirft.
- **I10.** Der Editor für Markdown hält die Inhaltsrichtlinie ein (kein Eintrag in `showcase.complaints`) und nimmt Farben und Schrift aus den Tokens (der Wächter-Test bleibt grün).

Dazu wie immer: `pnpm check`, `pnpm test`, `pnpm app:build`, `pnpm test:app` sind sauber.

## 7. Festlegungen seit dem Plan

- Entscheidung Nr. 87: Für den Inspector gibt es ein freigegebenes Muster und eine Skizze. Fehlt im Design etwas, das der Nutzer sehen würde, hältst du an und meldest es; Werte und Texte erfindest du nicht. Was du nach den Regeln ableitest (17.1), listest du im Bericht auf.
- Der Kopf des Inspectors bleibt beim Rollen stehen.
- Kürzel ohne Haupttaste (`⌫`, `F2`) meinen im Inspector kein Objekt (`docs/design.md`, „Änderungen seit der Design-Runde“); Löschen geht dort über „More actions“.
- Die Inhaltsrichtlinie des Fensters wird nicht gelockert.
- Das Schreiben in die Zwischenablage ist im Fenster gesperrt; „Copy key“ baust du nicht.

## 8. Erlaubte neue Abhängigkeiten

Für den Editor, in den Versionen aus `docs/architecture/07-pakete.md`: `@codemirror/state`, `@codemirror/view`, `@codemirror/commands`, `@codemirror/language`, `@codemirror/lang-markdown`, mit dem, was sie selbst mitbringen. Sonst keine. Bringt eines davon ein Paket ohne Lizenztext in die Anwendung, meldest du es (so ging es AP10 mit `react-compiler-runtime`).

## 9. Wann du anhältst und meldest

- Die Architektur passt nicht zu dem, was du bauen sollst.
- Du brauchst eine Datei außerhalb von Abschnitt 4, eine geschützte Datei oder ein weiteres Paket.
- Ein Abnahmepunkt ist so nicht erfüllbar.
- Im Design fehlt etwas, das der Nutzer sehen würde, oder zwei Stellen widersprechen sich.
- Ein Baustein von AP7a oder ein Feld von AP9 hat einen Fehler oder reicht nicht.
- Ein Befehl, den der Inspector braucht, fehlt in `02-befehle.md`, Abschnitt 7.

## 10. Fertig

Wie in deiner Agenten-Datei beschrieben. Führe im Bericht von Anfang an eine kurze Liste „Stand“. Zusätzlich im Bericht: wie ein Modul einen Abschnitt beiträgt; wie das Kontextmenü (AP11) die Objektauswahl für „Link to“ nutzt; alles Abgeleitete. Deine Abschlussmeldung: höchstens 15 Zeilen.

## Korrektur, Runde 1

Stand: 22.12.2026. Der Prüfbericht `docs/plan/v0.1a/ap08-pruefung.md` urteilt „nicht bestanden“ (3 „muss“, 9 „sollte“). Alles läuft, die Bilder gleichen Muster und Skizze, jede Änderung ist ein Befehl, der Editor hält die Inhaltsrichtlinie. Die Eingangskontrolle der Leitung ist bestanden.

**Zuerst:** Führe `origin/stufe-v0.1a` in deinen Zweig zusammen (`git merge`, kein `rebase`); dort haben sich bisher nur Dokumente geändert. Lies den Prüfbericht ganz. **Später in dieser Runde** kommen AP10 (Systemgraph, mit der gemeinsamen Aktion „Delete“) und AP7b (Projekte) in den Stufen-Zweig; die Leitung meldet sich dann, du holst ihn noch einmal und erledigst die Punkte unter „Nach AP10“ und „Nach AP7b“. Beginne mit allem anderen.

**Regeln für diese Runde:** Jede Behebung beginnt mit einem Test, der die Lücke zeigt und vorher scheitert. Je Befund die kleinste Änderung. Die Nummern sind die des Prüfberichts.

| Befund | Stufe | Verlangt |
| --- | --- | --- |
| 1 | muss | Bei mehreren ausgewählten Objekten wird ein Ziel nur angeboten, wenn der Schritt als Ganzes geht (alle Verknüpfungen zusammen, auch Regeln wie „höchstens eine solche Verknüpfung am Ziel“). Was der Dienst als Stapel ablehnen würde, steht nicht in der Auswahl; ein Eintrag ohne Ziel ist aus. Test über alle Beziehungen der Stufe mit zwei Objekten |
| 2 | muss | „Mixed values“: In der geöffneten Auswahl ist kein Eintrag markiert. `↵` ohne eine Wahl ändert nichts; nichts wird geschrieben, bevor der Nutzer einen Eintrag gewählt hat. Gilt für jede Art von Feld bei mehreren Objekten. Test mit der Tastenfolge aus dem Prüfbericht |
| 3 | muss | Tests: Die Objektauswahl am Pluszeichen und unter „Link to“ bietet nie ein Objekt eines ausgeblendeten Moduls an. Die Gegenproben 3 und 4 des Prüf-Agenten scheitern danach |
| 4 | sollte | **`ui` kennt kein einzelnes Modul** (`04-code-aufbau.md`, Abschnitt 3). Im Inspector stehen keine Namen eines Moduls mehr fest: nicht die Regeln `architecture.unplaced-elements` und `architecture.interface-ends`, nicht die Reihenfolge der Beziehungen und die Gruppen, die auch ohne Verknüpfung dastehen, nicht `props.role`. Das Modul gibt es über seine Oberflächen-Seite hinein (ein Beitrag unter `inspector`, wie bei den Abschnitten). Braucht es dafür eine Ergänzung an `packages/extension-api` (Einstieg `ui`), ist sie erlaubt, nur ergänzend, mit Test. Wird daraus mehr als eine kleine Änderung, hältst du an und meldest es, bevor du umbaust |
| 5 | sollte | Die Suche nach Zielen friert das Fenster nicht ein: je gewähltem Objekt einmal die Nachbarn sammeln statt je Paar zwei Abfragen. Ein Test mit dem großen Projekt nennt die Zeit für 1, 50 und 100 Objekte; die Rohdaten stehen im Bericht. Die Grenze von 50 Objekten bleibt oder fällt nach dem Ergebnis; nenne es im Bericht |
| 6 | sollte | Nach dem Löschen einer Verknüpfung per Tastatur steht der Fokus an einer sinnvollen Stelle des Inspectors (die nächste Zeile, sonst der Kopf der Gruppe), nicht auf der Seite |
| 7 | sollte | „Undo“ in der Meldung nach dem Löschen einer Verknüpfung nimmt genau diese Aktion zurück (`docs/design.md`, 15.5, Regel 5): Ist es noch der letzte Schritt, mit dem gewöhnlichen Undo; sonst durch Wiederanlegen mit allem, was die Zeile trug. Trug sie etwas, das sich so nicht wiederherstellen lässt (unbekannte Felder), wird abgelehnt, mit dem Satz aus 15.5, Regel 4, statt still etwas zu verlieren |
| 8 | sollte | Ein Test im eigenen Bereich (nicht unter `tools/checks`) hält fest: Nur `packages/ui/src/fields/markdown-editor.tsx` bindet `@codemirror/*` ein und legt einen Editor an |
| 9 | sollte | Der Abschnitt „Notes“ steht an jedem Typ, den die Beziehung `concerns` als Ziel erlaubt, aus dem Schema gelesen, nicht aus einer Liste von Hand |
| 11 | sollte | Der Editor macht den ganzen Text nicht zweimal je Tastendruck zur Zeichenkette, wenn es sich mit kleiner Änderung vermeiden lässt; sonst im Bericht nennen |
| 12 | sollte | `fields/fields.css` steht im Bericht unter den geänderten Dateien. Der geänderte Test in `field-input.test.tsx` prüft wieder auch die Art der Meldung (`refusal`) |
| Frage 1 | sollte | **„Part of“ im Inspector hängt um** wie im Graph (entschieden von der Leitung): Das Pluszeichen an „Part of“ bietet die Elemente an, unter die das Element gehängt werden darf, und als ersten Eintrag „None“ zum Lösen aus der Einordnung (`ObjectPicker`, `onClear`; fehlt, wenn es schon nicht eingeordnet ist). Der Befehl (`element.move`) kommt von der Oberflächen-Seite von `architecture`, nicht als Name in `ui` (wie `create` bei `NotesSection`). Am Wurzelelement wird nichts angeboten |
| Frage 2 | sollte | **Vorschläge für „Label“ und „Role“** (`docs/design.md`, 17.4: „frei; Vorschläge: …“): Das Textfeld zeigt beim Bearbeiten die Vorschläge als Liste wie die Auswahl (8.4); freier Text bleibt erlaubt, `↵` ohne Wahl übernimmt das Getippte. Welche Vorschläge ein Feld hat, sagt die Oberflächen-Seite des Moduls; die Wörter stehen in `packages/texts`; im Schema und in den Dateien steht dazu nichts. Gilt in Inspector und Tabelle (derselbe Baustein) |
| Frage 3 | sollte | **Undo wechselt das Objekt nicht,** wenn das ausgewählte Objekt zu den betroffenen gehört (`docs/design.md`, 15.5, Regel 3). Die Stelle ist `packages/ui/src/state/app.ts`: nur diese eine Bedingung ergänzen, mit Test im Rahmen. AP10 und AP7b ergänzen in derselben Datei anderes; nichts umstellen |
| Nach AP10 | sollte | Sobald AP10 im Stufen-Zweig ist: (a) dein `use-fallback-action.ts` entfällt, es bleibt `use-standing-action.ts` von AP10; (b) **eine Fassung für das Löschen einer Verknüpfung:** Das Kreuz im Inspector ruft die gemeinsame Aktion aus `packages/ui/src/delete/`; dort gilt für Verknüpfungen dein Verhalten aus Befund 7 und eine Meldung, die die Objekte nennt (im Inspector „Deleted the link to “Tangara”.“, ohne Blickrichtung „Deleted the link between “ESP32 module” and “Tangara”.“). Dafür darfst du `packages/ui/src/delete/` an dieser einen Stelle ändern, mit Tests; (c) Befund 10: Der Test „`⌫` meint im Inspector kein Objekt“ prüft es jetzt wirklich, mit angemeldetem „Delete“; (d) „Delete“ und „Show in graph“ unter „More actions“ gegen die echten Aktionen prüfen |
| Nach AP7b | sollte | Sobald AP7b im Stufen-Zweig ist: Der Rahmen erkennt dort eine abgelehnte Eingabe, die beim Schließen verloren ginge. Halte dich an die Regel, die dann im Stufen-Zweig gilt (die Leitung nennt sie dir mit der Meldung), und prüfe sie für die Felder des Inspectors mit einem Test |

**Nicht in dieser Runde:** Die Regel für den Editor und die Version von `style-mod` trägt die Leitung in `07-pakete.md` ein. `03-module.md`, Abschnitt 4, passt die Leitung an (der Inspector mit „Properties“ und „Links“ gehört zu `ui`, die Module tragen Abschnitte bei).

Im Bericht oben ein Abschnitt „Runde 1“ mit einer Zeile je Befund: Test, der vorher scheiterte, und was geändert ist. Fertig bist du, wenn `pnpm check`, `pnpm test`, `pnpm app:build`, `pnpm app:self-test` und `pnpm test:app` sauber sind und der volle Lauf auf deinem allerletzten Commit auf Linux, Mac und Windows grün ist, auf dem Stand mit AP10 und AP7b. Abschlussmeldung: höchstens 12 Zeilen, mit dem letzten Commit und der Nummer des Laufs.
