# In welcher Form das Ergebnis der Design-Runde vorliegt

Stand: 20.12.2026. Vorbereitung für die Design-Sitzung. Diese Datei legt kein Aussehen fest. Sie sagt, wie das Ergebnis aufgeschrieben wird, damit es ohne Rückfrage in den Code übergehen kann. Was festzulegen ist, steht in `docs/design/festlegungen.md`.

Alle Zahlen und Namen in den Beispielen dieser Datei sind erfunden und nur als Beispiel für die Form gedacht.

## 1. Wo das Ergebnis steht

| Ort | Inhalt | Wer liest es |
| --- | --- | --- |
| Konzept-Dokument, Abschnitt „Designkonzept“ | Die Regeln und die benannten Werte, für den Nutzer lesbar. Aufbau nach Abschnitt 2 dieser Datei. Ersetzt den Abschnitt „Gestaltung“ | Der Nutzer, jede Sitzung |
| `docs/design.md` | Derselbe Inhalt in derselben Gliederung, dazu Verweise auf die Dateien darunter. Oben steht der Stand mit Datum und Freigabe | Jede Sitzung und jeder Agent, bevor etwas an der Oberfläche entsteht (`CLAUDE.md`, Abschnitt 1) |
| `docs/design/tokens/` | Die benannten Werte als Dateien, maschinenlesbar. Aufbau nach Abschnitt 3. Sie bleiben die Quelle | AP7, das daraus die Dateien für `packages/ui` erzeugt; die Musterseiten und der Skizzen-Agent |
| `docs/design/muster/` | Die Musterseiten, die der Nutzer freigegeben hat, als HTML. Regeln in Abschnitt 5 | Die bauenden Agenten als genaueste Vorlage |
| `docs/design/STAND.md` | Der Stand der Runde und am Ende der Nachweis, dass jeder Punkt erledigt ist. Aufbau nach Abschnitt 6 | Die Design-Sitzung nach einer Unterbrechung; die leitende Sitzung als Startsignal |
| `docs/architecture/07-pakete.md` | Schrift und Symbolsatz mit Version, Lizenz und Pflege | AP1, AP7 |

**Was gilt, wenn sich zwei Orte widersprechen.** Der Abschnitt „Designkonzept“ im Konzept-Dokument ist der Stand, den der Nutzer freigegeben hat. `docs/design.md` und die Dateien in `docs/design/tokens/` müssen ihm entsprechen. Weicht eine Zahl in einer Musterseite von der Werte-Datei ab, gilt die Werte-Datei; deshalb benutzen die Musterseiten die Werte unter ihrem Namen (Abschnitt 5).

**Wenn sich beim Bau ein Wert ändern muss.** Das ist ein Vorschlag für eine Regel; sie steht noch nirgends (siehe Abschnitt 7): Die Änderung wird begründet, in `docs/design.md` unter „Änderungen seit der Design-Runde“ eingetragen, dem Nutzer gemeldet und im Konzept-Dokument nachgezogen. Sieht der Nutzer den Unterschied am Bildschirm, wird er vorher gefragt.

## 2. Gliederung des Abschnitts „Designkonzept“

Dieselbe Gliederung gilt für `docs/design.md`. Die Buchstaben in Klammern verweisen auf die Gebiete in `festlegungen.md`.

