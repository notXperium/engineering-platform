# Auftrag AP10 Systemgraph

| | |
| --- | --- |
| Stufe | v0.1a |
| Zweig, den du anlegst | `ap/v0.1a/10-systemgraph` |
| Basis | Zweig `stufe-v0.1a`, mit dem zusammengeführten AP7a (`10238e6`). Den genauen Commit nennt dir die Startnachricht; er enthält diesen Auftrag |
| Rolle | Bau-Agent (`builder`), Opus, Denkstufe sehr hoch (`xhigh`) |
| Dein Bericht | `docs/plan/v0.1a/ap10-bericht.md` in deinem Zweig |
| Runde | 0 (erster Auftrag) |

Der Plan sah für dieses Paket eine Probe mit einem Manager-Agenten vor. In dieser Sitzung kann ein Manager keine Agenten starten (Probe K7). Nach dem Ausweichweg aus `docs/arbeitsweise/README.md`, Abschnitt 6, baut deshalb ein einzelner Bau-Agent das ganze Paket: du.

## 1. Ziel

Der Graph ist ein Editor für das Modell. Am Ende zeigt die Ansicht „System graph“ die Elemente als verschachtelte Kästen mit ihren Verknüpfungen, und jede Geste darin (anlegen, verschieben, umhängen, verbinden, zuklappen, löschen) ist ein Befehl und ein Undo-Schritt. Das Aussehen folgt `docs/design.md`, Abschnitt 9, und dem Muster `docs/design/muster/03-systemgraph.html`; das Verhalten den Vorgaben aus Versuch 1.

Gebaut und geprüft wird gegen den Ersatz-Dienst und am Schaufenster. Zur selben Zeit bauen AP6b (Dienst) und AP9 (Tabellen, Strukturbaum, Felder je Datentyp).

## 2. Zuerst lesen

Pflicht, in dieser Reihenfolge:

1. `CLAUDE.md`
2. `docs/plan/v0.1a.md`, Abschnitt AP10 ganz: Inhalt, die acht Vorgaben aus Versuch 1, die Vorgabe aus der Logik-Prüfung, die Abnahmepunkte 1 bis 8
3. `docs/spikes/01-graph-editor.md`, Abschnitte 5 bis 8, und der Code unter `docs/spikes/code/graph/` (auch `bench/`): Ausgangspunkt, kein Bauteil. Er wird neu geschnitten und bekommt Tests
4. `docs/design.md`: „Wie diese Datei zu lesen ist“, „Änderungen seit der Design-Runde“; Abschnitt 9 ganz; 7.9; 8.10 bis 8.13, 8.20, 8.21; Abschnitte 13, 14, 15.1 bis 15.3 (darin die Rückfrage beim Löschen eines Elements), 16; 17.1 bis 17.7; „Hinweise für den Bau“, Zeilen 5 bis 12
5. `docs/design/muster/03-systemgraph.html` mit `bausteine.css`
6. `docs/plan/v0.1a/ap07a-bericht.md`, Abschnitte 4, 5, 6 und 9
7. `docs/architecture/01-datenschema.md`, Abschnitte 7.1, 7.3, 7.6 (`view`, Lage, zugeklappt, Knotenpunkt), 8.1, 8.2
8. `docs/architecture/02-befehle.md`, Abschnitt 7 (vor allem `element.create`, `element.move`, `element.delete`, `interface.connect`, `link.create`, `view.setNodes`, `batch`, `preview`) und Abschnitt 8
9. `docs/architecture/03-module.md`, Abschnitte 3 und 5; `04-code-aufbau.md`, Abschnitte 3, 4 (Arbeiter im Fenster), 5 und 7
10. `docs/architecture/05-teststrategie.md`, Abschnitt 2 (T7, T8, T10) und Abschnitt 6 (Zeitgrenzen des Graphen mit den drei Hinweisen)
11. `docs/plan/v0.1a/ap04-bericht.md`, „Für die Nachbarn“: `element.move` mit `position` im selben übergeordneten Element ersetzt nur `x` und `y`; `view.setNodes` ersetzt den Eintrag ganz

