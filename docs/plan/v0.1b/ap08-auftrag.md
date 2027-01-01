# Auftrag AP8 Vorschau und Verknüpfen

| | |
| --- | --- |
| Stufe | v0.1b |
| Zweig, den du anlegst | `ap/v0.1b/08-vorschau` |
| Basis | Zweig `stufe-v0.1b`; den Commit nennt dir die leitende Sitzung in der Startnachricht (AP7a und AP7b sind dort zusammengeführt) |
| Rolle | Bau-Agent (`builder`), Opus, Denkstufe hoch (`high`) |
| Dein Bericht | `docs/plan/v0.1b/ap08-bericht.md` in deinem Zweig |
| Runde | 0 (erster Auftrag) |

Entwurf der leitenden Sitzung vom 01.01.2027, geschrieben, während AP5a baut. Die Leitung gleicht ihn mit dem ab, was AP6a bis AP7b gebaut haben, bevor sie dich startet; bei Widerspruch gilt die Startnachricht.

## 1. Ziel

Dateien hängen an den Objekten und lassen sich ansehen: Der Nutzer sieht ein Bild, ein PDF oder einen Text in der Anwendung, verknüpft eine Datei mit einem Element oder einer Anforderung samt ihrer Rolle, und sieht an der Datei, wer sie benutzt.

## 2. Zuerst lesen

Pflicht, in dieser Reihenfolge:

1. `CLAUDE.md`
2. `docs/plan/v0.1b.md`, Abschnitt 0 und Abschnitt AP8
3. `docs/design.md`: Abschnitt 10.9 („Inspector einer Datei“, „Dateien am Objekt“, „Ebene „Files“ im Systemgraph“), 9.9 (Ebenen), 11 (Inspector, vor allem 11.2 und 11.5), 12 (Suche, Befehlspalette, Kontextmenü), 13 (Zustände), 14 (Tastatur), 17.5 bis 17.7
4. Die Skizzen `docs/skizzen/v0.1b/01-dateien-ordner.html` (Inspector einer Datei mit Vorschau) und `03-dateien-am-element.html` (je hell und dunkel als Bild daneben)
5. `docs/architecture/04-code-aufbau.md`: Abschnitt 2 (die Vorschau ist ein Baustein von `ui`), Abschnitt 4 mit „Vorschau ohne gelockerte Inhaltsrichtlinie“ und den Sicherheitseinstellungen des Fensters, Abschnitt 3 (Importgrenzen)
6. `docs/architecture/07-pakete.md`: die Zeile „PDF-Vorschau“ und Hinweis 15 (die vier Dinge für den Bau)
7. `docs/architecture/03-module.md`, Abschnitt 4a: `GraphLayerDef` mit `side` und `only: 'linked'`; der Beitrag für gezogene Dateien
8. `docs/architecture/02-befehle.md`: `files.read` in Abschnitt 8; in Abschnitt 7 die Beziehung `has-file` mit der Pflichtangabe `role`
9. `docs/architecture/01-datenschema.md`: Abschnitt 8 (`has-file`), Abschnitt 10 („Bild im Markdown-Text“), 7.6 (Ansichten: Ebenen)
10. `docs/architecture/05-teststrategie.md`, Abschnitt 6: die Grenzen des Graphen und die Zeile zur Vorschau (1 s)
11. Die Berichte von AP7a und AP7b, je „Für die Nachbarn“

## 3. Umfang

Enthalten:

1. **Die Vorschau als Baustein in `ui`** (`preview`), hinter einer eigenen Schnittstelle: Bild, PDF und Text. Sie bekommt den Inhalt in Stücken über `files.read` und zeichnet Bilder und PDF-Seiten auf eine Zeichenfläche; Text zeigt sie als Text. Es entstehen keine Adressen der Arten `blob:`, `data:` oder `file:`; die Inhaltsrichtlinie und die Sicherheitseinstellungen des Fensters bleiben, wie sie sind (L-23). Eine unbekannte Art zeigt „No preview for this file type“ mit „Open file“, eine zu große Datei „This file is too large to preview“. Ändert sich die Datei während des Lesens (`stamp`), beginnt die Vorschau neu.
2. **PDF** mit `pdfjs-dist` in der Version aus `07-pakete.md`, eingebunden in genau einer Datei; ausgeliefert werden nur die Teile, die die Vorschau braucht. „Page 1 of 3“ mit zwei Pfeilen; ein PDF-Blatt bleibt auch im dunklen Modus hell.
3. **Inspector einer Datei:** die Abschnitte „Preview“ (mit „Open file“ und „Show in Finder“ oder „Show in File Explorer“, die aus dem Kopfmenü hierher umziehen) und „Links“ mit der Gruppe „Used by“, am Zeilenende die Rolle.
4. **Dateien am Objekt:** der Abschnitt „Files“ im Inspector jedes Objekts, das keine Datei ist, nach 10.9 und Skizze 3: Anzahl, Pluszeichen („Add file“, öffnet die Objektauswahl über die Dateien des Projekts), je Datei eine Zeile mit Rolle; aufgeklappt „Role“ als Auswahl (Original, Export, Document), eine kleine Vorschau und „Open file“. Die Rolle hat eine Vorgabe je Dateityp (`resources`, Einstieg `model`).
5. **Verknüpfen:** Die Oberfläche gibt beim Anlegen von `has-file` die Rolle mit und bietet die Beziehung damit auch in „Link to“ wieder an (L-82). Eine Datei aus dem Bereich „Files“ lässt sich auf ein Element ziehen, in Tabelle, Baum und Graph; Dateien aus dem Dateiverwalter, auf ein Objekt gezogen, werden aufgenommen und zugleich verknüpft (`files.add` mit `linkTo` und `role`), über den Beitrag für gezogene Dateien aus AP7b.
6. **Die Ebene „Files“ im Systemgraph:** `GraphLayerDef` bekommt `side` und `only: 'linked'`; die Ebene steht rechts außen und zeigt nur Dateien, die mit einem sichtbaren Element verknüpft sind. Eine fehlende oder unklare Datei trägt ihr Zeichen im Knoten. Die zwei Module mit Ebenen (`architecture`, `requirements`) nennen ihre Seite; am Bild ändert sich für sie nichts.
7. **Bild im Markdown-Text:** Ein Bild in einer Beschreibung oder Notiz nennt ein Artefakt über dessen `id`; gelesen zeigt die Anwendung die Vorschau, sonst den Titel als Verweis. Tabellen im gelesenen Markdown, wie der Plan sie nennt.
8. **Suche, Befehlspalette, Kontextmenü:** Die Suche findet eine Datei am Namen (das braucht keinen neuen Code; ein Test hält es fest). Die Aktionen zu Dateien stehen in der Befehlspalette und im Kontextmenü der Objekte, wo `docs/design.md`, Abschnitt 12, sie vorsieht.
9. **Der Abnahme-Test** verknüpft die Dateien des Beispielprojekts über die Oberfläche; der Vergleich mit dem Beispielprojekt lässt danach nichts mehr aus.

Nicht enthalten:

- **Vorschau weiterer Arten** (CAD, Tabellen, Office): spätere Stufen; die Schnittstelle des Bausteins lässt sie zu.
- **Alles mit GitHub und großen Dateien:** v0.1c.

## 4. Dateien

| Du darfst anlegen und ändern | Du darfst nur lesen | Gemeinsame Dateien |
| --- | --- | --- |
| `packages/ui/**`, `packages/modules/resources/src/ui/**`, `packages/extension-api/**` | alles unter `packages/core`, `protocol`, `host`, `artifacts`, `store`; `apps/desktop/src/main/**` | `packages/modules/architecture/src/ui/**`, `packages/modules/requirements/src/ui/**`: nur die Seite ihrer Ebenen |
| `packages/texts/**` | `docs/architecture/**`, `docs/design.md`, `docs/skizzen/**`, `tools/**`, `.github/**` | `packages/ui/package.json`, `pnpm-lock.yaml`: nur `pdfjs-dist`; `pnpm-workspace.yaml` nur, falls `07-pakete.md`, Hinweis 15, es verlangt (die Datei ist geschützt; die Leitung setzt dann das Etikett `regeln`) |
| `apps/desktop/e2e/**`: neue Tests; der Abnahme-Test und sein Vergleich | | `apps/desktop/**` außerhalb von `e2e/`: nur, was das Ausliefern der Teile von `pdfjs-dist` verlangt; vorher melden |
| `docs/plan/v0.1b/ap08-bericht.md`, `ap08-messwerte.md` | | `packages/testing/**`: nur, was der Ersatz-Dienst für deine Tests braucht |

Verlangt etwas eine andere geschützte Datei (die Liste steht in `tools/dev/protected-files.ts`), hältst du an und meldest es, bevor du sie änderst.

## 5. Was schon da ist

| Wo | Was | Seit |
| --- | --- | --- |
| `packages/modules/resources/src/ui/`, `packages/ui/` | Der Bereich „Files“, der Inspector einer Datei mit „Properties“, die Beiträge in `extension-api`, das Aufnehmen und der Beitrag für gezogene Dateien | AP7a, AP7b |
| `packages/ui/src/inspector/` | Abschnitte, Verknüpfungen, „Link to“, `markdown-text.tsx` | v0.1a, AP2 |
| `packages/ui/src/graph/` | Der Systemgraph mit Ebenen, Linien, die Kästen ausweichen, und den Messtests dazu | v0.1a, AP3 |
| `packages/ui/src/palette/`, `packages/ui/src/context-menu/` | Befehlspalette und Kontextmenü | v0.1a |
| `packages/protocol/`, `packages/host/` | `files.read` in Stücken; `files.add` mit `linkTo` und `role` | AP6a |

