# Befehle, Ereignisse und Protokoll

Stand: Ergebnis der Architektur-Sitzung (Stufe 0), vom Nutzer freigegeben am 20.12.2026. Feldgenau für v0.1a, Grundriss für später.

Verbindliche Regel 1 des Konzepts: Jede Änderung am Modell ist ein Befehl. Daraus entstehen Undo/Redo, Änderungsübersicht und Testbarkeit. Oberfläche, KI, Importer und Module nutzen denselben Weg.

## 1. Begriffe

| Begriff | Bedeutung |
| --- | --- |
| Befehl (command) | Eine benannte Absicht mit Eingabe, die das Modell ändert. Beispiel: `element.move` |
| Transaktion | Die Ausführung eines Befehls. Sie gelingt ganz oder gar nicht |
| Änderungssatz (change set) | Das Ergebnis einer gelungenen Transaktion: jede geänderte Zeile mit Stand vorher und nachher |
| Revision (`rev`) | Zähler des Modellzustands in einer Sitzung. Jeder Änderungssatz erhöht ihn um 1 |
| Abfrage (query) | Liest das Modell und ändert nichts |
| Dienst-Aufruf | Etwas, das kein Befehl ist: Projekt öffnen, suchen, später sichern und abgleichen |
| Befund (finding) | Hinweis auf Unvollständiges oder Beschädigtes. Blockiert nie |

## 2. Form eines Befehls

Jedes Modul meldet seine Befehle mit dieser Form an (Skizze in TypeScript, maßgeblich ist später `packages/core`):

```ts
interface CommandDef<Input, Result> {
  name: string;                 // "<bereich>.<verb>", z. B. "element.move"
  module: string;               // "kernel", "architecture", "requirements"
  input: Schema<Input>;         // Form der Eingabe, mit Zod geprüft
  run(tx: Transaction, input: Input): Result;
  label(input: Input, result: Result): TextRef; // Text für "Rückgängig: …" und die Änderungsübersicht
}

interface Transaction {
  // lesen: der Stand einschließlich der bisherigen Schritte dieser Transaktion
  readonly graph: GraphReader;
  // schreiben
  putObject(object: ModelObject): void;
  deleteObject(id: Id): void;
  putLink(link: Link): void;
  deleteLink(id: Id): void;
  patchProject(patch: ProjectPatch): void;
  // Hilfen, die den Kern frei von Zufall und Uhr halten
  newId(): Id;
  nextKey(prefix: string): string;
  now(): string; // Zeitpunkt in UTC
}

type TextRef = { key: string; params?: Record<string, string | number> };
```

Die fünf Teile aus der Frage des Konzepts:

| Teil | Wo er steckt |
| --- | --- |
| Name | `name`, weltweit eindeutig, klein, mit Punkt getrennt |
| Eingabe | `input`. Nur JSON-Werte. Nichts, was sich nicht als Text übertragen lässt |
| Prüfung | Drei Stufen, siehe Abschnitt 4 |
| Ereignis | Der Änderungssatz, den der Kern nach dem Gelingen meldet (Abschnitt 5) |
| Umkehrung | Wird nicht von Hand geschrieben. Der Kern leitet sie aus dem Änderungssatz ab (Abschnitt 6) |

Regeln für `run`:

1. Kein Zugriff auf Dateien, Netz, Uhr oder Zufall. Nur über `tx`.
2. Gleicher Ausgangszustand und gleiche Eingabe ergeben denselben Änderungssatz. Kennungen und Zeit liefert `tx`; in Tests sind sie fest.
3. Ein Befehl darf andere Befehle desselben oder eines anderen Moduls nicht direkt aufrufen. Zusammengesetzte Absichten schreiben über `tx` oder laufen als `batch`.
4. Schlägt etwas fehl, wirft `run` einen `CommandError`. Dann bleibt das Modell unverändert.

## 3. Körnung

1. **Eine Absicht des Nutzers ist ein Befehl und ein Undo-Schritt.** „Element in ein anderes ziehen“ ist `element.move`, nicht „Verknüpfung löschen“ plus „Verknüpfung anlegen“.
2. **Allgemeine Befehle, wo das Schema genügt.** Anlegen, Ändern und Löschen von Objekten und Verknüpfungen funktionieren für jeden Typ, auch für spätere. Ein neues Modul braucht dafür keinen eigenen Befehl.
3. **Eigene Befehle nur, wo eine Absicht mehrere Zeilen mit Fachregeln berührt.** Beispiel: Löschen eines Elements mit der Frage, was mit den Unterelementen geschieht.
4. **Fortlaufende Gesten senden einen Befehl am Ende.** Beim Ziehen eines Knotens oder beim Tippen hält die Oberfläche den Zwischenstand selbst und sendet beim Loslassen, beim Verlassen des Feldes oder bei Enter.
5. **`batch` fasst mehrere Befehle zu einem Undo-Schritt zusammen.** Für Mehrfachauswahl, Einfügen, Import und übernommene KI-Vorschläge.
6. **Was nur die Darstellung auf diesem Rechner betrifft, ist kein Befehl**: Auswahl, geöffnete Reiter, Ausschnitt, Zoom. Es steht in `local/ui.json`.