## 3. Umfang

Enthalten: der Inhalt von AP10 im Plan, wörtlich, mit allen Vorgaben. Dazu:

1. **Löschen mit Vorschau** als gemeinsame Aktion: Die Aktion „Delete“ (Menü „Edit“) wirkt auf die gemeinsame Auswahl (`useSelection`), gleich aus welcher Ansicht. Für Elemente zeigt sie die Rückfrage aus `docs/design.md`, 15.3, mit den Zahlen aus `preview` und führt `element.delete` aus; für anderes gilt die Zeile „Löschen ohne Folgen“ dort. Sie liegt in einem eigenen Ordner von `packages/ui/src` (Vorschlag: `delete/`) und ist immer angemeldet, sobald ein Projekt offen ist; die Tabellen (AP9) und das Kontextmenü (AP11) nutzen sie.
2. **Auswahl:** Was im Graph ausgewählt ist, steht in der gemeinsamen Auswahl; eine Auswahl aus Tabelle oder Prüfleiste („Show“, „Show in graph“) zeigt der Graph und rückt sie ins Bild.
3. **Aktionen des Menüs,** die zum Graph gehören, meldet die Ansicht an, solange sie aktiv ist: „New element“, „Show in graph“, „Zoom in“, „Zoom out“, „Actual size“, „Zoom to fit“, „Arrange graph“, „Find in view“, „Link to“, soweit Abschnitt 9 und 14.4 sie für den Graph vorsehen.
4. **Automatische Anordnung** mit `elkjs` in einem Arbeiter, nach Vorgabe 3; die Meldung beim Abbruch steht in 15.3.
5. **Messung im automatischen Lauf** (Abnahmepunkt 4): ein Test am Schaufenster nach dem Vorbild von `docs/spikes/code/graph/bench/`, mit dem großen Projekt aus `packages/testing`. Er läuft in `pnpm test:app` und hält die Grenzen aus `05-teststrategie.md`, Abschnitt 6, auf Linux, Mac und Windows; beachte die drei Hinweise dort zu Rechnern ohne Grafikkarte.
6. **Ebenen „Functions“ und „Requirements“** und die Filter nach Beziehung und Fachgebiet (9.9, 9.11); die Ebene „Requirements“ kommt aus der Oberflächen-Seite von `requirements` und fehlt, wenn das Modul ausgeblendet ist.

Nicht enthalten: Inspector (AP8), Tabellen und Strukturbaum (AP9), Suche über alles, Befehlspalette, Einträge des Kontextmenüs (AP11), Projektliste (AP7b).

## 4. Dateien

| Ort | Was |
| --- | --- |
| `packages/ui/src/graph/**` | die Graph-Fläche |
| `packages/ui/src/delete/**` (neu) | die Aktion „Delete“ mit der Rückfrage |
| `packages/ui/src/components/` | nur neue Dateien für Bausteine, die noch fehlen. Vorhandene änderst du nicht; steckt ein Fehler darin, meldest du ihn |
| `packages/modules/architecture/src/ui/**`, `packages/modules/requirements/src/ui/**` | neue Dateien für die Graph-Ansicht und die Ebenen; in vorhandenen Dateien nur die Zeile, die den Inhalt an die Seite `architecture.graph` hängt |
| `packages/texts/src/**` | eine neue Datei für die Texte des Graphen; vorhandene Dateien nur ergänzen |
| `apps/desktop/e2e/` | neue Testdateien für das Schaufenster und die Messung; vorhandene Dateien nicht ändern |
| `packages/testing/src/` | nur, falls das große Projekt für die Messung eine neue Hilfe braucht: neue Datei, `index.ts` nur ergänzen |
| `packages/ui/package.json`, die Bau-Einstellungen von `apps/desktop` (nur für den Arbeiter), `pnpm-lock.yaml` | durch die Pakete aus Abschnitt 8 |

