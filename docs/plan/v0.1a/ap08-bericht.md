# Bericht AP8 Inspector

| | |
| --- | --- |
| Zweig | `ap/v0.1a/08-inspector` |
| Geprüfter Commit | `d3d5d4a`; danach nur dieser Bericht |
| Basis | `stufe-v0.1a` bei `7de0494` |
| Runde | 0 |
| Modell | Claude Opus 5.6 (`claude-opus-5-6`); Denkstufe laut Auftrag hoch, von mir nicht nachprüfbar |

## 1. Ergebnis

Fertig, bis auf zwei Einträge, die auf AP10 warten: „Delete“ und „Show in graph“ sind im Menü und an der Schaltfläche da, aber aus, bis AP10 sie anmeldet. Der Inspector zeigt und ändert jedes Objekt der Stufe, eine ausgewählte Verknüpfung und mehrere Objekte; der Editor für Markdown läuft unter der unveränderten Inhaltsrichtlinie. Punkt 1 ist auch mit dem echten Dienst und einem echten Neustart geprüft.

## 2. Abnahmepunkte

Dateien ohne Pfad liegen in `packages/ui/src/inspector/`, `e2e/` ist `apps/desktop/e2e/`.

| Nr. | Punkt, in Stichworten | Test (Datei und Name) | Stand |
| --- | --- | --- | --- |
| 1 | Jedes Feld jedes Typs ändern, steht nach einem Neustart so da | `inspector.test.tsx`: „can each be changed in one step, and are the same after the project was closed“ (Element, Funktion, Schnittstelle, Anforderung, Notiz), „are emptied, each with its data type“; mit echtem Dienst und Neustart `e2e/inspector-restart.test.ts` | erfüllt |
| 2 | Eine Änderung ist ein Undo-Schritt | derselbe Test (Revision steigt um 1, ein Undo stellt den alten Wert her); für mehrere Objekte „take a change all at once, as one step“ | erfüllt |
| 3 | Unerlaubtes nicht angeboten; Ablehnung am Feld | `link-choices.test.ts`; `inspector.test.tsx`: „are made with the plus, which offers only what is allowed“, „show at the field why a value was refused, by the window or by the service“, „says at the title why it was refused …“ | erfüllt |
| 4 | Neues Feld im Schema ohne Code | `inspector.test.tsx`: „that only the schema knows appear and can be changed“ (vier Probe-Felder) | erfüllt |
| 5 | Fehlerhaftes Feld mit Wortlaut, ersetzen, leeren | `inspector.test.tsx`: Gruppe „a value that does not fit in the file“, auch am Titel, an `variants` und am Ende einer Schnittstelle | erfüllt |
| I6 | Bilder hell und dunkel, Maße | `e2e/inspector.test.ts`: Gruppe „the inspector looks like the pattern“; Bilder `inspector-*-light.png` und `-dark.png` in `apps/desktop/dist/pictures/` | erfüllt, Bilder selbst angesehen |
| I7 | Auswahl bietet genau die erlaubten Ziele | `link-choices.test.ts`: „has the types of the table“ (jede Beziehung gegen die Tabelle aus `01-datenschema.md`, 8), „is offered exactly if the service accepts it“ (sieben Objekte, alle Beziehungen, jedes Objekt des Beispielprojekts per Vorschau beim Dienst) | erfüllt |
| I8 | Tastatur; keine verlorene Eingabe | `inspector.test.tsx`: Gruppen „the keyboard alone“ und „what was typed is not lost“; `e2e/inspector.test.ts`: Gruppe „the inspector with real keys“ | erfüllt |
| I9 | Änderung von anderswo; Feld in Arbeit bleibt | `inspector.test.tsx`: Gruppe „a change from elsewhere“ (Befehl, Undo, `session.reloaded`, nur geöffnetes Feld) | erfüllt |
| I10 | Editor hält die Inhaltsrichtlinie ein, Aussehen aus Tokens | `e2e/inspector.test.ts`: „brings no style block along, and takes its looks from the tokens“; nach jedem Test der Datei `complaints` leer; Wächter-Test grün | erfüllt |
| N3 | „0,500“ ist 0,5 | `value-text.test.ts`: „is read from …: thousands never begin with a zero“ | erfüllt |
| N4 | Meldung nennt das Objekt | `field-input.test.tsx`: „gives the reason along if the text does not fit“; `object-table.test.tsx`: „and what does not fit is told“; `inspector.test.tsx`: „and if it does not fit, a message names the field and the object“ | erfüllt |

## 3. Prüfbefehle