## 4. Prüfung

| Stufe | Was geprüft wird | Folge bei Verstoß |
| --- | --- | --- |
| 1. Eingabe | Form der Eingabe laut `input` | Fehler `invalid-input`, nichts geschieht |
| 2. Fachregel im Befehl | Vorbedingungen, die nur der Befehl kennt, etwa „Ziel ist kein Unterelement des verschobenen Elements“ | Fehler `constraint` oder `not-found` |
| 3. Ergebnis | Nach `run` prüft der Kern jede berührte Zeile gegen das Schema und die berührten Beziehungen gegen ihre Regeln (erlaubte Enden, höchstens ein übergeordnetes Element, kein Kreis, keine doppelte Verknüpfung, kein Verweis ins Leere, eindeutige Kürzel, das Wurzelelement bleibt bestehen und ohne übergeordnetes Element) | Fehler `constraint`, nichts geschieht |

Die Stufe 3 gilt für jeden Befehl gleich, auch für Befehle künftiger Module und für Änderungen der KI. So kann kein Befehl das Modell in einen ungültigen Zustand bringen.

**Ein Befehl darf keinen neuen Verstoß erzeugen. Einen vorhandenen muss er nicht beheben.** War ein Feld schon vor dem Befehl fehlerhaft (etwa nach einer Änderung von außen) und lässt der Befehl es unverändert, lehnt Stufe 3 deshalb nicht ab. Der Verstoß bleibt ein Befund. So lässt sich ein Objekt mit einem fehlerhaften Feld weiter bearbeiten, und das fehlerhafte Feld selbst lässt sich durch einen gültigen Wert ersetzen oder leeren. Technisch: Stufe 3 vergleicht die Verstöße der Zeile vor und nach dem Befehl und lehnt nur ab, wenn nachher einer dabei ist, den es vorher an derselben Stelle nicht gab.

**Fehler sind selten, Befunde häufig.** Der Titel ist das einzige Pflichtfeld. Unvollständige Angaben (Interface mit einem Ende, Element ohne Einordnung) sind kein Fehler. Sie werden gespeichert und als Befund gezeigt.

```ts
type CommandError = {
  code: 'invalid-input' | 'not-found' | 'constraint' | 'read-only' | 'conflict' | 'internal';
  message: TextRef;
  issues?: Array<{ path: string; code: string; message: TextRef; objectId?: Id }>;
};
```

`read-only` meldet importierte, schreibgeschützte Felder und alte Versionen. `conflict` meldet, dass ein Befehl auf einem veralteten Stand beruht (Abschnitt 8).

## 5. Ereignis: der Änderungssatz

Nach jeder gelungenen Transaktion meldet der Kern:

```ts
type ChangeSet = {
  rev: number;                                   // neue Revision
  origin: 'user' | 'undo' | 'redo' | 'ai' | 'import' | 'migration' | 'external' | 'sync';
  command?: { name: string; input: unknown };    // fehlt bei 'external' und 'sync'
  label: TextRef;
  changes: Change[];
};

type Change =
  | { kind: 'object'; id: Id; before: ModelObject | null; after: ModelObject | null }
  | { kind: 'link'; id: Id; before: Link | null; after: Link | null }
  | { kind: 'project'; before: Project; after: Project };
```

`before: null` heißt angelegt, `after: null` heißt gelöscht.

Wer zuhört:

| Zuhörer | Was er tut |
| --- | --- |
| Speicher | Schreibt die betroffenen Dateien (siehe `06-speicher.md`) |
| Undo-Stapel | Merkt sich den Änderungssatz |
| Suche | Führt den Suchindex nach |
| Regeln der Module | Berechnen Befunde neu |
| Oberfläche | Führt ihre Kopie des Modells nach |

Der Änderungssatz wird **nicht** dauerhaft gespeichert. Der Verlauf über Sitzungen hinweg entsteht aus den Sicherungspunkten: Die Anwendung vergleicht zwei Stände der Datendateien Zeile für Zeile und beschreibt den Unterschied in Fachbegriffen. Das deckt auch Änderungen ab, die nicht über die Oberfläche kamen.