AP9 arbeitet zur selben Zeit in `packages/ui/src/table/`, `packages/ui/src/fields/` und an den Seiten der Tabellen; AP6b in `packages/host` und am Dienst. In `packages/ui/src/index.ts`, `packages/texts/src/index.ts` und den `index.ts` der Module nur ergänzen, nichts umstellen.

Geschützte Dateien fasst du nicht an. Brauchst du eine, hältst du an.

## 5. Was schon da ist

Steht im Bericht von AP7a, Abschnitte 4 und 9: die Bausteine (Dialog, Menü, Popover, Meldung, Hinweisband, eigener Rollbalken), `useGraph()`, `useVisibleModel()`, `useSelection()`, `useSession().execute(name, input, fields)`, `useAction`, das Schaufenster (`openShowcase`, `showcase.picture`, `showcase.service`). Tests, die Maße brauchen, gehören ans Schaufenster. Die Inhaltsrichtlinie erlaubt Arbeiter aus der eigenen Anwendung (`worker-src 'self'`), aber keinen `<style>`-Block zur Laufzeit: Von React Flow ist nur `@xyflow/react/dist/base.css` als Datei nötig (Hinweis 10); legt die Bibliothek trotzdem Stilregeln zur Laufzeit an, suchst du den Weg, den sie dafür vorsieht, und hältst an, wenn es keinen gibt.

**Stand von AP7a beim Start (22.12.2026).** Das Paket ist zusammengeführt; drei Punkte aus seiner Nachprüfung werden gerade in einer zweiten Runde behoben und kommen in den Stufen-Zweig, während du baust. Die Leitung meldet sich dann, und du holst den Stufen-Zweig in deinen Zweig:

- Der Wächter-Test `tools/checks/fixed-values.test.ts` schlägt bisher auch bei Erlaubtem an, etwa bei einer Zahl als Faktor (`width / 2`) oder bei `z-index: 0`. Triffst du das, ändere die geschützte Datei nicht und verbiege deinen Code nicht: Baue weiter, nenne die Stelle im Bericht unter „Stand“, und prüfe nach dem Holen des Stufen-Zweigs noch einmal. Feste Farben, Schriftgrößen und Längen bleiben verboten.
- Tasten ohne Haupttaste (`⌫`, `F2`, `⇧1`): Welche Aktion eine solche Taste bekommt, entscheidet `packages/ui/src/window/reach.ts`. Bis die zweite Runde da ist, kennt es nur Textfelder und Dialoge. Melde Aktionen wie „Delete“ und „Rename“ ganz normal an; ob ein Bedienelement die Taste behält, regelt danach diese eine Stelle.
- Jede Seite hat ihre eigene Datei für den Inhalt (`docs/plan/v0.1a/ap07a-bericht.md`, Abschnitt 9, nennt sie je Seite); `react` steht in den `package.json` der Module.

## 6. Abnahmepunkte

Die Punkte 1 bis 8 aus `docs/plan/v0.1a.md`, AP10, wörtlich. Was an Punkt 3 einen Neustart braucht, wird gegen den Ersatz-Dienst als „schließen und wieder öffnen“ geprüft und mit AP6b geschlossen. Dazu:

- **G9.** Bilder am Schaufenster in Hell und Dunkel: das Beispielprojekt aufgeklappt, mit einem zugeklappten Subsystem und gehobener Linie mit Anzahl, mit einem Knotenpunkt, in kleiner Zoomstufe, und die Rückfrage beim Löschen. Sie gleichen dem Muster `03-systemgraph.html`. Ein Test misst Kasten, Kopfzeile eines Subsystems und Raster gegen die benannten Werte.
- **G10.** Die Ableitung der Knoten und Linien aus dem Modell ist eine reine Funktion mit Tests: Heben der Linien (Vorgabe 4), Lage des Knotenpunkts (Logik-Prüfung), ausgeblendete Module, Identität unveränderter Einträge (Vorgabe 1). Eigenschaftstest: Für beliebige Zustände „zugeklappt“ endet keine Linie an einem unsichtbaren Kasten.
- **G11.** Jede Geste per Maus hat einen Weg per Tastatur (Abschnitt 14), und der Fokus ist sichtbar.
- **G12.** Die Aktion „Delete“ arbeitet auch, wenn die Auswahl aus einer anderen Ansicht kommt (Test ohne Graph im Bild), und nennt für das Mainboard des Beispielprojekts „10 child elements“, „64 links“, „11 interfaces …“.
- **G13.** Kein Verstoß gegen die Inhaltsrichtlinie und kein nicht gefangener Fehler im Fenster, auch mit Arbeiter (`showcase.complaints`).

