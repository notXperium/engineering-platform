# Schnittstelle der Module

Stand: Ergebnis der Architektur-Sitzung (Stufe 0), vom Nutzer freigegeben am 20.12.2026. Genau für die Module der Stufe v0.1a und, seit dem 28.12.2026, für das Modul `resources` der Stufe v0.1b (Abschnitt 4a); Grundriss für Fachmodule, Integrationen und KI.

Ein Modul ist ein Paket, das dem Kern über eine feste Schnittstelle Beiträge liefert. Kernmodule, Fachmodule und Integrationen nutzen dieselbe Schnittstelle. Bis ein Berechtigungsmodell steht, werden alle Module mit der Anwendung gebaut; fremder Code wird nicht nachgeladen.

## 1. Zwei Seiten je Modul

Jedes Modul hat eine **Kern-Seite** und eine **Oberflächen-Seite**. Integrationen haben zusätzlich eine **Dienst-Seite**.

| Seite | Einstieg | Läuft in | Darf enthalten | Darf nicht |
| --- | --- | --- | --- | --- |
| Kern-Seite, lesend | `model` | Hintergrundprozess, Tests und Oberfläche | Typen, Beziehungen, Kenngrößen, Regeln, Abfragen. Reine Daten und reine Lesefunktionen | Alles außer `core/model`. Insbesondere keine Befehle |
| Kern-Seite, ändernd | `engine` | Hintergrundprozess und Tests | Befehle, Migrationsschritte | Dateien, Netz, Uhr, Zufall, React, Electron |
| Oberflächen-Seite | `ui` | Fensterprozess | Seiten, Abschnitte im Inspector, Tabellen, Ebenen im Graph, Dashboard-Bausteine, Aktionen | Das Modell selbst ändern. Eigene Fachregeln |
| Dienst-Seite, nur Integrationen | `host` | Hintergrundprozess | Importer, Exporter, Vorschau-Erzeugung, Erkennen fremder Programme | Zugriff an den erteilten Rechten vorbei |

Die sechs Beiträge aus dem Konzept verteilen sich so:

| Beitrag laut Konzept | Seite |
| --- | --- |
| Objekt- und Beziehungstypen | Kern |
| Befehle | Kern |
| Regeln | Kern |
| Ansichten | Oberfläche |
| Dashboard-Bausteine | Oberfläche (die Zahlen dahinter sind Abfragen der Kern-Seite) |
| Importer und Exporter | Dienst (Zugriff auf Dateien und Programme), mit Vorschau in der Oberfläche |

Warum die Teilung: Der Fachkern bleibt ohne Oberfläche vollständig testbar (verbindliche Regel 2), und dieselbe Kern-Seite kann später der KI als Werkzeug dienen, ohne dass ein Fenster offen ist.

Warum die Kern-Seite zwei Einstiege hat: Die Oberfläche rechnet abgeleitete Werte auf ihrer Kopie des Modells. Dafür braucht sie die Abfragen der Module, darf aber nichts laden, was das Modell ändern kann. Der Einstieg `model` enthält nur, was sie laden darf. Jede Fachregel steht so genau einmal im Code: „Noch nicht eingeordnet“ etwa ist die Abfrage `architecture.unplacedElements` im Einstieg `model` des Moduls architecture; die Regel für die Prüfliste und die Markierung im Graph nutzen beide diese Abfrage.

## 2. Kern-Seite

Skizze. Maßgeblich ist später `packages/extension-api`.