## 6. Undo und Redo

- Der Kern hält je geöffnetem Projekt einen Undo- und einen Redo-Stapel mit Änderungssätzen, höchstens 200 Schritte.
- **Undo** wendet den obersten Änderungssatz umgekehrt an (`before` und `after` vertauscht) und meldet das als neuen Änderungssatz mit `origin: 'undo'`. Redo entsprechend.
- Ein neuer Befehl leert den Redo-Stapel.
- Beide Stapel gelten für die laufende Sitzung. Sie werden geleert, wenn das Projekt geschlossen wird, wenn die Datendateien von außen geändert wurden oder wenn ein Abgleich mit GitHub neue Stände gebracht hat.
- Undo betrifft nur das Modell. Dateien und Sicherungspunkte lassen sich nur über den Verlauf wiederherstellen (Festlegung des Konzepts).
- Zähler für Kürzel gehen nie zurück. Undo nimmt ein angelegtes Objekt zurück, aber nicht den Zähler. So trägt nie ein neues Objekt ein Kürzel, das im Verlauf schon ein anderes hatte. Redo stellt das Objekt mit seinem ursprünglichen Kürzel wieder her.

Pflichttest: Für jeden Befehl gilt „ausführen, dann Undo ergibt bytegleich den Ausgangszustand“, mit der einzigen Ausnahme der Zähler in `project.json`, und „Undo, dann Redo ergibt bytegleich den Zustand nach dem Befehl“.

## 7. Befehle der Stufe v0.1a

Eingaben als JSON. `Id` ist eine ULID. Ein `?` heißt freiwillig.

### Kern (`kernel`)

| Befehl | Eingabe | Ergebnis | Wirkung |
| --- | --- | --- | --- |
| `project.update` | `{ title?, description? }` | – | Ändert Name oder Beschreibung des Projekts |
| `project.setModules` | `{ hidden?: string[], enabled?: string[] }` | – | Blendet Kernmodule aus oder ein, aktiviert Fachmodule. Löscht nie Daten |
| `object.create` | `{ type, title, status?, variants?, props?, description?, id? }` | `{ id, key? }` | Legt ein Objekt an. Vergibt Kennung, Kürzel, Anfangsstatus und Vorgaben des Schemas, etwa den Zeitpunkt einer Notiz |
| `object.update` | `{ id, patch }` | – | Ändert Felder eines Objekts. `patch` ist ein JSON Merge Patch (RFC 7386) über `title`, `status`, `variants`, `props`, `description`: `null` entfernt ein Feld, Objekte werden zusammengeführt, Listen ersetzt |
| `object.delete` | `{ ids: Id[] }` | `{ links: number }` | Löscht Objekte samt ihren Verknüpfungen, ihrer Lage in allen Ansichten und allen Verweisen auf sie in Eigenschaften. Hat ein Element Unterelemente, lehnt der Befehl ab; dafür gibt es `element.delete`. Das Wurzelelement lässt sich nicht löschen |
| `link.create` | `{ type, source, target, props?, variants?, id? }` | `{ id }` | Legt eine Verknüpfung an |
| `link.update` | `{ id, patch }` | – | Ändert `props` oder `variants` einer Verknüpfung |
| `link.delete` | `{ ids: Id[] }` | – | Löscht Verknüpfungen |
| `view.setNodes` | `{ view: Id, nodes: { [id]: Lage \| null } }` | – | Setzt oder entfernt die Lage von Knoten in einer Graph-Ansicht. Ein Ziehen, auch mehrerer Knoten, ist ein Befehl |
| `note.create` | `{ text, about?: Id[], date? }` | `{ id }` | Legt eine Notiz an: Die erste Zeile wird zum Titel, der Rest zum Text. Verknüpft sie über `concerns` mit den Objekten aus `about` |
| `batch` | `{ commands: [{ name, input }], label? }` | `{ results: [], ids: { [name]: Id } }` | Führt mehrere Befehle als einen Undo-Schritt aus. Schlägt einer fehl, geschieht nichts. Platzhalter für neue Kennungen: siehe unten |

Ansichten werden mit `object.create` und `object.update` angelegt und geändert, `view.setNodes` gibt es nur wegen der häufigen Geste.

**Kennungen vorgeben.** Befehle, die etwas anlegen, nehmen freiwillig eine `id` entgegen. Sie muss eine gültige, noch nicht vergebene ULID sein. Ohne die Angabe vergibt der Kern die Kennung.