| Nr. | Unterabschnitt | Inhalt | Form |
| --- | --- | --- | --- |
| 1 | Leitlinie (A1) | Die gewählte Richtung in drei bis fünf Sätzen. Was sie ausschließt | Text |
| 2 | Grundlagen (A2 bis A8) | Fenstergrößen, Dichte, Vergrößerung, Hell und Dunkel, Mac und Windows, Titelleiste, Menü | Regeln, eine Tabelle „Punkt, Mac, Windows“ |
| 3 | Farben (B, P) | Grundpalette, Rollen für Hell und Dunkel, Nachweis des Kontrasts | Tabellen nach 4.1 und 4.2 |
| 4 | Schrift (C) | Schriften, Textstile, Regeln für Zahlen, Datum, lange Texte, Markdown | Tabelle der Textstile, Regeln |
| 5 | Abstände und Maße (D) | Stufen der Abstände, Höhen, Breiten, Rundungen, Erhöhung, Ebenen | Tabelle nach 4.1 |
| 6 | Symbole (E) | Symbolsatz, Regeln, Zuordnung | Tabelle nach 4.5 |
| 7 | Aufbau des Fensters und eines Bildschirms (F) | Obere Leiste, Navigation, Arbeitsfläche, rechte Leiste, Prüfleiste, Einstellungen, Projektliste. Die Regeln für einen neuen Bildschirm, nummeriert | Steckbriefe nach 4.3, Regeln |
| 8 | Bausteine (G) | Ein Steckbrief je Baustein | Steckbriefe nach 4.3 |
| 9 | Systemgraph (H) | Kasten, Subsystem, kleine Zoomstufe, Linien, gehobene Linie, Knotenpunkt, Verbinden, Auswahl, Ebenen, Kopfzeile der Ansicht | Steckbriefe nach 4.3 |
| 10 | Tabellen und Strukturbaum (I) | Zeile, Kopf, Zustände, Darstellung je Datentyp | Steckbriefe, Tabelle „Datentyp, Darstellung“ |
| 11 | Inspector (J) | Kopf, Abschnitte, Feld je Datentyp, Verknüpfungen, Notizen | Steckbriefe, Tabelle „Datentyp, Baustein“ |
| 12 | Prüfleiste (K) | Zeile eines Befunds, zu und auf, leer | Steckbrief |
| 13 | Zustände (L) | Jeder Zustand aus dem Abschnitt „Zustände, die sichtbar sein müssen“, dazu die der Stufe v0.1a | Zustands-Tabelle nach 4.4 |
| 14 | Tastatur und Fokus (M) | Fokus, Wechsel zwischen den Zonen, Regel für Mac und Windows, Kürzel | Tabelle nach 4.6 |
| 15 | Leere Zustände, Warten, Fehler, Meldungen (N) | Welche Nachricht auf welchem Weg, die Fälle der Stufe | Tabelle, Steckbriefe |
| 16 | Bewegung (O) | Dauern, Verläufe, wo und wo nie, „Bewegung reduzieren“ | Tabelle nach 4.1, Regeln |
| 17 | Englische Bezeichnungen (Q) | Schreibregeln, Begriffe | Tabelle nach 4.7 |
| 18 | Lizenzen (R) | Schrift und Symbolsatz | Tabelle; ausführlich in `07-pakete.md` |
| 19 | Antworten auf die neun Fragen der Architektur | Je Frage die Antwort in einem Satz und der Verweis auf den Unterabschnitt | Tabelle |
| 20 | Verschoben | Was erst eine spätere Stufe festlegt, mit Stufe | Tabelle |
| 21 | Verzeichnis der benannten Werte | Jeder Name mit Bedeutung und Wert für Hell und Dunkel | Tabelle nach 4.1 |

Für den Nutzer steht am Anfang des Abschnitts ein kurzer Absatz in einfacher Sprache: welche Richtung gewählt wurde und wo er die Muster ansehen kann.

## 3. Die benannten Werte

### 3.1 Zwei Stufen

| Stufe | Was sie ist | Beispiel für einen Namen | Wer sie benutzen darf |
| --- | --- | --- | --- |
| Grundwerte | Die Palette und die Stufen, aus denen alles gebaut ist. Ohne Bedeutung | `color.palette.neutral.200`, `space.3` | Nur die Rollen. Nie eine Komponente |
| Rollen | Ein Wert mit Bedeutung. Verweist auf einen Grundwert. Hat für Hell und Dunkel je einen Wert, unter demselben Namen | `color.surface.panel`, `color.text.muted`, `color.status.element.review.fg` | Jede Komponente |

Eine dritte Stufe je Baustein ist erlaubt, wo ein Maß nur für einen Baustein gilt, etwa `size.table.row-height` oder `size.graph.node-width`. Sie ist keine Pflicht.

Warum zwei Stufen: Hell und Dunkel teilen sich dann die Namen (`docs/plan/v0.1a.md`, AP7, Abnahmepunkt 4), und eine spätere Änderung der Palette berührt keine Komponente.

### 3.2 Namen

- Englisch, klein, Teile durch Punkt getrennt, innerhalb eines Teils Bindestrich: `color.status.element.review.fg`.
- Der Name sagt die Bedeutung, nie den Wert. Also `color.text.muted`, nicht `color.gray-600`. Nur Grundwerte dürfen eine Stufe im Namen tragen.
- Als CSS-Variable wird aus dem Punkt ein Bindestrich: `--color-status-element-review-fg`.

Gruppen:

| Gruppe | Inhalt | Beispiele für Namen |
| --- | --- | --- |
| `color.palette.*` | Grundpalette | `color.palette.neutral.200` |
| `color.surface.*` | Flächen | `color.surface.window`, `color.surface.panel`, `color.surface.canvas`, `color.surface.raised`, `color.surface.scrim` |
| `color.text.*` | Text | `color.text.default`, `color.text.muted`, `color.text.disabled`, `color.text.on-accent`, `color.text.link` |
| `color.border.*` | Linien und Rahmen | `color.border.subtle`, `color.border.default`, `color.border.strong` |
| `color.state.*` | Bedienzustände | `color.state.hover`, `color.state.pressed`, `color.state.selected`, `color.state.selected-inactive`, `color.state.focus`, `color.state.drop-target` |
| `color.accent.*` | Akzent | `color.accent.default` |
| `color.status.<gruppe>.<zustand>.<teil>` | Zustände aus der Zustands-Tabelle. `<teil>` ist `fg`, `bg` oder `border` | `color.status.finding.warning.fg`, `color.status.element.problem.bg` |
| `color.change.*` | hinzugefügt, geändert, entfernt | `color.change.added.bg` |
| `font.family.*`, `font.weight.*` | Schrift | `font.family.ui`, `font.family.mono` |
| `text.*` | Textstile, zusammengesetzt | `text.body`, `text.small`, `text.label`, `text.table-header`, `text.section-title`, `text.object-title`, `text.key` |
| `space.*` | Abstände | `space.1` bis `space.8` |
| `size.*` | Höhen, Breiten, Symbolgrößen | `size.control.md`, `size.table.row-height`, `size.nav.width`, `size.icon.md`, `size.hit-target.min` |
| `radius.*`, `border.width.*` | Rundungen, Rahmenstärken | `radius.sm` |
| `shadow.*` | Erhöhung | `shadow.menu`, `shadow.dialog` |
| `z.*` | Ebenen | `z.popover`, `z.dialog`, `z.toast` |
| `motion.duration.*`, `motion.easing.*` | Bewegung | `motion.duration.fast` |
| `graph.*` | Werte nur für den Systemgraph | `graph.lod.zoom-threshold`, `graph.grid.step` |

Die Liste der Namen ist ein Vorschlag. Die Runde darf Namen ändern, ergänzen und streichen. Fest sind nur die zwei Stufen, die Schreibweise und die Regel „Name sagt Bedeutung“.

### 3.3 Dateiformat

Empfohlen ist das Format der Design Tokens Community Group in der Fassung 2025.10. Diese Fassung bezeichnet sich selbst als stabil (Quelle 1). Es ist JSON, jede Angabe hat einen Typ, und Verweise zwischen Werten sind Teil des Formats.

| Datei | Inhalt |
| --- | --- |
| `docs/design/tokens/base.tokens.json` | Grundwerte, und alles, was in Hell und Dunkel gleich ist: Schrift, Abstände, Maße, Bewegung |
| `docs/design/tokens/light.tokens.json` | Die Farb-Rollen für Hell |
| `docs/design/tokens/dark.tokens.json` | Die Farb-Rollen für Dunkel, mit denselben Namen wie in Hell |
| `docs/design/tokens/tokens.css` | Erzeugt aus den drei Dateien: die CSS-Variablen für die Musterseiten. Oben steht, dass die Datei erzeugt ist |
| `docs/design/tokens/build-css.mjs` | Das kleine Skript, das `tokens.css` erzeugt. Ohne zusätzliche Pakete |

So sieht eine Angabe aus (belegt in Quelle 1 und 2; die Werte sind Beispiele):

```json
{
  "color": {
    "palette": {
      "neutral": {
        "200": {
          "$type": "color",
          "$value": { "colorSpace": "srgb", "components": [0.9, 0.9, 0.9], "hex": "#e6e6e6" }
        }
      }
    }
  },
  "space": {
    "3": { "$type": "dimension", "$value": { "value": 12, "unit": "px" } }
  },
  "text": {
    "body": {
      "$type": "typography",
      "$description": "Grundtext in Tabellen, Feldern und Listen",
      "$value": {
        "fontFamily": "{font.family.ui}",
        "fontSize": { "value": 13, "unit": "px" },
        "fontWeight": 400,
        "letterSpacing": { "value": 0, "unit": "px" },
        "lineHeight": 1.4
      }
    }
  }
}
```