Dazu wie immer: `pnpm check`, `pnpm test`, `pnpm app:build`, `pnpm test:app` sind sauber.

## 7. Festlegungen seit dem Plan

- Entscheidung Nr. 87: Für den Graph gibt es ein freigegebenes Muster, auch für die gehobene Linie und die Kopfzeile eines Subsystems. Du baust danach. Fehlt im Design etwas, das der Nutzer sehen würde, hältst du an und meldest es; Werte und Texte erfindest du nicht. Was du nach den Regeln ableitest (17.1), listest du im Bericht auf.
- `links` in der Vorschau von `element.delete` zählt die Verknüpfungen der gelöschten Elemente (`02-befehle.md`, Abschnitt 7).
- Die Inhaltsrichtlinie des Fensters wird nicht gelockert.
- Kürzel mit Buchstaben gelten nach der Aufschrift der Taste, Ziffern nach der Lage (`docs/design.md`, „Änderungen seit der Design-Runde“).
- Lage und Aussehen gehören in `view`, nie in das Element.

## 8. Erlaubte neue Abhängigkeiten

`@xyflow/react` und `elkjs` in den Versionen aus `docs/architecture/07-pakete.md`; der Lizenztext von `elkjs` liegt der gebauten Anwendung bei (`07-pakete.md`, Abschnitt 6). Sonst keine.

## 9. Wann du anhältst und meldest

- Die Architektur passt nicht zu dem, was du bauen sollst.
- Du brauchst eine Datei außerhalb von Abschnitt 4, eine geschützte Datei oder ein weiteres Paket.
- Ein Abnahmepunkt ist so nicht erfüllbar, vor allem eine Zeitgrenze: Dann nennst du die Messwerte je System und was du versucht hast.
- Im Design fehlt etwas, das der Nutzer sehen würde, oder zwei Stellen widersprechen sich.
- Ein Baustein von AP7a hat einen Fehler oder reicht nicht.
- Ein Befehl, den der Graph braucht, fehlt in `02-befehle.md`, Abschnitt 7.

## 10. Fertig

Wie in deiner Agenten-Datei beschrieben. Führe im Bericht von Anfang an eine kurze Liste „Stand“. Zusätzlich im Bericht: die Messwerte je System; wie Tabelle und Kontextmenü die Aktion „Delete“ und „Show in graph“ nutzen; alles Abgeleitete. Deine Abschlussmeldung: höchstens 15 Zeilen.

## Korrektur, Runde 1

Stand: 22.12.2026. Der Prüfbericht `docs/plan/v0.1a/ap10-pruefung.md` urteilt „nicht bestanden“ (3 „muss“, 10 „sollte“). Ableitung, Befehle, Importgrenzen und Messung sind in Ordnung und gut getestet; alle Abnahmepunkte außer G11 sind erfüllt. Die Eingangskontrolle der Leitung ist bestanden.

**Zuerst:** Führe `origin/stufe-v0.1a` in deinen Zweig zusammen (`git merge`, kein `rebase`). Dort ist jetzt AP9 (Tabellen, Strukturbaum, Felder, `ObjectPicker`). Konflikte sind möglich in `packages/ui/src/index.ts`, `packages/texts/src/index.ts`, den `index.ts` der Module, `packages/ui/package.json` und im Lockfile; beide Seiten bleiben vollständig erhalten. Lies den Prüfbericht ganz.

**Regeln für diese Runde:** Jede Behebung beginnt mit einem Test, der die Lücke zeigt und vorher scheitert. Je Befund die kleinste Änderung. Die Nummern sind die des Prüfberichts.

