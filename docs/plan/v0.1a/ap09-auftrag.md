# Auftrag AP9 Tabellen und Strukturbaum

| | |
| --- | --- |
| Stufe | v0.1a |
| Zweig, den du anlegst | `ap/v0.1a/09-tabellen` |
| Basis | Zweig `stufe-v0.1a`, mit dem zusammengeführten AP7a (`10238e6`). Den genauen Commit nennt dir die Startnachricht; er enthält diesen Auftrag |
| Rolle | Bau-Agent (`builder`), Opus, Denkstufe hoch (`high`) |
| Dein Bericht | `docs/plan/v0.1a/ap09-bericht.md` in deinem Zweig |
| Runde | 0 (erster Auftrag) |

## 1. Ziel

Jede Liste ist dieselbe Tabelle. Am Ende zeigen die Ansichten „Elements“, „Functions“, „Interfaces“, „Requirements“ und „Notes“ ihre Objekte in der gemeinsamen Tabelle aus `docs/design.md`, Abschnitt 10, mit Spalten aus dem Schema; die Ansicht „Structure“ zeigt den Strukturbaum der Elemente. Dazu baust du die Darstellung und die Eingabe je Datentyp als gemeinsame Bausteine: Die Tabelle nutzt sie in der Zelle, der Inspector (AP8, startet nach dir) in seinen Zeilen.

Gebaut und geprüft wird gegen den Ersatz-Dienst und am Schaufenster. Zur selben Zeit bauen AP6b (Dienst) und AP10 (Systemgraph).

## 2. Zuerst lesen

Pflicht, in dieser Reihenfolge:

1. `CLAUDE.md`
2. `docs/plan/v0.1a.md`, Abschnitt AP9
3. `docs/design.md`: „Wie diese Datei zu lesen ist“, „Änderungen seit der Design-Runde“; Abschnitt 10 ganz; 11.3 und 11.4 (Zeile eines Felds, Feld je Datentyp); 7.9; aus Abschnitt 8 die Bausteine, die du nutzt, und 8.24; Abschnitte 13, 14, 15.1 bis 15.3, 16; 17.1 bis 17.7; „Hinweise für den Bau“, Zeilen 16 und 17
4. `docs/design/muster/04-tabelle.html` mit `bausteine.css`, und `05-inspector.html` für die Felder
5. `docs/plan/v0.1a/ap07a-bericht.md`, Abschnitte 4, 5, 6 und 9: Ordner, Bausteine, wie man liest und schreibt, Aktionen anmeldet und das Schaufenster nutzt
6. `docs/architecture/03-module.md`, Abschnitte 3 und 5; `04-code-aufbau.md`, Abschnitte 3, 5 und 7
7. `docs/architecture/02-befehle.md`, Abschnitt 7 (die Befehle, vor allem `object.create`, `object.update`, `element.create`, `element.move`, `note.create`, die Befehle zu `view`) und Abschnitt 8
8. `docs/architecture/01-datenschema.md`: Abschnitt 5 (Felder, auch unbekannte und fehlerhafte), Abschnitt 7 (die Typen der Stufe; 7.6 `view`: Spalten, Sortierung, Filter, Gruppen), Abschnitt 8.1 (Aufbau über `contains`), Abschnitt 12 (Datentypen)
9. `docs/architecture/05-teststrategie.md`, Abschnitt 2 (T7, T8) und Abschnitt 6 (Zeitgrenze der Tabelle)
10. `docs/plan/v0.1a/ap04-bericht.md`, „Für die Nachbarn“

## 3. Umfang

Enthalten: der Inhalt von AP9 im Plan, wörtlich. Dazu:

1. **Felder je Datentyp** als gemeinsame Bausteine in einem eigenen Ordner von `packages/ui/src` (Vorschlag: `fields/`): je Datentyp der Stufe (Text, Markdown, Auswahl, Mehrfachauswahl, Ganzzahl, Größe mit Einheit, Phase, Status, Zeitpunkt, Verweis auf ein Objekt) die Darstellung nach 10.7 und die Eingabe nach 11.4, aus dem Schema gesteuert, mit dem Fehler am Feld (15.3) und der Darstellung eines fehlerhaften oder unbekannten Felds. Der Inspector setzt sie später in seine Zeilen; baue sie so, dass er nichts daran umbauen muss. Den Schalter „Total value“ an einer Kenngröße und die Abschnitte des Inspectors baut AP8.
2. **Die gemeinsame Tabelle** nach Abschnitt 10: Spalten aus dem Schema, Spaltenwahl und Breite, Sortieren, Filtern mit Filter-Marken (8.24), Gruppieren, die gespeicherte Ansicht als Objekt `view` (jede Änderung daran ist ein Befehl), Anlegen in der Tabelle, Ändern in der Zelle, Mehrfachauswahl, alles per Tastatur (10.2, Abschnitt 14). Zeilen werden nur gezeichnet, soweit sie sichtbar sind.
3. **Die fünf Tabellen** der Stufe und der **Strukturbaum** (10.8) mit Umhängen über `element.move`; die Ansichten hängen als Inhalt an den Seiten, die AP7a in `packages/modules/*/src/ui` angemeldet hat. Die Vorgabenamen der ersten Ansicht („All elements“ …) stehen in `packages/texts` (`defaultNameTexts`).
4. **Ausgeblendete Module:** Objekte fehlen, Verknüpfungen dorthin stehen als Zahl „hidden“ da; nutze die eine Lesefunktion aus AP7a (`useGraph`, `useVisibleModel`).
5. **Auswahl:** Was in der Tabelle oder im Baum ausgewählt ist, steht in der gemeinsamen Auswahl (`useSelection`); der Inspector und der Graph lesen sie.
6. **Aktionen:** „New element“, „New requirement“, „New note“ (Menü „File“), „Find in view“, „Rename“ melden deine Ansichten an, solange sie aktiv sind. Löschen baust du nicht: Die Aktion „Delete“ mit der Vorschau baut AP10 für die gemeinsame Auswahl.

Nicht enthalten: Inspector (AP8), Graph (AP10), Suche über alles, Befehlspalette, Einträge des Kontextmenüs (AP11), Projektliste (AP7b).

## 4. Dateien

| Ort | Was |
| --- | --- |
| `packages/ui/src/table/**` | die Tabelle und der Strukturbaum |
| `packages/ui/src/fields/**` (neu) | Darstellung und Eingabe je Datentyp |
| `packages/ui/src/components/` | nur neue Dateien für Bausteine, die noch fehlen (Filter-Marke 8.24). Vorhandene Bausteine änderst du nicht; steckt ein Fehler darin, meldest du ihn |
| `packages/modules/*/src/ui/**` | neue Dateien für deine Ansichten; in vorhandenen Dateien nur die Zeile, die den Inhalt an die Seite hängt |
| `packages/texts/src/**` | eine neue Datei für die Texte der Tabelle; vorhandene Dateien nur ergänzen |
| `apps/desktop/e2e/` | neue Testdateien für das Schaufenster und die Messung; vorhandene Dateien nicht ändern |
| `packages/ui/package.json`, `pnpm-lock.yaml` | durch die Pakete aus Abschnitt 8 |

AP10 arbeitet zur selben Zeit in `packages/ui/src/graph/` und an der Seite `architecture.graph`; AP6b in `packages/host` und am Dienst in `apps/desktop`. In `packages/ui/src/index.ts`, `packages/texts/src/index.ts` und den `index.ts` der Module nur ergänzen, nichts umstellen.

Geschützte Dateien fasst du nicht an. Brauchst du eine, hältst du an.

## 5. Was schon da ist

Steht im Bericht von AP7a, Abschnitte 4 und 9: die Bausteine, `useGraph()`, `useVisibleModel()`, `useSelection()`, `useSession().execute(name, input, fields)` mit den Gründen je Feld in `atFields`, `useAction`, das Schaufenster (`openShowcase`, `showcase.picture`, `showcase.service`), `completeBrowser()` für Tests in jsdom. Tests, die Maße brauchen, gehören ans Schaufenster. Ein `<style>`-Block einer Bibliothek scheitert an der Inhaltsrichtlinie; `showcase.complaints` zeigt es.