Eine Rolle verweist auf einen Grundwert, in `light.tokens.json` und `dark.tokens.json` je mit eigenem Ziel:

```json
{
  "color": {
    "surface": {
      "panel": {
        "$type": "color",
        "$description": "Fläche von Navigation, Inspector und Prüfleiste",
        "$value": "{color.palette.neutral.200}"
      }
    }
  }
}
```

Regeln:

- Jede Rolle hat eine `$description` in einem Satz: wofür sie da ist.
- `light.tokens.json` und `dark.tokens.json` haben genau dieselben Namen. Das Skript prüft das und bricht sonst ab.
- Maße in `px`. Das Format kennt für Maße nur `px` und `rem` (Quelle 1).
- Das Format hat ein eigenes Modul für Hell und Dunkel („Resolver“, Quelle 3). Es wird nicht gebraucht, solange es nur diese zwei Fassungen gibt. Zwei Dateien mit gleichen Namen sind einfacher.

Was nicht nachgelesen wurde: ob ein fertiges Werkzeug die Fassung 2025.10 vollständig liest. Das verbreitete Werkzeug Style Dictionary schreibt selbst, die Unterstützung dafür sei noch in Arbeit (Quelle 4). Deshalb das kleine eigene Skript. Ob AP7 später ein Werkzeug nimmt, entscheidet AP7 nach `CLAUDE.md`, Abschnitt 7.

## 4. Formen der Tabellen und Steckbriefe

### 4.1 Tabelle der benannten Werte

| Name | Bedeutung | Hell | Dunkel |
| --- | --- | --- | --- |
| `color.surface.panel` | Fläche von Navigation, Inspector und Prüfleiste | `#e6e6e6` | `#1f1f1f` |

Bei Werten, die in Hell und Dunkel gleich sind, eine Spalte „Wert“.

### 4.2 Nachweis des Kontrasts

| Vordergrund | Fläche | Wofür | Hell | Dunkel | Ziel | Erfüllt |
| --- | --- | --- | --- | --- | --- | --- |
| `color.text.default` | `color.surface.panel` | Text in den Leisten | 12,1 : 1 | 11,4 : 1 | 4,5 : 1 | ja |

Jede Paarung, die in einem Steckbrief vorkommt, steht hier. Die Werte sind gemessen, nicht geschätzt.

### 4.3 Steckbrief eines Bausteins

```text
Name:        Schaltfläche (button)
Zweck:       ein Satz
Aufbau:      was darin steht und in welcher Reihenfolge
Arten:       falls es mehrere gibt
Maße:        benannte Werte für Höhe, Innenabstand, Rundung, Schrift
Zustände:    Tabelle: Zustand | Fläche | Text | Rahmen | Sonstiges, je als benannter Wert
Tastatur:    was welche Taste tut
Nie:         was mit diesem Baustein nicht gemacht wird
Muster:      docs/design/muster/<datei>.html#<anker>
```

In der Tabelle der Zustände steht jeder Zustand, der vorkommen kann: normal, Zeiger darüber, Fokus, gedrückt, ausgewählt, deaktiviert, schreibgeschützt, Fehler, lädt. Kommt einer nicht vor, steht „entfällt“.

### 4.4 Zustands-Tabelle

| Gruppe | Zustand | Bezeichner | Englischer Text | Farbe | Symbol | Merkmal ohne Farbe | Erscheint in | Für |
| --- | --- | --- | --- | --- | --- | --- | --- | --- |
| Befund | Warnung | `warning` | (legt die Runde fest) | `color.status.finding.warning.*` | (Name im Symbolsatz) | (Form, Muster oder Text) | Prüfleiste | v0.1a |

„Bezeichner“ ist der feste Name aus den Dateien oder dem Code, wo es einen gibt (`docs/architecture/01-datenschema.md`). „Merkmal ohne Farbe“ ist Pflicht: Das Konzept verlangt, dass jeder Zustand auch ohne Farbe erkennbar ist.

### 4.5 Symbole

| Bedeutung | Name im Symbolsatz | Benutzt in |
| --- | --- | --- |
| Objekttyp Element | (legt die Runde fest) | Objekt-Verweis, Kopf des Inspectors, Tabelle |

### 4.6 Tastenkürzel

| Aktion | Mac | Windows | Gilt wo |
| --- | --- | --- | --- |
| Rückgängig | (legt die Runde fest) | (legt die Runde fest) | überall |

### 4.7 Bezeichnungen