**Platzhalter in `batch`.** Ein späterer Befehl im Stapel muss auf etwas verweisen können, das ein früherer anlegt, etwa „Element anlegen und verknüpfen“. Dafür steht an jeder Stelle einer Eingabe, an der eine Kennung erwartet wird, statt der Kennung ein Platzhalter der Form `"$new:<name>"`. Der Kern ersetzt vor dem Ausführen jeden Namen durch eine neue Kennung, im ganzen Stapel denselben Namen durch dieselbe Kennung. Das Ergebnis nennt die Zuordnung in `ids`. Importer, Einfügen und die Vorschläge der KI nutzen das.

```json
{"commands":[
  {"name":"object.create","input":{"id":"$new:a","type":"requirement","title":"Runs 20 hours"}},
  {"name":"link.create","input":{"type":"satisfies","source":"01MA82GVV8E0EFM5SV2ZTCZ3FA","target":"$new:a"}}
]}
```

### Architecture

| Befehl | Eingabe | Ergebnis | Wirkung |
| --- | --- | --- | --- |
| `element.create` | `{ title, parent?: Id, props?, description?, variants?, id?, position? }` | `{ id, key }` | Legt ein Element an und ordnet es ein. Ohne `parent` gilt es als „noch nicht eingeordnet“. `position` ist `{ view: Id, x, y }` und setzt die Lage in einer Graph-Ansicht |
| `element.move` | `{ id, parent: Id \| null, position? }` | – | Hängt ein Element um. Die Verknüpfung `contains` bleibt dieselbe, nur ihr `source` ändert sich. `null` löst die Einordnung. Die bisherige Lage des Elements entfällt in allen Graph-Ansichten; `position` setzt die neue Lage in einer Ansicht. Lehnt ab, wenn ein Kreis entstünde oder wenn das Wurzelelement umgehängt werden soll |
| `element.delete` | `{ id, children: 'delete' \| 'lift' }` | `{ objects: number, links: number }` | Löscht ein Element. `delete`: Unterelemente mitlöschen. `lift`: Unterelemente eine Ebene höher hängen (Entscheidung 36). Das Wurzelelement lässt sich nicht löschen |
| `interface.connect` | `{ from: Id, to: Id, title?, kind?, spec?, id? }` | `{ id, key }` | Legt ein Interface mit zwei Enden zwischen zwei Elementen an. Das ist die Geste „von Knoten zu Knoten ziehen“ |

Ein weiteres Ende eines Interface ist `link.create` mit `type: "connects"`.

### Requirements

| Befehl | Eingabe | Ergebnis | Wirkung |
| --- | --- | --- | --- |
| `requirement.derive` | `{ from: Id, title, props?, description?, id? }` | `{ id, key }` | Legt eine Anforderung an, die von einer anderen abgeleitet ist |

### Vorschau vor dem Ausführen

`preview` führt Befehle probeweise aus und liefert den Änderungssatz, ohne ihn zu übernehmen. Die Oberfläche nutzt das vor dem Löschen („3 Unterelemente, 5 Verknüpfungen“). Ab v0.6 beruhen darauf die Vorschläge der KI: Ein Werkzeugaufruf der KI erzeugt einen Vorschlag, der Nutzer sieht die Vorschau und übernimmt ihn. Erst dann wird daraus ein Änderungssatz mit `origin: 'ai'`.

### Grundriss späterer Befehle

| Stufe | Beispiele |
| --- | --- |
| v0.1b | `artifact.register`, `artifact.relink` (umbenannte Datei zuordnen), `artifact.updateFromDisk` |
| v0.2 | `review.confirm` (Prüfmarkierung bestätigen, auch gesammelt), `testRun.record` |
| v0.3 | `issue.fromRisk`, `task.fromIssue`, `phase.advance`, `metric.define` |
| v0.4 | `variant.split`, `baseline.create`, `object.restore` |
| v0.5 | `import.apply` (Stückliste) |
| v0.6 | `proposal.accept`, `proposal.reject` |

## 8. Protokoll zwischen Oberfläche und Hintergrundprozess

Der Fachkern läuft in einem eigenen Hintergrundprozess, die Oberfläche ist Client (Festlegung des Konzepts). Die Oberfläche hält eine Kopie des Modells und führt sie anhand der Änderungssätze nach.

### Transport

- In der Anwendung: ein Nachrichtenkanal (`MessagePort`) zwischen Fensterprozess und Hintergrundprozess. Der Electron-Hauptprozess stellt ihn nur her und liest nicht mit.
- In Tests: ein Kanal im selben Prozess.
- Später für KI-Werkzeuge: derselbe Dienst hinter einem MCP-Server.

Das Protokoll kennt den Transport nicht. Alle Nachrichten sind reine JSON-Werte.