Ausgeführt auf Commit `d3d5d4a`. `pnpm test:app` lief kurz vor dem Commit auf demselben Stand des Programms; danach änderte sich nur noch ein Suchausdruck in `object-table.test.tsx`.

    $ pnpm check
    ok     types (test) (46.6 s)
    ok     lint (80.0 s)      (alle acht Schritte ok)

    $ pnpm test
     Test Files  129 passed (129)
          Tests  4621 passed (4621)
    passed: 52, failed: 0

    $ pnpm app:build && pnpm app:self-test
    SELF-TEST-OK electron=45.8.2 platform=linux arch=x64 picture=yes window="Search or run a command Ctrl+K"

    $ pnpm test:app
     Test Files  10 passed (10)
          Tests  90 passed (90)

Ein voller Testlauf davor (`1888093`, Last bis 30) endete rot: „shows a faulty value …“ war ein echter Fehler im Test (Abschnitt 6), `tools/checks/check.test.ts` lief in seine Zeitgrenze. Im zweiten Lauf, bei Last um 13, war beides grün. Der Messtest der Tabelle war in jedem Lauf grün.

Bei GitHub: Linux auf `d3d5d4a` grün (Lauf 51055729481). Die Läufe zu `9553282` und `1888093` waren wegen desselben Tests rot. Mac und Windows stehen in der Abschlussmeldung.

## 4. Was gebaut wurde

| Ort | Inhalt |
| --- | --- |
| `packages/ui/src/inspector/` | `object-inspector.tsx`, `link-inspector.tsx`, `many-inspector.tsx` (die drei Fälle), `property-row.tsx` und `use-editing.ts` (Zeile eines Felds), `link-choices.ts` (welche Verknüpfungen, welche Ziele), `links-section.tsx`, `link-rows.tsx`, `add-link.tsx`, `link-to.tsx`, `notes-section.tsx`, `markdown-text.tsx` (Markdown gelesen), `memory.ts` (offene Abschnitte, begonnene Notizen) |
| `packages/ui/src/fields/markdown-editor.tsx` | Editor mit CodeMirror hinter der Schnittstelle von AP9 |
| `packages/ui/src/fields/object-picker.tsx` | zuletzt Gewähltes zuerst; das führt der Baustein selbst, seine Angaben sind unverändert |
| `packages/modules/kernel/src/ui/notes-section.tsx`, `requirements/src/ui/satisfied-requirements.tsx` | die zwei Abschnitte der Module |
| `packages/texts/src/inspector.ts` | Texte |

**Editor und Inhaltsrichtlinie.** CodeMirror bringt Grundregeln mit. In eine Seite mit `<head>` schreibt es sie als `<style>`-Block; wo es kein `<head>` gibt (vorgesehen für ein Shadow DOM), übergibt es sie als Stylesheet-Objekt (`adoptedStyleSheets`), das die Richtlinie erlaubt. Es entscheidet das einmal je Seite, beim ersten Editor. `withoutStyleBlock` in `markdown-editor.tsx` verbirgt `document.head` genau für diesen einen Aufruf. Die Richtlinie ist unverändert. Ergebnis am Schaufenster: `showcase.complaints` leer, kein `<style>` im Dokument. Ein echtes Shadow DOM ginge auch; dann fänden aber `isTextField`, „Undo“ im Menü und `aria-describedby` den Editor nicht. Der Weg hängt an einer Eigenheit von `style-mod`; ändert sie sich, scheitert der Test zu I10.

**Undo im Editor:** Solange er den Fokus hat, meldet er `edit.undo` und `edit.redo` selbst an, weil der Browser seine Schritte nicht kennt.

**So trägt ein Modul einen Abschnitt bei:** ein Eintrag unter `inspector` in seiner Oberflächen-Seite, mit `id`, `title`, `order`, `types` und `content`. Zwei fertige Inhalte gibt `@platform/ui` heraus:

    <LinkedObjectsSection object={object} relation="satisfies" direction="out" detail="status" />
    <NotesSection object={object} relation="concerns" create={(text, about) => ({ name, input })} />

Titel, Zahl, Auf- und Zuklappen kommen von selbst. Die Verknüpfungen, die ein solcher Abschnitt zeigt, verschwinden aus „Links“, weil er sie dort abmeldet; ist das Modul ausgeblendet, fehlt der Abschnitt, und „Links“ zeigt „2 hidden“.

**So nutzt das Kontextmenü (AP11) „Link to“:** `<LinkTo objects open onOpenChange items isMenuOpen onMenuOpenChange>` aus `@platform/ui` um einen Knopf. Mit `open` fragt es zuerst nach der Beziehung, dann nach dem Objekt, und verknüpft (mehrere Objekte in einem Schritt). `items` ist das gewöhnliche Menü desselben Knopfs. Ohne eigenen Knopf genügt `app.actions.run('object.link-to')`: Der Inspector meldet die Aktion als Letzter in der Reihe an, eine Ansicht mit eigenem „Link to“ (AP10) geht immer vor. Ist die rechte Leiste zugeklappt, gibt es die Aktion aus dem Inspector nicht.