```ts
// Einstieg "model": reine Daten und reine Lesefunktionen
interface ModuleModel {
  id: string;                         // "architecture"
  kind: 'kernel' | 'core' | 'optional' | 'integration';
  hideable?: boolean;                 // Kernmodule, die sich ausblenden lassen
  requires?: string[];                // Module, ohne die dieses Modul nicht arbeiten kann
  types?: TypeDef[];
  relations?: RelationDef[];
  extendTypes?: Array<{ type: string; props: Record<string, PropDef> }>;       // Fachmodul ergänzt Eigenschaften am Element
  extendRelations?: Array<{ relation: string; from?: string[]; to?: string[] }>; // z. B. Planning erlaubt "concerns" ab "task"
  metrics?: MetricDef[];
  rules?: RuleDef[];
  queries?: QueryDef[];
}

// Einstieg "engine": alles, was das Modell ändert
interface ModuleEngine {
  id: string;
  commands?: CommandDef[];
  migrations?: MigrationStep[];       // Schritte für die eigenen Typen, eingehängt in die Formatversionen
}

interface RuleDef {
  id: string;                         // "architecture.interface-ends"
  evaluate(graph: GraphReader): Finding[];
}

interface Finding {
  rule: string;
  severity: 'info' | 'warning' | 'problem';
  objects: Id[];
  source?: { file: string; line?: number };   // Befund zu einer Zeile einer Datendatei: Dateiname und Zeilennummer
  message: TextRef;
}

interface QueryDef<Params, Result> {
  name: string;                       // "architecture.unplacedElements"
  run(graph: GraphReader, params: Params): Result;   // rein, ohne Nebenwirkung
}
```

`TypeDef`, `RelationDef`, `PropDef` und `MetricDef` sind reine Datenbeschreibungen. Ihre Form steht in `01-datenschema.md` und maschinenlesbar in `tools/handmodell-check/src/schema.ts`.

### Das wirksame Schema

Das Schema eines Projekts entsteht in fester Reihenfolge:

1. Kern (`kernel`)
2. Kernmodule
3. Aktivierte Fachmodule und Integrationen
4. `schema.json` des Projekts

Doppelte Kennungen für Typen, Beziehungen oder Kenngrößen sind ein Fehler beim Bau der Anwendung. Ein Test prüft das für alle mitgelieferten Module.

Das wirksame Schema ist ein JSON-Wert. Die Oberfläche erhält es mit dem `snapshot`, die KI später in der Kontextdatei.

### Regeln und Befunde

- Regeln sind reine Funktionen über den Graph. Sie liefern Befunde, sie ändern nichts und lehnen nichts ab.
- Die Prüfliste der Oberfläche zeigt alle Befunde. Die Befunde der Stufe v0.1a und ihre Stufe stehen in der Tabelle unten. Am 21.12.2026 mit dem freigegebenen Design abgeglichen (`docs/design.md`, Abschnitte 12 und 15.4); zuvor nannte dieser Punkt nur vier davon, obwohl `01-datenschema.md`, Abschnitt 3, schon das fehlerhafte Feld und das ersetzte Wurzelelement als Befund verlangt.

| Befund | Stufe | Bezug | Woher |
| --- | --- | --- | --- |
| Beschädigte Zeile. Dazu zählt jede Zeile, die beim Laden beiseitegelegt wird (`01-datenschema.md`, Abschnitt 3): kein JSON-Objekt, keine gültige `id`, fremder `type`; doppelte `id` in einer oder in zwei Dateien; Verknüpfung ins Leere; unerlaubte Beziehung; Verknüpfung mit sich selbst oder eine, die dem Wurzelelement ein übergeordnetes Element gibt; zweites übergeordnetes Element oder Kreis (`contains`, `runs-on`, `derives-from`); doppelte Verknüpfung; Zahl oder Verschachtelung, die sich nicht unverändert halten lässt | `problem` | Datei und Zeile (`source`), kein Objekt. Das gilt auch für beiseitegelegte Verknüpfungen: Das freigegebene Design verweist bei diesem Befund auf die Datei, nicht auf Objekte (`docs/design.md`, 15.4) | Laden; Regel von `kernel` |
| Unbekannte Datendatei: unter `data/` liegt eine Datei, zu der das wirksame Schema keinen Typ kennt (ergänzt am 21.12.2026 nach AP2) | `problem` | die Datei (`source` ohne Zeile), kein Objekt | Laden; Regel von `kernel` |
| Wurzelelement beschädigt und ersetzt | `problem` | das Wurzelelement | Laden; Regel von `kernel` |
| Fehlerhaftes Feld (falscher Datentyp, unbekannter Wert einer Auswahl) | `problem` | das Objekt. Liegt das Feld an einer geltenden Verknüpfung: ihre beiden Enden, und die Kennung der Verknüpfung in den Angaben des Textes (`link`). Ebenso beim unbekannten Feld | Regel von `kernel` |
| Doppeltes Kürzel | `warning` | die Objekte mit diesem Kürzel | Regel von `kernel` |
| Interface mit weniger als zwei Enden | `warning` | die Schnittstelle | Regel von `architecture` |
| Element nicht eingeordnet | `warning` | das Element | Regel von `architecture` |
| Unbekanntes Feld | `info` | das Objekt | Regel von `kernel` |

  Aussehen und Wortlaut stehen in `docs/design.md`, Abschnitt 15.4. Für Fälle, die dort keinen eigenen Satz haben (doppeltes Kürzel, unerlaubte Beziehung, dieselbe `id` in zwei Dateien, Kreis), bildet der Bau den Satz nach dem Muster der Nachbarzeilen und den Schreibregeln in Abschnitt 17.1.