**Stand von AP7a beim Start (22.12.2026).** Das Paket ist zusammengeführt; drei Punkte aus seiner Nachprüfung werden gerade in einer zweiten Runde behoben und kommen in den Stufen-Zweig, während du baust. Die Leitung meldet sich dann, und du holst den Stufen-Zweig in deinen Zweig:

- Der Wächter-Test `tools/checks/fixed-values.test.ts` schlägt bisher auch bei Erlaubtem an, etwa bei einer Zahl als Faktor (`width / 2`) oder bei `z-index: 0`. Triffst du das, ändere die geschützte Datei nicht und verbiege deinen Code nicht: Baue weiter, nenne die Stelle im Bericht unter „Stand“, und prüfe nach dem Holen des Stufen-Zweigs noch einmal. Feste Farben, Schriftgrößen und Längen bleiben verboten.
- Tasten ohne Haupttaste (`⌫`, `F2`, `⇧1`): Welche Aktion eine solche Taste bekommt, entscheidet `packages/ui/src/window/reach.ts`. Bis die zweite Runde da ist, kennt es nur Textfelder und Dialoge. Melde Aktionen wie „Delete“ und „Rename“ ganz normal an; ob ein Bedienelement die Taste behält, regelt danach diese eine Stelle.
- Jede Seite hat ihre eigene Datei für den Inhalt (`docs/plan/v0.1a/ap07a-bericht.md`, Abschnitt 9, nennt sie je Seite); `react` steht in den `package.json` der Module.

## 6. Abnahmepunkte

Die Punkte 1 bis 4 aus `docs/plan/v0.1a.md`, AP9, wörtlich. Was an Punkt 1 einen Neustart braucht, wird gegen den Ersatz-Dienst als „schließen und wieder öffnen“ geprüft und mit AP6b geschlossen. Dazu:

- **T5.** Jede der fünf Tabellen zeigt die Objekte des Beispielprojekts mit den Spalten aus dem Schema; ein neues Feld im Schema erscheint als wählbare Spalte, ohne dass Code der Oberfläche geändert wird (Test mit einem Probe-Feld).
- **T6.** Jede Änderung in einer Zelle ist ein Befehl und ein Undo-Schritt; lehnt der Dienst ab, steht der Grund an der Zelle. Ein fehlerhaftes Feld wird als fehlerhaft gezeigt und lässt sich ersetzen oder leeren.
- **T7.** Spalten, Breiten, Sortierung, Filter und Gruppen einer Ansicht stehen im Objekt `view`; jede Änderung daran ist ein Befehl und lässt sich zurücknehmen.
- **T8.** Der Strukturbaum zeigt alle Elemente; Umhängen geht mit Maus und Tastatur, lehnt einen Kreis ab und ist ein Undo-Schritt. Nicht eingeordnete Elemente stehen so da, wie 10.8 es vorgibt.
- **T9.** Ist ein Modul ausgeblendet, fehlen seine Objekte in Tabelle und Baum, und Verknüpfungen dorthin stehen als Zahl da.
- **T10.** Bilder am Schaufenster in Hell und Dunkel für eine Tabelle mit Gruppen und Filter und für den Baum; sie gleichen dem Muster `04-tabelle.html` in Aufbau und Maßen. Der Test misst Zeilenhöhe und Kopfhöhe gegen die benannten Werte.
- **T11.** Die Felder je Datentyp haben Tests für Darstellung, Eingabe, Tastatur, Fehler am Feld und den fehlerhaften Wert, je Datentyp.

Dazu wie immer: `pnpm check`, `pnpm test`, `pnpm app:build`, `pnpm test:app` sind sauber.

## 7. Festlegungen seit dem Plan

- Entscheidung Nr. 87: Für Tabelle und Baum gibt es ein freigegebenes Muster. Du baust danach. Fehlt im Design etwas, das der Nutzer sehen würde, hältst du an und meldest es; Werte und Texte erfindest du nicht. Was du nach den Regeln ableitest (17.1), listest du im Bericht auf.
- Die Inhaltsrichtlinie des Fensters wird nicht gelockert. Einige Bausteine sind deshalb eigene statt die von Radix (`docs/design.md`, „Änderungen seit der Design-Runde“).
- Kürzel mit Buchstaben gelten nach der Aufschrift der Taste, Ziffern nach der Lage (ebenda).
- Das Schreiben in die Zwischenablage ist im Fenster gesperrt; „Copy key“ baust du nicht.