## 5. Entscheidungen und Abgeleitetes

**Texte, die in keinem Muster stehen** (nach 17.1 und 17.6):

- „Deleted the link to “Tangara”.“ mit „Undo“ nach dem Kreuz (15.3: „eine Verknüpfung: kein Dialog; danach eine Meldung“). „Undo“ nimmt den Schritt zurück; geschah danach anderes, legt es dieselbe Verknüpfung wieder an (15.5, Regel 5). AP10 sagt in seinem Zweig „Deleted the link.“; die Leitung wählt.
- Platzhalter der Objektauswahl je Beziehung und Richtung: „Elements and functions that can satisfy this requirement“, „Elements that this interface can connect“ und so weiter. Das Beispiel in 8.9 nennt nur Elemente; erlaubt sind auch Funktionen.
- Undo-Texte: „Edit 3 elements“ (steht in 17.6 als Beispiel), „Create 3 links“ (wie „Delete 3 links“). „3 links selected“, wenn im Graph mehrere Linien ausgewählt sind.
- Nur vorgelesen: „ESP32 module: Port, Role“ am Aufklappen einer Zeile.

**Verhalten:**

- Kennung und Titel stehen nur im Kopf, wie in Skizze 3, und als Zeile nur, wenn etwas mit ihnen nicht stimmt. Unbekannte Felder und fehlerhafte Teile ohne Feld (etwa `variants`) stehen am Ende, damit „Show“ an ihrem Befund etwas zeigt.
- Lange einzeilige Werte brechen um, wie `.prop__value` im Muster. Das Zeichen „Bearbeiten“ liegt über dem Zeilenende, damit der Wert die ganze Breite hat.
- Der Wortlaut eines fehlerhaften Werts steht mit seinen Anführungszeichen da (`"two"`), wie im Muster. Die Zelle der Tabelle zeigt ihn ohne.
- „Clear“ fehlt bei Pflichtfeldern: Der Dienst würde es ablehnen.
- „Total value“ wirkt sofort und lässt eine getippte Zahl stehen; ohne Wert geht der Schalter mit der ersten Zahl mit. `⇥` führt von der Zahl auf den Schalter.
- `⇥` mit einem Wert, der nicht passt, bleibt im Feld.
- „Not placed“ und „Incomplete“ kommen aus den Befunden der Module; die Regel steht nicht noch einmal in `ui`.
- Die Zahl im Kopf von „Links“ zählt ausgeblendete Verknüpfungen mit. An der Gruppe eines ausgeblendeten Moduls fehlt das Pluszeichen, wie im Muster.
- Ein geöffneter leerer Abschnitt ist beim nächsten leeren Objekt wieder zu.
- Port und Role klappen auch per Tastatur auf: Die Zeile ist ein eigener Halt für `⇥`.
- Eine begonnene Notiz bleibt am Objekt, bis der Nutzer sie anlegt oder verwirft; das Feld zeigt dann ihre erste Zeile. Angelegt wird sie nie von selbst, weil es dafür „Add note“ gibt.
- Verweise in Markdown öffnen im Browser, nur `http` und `https`. HTML wird als Text gezeigt.
- „Link to“ lässt Beziehungen ausgeblendeter Module weg; was gerade kein Ziel hat, ist aus.
- „Link to“ für mehr als 50 Objekte zugleich ist aus. Die Regeln werden je Paar gefragt; gemessen mit 5.000 Objekten dauerte „Relates to“ für 100 Objekte 3,3 Sekunden.
- „Open“ fehlt unter „More actions“, weil das Objekt schon offen ist.
- Das Menü zeigt bei „Rename“ `F2`. Im Inspector wirkt die Taste nach L-35 nicht.

## 6. Geänderte Tests und Dateien außerhalb des Inspectors

| Datei | Änderung |
| --- | --- |
| `fields/field-input.tsx`, `table/table-grid.tsx`, `table-row.tsx`, `structure-tree.tsx` | N4, von der Leitung am 22.12.2026 freigegeben: der Name des Objekts wird mitgegeben |
| `fields/field-input.test.tsx` | N4: alt „Can’t change “Sample”: enter a whole number.“, neu „Can’t change “Sample” of “Mainboard”: enter a whole number.“; ohne Namen gilt der alte Satz, auch geprüft. Der Test zum Markdown-Feld verlangte ein `TEXTAREA`; jetzt fragt er nach einem mehrzeiligen Textfeld (`aria-multiline`), weil der Baustein nach Auftrag ein Editor ist |
| `table/object-table.test.tsx` | N4: alt „Can’t change “Quantity”: enter a whole number of 1 or more.“, neu „Can’t change “Quantity” of “Mainboard”: …“ (zwei Stellen). „shows a faulty value …“ sucht Satz und „Clear“ jetzt in der Tabelle: Der Test nahm an, dass der Inspector leer ist; jetzt steht beides auch dort |
| `texts/src/commands.ts` | zwei vorhandene Texte kennen zusätzlich eine Anzahl |
| `packages/ui/package.json`, `pnpm-lock.yaml` | die fünf erlaubten Pakete |