- Die Ausbreitung von Prüfmarkierungen (v0.2) ist keine Regel eines einzelnen Moduls. Sie ist am Beziehungstyp beschrieben (welche Enden überwacht werden) und wird vom Kern für alle Module gleich ausgewertet.

## 3. Oberflächen-Seite

```ts
interface ModuleUi {
  id: string;
  navigation?: NavEntry[];            // Eintrag in einem Navigationsbereich
  pages?: PageDef[];                  // Inhalt eines Reiters der Arbeitsfläche
  inspector?: InspectorSection[];     // Abschnitt im Inspector für bestimmte Typen
  links?: LinkLook[];                 // je Beziehung: Platz, Angabe am Zeilenende, Befehl zum Umhängen (seit AP8)
  states?: StateLook[];               // welche Regel welchen Zustand unter dem Titel zeigt (seit AP8)
  suggestions?: Suggestions[];        // Wörter für ein freies Textfeld (seit AP8)
  tables?: TableDef[];                // Vorgabe-Spalten je Typ
  graphLayers?: GraphLayerDef[];      // einblendbare Ebene im Systemgraph; seit v0.1b mit Seite und „nur Verknüpftes“ (Abschnitt 4a)
  actions?: ActionDef[];              // späteren Stufen vorbehalten, in v0.1a ungenutzt (siehe unten)
  // dashboard?: WidgetDef[];         // Baustein für das Dashboard, kommt mit v0.3; steht noch nicht im Code
}

interface Contribution {
  id: string;                         // "requirements.table"
  title: TextRef;
  when?: { modules?: string[] };      // nur zeigen, wenn diese Module eingeblendet sind
  order?: number;
}
```

Alle Beiträge der Oberfläche erweitern `Contribution`. Die Skizze ist am 23.12.2026 an den Code angeglichen (`packages/extension-api/src/ui/index.ts`, dort maßgeblich).

Regeln:

**Ergänzt mit AP8 (22.12.2026):** `ModuleUi` hat drei weitere freiwillige Einträge. `links`: je Beziehung und Richtung der Platz der Gruppe im Inspector, an welchen Typen sie auch leer dasteht, welches Feld der Verknüpfung am Zeilenende steht, und für eine Beziehung, die ein Objekt nur einmal haben kann, der Befehl zum Umhängen. `states`: welche Regel welchen Zustand unter dem Titel zeigt (etwa „Not placed“). `suggestions`: Wörter für ein freies Textfeld je Typ oder Beziehung (etwa „Label“ und „Role“). `types` an `InspectorSection` ist freiwillig; ohne Angabe gilt der Abschnitt für jeden Typ. Das Paket `ui` kennt Namen von Beziehungen, Regeln und Feldern nur aus diesen Beiträgen; die Wörter stehen in `texts`. Maßgeblich ist der Code in `packages/extension-api/src/ui/index.ts`.