### Nachrichten

```ts
type Request  = { v: 1; kind: 'request';  id: number; method: string; params: unknown };
type Response = { v: 1; kind: 'response'; id: number; ok: true; result: unknown }
              | { v: 1; kind: 'response'; id: number; ok: false; error: CommandError };
type Event    = { v: 1; kind: 'event'; topic: string; payload: unknown };
```

### Aufrufe der Stufe v0.1a

| Methode | Eingabe | Ergebnis |
| --- | --- | --- |
| `app.info` | – | Version der Anwendung, Formatversion, Protokollversion, Betriebssystem |
| `app.saveDiagnostics` | `{ path, sessionId?, includeProject? }` | Schreibt die Diagnosedatei nach `04-code-aufbau.md`, Abschnitt 8, an den gewählten Ort: das Protokoll des Dienstes und die Versionen. Mit `includeProject` kommt der Ordner `.platform/` des offenen Projekts ohne `local/` dazu |
| `projects.list` | – | Projekte auf diesem Rechner: Kennung, Name, Formatversion, ob es sich öffnen lässt |
| `projects.create` | `{ title, description?, modules? }` | `{ projectId }`. Legt Ordner, `project.json`, das Wurzelelement und eine erste Graph-Ansicht an |
| `projects.open` | `{ projectId }` | `{ sessionId, snapshot }` |
| `projects.close` | `{ sessionId }` | – |
| `session.snapshot` | `{ sessionId }` | `snapshot`. Der ganze Stand derselben Sitzung, ohne sie neu zu öffnen |
| `session.execute` | `{ sessionId, command: { name, input }, baseRev? }` | `{ rev, result }` |
| `session.preview` | `{ sessionId, commands }` | `{ changes, issues }` |
| `session.undo`, `session.redo` | `{ sessionId }` | `{ rev }` |
| `session.search` | `{ sessionId, text, types?, limit? }` | Treffer mit Kennung, Typ, Titel, Fundstelle |
| `session.findings` | `{ sessionId }` | Liste der Befunde |
| `local.get`, `local.set` | `{ sessionId, key, value? }` | Einstellungen dieses Rechners für das Projekt |

`snapshot` ist `{ rev, project, schema, objects, links }`: das ganze Modell und das wirksame Schema.

### Ereignisse

| Thema | Inhalt |
| --- | --- |
| `session.changed` | `{ sessionId, rev, origin, label, changes, undo: { can, label? }, redo: { can, label? } }`. `changes` enthält je Zeile nur den neuen Stand |
| `session.saved` | `{ sessionId, rev }`: bis zu dieser Revision liegt alles auf der Platte |
| `session.saveFailed` | `{ sessionId, error }` |
| `session.findingsChanged` | `{ sessionId }` |
| `session.reloaded` | `{ sessionId, snapshot }`: Dateien wurden von außen geändert, das Modell ist neu geladen |

### Regeln

1. Der Hintergrundprozess arbeitet die Aufrufe einer Sitzung streng nacheinander ab.
2. `rev` steigt mit jedem `session.changed` um genau 1. Fehlt der Oberfläche eine Revision, fordert sie mit `session.snapshot` den ganzen Stand neu an.
3. Die Oberfläche ändert ihre Kopie nie selbst. Sie wartet auf `session.changed`. Für flüssige Bedienung zeigt sie während einer Geste einen Zwischenstand, der nur in der Oberfläche lebt.
4. `baseRev` ist freiwillig. Ist es gesetzt und weicht es von der aktuellen Revision ab, lehnt der Dienst mit `conflict` ab. Das brauchen Befehle, deren Eingabe aus einem bestimmten Stand berechnet wurde, etwa wenn später ein zweites Fenster dasselbe Projekt zeigt.
5. Der Dienst liefert nie fertige Sätze für den Bildschirm, nur `TextRef`. Die Texte liegen gesammelt in der Textsammlung der Oberfläche.
6. Die Protokollversion `v` steigt bei jeder unverträglichen Änderung. Oberfläche und Dienst stammen immer aus demselben Build und prüfen das beim Start.

### Abfragen

Die Oberfläche braucht für Tabellen und Graph das ganze Modell ohnehin vor Ort. Abgeleitete Werte (etwa „noch nicht eingeordnet“, später Erfüllungsstatus und Summen) berechnet sie mit denselben reinen Funktionen des Fachkerns auf ihrer Kopie. So gibt es jede Fachregel genau einmal im Code, und die Oberfläche bleibt ohne eigene Fachlogik. Abfragen, die einen Index oder Dateien brauchen (Suche, später Verlauf), laufen als Aufruf an den Dienst.