| Befund | Stufe | Verlangt |
| --- | --- | --- |
| 1 | muss | Eine bloße Auswahl ist nie ein Befehl. Kommt eine Auswahl von außen (Tabelle, Inspector, Prüfleiste, nach Undo), rückt der Graph nur ins Bild, was schon zu sehen ist, oder den zugeklappten Kasten darum; er klappt nichts auf, schaltet keine Ebene ein und hebt keinen Filter auf. Das tun nur die ausdrücklichen Aktionen „Show in graph“ und „Show“ an einem Befund (`docs/design.md`, 8.10). Zuerst der Test: Undo einer Änderung an einer Anforderung lässt „Redo“ stehen und ändert die Ansicht nicht. Dazu der Nebenfund: Der Filter nach Beziehungen wird nicht aufgehoben, wenn die Kennung unbekannt ist oder die Verknüpfung zum Enthaltensein gehört |
| 2 | muss | Der Fokus geht nach keiner Geste verloren (G11; 14.2): nach dem Löschen eines Kastens (mit und ohne Rückfrage) und einer Linie und nach „Part of“ per Tastatur steht er an einer sinnvollen Stelle der Fläche (der Nachbar, der übergeordnete Kasten oder die Fläche selbst), und die nächste Taste wirkt. Tests, die den Fokus direkt nach der Geste lesen, ohne Undo und Redo dazwischen. Der Satz im Bericht zum Fokus nach dem Löschen einer Linie wird berichtigt |
| 3 | muss | Ein Test für den Schutz der Meldung „Undo“ nach dem Löschen: Liegt ein neuerer Befehl darüber, nimmt der Klick nichts zurück und sagt es. Die Gegenprobe des Prüf-Agenten (Schutz entfernt) scheitert danach. Dass es kein gezieltes Undo gibt, bleibt für v0.1a so |
| 4 | sollte | Eine Notiz wird ohne Rückfrage gelöscht, auch wenn sie Verknüpfungen hat (`docs/design.md`, 15.3, „Löschen ohne Folgen“) |
| 5 | sollte | **Eine Objektauswahl.** Es bleibt die Fassung von AP9 (`ObjectPicker` in `packages/ui/src/fields/object-picker.tsx`). Du nimmst sie im Graph (`graph/link-menu.tsx`) und entfernst deine eigene (`packages/ui/src/components/picker.tsx`, `picker.css`). An `object-picker.tsx` änderst du nichts: Die Datei gehört in dieser Welle AP8, das dort auch die Ordnung „zuletzt benutzt“ ergänzt. Fehlt dir an `ObjectPicker` etwas (außer „zuletzt benutzt“), meldest du es, statt die Datei zu ändern |
| 6 | sollte | **Beschriftung einer Linie (entschieden, L-39; `docs/design.md`, „Änderungen seit der Design-Runde“):** Sie ist höchstens 140 breit und nie breiter als die freie Strecke, auf der sie liegt; sie liegt nie unter einem Kasten. Reicht der Platz nicht für die Regel aus 4.x zum Kürzen (mindestens ein paar Zeichen und „…“), entfällt sie an dieser Linie und steht im Tooltip der Linie. Dass Linien hinter Kästen durchlaufen können, bleibt in dieser Stufe |
| 7 | sollte | Die Doppellinie ist auch unter 50 % als Doppellinie zu erkennen, wie im Muster, Abschnitt `#zoom` (dort dunkel 7, heller Kern 5; von der Leitung am Muster nachgemessen). Die Aussage im Bericht, das Muster zeige sie dort ganz dunkel, stimmt nicht. Halte die Strichbreiten dafür in Bildpunkten fest oder sorge anders dafür, dass beide Ränder sichtbar bleiben (9.5: nie zu verwechseln) |
| 8 | sollte | „Keep arrangement“ schickt nur Einträge, die es noch gibt; es scheitert nicht, wenn dazwischen gelöscht, zurückgenommen oder von anderswo geändert wurde |
| 9 | sollte | Umhängen per Tastatur („Part of“) behält Größe und „zugeklappt“ wie das Umhängen mit der Maus (ein `batch`) |
| 10 | sollte | Die Eigenschaftstests der Ableitung decken auch die Ebenen „Functions“ und „Requirements“, den Filter nach Fachgebiet, `scope` und den Knotenpunkt ab (im innersten gemeinsamen Kasten; je sichtbarem Ende eine Linie; nichts doppelt; die Anzahl einer gehobenen Linie stimmt). Die Probe des Prüf-Agenten liegt unter `/tmp/claude-0/s/369326977726/scratchpad/pruef-ap10/` als Vorbild |
| 11 | sollte | Die Zeilen `[speed]` der drei Systeme liegen als Datei im Zweig (`docs/plan/v0.1a/ap10-messwerte.md`), aus dem letzten vollen Lauf. Der Test „bedienbar während der Anordnung“ prüft auch, dass sich die Ansicht während des Rechnens wirklich bewegt hat |
| 12 | sollte | Die reinen Funktionen der Ableitung (`structure`, `placement`, `routes`, `steps`, `arrange`) binden weder React Flow noch ELK ein; was sie von dort brauchen, kommt über eine Stelle (`flow.ts`, `arranger.ts`). Die Namen `element.delete`, `connects` und `interface` stehen nicht fest in `packages/ui`: Das Modul gibt sie auf demselben Weg hinein wie `StructureCommands` (was löscht ein Element, welche Beziehung sind die Enden einer Schnittstelle). Wird daraus mehr als eine kleine Änderung, hältst du an und meldest es, bevor du umbaust |
| 13 | sollte | (a) Prüfe nach dem Zusammenführen mit AP9, ob `view` unter `shows` der Seite „System graph“ die Auswahl nach Undo für Tabellen-Ansichten verändert (`packages/ui/src/state/app.ts`); Test dazu. (b) Ein Rechtsklick wählt im Graph zuerst aus, was unter dem Zeiger liegt (Kasten oder Linie), wie in der Tabelle; im Bericht, Abschnitt 9, steht, wo AP11 das Kontextmenü um die Fläche legt |
| G11 | muss | **Lösen aus der Einordnung per Tastatur (entschieden, L-39):** Unter „Link to“, „Part of“ steht als erster Eintrag „None“ (so heißt der leere Eintrag einer Auswahl, `docs/design.md`, 11.4; `ObjectPicker` hat ihn als `onClear`). Er führt `element.move` mit `parent: null` aus. Er fehlt, wenn das Element schon nicht eingeordnet ist, und in einer Ansicht, die auf ein Teil beschränkt ist (`scope`), wie bei der Maus. „Part of“ erscheint auch, wenn es sonst kein Ziel gibt |
| 14.4 | sollte | `⌘N` legt im Graph im ausgewählten Kasten an und, wenn kein Kasten ausgewählt ist, nicht eingeordnet (`docs/design.md`, 14.4: „im Graph im ausgewählten Kasten, … sonst nicht eingeordnet“); bisher immer im Gerät |

**Nicht in dieser Runde:** der Herkunftshinweis von React Flow (`hideAttribution`); die Leitung hat den Nutzer gefragt, bis zur Antwort bleibt es, wie es ist. Ein gezieltes Undo. Linien, die Kästen ausweichen.

Im Bericht oben ein Abschnitt „Runde 1“ mit einer Zeile je Befund: Test, der vorher scheiterte, und was geändert ist. Fertig bist du, wenn `pnpm check`, `pnpm test`, `pnpm app:build`, `pnpm app:self-test` und `pnpm test:app` sauber sind und der volle Lauf auf deinem allerletzten Commit auf Linux, Mac und Windows grün ist; die Messtests brauchen einen ruhigen Rechner (scheitern lokal unter Last nur sie, nenne es mit der Last, maßgeblich ist dann der Lauf bei GitHub). Bekommt der Mac keinen Rechner und bricht GitHub ihn ab, melde es. Abschlussmeldung: höchstens 12 Zeilen, mit dem letzten Commit und der Nummer des Laufs.