| Deutsch im Konzept | Bezeichner in den Dateien | Englisch, Einzahl | Englisch, Mehrzahl | Für |
| --- | --- | --- | --- | --- |
| Anforderung | `requirement` | (legt die Runde fest) | (legt die Runde fest) | v0.1a |

Die Bezeichner stehen fest. Die Runde legt nur die angezeigten Texte fest. Welchen Schlüssel ein Text im Paket `packages/texts` bekommt, entscheidet der Bau.

## 5. Musterseiten

- Eine HTML-Datei je Gruppe von Bausteinen, etwa `01-fenster.html`, `02-bedienelemente.html`, `03-tabelle.html`, `04-inspector.html`, `05-systemgraph.html`, `06-pruefleiste-meldungen.html`, `07-zustaende.html`. Die Namen sind ein Vorschlag.
- Jede Seite bindet `../tokens/tokens.css` ein und benutzt **nur** die CSS-Variablen daraus. Keine fest eingetragene Farbe, Schriftgröße oder kein fester Abstand in der Seite selbst. So können Muster und Werte nicht auseinanderlaufen, und der Bau kann die Regeln eines Bausteins direkt ablesen.
- Jede Seite hat einen Umschalter für Hell und Dunkel.
- Jeder Baustein hat einen Anker, auf den sein Steckbrief verweist, und zeigt jeden seiner Zustände nebeneinander, auch die, die sonst nur beim Darüberfahren erscheinen.
- Die Texte in den Mustern sind englisch und benutzen die Begriffe aus dem Unterabschnitt „Englische Bezeichnungen“. Als Inhalt dient das Beispielprojekt aus `docs/handmodell/`.
- Die Seite, die der Nutzer zum Ansehen bekommt, darf ihre Schrift aus dem Netz laden. Für die Anwendung selbst gilt das nicht: Dort wird die Schrift mitgeliefert (`docs/architecture/04-code-aufbau.md`, Abschnitt 4).
- Das Beispielbild der gewählten Richtung liegt als `00-richtung.html` dabei. Die zwei verworfenen Richtungen werden nicht aufbewahrt.

Die Musterseiten sind Vorlagen, kein Code der Anwendung. Der Bau schneidet neu und kopiert nicht, wie beim Code der Versuche (`docs/plan/v0.1a.md`, AP10, Vorgabe 8).

## 6. `docs/design/STAND.md`

Die Design-Sitzung führt diese Datei von Anfang an und lädt sie nach jedem Schritt hoch. Nach einer Unterbrechung liest sie sie zuerst.

```text
# Stand der Design-Runde

Zuletzt geändert: <Datum, Uhrzeit>
Schritt: <1 bis 6 aus der Startnachricht> – <was gerade läuft>
Als Nächstes: <ein Satz>

## Antworten des Nutzers
Programme, die gefallen und nicht gefallen. Bildschirme. Gewählte Richtung, mit Datum.

## Gezeigte Seiten
| Seite | Adresse zum Ansehen | Datei im Repository | Stand (gezeigt, freigegeben, verworfen) | Anmerkung des Nutzers |

## Punkte aus festlegungen.md
| Nr. | Für | Stand | Fundstelle |
Stand ist eines von: offen, vorgeschlagen, vom Nutzer bestätigt, selbst festgelegt, verschoben.
Jede Zeile aus Teil 3 der Liste steht hier.

## Die neun Fragen aus docs/design.md
| Frage | Antwort | Vom Nutzer bestätigt am |

## Entscheidungen des Nutzers
Was in die Tabelle „Entscheidungen“ des Konzept-Dokuments gehört, mit Datum.

## Auffälligkeiten am Funktionskonzept
Nur notiert, nichts geändert.

## Verschoben auf spätere Stufen

## Offene Fragen an den Nutzer
```

**Fertig** ist die Runde, wenn in der Tabelle „Punkte aus festlegungen.md“ keine Zeile mit „v0.1a“ oder „Wert jetzt“ mehr auf „offen“ oder „vorgeschlagen“ steht und oben „Schritt: abgeschlossen, vom Nutzer freigegeben am …“ steht.

## 7. Wie die Werte in den Code übergehen

Das beschreibt, was AP7 mit dem Ergebnis tut. Schritt 1 ist im Plan festgelegt; die übrigen Schritte sind ein Vorschlag an die leitende Sitzung, keine Entscheidung.