Aus den Paketen davor gilt, was im Auftrag von AP7a unter „Aus den Paketen davor“ steht (`ap07a-auftrag.md`, Abschnitt 5): nichts erfinden; drei Systeme über einen frühen Pull Request; Tests warten auf das Erwartete, nie eine feste Zeit; Überlast; volle Läufe im Hintergrund, `pnpm test:app` am Ende zweimal; höchstens zwei eigene Prozesse bei langen Läufen; nur eigene Prozesse beenden, über ihre Nummer; Ablage nur in `/tmp/claude-0/s/217207265439/scratchpad/ap08/`; jede Uhrzeit aus `date -u`.

Dazu für dieses Paket:

- **Bilder** der echten Anwendung am Ende, hell und dunkel: die Vorschau eines Bildes und eines PDF im Inspector, „Files“ am Element aufgeklappt, der Systemgraph mit der Ebene „Files“.
- **Messtests** nehmen `limitHere` und `speedOf` und vergleichen mit `startComparison()` oder `compareDrawing(app)` (`apps/desktop/e2e/`); keine Grenze und kein üblicher Wert wird geändert. Der Graph mit der Ebene „Files“ hält dieselben Grenzen wie ohne.
- **Probedateien** für die Vorschau (ein Bild mit 5 MB, ein PDF mit 2 MB) erzeugst du im Test aus wiederholbarem Zufall oder legst kleine, selbst erzeugte Dateien ab; keine Datei fremder Herkunft kommt ins Repository (`CLAUDE.md`, Abschnitt 9).

## 6. Abnahmepunkte

Maßgeblich ist der Wortlaut in `docs/plan/v0.1b.md`, AP8, Punkte 1 bis 4. Dazu gilt für jedes Arbeitspaket: `pnpm check` und `pnpm test` sind sauber, neue Texte stehen in `packages/texts`, und jede Fehlerbehebung beginnt mit einem Test, der den Fehler zeigt.

Hinweise der leitenden Sitzung zu einzelnen Punkten:

- **Punkt 1 (Vorschau):** Der Test der Sicherheitseinstellungen und der Inhaltsrichtlinie aus v0.1a besteht unverändert; dazu ein Test, der während einer Vorschau alle Anfragen des Fensters mitliest und keine Adresse der Arten `blob:`, `data:` oder `file:` findet. Gemessen: erste Seite eines PDF mit 2 MB und ein Bild mit 5 MB höchstens 1 s, auf allen drei Systemen.
- **Punkt 2 (gezogen und verknüpft):** in Tabelle, Baum und Graph je ein Test an der gebauten Anwendung; die Rolle steht danach an beiden Enden.
- **Punkt 4 (Ebene):** die Messtests des Graphen mit eingeschalteter Ebene, im Beispielprojekt und im großen Projekt.
- Alles geht auch mit der Tastatur (`docs/design.md`, Abschnitt 14).
- **Am Ende** fährst du `pnpm check`, `pnpm test`, `pnpm app:build`, `pnpm app:self-test` und `pnpm test:app` und nennst die Dauern im Bericht.

## 7. Festlegungen seit dem Plan

- Der Nutzer hat am 31.12.2026 bestätigt: Die Ebene „Files“ steht rechts neben dem Gerät und zeigt nur verknüpfte Dateien; am Element gibt es den Abschnitt „Files“ (Entscheidung Nr. 96).
- Ausführbare Dateien öffnet die Anwendung nie; die Vorschau führt nie etwas aus und lädt nichts nach.
- Seit AP3 weichen Linien Kästen aus; die Knoten der Ebene „Files“ sind Kästen wie alle anderen.

## 8. Erlaubte neue Abhängigkeiten

Genau eine: `pdfjs-dist` in der Version aus `docs/architecture/07-pakete.md`. Brauchst du eine weitere, hältst du an und meldest es.

## 9. Wann du anhältst und meldest

- Die Vorschau ließe sich nur mit einer gelockerten Inhaltsrichtlinie oder einer anderen Sicherheitseinstellung bauen.
- Dir fehlt ein Text oder ein Baustein, der weder in `docs/design.md` noch in den Skizzen steht.
- Der Dienst, das Protokoll oder die Schale müssten sich ändern.
- Du brauchst eine Datei außerhalb von Abschnitt 4, eine geschützte Datei außer der genannten oder eine weitere Abhängigkeit.
- Eine Grenze des Graphen oder der Vorschau ist auf einem der drei Systeme nicht zu halten.

## 10. Fertig

Wie in deiner Agenten-Datei beschrieben. Deine Abschlussmeldung: höchstens 15 Zeilen.