**Ergänzt mit AP11 (22.12.2026):** Einträge einer Ansicht im Kontextmenü eines Objekts meldet die Ansicht selbst an, mit `useObjectMenu` aus `@platform/ui` (im Graph „Collapse“ und „Expand“, in der Tabelle der Anforderungen „Derive requirement“). Sie gelten nur im Menü dieser Ansicht, solange sie zu sehen ist, stehen zwischen den gemeinsamen Einträgen und „Delete“ und weder in der Befehlspalette noch im Menü der Anwendung. Ein Modul ändert das Modell auch hier nur über Befehle. Der Eintrag `actions` an `ModuleUi` (in der Skizze oben: „späteren Stufen vorbehalten“) ist in v0.1a von niemandem benutzt und bleibt späteren Stufen vorbehalten: Die Liste der Aktionen der Schale ist in `ui` geschlossen, und eine Ansicht muss nach ihrem Befehl noch etwas tun können (auswählen, umbenennen), was `ActionContext.execute` nicht kann.

**Ebenfalls mit AP11 (22.12.2026):** `PageDef` hat den freiwilligen Eintrag `creates?: { action?: string }`. Eine Seite mit der Tabelle eines Typs sagt damit, dass sich Objekte dieses Typs von überall anlegen lassen: „New ‹Typ›“ steht dann in der Befehlspalette unter „Create“, in der Reihenfolge der Seiten, und öffnet diese Seite mit der Schreibmarke in einer neuen Zeile; `action` nennt den Eintrag im Menü der Anwendung, der dasselbe tut, wo es einen gibt. Das Paket `ui` führt keine eigene Liste der Typen, die sich anlegen lassen. Maßgeblich ist der Code in `packages/extension-api/src/ui/index.ts`.

1. Eine Oberflächen-Seite ändert das Modell ausschließlich, indem sie Befehle an den Dienst schickt.
2. Sie liest aus der Kopie des Modells und nutzt dafür die Lesefunktionen des Kerns (`core/model`) und den Einstieg `model` des eigenen Moduls. Den Einstieg `engine` lädt sie nie.
3. Jede Liste ist die gemeinsame Tabelle mit eigenen Spalten, nie eine eigene Tabellen-Komponente. Jedes Objekt öffnet denselben Inspector. So sieht jedes Objekt überall gleich aus (Entscheidung 26).
4. Alle Texte kommen aus der Textsammlung. Ein Modul liefert seine englischen Texte dorthin, nicht in den Code der Komponenten.
5. Aussehen kommt ausschließlich aus den Design-Tokens (`docs/design.md`). Ein Modul bringt keine eigenen Farben oder Schriftgrößen mit.

## 4. Module der Stufe v0.1a

| Modul | Art | Kern-Seite | Oberflächen-Seite |
| --- | --- | --- | --- |
| `kernel` | Kern | Projekt, `note`, `view`, `variant`; Beziehungen `depends-on`, `relates-to`, `concerns`; allgemeine Befehle und `note.create`; Regeln für beschädigte Zeilen und unbekannte Felder | Abschnitt „Notizen“ im Inspector; Notizen-Tabelle. Suche und Befehlspalette gehören zum Paket `ui` (`packages/ui/src/palette`): Sie sind allgemein, fragen den Dienst (`session.search`) und lesen von den Modulen nur, was diese beitragen (berichtigt am 23.12.2026 nach AP12; vorher standen sie bei `kernel`). Der Rahmen des Fensters, die Projektliste und der Inspector selbst mit den Abschnitten „Eigenschaften“ und „Verknüpfungen“ gehören zum Paket `ui`: Sie sind allgemein und lesen alles aus dem Schema (berichtigt am 22.12.2026 nach AP8; vorher stand der ganze Inspector bei `kernel`). Was nur ein Modul weiß (Zustände wie „nicht eingeordnet“, die Reihenfolge seiner Beziehungen, die Angaben am Ende einer Schnittstelle, Vorschläge für ein Feld, seine Befehle), gibt das Modul über seine Oberflächen-Seite hinein; `ui` nennt kein Modul beim Namen (`04-code-aufbau.md`, Abschnitt 3) |
| `architecture` | Kernmodul, immer sichtbar | `element`, `function`, `interface`; `contains`, `realizes`, `connects`, `runs-on`; Kenngrößen `mass`, `power`, `cost`; Befehle `element.*`, `interface.connect`; Regeln „nicht eingeordnet“, „Interface-Enden“ | Systemgraph, Strukturbaum, Tabellen für Elemente, Funktionen, Schnittstellen |
| `requirements` | Kernmodul, ausblendbar | `requirement`; `satisfies`, `derives-from`; Befehl `requirement.derive` | Anforderungs-Tabelle, Ebene „Anforderungen“ im Systemgraph, Abschnitt „Anforderungen“ im Inspector eines Elements |