| Schritt | Was geschieht | Beleg oder Einordnung |
| --- | --- | --- |
| 1 | `docs/design/tokens/` bleibt die Quelle. AP7 erzeugt daraus mit einem Skript die Dateien für `packages/ui` samt CSS-Variablen; ein Test prüft, dass beide gleich sind. Nichts zieht um: Die Musterseiten in `docs/design/muster/` und der Skizzen-Agent lesen weiter aus `docs/design/tokens/` | Festgelegt im Plan, `docs/plan/v0.1a.md`, AP7 |
| 2 | Hell und Dunkel werden über ein Merkmal am obersten Element der Seite umgeschaltet. Die Wahl „wie das System“ kommt aus Electron | Electron bietet die Wahl „System, Hell, Dunkel“ und meldet Änderungen (Quelle 9) |
| 3 | Der Hauptprozess braucht einige Werte außerhalb der Seite: die Farbe des Fensters beim Start und, bei eigener Titelleiste, Farbe und Höhe für die Fensterknöpfe unter Windows | Electron nimmt für die Fensterknöpfe unter Windows `color`, `symbolColor` und `height` entgegen (Quelle 8). Das spricht für Werte als JSON und nicht nur als CSS |
| 4 | Im Graph setzt die Oberfläche die Stellgrößen von React Flow aus den benannten Werten und lädt nur dessen Grund-Stilvorlage | React Flow hat Stellgrößen für Linien, Anschlusspunkte, Auswahl, Hintergrund und eine Stilvorlage nur mit dem Nötigsten (Quelle 10) |
| 5 | Bedienelemente aus Radix bekommen ihr Aussehen über den Zustand, den Radix am Element meldet | Radix hat kein eigenes Aussehen und meldet Zustände über ein Merkmal am Element (Quelle 11) |
| 6 | Der Texteditor (CodeMirror) bekommt ein Thema aus den benannten Werten | Nicht nachgelesen |
| 7 | Ein Test sucht in den Komponenten nach fest eingetragenen Farben, Schriftgrößen und Zeichenketten | `docs/plan/v0.1a.md`, AP7, Abnahmepunkt 4 |
| 8 | Die englischen Begriffe aus Unterabschnitt 17 gehen nach `packages/texts`. AP4 braucht sie schon vor AP7 | `docs/plan/v0.1a.md`, AP4, Abnahmepunkt 6 |

## 8. Recherche: Was sich bewährt hat

Abgerufen am 20.12.2026. „Belegt“ heißt: Die Seite wurde geöffnet und die Angabe dort gelesen.

### 8.1 Ergebnisse