## 8. Erlaubte neue Abhängigkeiten

`@tanstack/react-table` und `@tanstack/react-virtual` in den Versionen aus `docs/architecture/07-pakete.md`. Sonst keine. Für das Feld „Markdown“ nimmst du ein gewöhnliches mehrzeiliges Eingabefeld, wenn 11.4 nichts anderes verlangt; verlangt es einen Editor, hältst du an und meldest es.

## 9. Wann du anhältst und meldest

- Die Architektur passt nicht zu dem, was du bauen sollst.
- Du brauchst eine Datei außerhalb von Abschnitt 4, eine geschützte Datei oder ein weiteres Paket.
- Ein Abnahmepunkt ist so nicht erfüllbar, etwa die Zeitgrenze.
- Im Design fehlt etwas, das der Nutzer sehen würde, oder zwei Stellen widersprechen sich.
- Ein Baustein von AP7a hat einen Fehler oder reicht nicht.
- Ein Befehl, den die Tabelle braucht, fehlt in `02-befehle.md`, Abschnitt 7.

## 10. Fertig

Wie in deiner Agenten-Datei beschrieben. Zusätzlich im Bericht: wie der Inspector (AP8) die Felder je Datentyp einbindet; wie der Graph (AP10) und das Kontextmenü (AP11) die Auswahl und deine Aktionen nutzen; die gemessenen Bildzeiten; alles Abgeleitete. Deine Abschlussmeldung: höchstens 15 Zeilen.

## Nachtrag vom 22.12.2026: zwei Punkte am Rahmen, die du mit einbaust

Die zweite Runde von AP7a ist im Stufen-Zweig. Hole ihn in deinen Zweig (`git merge origin/stufe-v0.1a`). Aus ihrer Nachprüfung (`docs/plan/v0.1a/ap07a-pruefung.md`, letzter Nachtrag) bleiben zwei kleine Punkte am Rahmen. Damit kein weiterer Bau-Agent läuft, baust du sie mit ein; sie gehören zu deinem Abnahmepunkt 4 (Bedienung per Tastatur). Erlaubt sind dafür genau diese zwei Dateien von AP7a mit ihren Tests:

| Punkt | Datei | Verlangt |
| --- | --- | --- |
| R2-1 | `packages/ui/src/window/workspace.tsx` | Wird ein Reiter aktiv, gibt der Rahmen den Fokus an die Fläche der Ansicht weiter, wenn sie eine mit `objectArea(…)` hat; sonst bleibt es wie bisher. Danach wirken `⇧1`, `F2` und `⌫` ohne weiteren Klick, und ihre Menüeinträge sind an (`docs/design.md`, 14.2, Regel 7, und 14.4). Zuerst der Test im Fenster, der vorher scheitert (Seite mit `objectArea`, Reiter über die Navigation geöffnet) |
| R2-3 | `packages/ui/src/window/reach.ts` (nur ein Test dazu) | Ein Test hält fest, dass ein Textfeld innerhalb einer Ansicht mit Objekten seine Tasten behält, auch wenn es eine der fünf Rollen trägt (`group`, `row`, `rowheader`, `gridcell`, `treeitem`); die Gegenprobe des Prüf-Agenten (Prüfung entfernt) scheitert danach |

Dazu gilt jetzt, wie angekündigt: Deine Ansichten setzen `{...objectArea(…)}` aus `@platform/ui` auf ihr Element; in der Tabelle ohne `object.rename`, weil `F2` dort die Zelle bearbeitet. Gib keinem Bedienelement, das `⌫` selbst braucht, eine der fünf Rollen. Einzelheiten: `docs/plan/v0.1a/ap07a-bericht.md`, Abschnitt 9. Nenne beide Punkte im Bericht unter „Dateien außerhalb der Tabelle“.