Die übrigen Kernmodule kommen mit ihren Stufen: `resources` (v0.1b, Abschnitt 4a), `configuration` (v0.1c), `verification` (v0.2), `planning`, `issues-risks`, `engineering-log`, `dashboard` (v0.3).

## 4a. Das Modul `resources` (v0.1b)

Festgelegt von der leitenden Sitzung von v0.1b am 28.12.2026. `resources` ist ein Kernmodul, immer sichtbar, nicht ausblendbar. Es braucht `kernel` und `architecture`.

| Seite | Inhalt |
| --- | --- |
| `model` | Typ `artifact`, Beziehung `has-file` (`01-datenschema.md`, 7.9 und 8). Reine Funktionen: `reconcile` (der Abgleich von Artefakten und gefundenen Dateien), die Regeln für `path`, der Standardordner und die Vorgabe der Rolle je Dateityp, die Befunde aus einem Dateizustand. Regeln „Pfad länger als 150 Zeichen“ (Warnung) und „fehlerhaftes Artefakt“ (Problem) |
| `engine` | Befehle `artifact.addReference`, `artifact.updateReference` und die internen `artifact.register`, `artifact.relink`, `artifact.updateFromDisk` (`02-befehle.md`, Abschnitt 7). Der Migrationsschritt von Formatversion 1 nach 2 |
| `ui` | Bereich „Files“ mit den Ansichten „Folders“ (Ordnerbaum), „All files“ und „Unlinked“ (gemeinsame Tabelle); im Inspector der Abschnitt „Files“ am Objekt, „Preview“ und „Used by“ an der Datei; die Ebene „Files“ im Systemgraph; die Dialoge zum Aufnehmen eines Ordners, zur unklaren Zuordnung und zum Löschen; Annehmen gezogener Dateien |

**Befunde zu Dateien.** „Datei fehlt“ und „Zuordnung unklar“ hängen an der Platte, nicht nur am Modell. Eine Regel (`RuleDef`) sieht nur den Graph und kann sie nicht finden. Sie entstehen deshalb so: `resources` liefert im Einstieg `model` die reine Funktion, die aus dem Dateizustand Befunde bildet; der Dienst ruft sie nach jedem Abgleich und reicht ihr Ergebnis mit den Befunden der Regeln weiter (`session.findings`). Für die Oberfläche sind es Befunde wie alle anderen:

| Befund | Stufe | Bezug | Woher |
| --- | --- | --- | --- |
| Datei fehlt (`resources.file-missing`) | `warning` | das Artefakt | Dateizustand |
| Zuordnung unklar (`resources.file-unclear`) | `warning` | das Artefakt | Dateizustand |
| Pfad länger als 150 Zeichen (`resources.path-too-long`) | `warning` | das Artefakt | Regel von `resources` |
| Fehlerhaftes Artefakt (`resources.artifact-fields`): Einem Artefakt fehlt ein Feld seiner Art, es trägt ein Feld einer anderen Art, oder `path`, `hash` oder `url` haben nicht ihre Form (`01-datenschema.md`, 7.9, Regel 1) | `problem` | das Artefakt | Regel von `resources` |

**Der Dienst kennt dieses Modul beim Namen.** Der Dateidienst in `host` bindet den Einstieg `model` von `resources` ein (Typen und `reconcile`) und führt dessen Befehle aus. Das erlaubt die Tabelle der Importgrenzen (`04-code-aufbau.md`, Abschnitt 3: `host` darf die Einstiege `model`, `engine` und `host` der Module einbinden). Fehlt das Modul in einer Zusammenstellung, etwa in einem Test, läuft kein Dateidienst. Das Paket `ui` kennt das Modul weiter nicht beim Namen.