| Thema | Was die Quelle sagt | Folge für die Runde | Quelle | Art |
| --- | --- | --- | --- | --- |
| Format für benannte Werte | Die Fassung 2025.10 ist als stabil bezeichnet. JSON, Dateiendung `.tokens.json`. Typen: Farbe, Maß, Schriftfamilie, Schriftgewicht, Dauer, Verlauf, Zahl; zusammengesetzt: Rahmen, Übergang, Schatten, Verlauf, Typografie. Verweise in geschweiften Klammern. Kein W3C-Standard | Abschnitt 3.3 | 1, 2, 3 | belegt |
| Kontrast von Text | Mindestens 4,5 zu 1; bei großem Text (ab 18 Punkt, fett ab 14 Punkt) 3 zu 1. Die strengere Stufe verlangt 7 zu 1 | Vorschlag für P1 in `festlegungen.md` | 5 | belegt |
| Kontrast von Bedienelementen und Grafik | Mindestens 3 zu 1 gegen die Umgebung für alles, was nötig ist, um ein Bedienelement, seinen Zustand oder eine Grafik zu erkennen. Dazu zählen der Fokusring, Symbole ohne Text und Linien in Schaubildern. Deaktivierte Elemente sind ausgenommen | Gilt für Rahmen, Symbole, den Fokus und die Linien im Systemgraph | 5, 6 | belegt |
| Nicht nur Farbe | Farbe darf nicht das einzige Mittel sein, eine Auskunft zu geben | Deckt sich mit der Vorgabe des Konzepts „auch ohne Farbe“ | 5 | belegt |
| Größe von Klickflächen | Mindestens 24 × 24 Bildpunkte. Kleinere sind erlaubt, wenn genug Abstand zur nächsten bleibt | Vorschlag für D7. Eine Zeile mit 28 Bildpunkten Höhe erfüllt das | 7 | belegt |
| Standardgröße der Schrift am Mac | 13 Punkt als Standard, 10 als Minimum | Stützt den Vorschlag 13 | 12 | belegt |
| Standardgröße der Schrift unter Windows | Grundtext 14 mit Zeilenhöhe 20, kleiner Text 12 mit 16. Minimum 12 normal und 14 halbfett. Texte in Satzschreibung | 13 liegt zwischen Standard und Minimum von Windows | 13 | belegt |
| Dichte Fachanwendung als Vergleich | Die Entwicklungsumgebungen von JetBrains nutzen auf allen Systemen die Schrift Inter in Größe 13. Der Rat dort: Schriftgrößen nie fest eintragen | Stützt 13 als übliche Größe für dichte Werkzeuge | 14 | belegt |
| Zeilenhöhen in Tabellen | Ein verbreitetes Regelwerk für Fachanwendungen nennt fünf Stufen: 24, 32, 40, 48, 64 Bildpunkte, bei Schrift 14 | 28 liegt zwischen den zwei dichtesten Stufen | 15 | belegt |
| Dunkel am Mac | Apple rät von einer eigenen Wahl in der Anwendung ab und empfiehlt, dem System zu folgen. Kontrast mindestens 4,5 zu 1, bei kleinem Text möglichst 7 zu 1 | Für A5: abwägen gegen die Empfehlung von Electron | 16 | belegt |
| Hell und Dunkel in Electron | Die Wahl „System, Hell, Dunkel“ ist vorgesehen und wirkt auch auf die Seite. Electron meldet, ob das System hohen Kontrast verlangt | Für A5 | 9 | belegt |
| Titelleiste in Electron | Die Titelleiste lässt sich ausblenden. Am Mac bleiben die Fensterknöpfe oben links und lassen sich verschieben. Unter Windows kommen sie über eine Einstellung zurück, mit wählbarer Farbe und Höhe. Die Seite muss sagen, wo das Fenster ziehbar ist | Für A7. Eine eigene Titelleiste ist möglich; die Fensterknöpfe sitzen dann je System an anderer Stelle | 8 | belegt |
| Kürzel am Mac | Übliche Kürzel behalten ihre Bedeutung, etwa Befehl-Z für Rückgängig, Umschalt-Befehl-Z für Wiederholen, Befehl-Komma für Einstellungen, Befehl-W, Befehl-Q, Befehl-F. Befehl ist die Haupttaste. Nicht zu viele eigene Kürzel | Für M3 bis M5 | 17 | belegt |
| Menüleiste am Mac | Reihenfolge: Name der Anwendung, File, Edit, Format, View, eigene Menüs, Window, Help. Einstellungen im Menü der Anwendung. Einträge nicht verstecken, sondern deaktivieren | Für A8 | 18 | belegt |
| Kürzel unter Windows | Übliche Kürzel: Strg+Z Rückgängig, Strg+Y Wiederholen, Strg+F Suchen, F2 Umbenennen, F6 nächster Bereich, Strg+Plus und Strg+Minus für Vergrößern. Kürzel im Menü oder Tooltip zeigen | Für M3 bis M5. Wiederholen ist am Mac und unter Windows verschieden | 19 | belegt |
| Kontrastmodus von Windows | Die Farben der Seite werden durch die des Systems ersetzt. Schatten entfallen. Empfohlen: kein eigenes Design dafür, nur kleine Korrekturen, etwa ein Rahmen statt eines Schattens | Für B19 | 20 | belegt |
| Bewegung reduzieren | Mac und Windows haben eine Einstellung dafür; die Seite kann sie abfragen. Empfohlen: große Bewegungen durch ruhige ersetzen | Für O3 | 21 | belegt |
| Lizenz von Schriften | Schriften unter der SIL Open Font License dürfen mit einer Anwendung ausgeliefert werden, auch mit einer verkauften. Bedingung: Urheberhinweis und Lizenztext liegen bei | Für R1. Ob eine bestimmte Schrift unter dieser Lizenz steht, prüft die Runde an der Quelle | 22 | belegt |
| Gestaltung des Graphen | Knoten und Linien sind eigene Komponenten und frei gestaltbar. Für Linien, Anschlusspunkte, Auswahl und Hintergrund gibt es Stellgrößen. Es gibt eine Stilvorlage nur mit dem Nötigsten | Für H | 10 | belegt |
| Bedienelemente ohne Aussehen | Radix bringt kein Aussehen mit, nicht einmal das Nötigste. Zustände stehen als Merkmal am Element | Jeder Zustand jedes Bausteins muss festgelegt werden | 11 | belegt |