Zur Kürzung langer Namen in Meldungen (Freigabe zu N4): Im Code gibt es sie nirgends, Meldungen brechen um (4.3, Regel 6). Ich habe sie deshalb nicht eingeführt.

Abweichungen von `docs/architecture/`: keine. Für `07-pakete.md`, von der Leitung einzutragen: Mit den fünf Paketen kommen mittelbar auch `@codemirror/autocomplete`, `lang-css`, `lang-html`, `lang-javascript`, `lint`, `streamparser` und `@lezer/lr`, `css`, `html`, `javascript` sowie `@marijn/find-cluster-break`. Alle MIT, alle mit Lizenztext. Die Parser für HTML, CSS und JavaScript landen nicht im gebauten Fenster.

## 7. Gegenproben

Code verändert, Test scheitert, Code zurück:

| Verändert | Scheitert |
| --- | --- |
| Auswahl bietet auch Unerlaubtes an | 9 Tests, darunter „is offered exactly if the service accepts it“ |
| Das Feld folgt dem neuen Wert, statt den Stand beim Öffnen zu behalten | „is not undone by a field that was only opened“ |
| Beim Wechsel des Objekts wird nicht gespeichert | alle fünf Tests der Gruppe „what was typed is not lost“, die das prüfen |
| „Links“ zeigt auch, was ein Abschnitt eines Moduls zeigt | 4 Tests |
| Der Fokus kommt nach der Objektauswahl nicht zurück | „are made with the plus …“ |
| CodeMirror darf seinen `<style>`-Block anlegen | „brings no style block along …“ |
| Der zweite Klick eines Doppelklicks trifft, was darunter liegt | „opens the other object with a double click …“ |

## 8. Offen und Fragen an die Leitung

1. **„Part of“ an einem eingeordneten Element.** Das Pluszeichen (es steht in Skizze 3) öffnet eine leere Auswahl, weil das Schema nur ein übergeordnetes Element erlaubt und I7 „genau die erlaubten Ziele“ verlangt. AP10 hängt unter „Part of“ um (`element.move`). Vorschlag: im Inspector ebenso.
2. **Vorschläge für „Label“ und „Role“** (17.4: „frei; Vorschläge: …“) baut bisher niemand; der Baustein dafür gehört zu den Feldern.
3. **Undo wechselt das Objekt.** Zeigt die aktive Ansicht das Betroffene nicht, wählt der Rahmen es aus (15.5, Regel 3), auch wenn der Inspector es gerade zeigt. Nimmt man an einer Schnittstelle „Role“ zurück, während „Notes“ offen ist, springt er zum Element am Ende. Betrifft `state/app.ts`; Vorschlag: nicht wechseln, wenn das ausgewählte Objekt zu den betroffenen gehört.
4. Nach dem Zusammenführen von AP10: `use-fallback-action.ts` tut dasselbe wie dort `use-standing-action.ts`; eines genügt.
5. Ein abgelehnter Wert, dessen Grund schon am Feld steht, ist nach dem Wechsel des Objekts ohne weitere Meldung weg. So hat es AP9 festgelegt; der Inspector hält es ebenso.

## 9. Nicht geprüft

- „Delete“ und „Show in graph“ mit AP10 zusammen; geprüft ist, dass die Einträge einer angemeldeten Aktion folgen.
- Mac und Windows nur über die Läufe bei GitHub; Bilder von dort habe ich nicht gesehen.
- Vorleseprogramme mit eigenen Ohren; geprüft sind Rollen, Namen und Zustände.
- Eingaben für Zeichen, die aus mehreren Tasten entstehen (etwa Japanisch), im Editor.
- Der Kontrastmodus. Die kleinste Breite der Leiste (280) habe ich angesehen, ohne eigenen Test.
- Ein Verweis in Markdown bis in den Browser des Systems; geprüft sind Adresse und Ziel.
- Eingaben beim Schließen des Projekts oder Beenden: gehört AP7b.

## 10. Stand

- 11:28 Zweig angelegt, Unterlagen gelesen, Bericht begonnen (`a5f93bf`).
- 11:33 Probe am Schaufenster: CodeMirror ohne `<style>`-Block, keine Beschwerde.
- 11:45 `9553282` alle Teile des Inspectors, Editor, N3 und N4.
- 12:02 `1888093` Tests in jsdom, am Schaufenster und mit echtem Neustart.
- 12:19 `d3d5d4a` voller Lauf am Schaufenster sauber (90 Tests), Bilder angesehen.
- 12:26 voller Testlauf sauber, Gegenproben, Bericht vollständig.