**Was die Oberflächen-Seite dafür Neues braucht** (Ergänzungen an `extension-api` und `ui`; maßgeblich ist danach der Code):

| Ergänzung | Wozu |
| --- | --- |
| Der Bereich `files` in der Navigation, zwischen „Engineering“ und „History“ | Die Bereiche sind in `ui` eine feste Liste; ein Modul kann keinen hinzufügen. „Files“ bekommt `⌘4`, „History“ rückt auf `⌘5` (`docs/design.md`, Abschnitt 14.4) |
| Der Baum als allgemeiner Baustein in `ui` (Zeilen mit Einzug, Auf- und Zuklappen, Ziehen), getrennt vom Strukturbaum der Elemente | Der Ordnerbaum und der Strukturbaum sind derselbe Baustein (Entscheidung 26). Heute ist der Baum fest an `element` und `contains` gebunden |
| Spalte über Verknüpfungen in der gemeinsamen Tabelle (`links.<Beziehung>.<out oder in>`, `01-datenschema.md`, Abschnitt 7.6) | „Used by“ in der Tabelle der Dateien; die Ansicht „Unlinked“ ist ein Filter darauf |
| `GraphLayerDef` bekommt `side` (`left` oder `right`) und `only: 'linked'` | Bisher wechseln die Ebenen nach ihrer Reihenfolge die Seite; die dritte läge links. Dateien stehen rechts, in einer eigenen Spalte außen neben den Anforderungen. `only: 'linked'` zeigt nur Objekte, die mit einem sichtbaren Element verknüpft sind; ein Projekt hat sonst schnell Hunderte Knoten |
| Ein Beitrag „Schreibweg für ein verwaltetes Feld“ | Ein verwaltetes Feld (`title`, `props.url`, `props.kind` am Artefakt) kann der Inspector nicht mit `object.update` ändern. Er fragt die Oberflächen-Seite des Moduls: Der Beitrag nennt je Typ und Feld, ob der Nutzer es an diesem Objekt ändern darf, und führt die Änderung aus. Für den Namen einer Datei ruft er `files.rename`; für Titel, Adresse und Art eines Verweises `artifact.updateReference`. Ohne Beitrag, oder wenn er Nein sagt, steht das Feld schreibgeschützt da, mit dem Schloss (Pfad, Größe, Art einer Datei). Dasselbe gilt für die Zelle in der Tabelle |
| Ein Beitrag zum Löschen je Typ | Eine Datei löscht die Oberfläche über `files.delete`, nicht über `object.delete`; so wie ein Element über `element.delete` |
| Ein Beitrag für gezogene Dateien | Zieht der Nutzer Dateien aus dem Dateiverwalter auf eine Zeile, einen Kasten oder die Arbeitsfläche, holt `ui` das Token von der Brücke und gibt es mit dem Zielobjekt an den Beitrag des Moduls weiter. `ui` kennt dabei kein Modul beim Namen |
| Aufrufe des Dienstes aus einer Oberflächen-Seite, und der Dateizustand als Teil des Zustands der Sitzung in `ui` | Die Ansichten rufen `files.*` und zeigen Zustände an Zeilen, Kästen und im Inspector |
| Ein `integer` mit `format: 'bytes'` als Größe | `01-datenschema.md`, Abschnitt 12; `docs/design.md`, 10.7 |
| Die Vorschau als Baustein in `ui` (Bild, PDF, Text) | Sie läuft im Fenster und bekommt den Inhalt in Stücken über `files.read`. Die Bibliothek für PDF sitzt hinter einer eigenen Schnittstelle (`07-pakete.md`) |

Die Suche braucht keine Ergänzung: Der Titel einer Datei ist ihr Dateiname, und Titel durchsucht sie schon.

## 5. Ausblenden und Abhängigkeiten

Festlegungen des Konzepts: Kernmodule sind in jedem Projekt vorhanden. Requirements, Planning, Issues & Risks, Verification und Engineering Log lassen sich ausblenden. Ausblenden löscht nichts.