### 8.2 Nicht belegt

| Aussage | Warum nicht belegt | Was daraus folgt |
| --- | --- | --- |
| Dieselbe Schrift wirkt am Mac und unter Windows verschieden kräftig | Erfahrungswissen, keine Quelle geöffnet | Der Nutzer sieht sich mindestens eine Musterseite an beiden Rechnern an |
| Ein aufwendigerer Kasten im Graph (Schatten, viele Teile) kostet Bildzeit | Abgeleitet. Gemessen ist nur der einfache Kasten des Versuchs | AP10 misst den echten Kasten gegen die Grenzen. Die Runde nennt, was zuerst wegfällt (`festlegungen.md`, H19) |
| Tabellen mit fester Zeilenhöhe blättern leichter flüssig | Abgeleitet aus der Arbeitsweise der Virtualisierung, nicht gemessen | Empfehlung, keine Vorgabe |
| Welche weiteren Zustands-Merkmale Radix je Baustein setzt | Nur das allgemeine Merkmal wurde gelesen | Die Runde liest die Seite des jeweiligen Bausteins |
| Wie CodeMirror ein Thema bekommt | Nicht nachgelesen | Die Runde oder AP8 liest die Dokumentation |

### 8.3 Quellen

Alle abgerufen am 20.12.2026.

1. Design Tokens Format Module 2025.10 (vom 28.10.2025): https://www.designtokens.org/tr/2025.10/format/
2. Design Tokens Color Module 2025.10: https://www.designtokens.org/tr/2025.10/color/
3. Design Tokens Resolver Module 2025.10: https://www.designtokens.org/tr/2025.10/resolver/
4. Style Dictionary, Hinweise zum Format: https://styledictionary.com/info/dtcg/
5. Web Content Accessibility Guidelines 2.2 (W3C-Empfehlung vom 12.12.2024), Kriterien 1.4.1, 1.4.3, 1.4.6, 1.4.11: https://www.w3.org/TR/WCAG22/
6. Erläuterung zu 1.4.11: https://www.w3.org/WAI/WCAG22/Understanding/non-text-contrast.html
7. Erläuterung zu 2.5.8: https://www.w3.org/WAI/WCAG22/Understanding/target-size-minimum.html
8. Electron, eigene Titelleiste: https://www.electronjs.org/docs/latest/tutorial/custom-title-bar
9. Electron, `nativeTheme`: https://www.electronjs.org/docs/latest/api/native-theme
10. React Flow, Gestaltung: https://reactflow.dev/learn/customization/theming
11. Radix, Gestaltung: https://www.radix-ui.com/primitives/docs/guides/styling
12. Apple, Human Interface Guidelines, Typography: https://developer.apple.com/design/human-interface-guidelines/typography
13. Microsoft, Typography in Windows (Stand der Seite 14.07.2026): https://learn.microsoft.com/en-us/windows/apps/design/signature-experiences/typography
14. JetBrains, IntelliJ Platform UI Guidelines, Typography: https://plugins.jetbrains.com/docs/intellij/typography.html
15. Carbon Design System, Data table, Style: https://carbondesignsystem.com/components/data-table/style/
16. Apple, Human Interface Guidelines, Dark Mode: https://developer.apple.com/design/human-interface-guidelines/dark-mode
17. Apple, Human Interface Guidelines, Keyboards: https://developer.apple.com/design/human-interface-guidelines/keyboards
18. Apple, Human Interface Guidelines, The menu bar: https://developer.apple.com/design/human-interface-guidelines/the-menu-bar
19. Microsoft, Keyboard accelerators (Stand der Seite 28.08.2026): https://learn.microsoft.com/en-us/windows/apps/design/input/keyboard-accelerators
20. MDN, `forced-colors`: https://developer.mozilla.org/en-US/docs/Web/CSS/@media/forced-colors
21. MDN, `prefers-reduced-motion`: https://developer.mozilla.org/en-US/docs/Web/CSS/@media/prefers-reduced-motion
22. SIL Open Font License, Fragen und Antworten: https://openfontlicense.org/ofl-faq/

Die Seiten von Apple wurden über die Datenschnittstelle der Dokumentation gelesen, weil die Seiten selbst ohne Browser keinen Text liefern.