| Zustand | Typen im Schema | Daten | Beiträge der Oberfläche | Objekte in Listen, Graph, Suche |
| --- | --- | --- | --- | --- |
| Eingeblendet | ja | bleiben | sichtbar | sichtbar |
| Ausgeblendet (Kernmodul) | ja | bleiben, bleiben gültig | fehlen | fehlen. Verknüpfungen zu ihnen bleiben bestehen und werden als Zahl „ausgeblendet“ genannt |
| Nicht aktiviert (Fachmodul) | zusätzliche Eigenschaften fehlen im wirksamen Schema | bereits vorhandene Angaben bleiben erhalten. Sie sind keine unbekannten Felder und erzeugen keinen Befund je Feld, denn die Anwendung kennt die Felder aller Module, die sie mitbringt (gilt ab v0.5, `01-datenschema.md`, Abschnitt 5) | fehlen | Elemente bleiben sichtbar, nur die Zusatzangaben nicht |

**Abhängigkeiten zwischen Modulen** (Frage aus dem Konzept: Verification, wenn Requirements ausgeblendet ist):

- `requires` ist hart und selten. In der geplanten Liste braucht jedes Modul nur `kernel` und `architecture`, und die sind immer da.
- Alles andere ist weich und hängt am einzelnen Beitrag: Ein Beitrag nennt in `when.modules`, welche Module eingeblendet sein müssen. Die Traceability-Matrix von Verification nennt `requirements`. Ist Requirements ausgeblendet, fehlt nur die Matrix. Testfälle, die ein Element direkt prüfen, bleiben nutzbar.
- Module importieren einander nie. Sie kennen andere Module nur über Typkennungen im Schema, über Befehlsnamen und über Abfragenamen. Eine automatische Prüfung erzwingt das (siehe `04-code-aufbau.md`).

## 6. Integrationen (Grundriss, ab v0.1b und v0.5)

Eine Integration ist ein Modul mit Dienst-Seite. Sie erklärt, was sie darf, und bekommt genau das.

```ts
interface IntegrationHost {
  id: string;                                  // "kicad"
  permissions: Permission[];                   // z. B. ['files:read', 'process:kicad-cli']
  detect?(ctx: HostContext): Promise<ToolInfo | null>;          // ist das Programm installiert, welche Version
  recognize?(files: FileEntry[]): BundleCandidate[];            // welche Dateien gehören zusammen
  ignore?: string[];                                            // Hilfs- und Sperrdateien dieses Programms
  preview?(artifact: ArtifactRef, ctx: HostContext): Promise<Preview | null>;
  importers?: ImporterDef[];                                    // liefern eine Liste von Befehlen als Vorschlag
  exporters?: ExporterDef[];
  open?(artifact: ArtifactRef, ctx: HostContext): Promise<void>;
}

type Permission = 'files:read' | 'files:write' | `process:${string}` | `net:${string}`;
```

- `HostContext` enthält nur die Fähigkeiten, die den erklärten Rechten entsprechen: Dateien der Arbeitskopie lesen, ein benanntes Programm starten, eine benannte Adresse abrufen. Eine Integration importiert `node:fs`, `node:child_process` und Netz-Bibliotheken nicht selbst. Die automatische Prüfung der Importgrenzen erzwingt das. So ist die Erklärung der Rechte keine bloße Absicht.
- Ein Importer ändert nichts. Er liefert Befehle als Vorschlag. Der Nutzer sieht die Vorschau und übernimmt sie über `batch`. Importierte Felder tragen `origin` (siehe Datenschema).
- Programme werden immer mit einer Liste von Argumenten gestartet, nie über eine Befehlszeile der Shell.

### Was die Anbindung je Programm leistet

Jedes Programm funktioniert ohne Anbindung in der Grundstufe: im Programm öffnen, Änderungen erkennen, Fassungen sichern. Der Vorschlag darüber hinaus, belegt in `docs/architecture/08-klaerungen.md`:

| Programm | Erste Stufe der Anbindung | Spätere Stufe | Aufwand |
| --- | --- | --- | --- |
| KiCad | Projekt als ein Eintrag (Bündel aus `.kicad_pro`, Schaltplanblättern, `.kicad_pcb`), Vorschau als SVG je Blatt und Platine über `kicad-cli`, Stückliste importieren | ERC und DRC als Befunde, 3D-Vorschau der Platine, Vergleich zweier Fassungen als Bild | gering bis mittel |
| FreeCAD | Vorschaubild aus der Datei lesen, Sicherungsdateien ausnehmen | Export nach STEP für die drehbare Vorschau über `FreeCADCmd` | gering, später mittel |
| Fusion | Verweis auf das Cloud-Dokument, Erinnerung an den Schnappschuss je Baseline, Vorschau des exportierten STEP oder STL | Add-in in Fusion, das beim Speichern in den Projektordner exportiert | gering, später hoch |
| PlatformIO | Projekt erkennen, Umgebungen und Board aus `platformio.ini` zeigen, Build-Ordner ausnehmen | Testergebnisse aus `pio test` als Testläufe übernehmen | gering bis mittel |
| PrusaSlicer, OrcaSlicer | Vorschaubild und Druckeinstellungen (Material, Schichthöhe, Düse, Drucker) aus der 3MF-Datei lesen | Druckzeit und Materialverbrauch aus dem G-Code | gering bis mittel |
| VS Code | Ordner oder Datei öffnen, auch an einer Zeile | Auswahl zwischen mehreren Editoren | gering |
| Excel | CSV und XLSX lesen und schreiben (v0.5, wie im Konzept festgelegt). CSV mit wählbarem Trennzeichen. Für XLSX wird in v0.5 nur noch die Bibliothek gewählt (`07-pakete.md`, Abschnitt 4) | – | gering bis mittel |
| GitHub | Abgleich und Releases (gehört zu `configuration`) | Issues nur lesend | – |

## 7. KI-Anbindung (Grundriss, v0.6)

Geklärt ist nur, was die Architektur formt. Die Wahl des Anbieters bleibt offen.

1. **Eine Werkzeugquelle.** Die Werkzeuge der KI entstehen aus den Befehlen und Abfragen der Module. Jeder Befehl trägt dafür eine Beschreibung und sein Eingabe-Schema. Eigene KI-Befehle gibt es nicht.
2. **Zwei Arten von Anbindung, ein Ereignismodell.**
   - Modell-Anbindung: Die Anwendung führt das Gespräch selbst und ruft die Schnittstelle eines Anbieters auf (API-Schlüssel, bei OpenAI auch die Anmeldung mit dem Abo, oder ein lokales Modell).
   - Agenten-Anbindung: Ein fremdes Agenten-Werkzeug führt das Gespräch, die Anwendung bietet ihm nur ihre Werkzeuge an.
   - Beide liefern dem Chat-Fenster dieselben Ereignisse: Text, Werkzeugaufruf, Rückfrage, Ende.
3. **Die Anwendung als MCP-Server.** Dieselben Werkzeuge stehen über das Model Context Protocol bereit. Damit können auch Werkzeuge, die der Nutzer selbst startet (etwa Claude Code oder die Desktop-Programme der Anbieter), mit dem eigenen Abo auf das Projekt zugreifen.
4. **Vorschau ist Teil des Protokolls.** Ein schreibendes Werkzeug ändert nichts. Es legt einen Vorschlag an (probeweise ausgeführte Befehle mit Änderungssatz und Prüfergebnis). Übernommen wird nur durch den Nutzer in der Anwendung, als ein Undo-Schritt. Das gilt für jede Art der Anbindung.
5. **Schemaprüfung liegt im Kern**, nicht im Chat. Sie ist Stufe 3 der Befehlsprüfung und gilt damit für jede Herkunft.
6. **Direkte Änderungen an den Datendateien** durch ein fremdes Werkzeug lassen sich nicht verhindern. Der Speicher erkennt sie, prüft die geänderten Zeilen, meldet sie als Änderung von außen und lädt das Modell neu (siehe `06-speicher.md`).
7. **Zugangsdaten** liegen im Schlüsselbund und werden nur im Hintergrundprozess benutzt. Anmeldungen fremder Agenten-Werkzeuge fasst die Anwendung nicht an.
