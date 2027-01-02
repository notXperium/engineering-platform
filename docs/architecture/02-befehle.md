# Befehle, Ereignisse und Protokoll

Stand: Ergebnis der Architektur-Sitzung (Stufe 0), vom Nutzer freigegeben am 20.12.2026. Feldgenau für v0.1a, Grundriss für später. Seit dem 28.12.2026 auch feldgenau für Dateien (v0.1b): interne Befehle (Abschnitt 2), Undo und Nachtragungen (Abschnitt 6), die Befehle von `resources` (Abschnitt 7), die Aufrufe und Ereignisse für Dateien (Abschnitt 8).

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
  input: Schema<Input>;         // Form der Eingabe, beschrieben mit dem Baustein z aus core/model (Zod)
  run(tx: Transaction, input: Input): Result;
  label(input: Input, result: Result, before: GraphReader): TextRef; // Text für "Rückgängig: …" und die Änderungsübersicht;
                                // before ist der Stand vor dem Befehl, etwa um den Typ des geänderten Objekts zu nennen
  internal?: boolean;           // seit v0.1b: nur der Dienst selbst darf den Befehl ausführen (siehe unten)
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
  patchObject(id: Id, patch: ObjectPatch): void;   // wie patchProject als JSON Merge Patch; nur so lassen sich
  patchLink(id: Id, patch: LinkPatch): void;       // Platzhalter eines batch auflösen, bevor zusammengeführt wird
  // Hilfen, die den Kern frei von Zufall und Uhr halten
  newId(): Id;
  nextKey(prefix: string): string;
  now(): string; // Zeitpunkt in UTC
  // die Module der Anwendung; der Kern kennt sie nicht selbst, der Dienst gibt sie beim Anlegen hinein
  readonly modules: ReadonlyArray<{ id: string; hideable?: boolean }>;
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
4. Schlägt etwas fehl, lehnt `run` ab (im Code: `refuse`, das eine Ausnahme mit dem `CommandError` wirft). Dann bleibt das Modell unverändert. Nach außen kommt der Fehler immer als Wert, nie als Ausnahme.

**Interne Befehle (seit v0.1b, 28.12.2026).** Manche Befehle brauchen Angaben, die nur der Dienst kennt, weil er sie von der Platte gelesen hat: den Pfad, die Größe und den Hash einer Datei. Ein solcher Befehl trägt `internal: true`. Er ist ein Befehl wie jeder andere (rein, geprüft, mit Änderungssatz), aber nur der Dienst führt ihn aus. **Die Sperre sitzt im Kern:** Die Maschine führt einen internen Befehl nur aus, wenn ihr Aufrufer das für diesen Aufruf ausdrücklich erlaubt; die Vorgabe ist nein, auch für jeden Befehl innerhalb eines `batch`. Sonst lehnt sie ab wie bei einem unbekannten Befehl. Der Dienst erlaubt es nur für Aufrufe, die er selbst bildet, nie für `session.execute` und `session.preview` vom Fenster. Damit gilt die Sperre von selbst auch für die Werkzeuge der KI und für Importer, und es gibt kein Arbeitspaket, zwischen dessen Bau und dem des Dienstes das Fenster einen internen Befehl ausführen könnte. So kann niemand ein Artefakt mit einem Pfad anlegen, zu dem es keine Datei gibt. Der Dienst darf interne Befehle in einem eigenen `batch` mit öffentlichen mischen (aufnehmen und verknüpfen als ein Undo-Schritt).

## 3. Körnung

1. **Eine Absicht des Nutzers ist ein Befehl und ein Undo-Schritt.** „Element in ein anderes ziehen“ ist `element.move`, nicht „Verknüpfung löschen“ plus „Verknüpfung anlegen“.
2. **Allgemeine Befehle, wo das Schema genügt.** Anlegen, Ändern und Löschen von Objekten und Verknüpfungen funktionieren für jeden Typ, auch für spätere. Ein neues Modul braucht dafür keinen eigenen Befehl.
3. **Eigene Befehle nur, wo eine Absicht mehrere Zeilen mit Fachregeln berührt.** Beispiel: Löschen eines Elements mit der Frage, was mit den Unterelementen geschieht.
4. **Fortlaufende Gesten senden einen Befehl am Ende.** Beim Ziehen eines Knotens oder beim Tippen hält die Oberfläche den Zwischenstand selbst und sendet beim Loslassen, beim Verlassen des Feldes oder bei Enter.
5. **`batch` fasst mehrere Befehle zu einem Undo-Schritt zusammen.** Für Mehrfachauswahl, Einfügen, Import und übernommene KI-Vorschläge.
6. **Was nur die Darstellung auf diesem Rechner betrifft, ist kein Befehl**: Auswahl, geöffnete Reiter, Ausschnitt, Zoom. Es steht in den Einstellungen dieses Rechners unter `local/` (je Thema eine Datei, `01-datenschema.md`, Abschnitt 10; berichtigt am 23.12.2026, vorher `local/ui.json`). Die Auswahl selbst wird nicht gespeichert.

## 4. Prüfung

| Stufe | Was geprüft wird | Folge bei Verstoß |
| --- | --- | --- |
| 1. Eingabe | Form der Eingabe laut `input` | Fehler `invalid-input`, nichts geschieht |
| 2. Fachregel im Befehl | Vorbedingungen, die nur der Befehl kennt, etwa „Ziel ist kein Unterelement des verschobenen Elements“ | Fehler `constraint` oder `not-found` |
| 3. Ergebnis | Nach `run` prüft der Kern jede berührte Zeile gegen das Schema und die berührten Beziehungen gegen ihre Regeln (erlaubte Enden, höchstens ein übergeordnetes Element, kein Kreis, keine doppelte Verknüpfung mit sich überschneidenden Varianten, kein Verweis ins Leere, eindeutige Kürzel, das Wurzelelement bleibt bestehen und ohne übergeordnetes Element) | Fehler `constraint`, nichts geschieht |

Die Stufe 3 gilt für jeden Befehl gleich, auch für Befehle künftiger Module und für Änderungen der KI. So kann kein Befehl das Modell in einen ungültigen Zustand bringen.

**Ein Befehl darf keinen neuen Verstoß erzeugen. Einen vorhandenen muss er nicht beheben.** War ein Feld schon vor dem Befehl fehlerhaft (etwa nach einer Änderung von außen) und lässt der Befehl es unverändert, lehnt Stufe 3 deshalb nicht ab. Der Verstoß bleibt ein Befund. So lässt sich ein Objekt mit einem fehlerhaften Feld weiter bearbeiten, und das fehlerhafte Feld selbst lässt sich durch einen gültigen Wert ersetzen oder leeren. Technisch: Stufe 3 vergleicht die Verstöße der Zeile vor und nach dem Befehl und lehnt nur ab, wenn nachher einer dabei ist, den es vorher an derselben Stelle nicht gab.

**Kein Befehl legt ein Feld an, das das Schema nicht kennt** (ergänzt am 22.12.2026 nach AP3). Lesen ist nachsichtig, Schreiben ist streng: Unbekannte Felder, die schon da sind, bleiben erhalten und lassen sich ändern und entfernen; neu anlegen lässt sich keines. Undo, Redo und das erneute Anwenden prüfen das absichtlich nicht, damit eine Zeile mit unbekannten Feldern zurückkehren kann.

**Vorgegebene Kennungen.** Gibt ein Aufrufer die `id` eines neuen Objekts vor, lehnt der Kern ab, wenn sie im Modell vergeben ist, auch durch eine beiseitegelegte Zeile oder einen Verweis ins Leere. Ob eine Kennung früher einmal vergeben war und gelöscht wurde, sieht der Kern nicht; dass keine Kennung wiederkehrt (`01-datenschema.md`, Abschnitt 4), sichert die Quelle der Kennungen. Für das Zusammenführen in v0.1c ist das noch einmal anzusehen.

**Fehler sind selten, Befunde häufig.** Der Titel ist das einzige Pflichtfeld. Unvollständige Angaben (Interface mit einem Ende, Element ohne Einordnung) sind kein Fehler. Sie werden gespeichert und als Befund gezeigt.

```ts
type CommandError = {
  code: 'invalid-input' | 'not-found' | 'constraint' | 'read-only' | 'conflict' | 'internal';
  message: TextRef;
  issues?: Array<{ path: string; code: string; message: TextRef; objectId?: Id }>;
};
```

`read-only` meldet importierte, schreibgeschützte Felder, alte Versionen und seit v0.1b verwaltete Felder (`managed`, `01-datenschema.md`, Abschnitt 12), wenn ein allgemeiner Befehl sie setzen will. `conflict` meldet, dass ein Befehl auf einem veralteten Stand beruht (Abschnitt 8).

## 5. Ereignis: der Änderungssatz

Nach jeder gelungenen Transaktion meldet der Kern:

```ts
type ChangeSet = {
  rev: number;                                   // neue Revision
  origin: 'user' | 'undo' | 'redo' | 'ai' | 'import' | 'migration' | 'external' | 'sync';
  command?: { name: string; input: unknown };    // fehlt bei 'sync' und wenn Datendateien von außen geändert wurden
  label: TextRef;
  changes: Change[];
};

type Change =
  | { kind: 'object'; id: Id; before: ModelObject | null; after: ModelObject | null; missing?: Id[] }
  | { kind: 'link'; id: Id; before: Link | null; after: Link | null; missing?: Id[] }
  | { kind: 'project'; before: Project; after: Project };
```

Zur Herkunft `external` seit v0.1b: Sie steht auch an dem, was der Dienst einträgt, um den Stand der Platte nachzutragen (Pfad, Größe, Hash einer Datei), gleich ob ein anderes Programm die Datei bewegt hat oder der Nutzer in der Anwendung. Ein solcher Änderungssatz heißt **Nachtragung**: Er hat die Herkunft `external` und entsteht aus einem internen Befehl (Abschnitt 2; heute `artifact.relink` und `artifact.updateFromDisk`, auch mehrere davon in einem `batch`). Nur eine Nachtragung nennt ihren Befehl in `command`. Ein öffentlicher Befehl mit der Herkunft `external` ist keine Nachtragung: Er gilt wie in v0.1a als Änderung von außen, ohne `command` (genauer gefasst am 01.01.2027 aus dem Bau von AP4a; so stellen die Tests des Kerns seit v0.1a eine Änderung von außen nach, und im Produktcode führt nichts einen öffentlichen Befehl mit dieser Herkunft aus).

`before: null` heißt angelegt, `after: null` heißt gelöscht. `missing` nennt Kennungen, auf die die Zeile vorher oder nachher verwies, obwohl es das Objekt schon damals nicht gab. Das kommt nur in beschädigten Projekten vor; sonst fehlt die Angabe. Mit ihr unterscheidet Undo einen alten Fehler, der bleiben darf, von einem neuen Verweis ins Leere, der abgelehnt wird (Abschnitt 6; ergänzt am 22.12.2026 nach AP3).

Ändert ein Befehl nichts, gibt es keinen Änderungssatz: Die Revision bleibt, Undo und Redo auch, und es gibt kein `session.changed`; `session.execute` antwortet mit der alten Revision (ergänzt am 22.12.2026 nach AP3). Sonst nähme ein Undo nichts zurück.

Der Änderungssatz hält ganze Zeilen vorher und nachher fest. Angewendet wird er beim Undo, beim Redo und nach einer Änderung von außen (`06-speicher.md`, Abschnitt 5) aber nur als Unterschied je Feld: Es zählen nur die Felder, die sich zwischen `before` und `after` unterscheiden (Abschnitt 6).

Wer zuhört:

| Zuhörer | Was er tut |
| --- | --- |
| Speicher | Schreibt die betroffenen Dateien (siehe `06-speicher.md`) |
| Undo-Stapel | Merkt sich den Änderungssatz. Was die Anwendung selbst einträgt, weil sich außerhalb etwas geändert hat, merkt er sich nie (Abschnitt 6) |
| Suche | In v0.1a kein nachgeführter Index: Jede Suche geht alle Objekte durch und merkt sich je Objekt den durchsuchbaren Text (`packages/core/src/model/search.ts`); das hält die Zeitgrenze (im großen Projekt 5 bis 9 ms). Ein Index kommt, wenn die Grenze es verlangt (berichtigt am 23.12.2026 nach AP12) |
| Regeln der Module | Berechnen Befunde neu |
| Oberfläche | Führt ihre Kopie des Modells nach |

Der Änderungssatz wird **nicht** dauerhaft gespeichert. Der Verlauf über Sitzungen hinweg entsteht aus den Sicherungspunkten: Die Anwendung vergleicht zwei Stände der Datendateien Zeile für Zeile und beschreibt den Unterschied in Fachbegriffen. Das deckt auch Änderungen ab, die nicht über die Oberfläche kamen.

## 6. Undo und Redo

- Der Kern hält je geöffnetem Projekt einen Undo- und einen Redo-Stapel mit Änderungssätzen, höchstens 200 Schritte.
- **Undo** nimmt den obersten Änderungssatz zurück und meldet das als neuen Änderungssatz mit `origin: 'undo'`. Redo entsprechend, mit `origin: 'redo'`.
- Zurückgenommen werden nur die Felder, die der Befehl geändert hat: Je solchem Feld wird der Stand vor dem Befehl wieder eingesetzt. Alle anderen Felder des Objekts bleiben, wie sie sind, auch wenn sie sich inzwischen geändert haben. Sind genau die Felder, die der Befehl geändert hat, inzwischen anders als nach dem Befehl, lehnt Undo ab, sagt, warum, und ändert nichts. Für Redo gilt dasselbe mit vertauschten Rollen.
- Was die Anwendung selbst einträgt, weil sich außerhalb etwas geändert hat (ab v0.1b zum Beispiel die Prüfsumme einer Datei über `artifact.updateFromDisk`), kommt nie auf den Undo-Stapel. Gilt ab v0.1a für den Bau des Undo; wirksam wird es ab v0.1b.
- Ein neuer Befehl leert den Redo-Stapel. Ausnahme: Ein Schritt, der nur einen Zähler erhöht hat (etwa Anlegen und Löschen im selben `batch`), kommt nicht auf den Undo-Stapel und lässt Redo stehen; er hat trotzdem eine Revision, weil er gespeichert werden muss.
- Undo eines Anlegens löscht nur, was unverändert ist. Hat sich das Objekt inzwischen in irgendeinem Feld geändert, lehnt Undo ab; Löschen nähme sonst die fremde Änderung mit.
- Undo, Redo und das erneute Anwenden prüfen den Zusammenhang, aber keine alten Fehler: Kommt eine Zeile mit einem Fehler zurück, den sie schon hatte, oder mit einem Kürzel, das inzwischen doppelt ist, wird sie nicht abgelehnt; sie wäre sonst verloren, und beides bleibt ein Befund. Abgelehnt wird, was das Modell zerreißen würde: eine Verknüpfung ins Leere, ein Kreis, ein zweites übergeordnetes Element, und jeder Verweis in einem Feld auf ein Objekt, das es jetzt nicht mehr gibt (auch `variants`, `scope` und die Lage in Ansichten).
- **Nachtragungen werden in die Stapel eingearbeitet (seit v0.1b, 28.12.2026).** Ein Änderungssatz der Herkunft `external`, den der Dienst über einen internen Befehl einträgt (`artifact.relink`, `artifact.updateFromDisk`; eine Nachtragung, Abschnitt 5), kommt nicht auf den Undo-Stapel und leert Redo nicht. Eingearbeitet wird nur eine Nachtragung, nie ein öffentlicher Befehl und nie die Herkunft `sync`: Einarbeiten heißt, dass Undo den Stand von außen am selben Feld überschreiben darf, und das ist nur für die verwalteten Felder richtig, für die diese Befehle gebaut sind (genauer gefasst am 01.01.2027). Stattdessen führt der Kern beide Stapel nach: Hält ein Schritt für ein Feld, das die Nachtragung geändert hat, den Stand fest, den das Feld bis eben hatte, hält er danach den neuen Stand fest. So gilt die Nachtragung beim Undo nicht als fremde Änderung. Beispiel: Der Nutzer nimmt eine Datei auf und speichert sie danach im CAD-Programm; die Anwendung trägt den neuen Hash nach. Undo des Aufnehmens gelingt weiter und nimmt das Artefakt heraus; Redo legt es mit dem nachgetragenen Hash wieder an. Ohne diese Regel stünde der Schritt „Aufnehmen“ allen älteren Schritten im Weg, sobald die Datei einmal gespeichert wurde. Pflichttest: Für jede Folge aus Befehlen und Nachtragungen gelingt jedes Undo, das ohne die Nachtragungen gelungen wäre, und das Ergebnis ist der Stand ohne den zurückgenommenen Schritt, mit den Nachtragungen an allem, was es noch gibt.
- Lehnt Undo ab, bleibt der Schritt oben auf dem Stapel, und nichts ändert sich. Ältere Schritte sind erst wieder erreichbar, wenn er gelingt. Das kommt praktisch nicht vor: Nach einer Änderung an den Datendateien von außen werden beide Stapel geleert, und Nachtragungen zu Dateien werden eingearbeitet (voriger Punkt). Einen solchen Schritt zu überspringen bietet die Oberfläche deshalb nicht an (entschieden mit v0.1b am 28.12.2026; vorher offen).
- Beide Stapel gelten für die laufende Sitzung. Sie werden geleert, wenn das Projekt geschlossen wird, wenn die Datendateien von außen geändert wurden (vorher werden die noch nicht gespeicherten Schritte auf den neuen Stand übernommen, `06-speicher.md`, Abschnitt 5) oder wenn ein Abgleich mit GitHub neue Stände gebracht hat.
- Undo betrifft nur das Modell. Dateien und Sicherungspunkte lassen sich nur über den Verlauf wiederherstellen (Festlegung des Konzepts). Was das für das Aufnehmen, Löschen, Umbenennen und Verschieben von Arbeitsdateien heißt, steht in `06-speicher.md`, Abschnitt 8, „Undo und Dateien“.
- Zähler für Kürzel gehen nie zurück. Beim Anwenden eines Änderungssatzes, vorwärts wie rückwärts, gilt je Zähler der größere aus dem jetzigen und dem festgehaltenen Wert. Undo nimmt ein angelegtes Objekt zurück, aber nicht den Zähler. Auch Redo setzt keinen Zähler zurück: Wer A und B anlegt, beide zurücknimmt, A wiederholt und dann C anlegt, bekommt für C eine Nummer nach der von B. So trägt nie ein neues Objekt ein Kürzel, das im Verlauf schon ein anderes hatte. Redo stellt das Objekt mit seinem ursprünglichen Kürzel wieder her.

Pflichttest: Für jeden Befehl gilt „ausführen, dann Undo ergibt bytegleich den Ausgangszustand“, mit der einzigen Ausnahme der Zähler in `project.json`, und „Undo, dann Redo ergibt bytegleich den Zustand nach dem Befehl“. Dazu: Undo nach einer fremden Änderung an einem anderen Feld desselben Objekts lässt diese Änderung stehen.

## 7. Befehle der Stufen v0.1a und v0.1b

Eingaben als JSON. `Id` ist eine ULID. Ein `?` heißt freiwillig.

### Kern (`kernel`)

| Befehl | Eingabe | Ergebnis | Wirkung |
| --- | --- | --- | --- |
| `project.update` | `{ title?, description? }` | – | Ändert Name oder Beschreibung des Projekts |
| `project.setModules` | `{ hidden?: string[], enabled?: string[] }` | – | Blendet Kernmodule aus oder ein, aktiviert Fachmodule. Löscht nie Daten. Lehnt ein Modul ab, das die Anwendung nicht kennt, und das Ausblenden eines Moduls, das sich nicht ausblenden lässt (`03-module.md`, Abschnitt 5); was schon in der Liste des Projekts steht, darf bleiben |
| `object.create` | `{ type, title, status?, variants?, props?, description?, id? }` | `{ id, key? }` | Legt ein Objekt an. Vergibt Kennung, Kürzel, Anfangsstatus und Vorgaben des Schemas, etwa den Zeitpunkt einer Notiz |
| `object.update` | `{ id, patch }` | – | Ändert Felder eines Objekts. `patch` ist ein JSON Merge Patch (RFC 7386) über `title`, `status`, `variants`, `props`, `description`: `null` entfernt ein Feld, Objekte werden zusammengeführt, Listen ersetzt |
| `object.delete` | `{ ids: Id[] }` | `{ links: number }` | Löscht Objekte samt ihren Verknüpfungen, ihrer Lage in allen Ansichten und allen Verweisen auf sie in Eigenschaften. Hat ein Element Unterelemente, lehnt der Befehl ab; dafür gibt es `element.delete`. Die Oberfläche löscht Elemente nie hierüber, sondern immer über `element.delete`. Eine Variante, auf die noch ein Objekt oder eine Verknüpfung verweist, lässt sich nicht löschen; die Rückfrage dazu kommt mit der Bedienung in v0.4 (`01-datenschema.md`, Abschnitt 11.5). Das Wurzelelement lässt sich nicht löschen |
| `link.create` | `{ type, source, target, props?, variants?, id? }` | `{ id }` | Legt eine Verknüpfung an |
| `link.update` | `{ id, patch }` | – | Ändert `props` oder `variants` einer Verknüpfung |
| `link.delete` | `{ ids: Id[] }` | – | Löscht Verknüpfungen |
| `view.setNodes` | `{ view: Id, nodes: { [id]: Lage \| null } }` | – | Setzt oder entfernt die Lage von Knoten in einer Graph-Ansicht. Ein Ziehen, auch mehrerer Knoten, ist ein Befehl |
| `note.create` | `{ text, about?: Id[], date?, id? }` | `{ id }` | Legt eine Notiz an: Die erste Zeile wird zum Titel, der Rest zum Text. Verknüpft sie über `concerns` mit den Objekten aus `about`. `id` wie bei jedem Befehl, der etwas anlegt („Kennungen vorgeben“ unten). Leerraum am Rand fällt weg; eine erste Zeile mit mehr als 200 Zeichen wird dort geteilt, der Rest beginnt den Text; ein Text ohne Inhalt wird abgelehnt (ergänzt am 22.12.2026 nach AP4) |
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
| `element.move` | `{ id, parent: Id \| null, position? }` | – | Hängt ein Element um. Die Verknüpfung `contains` bleibt dieselbe, nur ihr `source` ändert sich. `null` löst die Einordnung. Die bisherige Lage des Elements entfällt in allen Graph-Ansichten, ebenso die Lage jedes Knotenpunkts, dessen innerster gemeinsamer Kasten sich dadurch ändert (`01-datenschema.md`, Abschnitt 7.6); `position` setzt die neue Lage in einer Ansicht. Lehnt ab, wenn ein Kreis entstünde oder wenn das Wurzelelement umgehängt werden soll |
| `element.delete` | `{ id, children: 'delete' \| 'lift' }` | `{ objects: number, links: number, interfaces: number }` | Löscht ein Element samt seinen Verknüpfungen, seiner Lage in allen Ansichten und allen Verweisen auf es. `delete`: Unterelemente mitlöschen. `lift`: Unterelemente eine Ebene höher hängen (Entscheidung 36). Schnittstellen, die dabei ein Ende verlieren und danach weniger als zwei Enden hätten, löscht der Befehl mit; eine Schnittstelle mit danach noch zwei oder mehr Enden verliert nur das Ende (Entscheidung 68; `01-datenschema.md`, Abschnitt 8.2). Alles zusammen ist ein Undo-Schritt. `objects` zählt die gelöschten Elemente, `interfaces` die mitgelöschten Schnittstellen. Das ist der einzige Weg, auf dem die Oberfläche Elemente löscht. Das Wurzelelement lässt sich nicht löschen. `links` zählt die Verknüpfungen der gelöschten Elemente, so wie die Rückfrage vor dem Löschen sie nennt (`docs/design.md`, 15.3); Verknüpfungen, die nur an einer mitgelöschten Schnittstelle hängen, verschwinden mit ihr und zählen hier nicht mit (beim Mainboard des Beispielprojekts: 64 gezählt, 71 entfernt; ergänzt am 22.12.2026 nach AP4) |
| `interface.connect` | `{ from: Id, to: Id, title, kind?, spec?, id? }` | `{ id, key }` | Legt ein Interface mit zwei Enden zwischen zwei Elementen an. Das ist die Geste „von Knoten zu Knoten ziehen“. Den Titel gibt immer die Oberfläche mit, auch einen Vorgabetitel aus der Textsammlung; fehlt er, lehnt der Befehl ab (`04-code-aufbau.md`, Abschnitt 7) |

Ein weiteres Ende eines Interface ist `link.create` mit `type: "connects"`. Ändert sich durch ein neues oder ein entferntes Ende der innerste Kasten, der alle Enden enthält, entfällt die gespeicherte Lage des Knotenpunkts in allen Graph-Ansichten (`01-datenschema.md`, Abschnitt 7.6).

### Requirements

| Befehl | Eingabe | Ergebnis | Wirkung |
| --- | --- | --- | --- |
| `requirement.derive` | `{ from: Id, title, props?, description?, id? }` | `{ id, key }` | Legt eine Anforderung an, die von einer anderen abgeleitet ist |

### Resources (ab v0.1b)

Festgelegt am 28.12.2026. Das Artefakt und seine Felder: `01-datenschema.md`, Abschnitt 7.9. Was an der Platte geschieht und in welcher Reihenfolge: `06-speicher.md`, Abschnitt 8.

| Befehl | Eingabe | Ergebnis | Wirkung |
| --- | --- | --- | --- |
| `artifact.addReference` | `{ title, url, kind?: 'url' \| 'cloud', id? }` | `{ id, key }` | Legt einen Verweis an: eine Netzadresse oder ein Cloud-Dokument. Ohne `kind` gilt `url`. Lehnt ab, wenn die Adresse nicht mit `https://` oder `http://` beginnt oder länger als 2.000 Zeichen ist. Genauer (01.01.2027, AP4a): Klein geschrieben; `https://` allein, ohne etwas dahinter, ist keine Adresse (`invalid-input`); die Länge meldet der Kern aus dem Schema (`constraint`) |
| `artifact.updateReference` | `{ id, title?, url?, kind?: 'url' \| 'cloud' }` | – | Ändert Titel, Adresse oder Art eines Verweises. Lehnt ab, wenn das Artefakt eine Datei ist (`constraint`): Eine Datei wird umbenannt, indem man die Datei umbenennt (`files.rename`, Abschnitt 8). Gilt nur für die Arten `url` und `cloud`; einen Verweis auf ein Repository (`repo`, Bedienung ab v0.4) lehnt er ebenso ab (01.01.2027, AP4a) |
| `artifact.register` (intern) | `{ path, size, hash, id? }` | `{ id, key }` | Nimmt eine Datei auf, die unter `path` liegt: legt ein Artefakt der Art `file` an. Der Titel ist der letzte Teil von `path`. Lehnt ab, wenn `path`, `size` oder `hash` nicht ihre Form haben (`invalid-input`). Ob an dem Pfad schon ein anderes Artefakt steht, prüft der Befehl nicht: Zwei Artefakte dürfen denselben Pfad tragen (`01-datenschema.md`, 7.9, Regel 5); dass keine Datei zweimal aufgenommen wird, sichert der Dateidienst |
| `artifact.relink` (intern) | `{ id, path, size?, hash? }` | – | Trägt nach, dass die Datei jetzt unter `path` liegt; der Titel folgt dem Dateinamen. Mit `size` und `hash` zugleich einen neuen Inhalt (umbenannt und geändert, nach der Antwort auf die Rückfrage). Lehnt ab wie `artifact.register`, und wenn das Artefakt keine Datei ist |
| `artifact.updateFromDisk` (intern) | `{ id, size, hash }` | – | Trägt nach, dass sich der Inhalt geändert hat |

- **Verknüpfen** geht mit den allgemeinen Befehlen: `link.create` mit `type: "has-file"`, dem Objekt als `source`, dem Artefakt als `target` und `props: { role }`; die Rolle ändert `link.update`. Die Vorgabe für die Rolle gibt die Oberfläche mit (`06-speicher.md`, Abschnitt 8, „Standardordner je Dateityp“).
- **Löschen** ist `object.delete`. Der Befehl löscht das Artefakt und seine Verknüpfungen, nie eine Datei. Die Oberfläche löscht eine vorhandene Datei über `files.delete` (Abschnitt 8); der Dienst legt sie erst in den Papierkorb und führt dann `object.delete` aus. Einen Verweis und den Eintrag einer fehlenden Datei löscht die Oberfläche direkt mit `object.delete`.
- **Beschreibung und Varianten** ändert `object.update`, wie bei jedem Objekt. Titel und Eigenschaften eines Artefakts setzt `object.update` nicht, und `object.create` legt kein Artefakt an (`read-only`): Beides sind verwaltete Felder.
- **Was die Befehle prüfen.** Jeder Befehl prüft seine Eingabe selbst (Stufe 2): die Regeln für `path`, die Form von `hash`, die Adresse, und dass das Artefakt die Art hat, für die der Befehl gilt. Er schreibt genau die Felder der Art; der Titel einer Datei ist danach ihr Dateiname. Das Schema allein könnte das nicht sichern (`01-datenschema.md`, 7.9, Regel 1).
- **Herkunft.** `artifact.register` läuft mit der Herkunft `user` und ist ein Undo-Schritt, zusammen mit den Verknüpfungen desselben `batch`. `artifact.relink` und `artifact.updateFromDisk` laufen immer mit der Herkunft `external` und kommen nie auf den Undo-Stapel (Abschnitt 6), auch wenn der Nutzer in der Anwendung umbenannt hat.
- **Texte.** Der Text je Befehl (`label`) folgt `docs/design.md`, Abschnitt 17.6 („Add file“, „Move file“, „Rename file“); der Dateiname steht als Angabe `name` im Verweis auf den Text bereit, der Wortlaut nennt ihn nicht (berichtigt am 01.01.2027: hier stand als Beispiel „Add file “case-front.step”“, abweichend vom Design). Bei einem `batch` aus mehreren gibt der Dienst den Text mit („Add 14 files“).

### Vorschau vor dem Ausführen

`preview` führt Befehle probeweise aus und liefert den Änderungssatz, ohne ihn zu übernehmen. Die Oberfläche nutzt das vor dem Löschen („3 Unterelemente, 5 Verknüpfungen, 1 Schnittstelle“; die Schnittstellen sind die, die `element.delete` mitlöscht). Ab v0.6 beruhen darauf die Vorschläge der KI: Ein Werkzeugaufruf der KI erzeugt einen Vorschlag, der Nutzer sieht die Vorschau und übernimmt ihn. Erst dann wird daraus ein Änderungssatz mit `origin: 'ai'`.

### Grundriss späterer Befehle

| Stufe | Beispiele |
| --- | --- |
| v0.1b | Stehen seit dem 28.12.2026 genau im Abschnitt „Resources“ oben |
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
| `app.saveDiagnostics` | `{ sessionId?, includeProject? }` | `{ saved }`. Schreibt die Diagnosedatei nach `04-code-aufbau.md`, Abschnitt 8: ein ZIP mit dem Protokoll des Dienstes und den Versionen. Mit `includeProject` kommt der Ordner `.platform/` des offenen Projekts ohne `local/` dazu; dann ist `sessionId` nötig. Den Ort wählt der Nutzer in einem Dialog des Systems, den `apps/desktop` für den Dienst öffnet; so steht kein Pfad in einer Nachricht. Bricht der Nutzer ab, ist `saved` `false`, und es entsteht nichts (geändert am 22.12.2026 mit AP6b; zuvor gab die Oberfläche einen Pfad mit) |
| `projects.list` | – | Projekte auf diesem Rechner: Kennung, Name, Formatversion, ob es sich öffnen lässt (wenn nicht: der Grund), wann es hier zuletzt geöffnet wurde, die Zahl seiner Objekte, und je Projekt die vorhandenen Sicherungskopien (Kennung, Zeitpunkt, Anlass, Zahl der Objekte). Einzelheiten unter der Tabelle. Die Reihenfolge trägt keine Bedeutung; die Oberfläche ordnet selbst. |
| `projects.create` | `{ title, description?, modules?, viewTitle, phases }` | `{ projectId }`. Legt Ordner, `project.json`, das Wurzelelement und eine erste Graph-Ansicht an. `phases` ist die Liste der Phasen mit `id` und `title` in ihrer Reihenfolge; die Oberfläche gibt die neun Phasen der Vorgabe mit ihren Namen aus der Textsammlung mit, wie `viewTitle` (ergänzt am 22.12.2026 nach AP6a). `modules` wie bei `project.setModules`. Den Titel der Ansicht (`viewTitle`) gibt die Oberfläche aus der Textsammlung mit; fehlt er, lehnt der Dienst mit `invalid-input` ab (`04-code-aufbau.md`, Abschnitt 7) |
| `projects.restoreBackup` | `{ projectId, backupId }` | –. Spielt die genannte Sicherungskopie ein (`backupId` aus `projects.list`). Vorher legt er eine Kopie des jetzigen Stands an (`06-speicher.md`, Abschnitt 6). Fehler: `not-found`, wenn Projekt oder Sicherungskopie unbekannt sind; `conflict`, wenn das Projekt gerade geöffnet ist. Schlägt die Kopie des jetzigen Stands fehl, wird nichts eingespielt |
| `projects.remove` | `{ projectId, deleteFiles? }` | –. Ohne `deleteFiles` verschwindet das Projekt nur aus der Liste; seine Dateien bleiben (`06-speicher.md`, Abschnitt 1). Mit `deleteFiles` kommt der Projektordner in den Papierkorb des Betriebssystems, über eine Schnittstelle, die `apps/desktop` dem Dienst bereitstellt. Fehler: `not-found`, wenn das Projekt unbekannt ist; `conflict`, wenn es gerade geöffnet ist; `internal`, wenn der Papierkorb den Ordner nicht annimmt, dann bleibt alles, wie es war |
| `projects.open` | `{ projectId }` | `{ sessionId, snapshot, backupProblem? }`. Ist das Projekt schon offen, gibt der Dienst dieselbe Sitzung noch einmal heraus. `backupProblem` (`{ code, message }`) nennt, dass die Tageskopie nicht gelang; das Projekt öffnet trotzdem (ergänzt am 22.12.2026 nach AP6a) |
| `projects.reveal` | `{ projectId, file? }` | –. Zeigt den Ordner des Projekts im Dateiverwalter des Systems, mit `file` diese Datei darin: `file` ist der Name einer Datei, die direkt in `.platform/` oder in `.platform/data/` liegt (`project.json`, `elements.jsonl`), nie ein Pfad; gibt es sie nicht, antwortet der Dienst mit `not-found`. Über eine Schnittstelle, die `apps/desktop` dem Dienst bereitstellt, wie beim Papierkorb; der Pfad steht in keiner Nachricht. Für „Show in Finder“ in der Projektliste und an Befunden zu beschädigten Zeilen (`docs/design.md`, 7.7 und 15.4; ergänzt am 22.12.2026 nach AP6a) |
| `projects.close` | `{ sessionId, discardUnsaved? }` | –. Schreibt vorher, was noch nicht auf der Platte liegt. Gelingt das nicht, antwortet der Dienst mit `conflict` (`error.conflict.unsaved-changes`), und das Projekt bleibt offen, mit allen Änderungen. Mit `discardUnsaved: true` schließt er auch dann; was nicht auf der Platte liegt, ist verworfen (ergänzt am 22.12.2026 mit AP6b) |
| `session.snapshot` | `{ sessionId }` | `snapshot`. Der ganze Stand derselben Sitzung, ohne sie neu zu öffnen |
| `session.execute` | `{ sessionId, command: { name, input }, baseRev? }` | `{ rev, result }` |
| `session.preview` | `{ sessionId, commands }` | `{ changes, issues }` |
| `session.undo`, `session.redo` | `{ sessionId }` | `{ rev }` |
| `session.save` | `{ sessionId }` | –. Versucht sofort, alles noch nicht Gespeicherte zu schreiben. Gelingt es, folgt `session.saved`; scheitert es, antwortet der Aufruf mit dem Fehler. Für „Try again“ im Hinweisband (`docs/design.md`, 15.3; ergänzt am 22.12.2026 mit AP6b) |
| `session.search` | `{ sessionId, text, types?, limit? }` | Treffer mit Kennung, Typ, Titel, Fundstelle |
| `session.findings` | `{ sessionId }` | Liste der Befunde |
| `local.get`, `local.set` | `{ sessionId, key, value? }` | Einstellungen dieses Rechners für das Projekt |

`snapshot` ist `{ rev, project, schema, objects, links, undo, redo }`: das ganze Modell, das wirksame Schema und, in der Form aus `session.changed`, was sich zurücknehmen und wiederholen lässt (`undo` und `redo` ergänzt am 22.12.2026 nach AP6a: Holt die Oberfläche den ganzen Stand neu, kennt sie beides sonst erst beim nächsten Ereignis).

**Festgelegte Formen** (ergänzt am 22.12.2026 nach AP6a; maßgeblich ist der Code in `packages/protocol`): Ein Aufruf ohne Eingabe oder ohne Ergebnis trägt `null`. `projects.list` liefert je Projekt `{ id, name, formatVersion?, problem?: { code, message }, lastOpened?, objectCount?, isOpen?, backups: [{ id, time, reason, objectCount }] }`, und `isOpen: true`, wenn der Dienst das Projekt gerade offen hält (sonst fehlt das Feld; ergänzt am 22.12.2026 mit AP7b). `session.execute` liefert als `result` `null`, wenn der Befehl kein Ergebnis hat. `session.preview` liefert `changes` mit vollem Stand vorher und nachher; werden die Befehle abgelehnt, ist `changes` leer und `issues` nennt die Gründe. `session.search` liefert eine Liste von `{ id, type, title, matches: [{ field, start, length }] }`, das Beste zuerst. `session.findings` liefert Befunde in der Form aus `03-module.md`. `local.get` liefert den Wert oder `null`; `local.set` verlangt `value`, `null` entfernt; `key` ist ein Name aus Buchstaben, Ziffern und Bindestrich, höchstens 64 Zeichen. In `session.changed` steht je Änderung `{ kind, id, after }`, beim Projekt `{ kind, after }`.

**Angaben in `projects.list`** (ergänzt am 21.12.2026, weil die freigegebene Liste der Projekte sie zeigt: `docs/design.md`, Abschnitt 7.7 und 15.3):

- `lastOpened`: Zeitpunkt in UTC, zu dem das Projekt auf diesem Rechner zuletzt geöffnet wurde. Fehlt, solange es hier nie geöffnet war. Der Speicher hält ihn beim Öffnen in `.platform/local/state.json` fest (`01-datenschema.md`, Abschnitt 10). Die Angabe gehört zum Rechner, nicht zum Projekt.
- `objectCount`: Zahl der Objekte ohne Verknüpfungen. Sie wird beim Auflisten gezählt und nie gespeichert (verbindliche Regel 3): die nicht leeren Zeilen aller Datendateien außer `links.jsonl`. Beschädigte Zeilen zählen mit; die Zahl ist eine Angabe für die Liste, keine Aussage über die Gültigkeit. Lässt sich das Projekt nicht öffnen, fehlt sie.
- Je Sicherungskopie ebenfalls `objectCount`, auf dieselbe Weise in der Kopie gezählt.
- Lässt sich ein Projekt nicht öffnen, nennt der Eintrag den Grund als Kennung, nie als Satz (Regel 5 unten). Ist `project.json` nicht lesbar, steht als Name der Name des Ordners.

### Ereignisse

| Thema | Inhalt |
| --- | --- |
| `session.changed` | `{ sessionId, rev, origin, label, changes, undo: { can, label? }, redo: { can, label? } }`. `changes` enthält je Zeile nur den neuen Stand |
| `session.saved` | `{ sessionId, rev }`: bis zu dieser Revision liegt alles auf der Platte |
| `session.saveFailed` | `{ sessionId, error }` |
| `session.findingsChanged` | `{ sessionId }` |
| `session.reloaded` | `{ sessionId, reason, snapshot, skipped? }`: Das Modell ist ein anderes; seine Revision ist um 1 höher als die letzte. `reason` ist `outside` (Dateien wurden von außen geändert, das Projekt ist neu geladen) oder `damaged-lines` (nach einem Befehl gilt eine beiseitegelegte Zeile wieder, `01-datenschema.md`, Abschnitt 3; ergänzt am 22.12.2026 mit AP6b). `skipped` nennt mit `[{ label }]` die noch nicht gespeicherten Schritte, die sich nicht übernehmen ließen (`06-speicher.md`, Abschnitt 5; ergänzt am 22.12.2026 nach AP6a). Undo und Redo im `snapshot` sind danach leer |

### Regeln

1. Der Hintergrundprozess arbeitet die Aufrufe einer Sitzung streng nacheinander ab. Ausnahme seit v0.1b: Was der Dateidienst an der Platte ändert, läuft in einer eigenen Reihe je Projekt, neben der Reihe der Sitzung (`06-speicher.md`, Abschnitt 8, „Eine Reihe je Projekt“): der Abgleich und die ändernden Aufrufe (`files.add`, `files.register`, `files.create`, `files.createFolder`, `files.rename`, `files.move`, `files.delete`, `files.resolve`). Nur die Befehle, mit denen sie am Ende das Modell ändern, reihen sich bei der Sitzung ein. Die lesenden Aufrufe und die mit einem Dialog (`files.status`, `files.read`, `files.previewDelete`, `files.pick`, `files.dropped`, `files.open`, `files.reveal`, `files.copyPath`) laufen neben beiden Reihen, ebenso `files.cancel` (sonst käme ein Abbruch erst nach dem Kopieren an). Der Nutzer kann also weiterarbeiten, während ein großer Ordner kopiert wird. Eine solche Ausnahme gibt es seit v0.1a schon für `app.saveDiagnostics`.
2. `rev` steigt mit jedem `session.changed` um genau 1. Fehlt der Oberfläche eine Revision, fordert sie mit `session.snapshot` den ganzen Stand neu an.
3. Die Oberfläche ändert ihre Kopie nie selbst. Sie wartet auf `session.changed`. Für flüssige Bedienung zeigt sie während einer Geste einen Zwischenstand, der nur in der Oberfläche lebt.
4. `baseRev` ist freiwillig. Ist es gesetzt und weicht es von der aktuellen Revision ab, lehnt der Dienst mit `conflict` ab. Das brauchen Befehle, deren Eingabe aus einem bestimmten Stand berechnet wurde, etwa wenn später ein zweites Fenster dasselbe Projekt zeigt.
5. Der Dienst liefert nie fertige Sätze für den Bildschirm, nur `TextRef`. Die Texte liegen gesammelt in der Textsammlung der Oberfläche. Auch Texte, die gespeichert werden, erfindet der Dienst nicht; die Regel dazu steht in `04-code-aufbau.md`, Abschnitt 7.
6. Die Protokollversion `v` steigt bei jeder unverträglichen Änderung. Oberfläche und Dienst stammen immer aus demselben Build und prüfen das beim Start.
7. Ereignisse, die das Modell ändern (`session.changed`, `session.reloaded`), gehen vor der Antwort auf den Aufruf hinaus. Kommt die Antwort an, ist die Kopie der Oberfläche schon nachgeführt. `session.findingsChanged` und das von selbst gesendete `session.saved` und `session.saveFailed` können danach kommen; bei `session.save` und `projects.close` kommen sie davor (festgelegt am 22.12.2026 nach AP6a, genauer gefasst nach AP6b).
8. Der Dienst beantwortet jede geprüfte Anfrage, auch nach einem Fehler in einem Befehl (dann mit `internal`). Eine Zeitgrenze für Aufrufe gibt es nicht; ein Aufruf endet sonst nur, wenn der Kanal schließt.

### Abfragen

Die Oberfläche braucht für Tabellen und Graph das ganze Modell ohnehin vor Ort. Abgeleitete Werte (etwa „noch nicht eingeordnet“, später Erfüllungsstatus und Summen) berechnet sie mit denselben reinen Funktionen des Fachkerns auf ihrer Kopie. So gibt es jede Fachregel genau einmal im Code, und die Oberfläche bleibt ohne eigene Fachlogik. Abfragen, die einen Index oder Dateien brauchen (Suche, später Verlauf), laufen als Aufruf an den Dienst.

### Aufrufe für Dateien (v0.1b)

Festgelegt am 28.12.2026; gebaut werden sie mit AP6a. Bis dahin vergleicht der Test der Nachrichten (`packages/testing/src/protocol-document.test.ts`) nur die Tabellen „Aufrufe der Stufe v0.1a“ und „Ereignisse“ mit dem Code; AP6a nimmt diese Tabelle und die nächste in den Test auf. Jeder Aufruf trägt `sessionId`; sie steht unten nicht noch einmal dabei. Was an der Platte geschieht, steht in `06-speicher.md`, Abschnitt 8.

| Methode | Eingabe | Ergebnis |
| --- | --- | --- |
| `files.status` | – | Der Dateizustand (`FileStatus`, `06-speicher.md`, Abschnitt 8): Ordner, fehlende und unklare Artefakte, nicht aufgenommene Dateien |
| `files.dropped` | `{ token }` | `{ selection }`. Nimmt an, was der Nutzer ins Fenster gezogen hat. `token` hat das Fenster von der Brücke bekommen (`04-code-aufbau.md`, Abschnitt 4, „Gezogene Dateien“); der Dienst holt sich die Pfade dazu vom Hauptprozess. Liest Namen und Größen, kopiert noch nichts. Fehler: `not-found`, wenn das Token unbekannt, verbraucht oder abgelaufen ist |
| `files.pick` | `{ what: 'files' \| 'folder' }` | `{ selection }` oder `{ selection: null }`, wenn der Nutzer abbricht. Öffnet über den Hauptprozess den Dialog des Systems zum Wählen von Dateien oder eines Ordners |
| `files.add` | `{ selection, placement, linkTo?, role?, sameName? }` | `{ added, replaced, skipped, conflicts }`. Kopiert die Auswahl nach `files/` und nimmt sie auf, als ein Undo-Schritt. `selection` ist das Token der Auswahl; es gilt, bis aufgenommen oder verworfen ist. Liegt am Ziel schon eine Datei gleichen Namens mit anderem Inhalt und fehlt `sameName`, geschieht nichts, und `conflicts` nennt die betroffenen Pfade; die Oberfläche fragt den Nutzer und ruft noch einmal mit `sameName: 'replace'` oder `'keep-both'` (`06-speicher.md`, Abschnitt 8, „Gleicher Name am Ziel“). `replaced` nennt die Artefakte, deren Datei ersetzt wurde, und auch die, die ihre fehlende Datei so zurückbekommen haben (das Artefakt bleibt, nur seine Datei ist neu). Liegt genau dieselbe Datei schon am Ziel, wird nichts kopiert, und `skipped` nennt sie mit dem Grund `already-there`. Der Ordner aus `placement` wird gegen die Pfadregeln geprüft, bevor etwas kopiert wird. `placement`: `'by-type'` (je Datei der Standardordner), `'keep-folder'` (ein gezogener Ordner bleibt als Ordner) oder `{ folder }` (alles in diesen Ordner). Mit `linkTo` wird jede Datei mit diesem Objekt verknüpft, mit der Rolle `role` oder der Vorgabe. `added` nennt die Kennungen der neuen Artefakte, `skipped` je ausgelassener Datei Name und Grund. Währenddessen meldet der Dienst `files.progress` |
| `files.cancel` | `{ selection }` | –. Vergisst eine Auswahl, die nicht aufgenommen wird, oder bricht ihr laufendes Aufnehmen ab: Die schon kopierten Dateien dieses Vorgangs kommen in den Papierkorb, das Modell bleibt, wie es war, und `files.add` antwortet mit `conflict`. Eine Auswahl verfällt sonst nach zehn Minuten |
| `files.register` | `{ paths, linkTo?, role? }` | `{ added }`. Nimmt Dateien auf, die schon unter `files/` liegen („Not added“), als ein Undo-Schritt. Ist eine davon Kandidatin in einer Rückfrage, gilt sie danach für die fragenden Artefakte als abgelehnt. Fehler: `not-found`, wenn ein Pfad im Dateizustand nicht als nicht aufgenommen steht; `constraint`, wenn sein Name die Regeln verletzt (eigener Satz: die Datei zuerst umbenennen); `conflict`, wenn die Datei noch geschrieben wird |
| `files.create` | `{ folder, name }` | `{ id }`. Legt eine leere Datei an und nimmt sie auf |
| `files.createFolder` | `{ path }` | –. Legt einen Ordner an. Das Modell ändert sich nicht |
| `files.rename` | `{ path, name }` | –. Benennt eine Datei oder einen Ordner um; trägt die neuen Pfade nach |
| `files.move` | `{ paths, folder }` | –. Verschiebt Dateien und Ordner in einen Ordner, alle oder keinen; trägt die neuen Pfade nach |
| `files.previewDelete` | `{ paths }` | `{ files, artifacts, links }`. Was `files.delete` mit diesen Pfaden täte: die Zahl der Dateien, die Kennungen der Artefakte, die Zahl der Verknüpfungen. Ändert nichts |
| `files.delete` | `{ paths }` | `{ links }`. Legt Dateien und Ordner in den Papierkorb und löscht die Artefakte dazu samt ihren Verknüpfungen, als ein Undo-Schritt. Ein Pfad meint die Datei und das Artefakt, dem sie gehört; bei einem Ordner auch die fehlenden Artefakte darin (`06-speicher.md`, Abschnitt 8). `links` zählt die gelöschten Verknüpfungen |
| `files.resolve` | `{ artifact, choice }` | –. Antwort auf die Rückfrage zu einem unklaren Artefakt. `choice` ist `{ path }` (diese Datei ist es; sie muss unter den Kandidatinnen des Dateizustands stehen) oder `'none'` (keine davon; die Kandidatinnen sind für dieses Artefakt abgelehnt, und es gilt als fehlend) |
| `files.open` | `{ id }` oder `{ path }` | `{ how }`. Öffnet eine Datei im zugehörigen Programm (`'program'`), einen Verweis im Browser (`'browser'`), oder zeigt eine ausführbare Datei nur im Dateiverwalter (`'shown'`) |
| `files.reveal` | `{ id }` oder `{ path }` | –. Zeigt die Datei oder den Ordner im Dateiverwalter des Systems |
| `files.copyPath` | `{ id }` oder `{ path }` | –. Legt den vollen Pfad auf dem Rechner in die Zwischenablage. Das tut der Hauptprozess; der Pfad kommt nie ins Fenster |
| `files.read` | `{ id, offset?, length? }` | `{ data, size, stamp, end }`. Ein Stück des Inhalts einer aufgenommenen Datei für die Vorschau: `data` in Base64, höchstens 512 KiB je Aufruf; `size` ist die Größe der Datei, wie sie jetzt auf der Platte liegt; `stamp` ist ein Kennzeichen aus Größe und Änderungszeit (kein Hash): Ändert es sich zwischen zwei Stücken, hat sich die Datei geändert; `end` sagt, ob das Stück bis zum Ende reicht. Fehler: `not-found`, wenn die Datei fehlt |
| `app.projectsFolder` | – | `{ folder, problem? }`. Der Ort der Projekte auf diesem Rechner, nur zum Anzeigen in den Einstellungen. `problem` (`{ code, message }`, freiwillig) steht dabei, wenn der gewählte Ordner fehlt; die Oberfläche bietet dann `app.useUsualFolder` an. Trägt keine `sessionId`. Das Ergebnis steht in keinem Protokoll und nicht in der Diagnosedatei |
| `app.moveProjects` | – | `{ moved, oldFoldersKept? }`. `oldFoldersKept` (`{ code, message }`, freiwillig) sagt, dass und warum die alten Ordner liegen geblieben sind (`06-speicher.md`, Abschnitt 1, „Nachträge aus AP5b“). Verlegt den Ordner der Projekte: Der Nutzer wählt den neuen Ort im Dialog des Systems (`06-speicher.md`, Abschnitt 1). Trägt keine `sessionId`. Währenddessen meldet der Dienst `app.moveProgress`. Fehler: `conflict`, wenn ein Projekt geöffnet ist, und nach `app.cancelMove` (wie `files.add` nach `files.cancel`); `constraint`, wenn der Ordner nicht taugt |
| `app.cancelMove` | – | –. Bricht ein laufendes Verlegen ab; alles bleibt, wie es war |
| `app.useUsualFolder` | – | –. Nimmt den gewählten Ort der Projekte aus den Einstellungen; danach gilt wieder der übliche Ordner. Für den Fall, dass der gewählte Ordner für immer weg ist. Kopiert und löscht nichts. Trägt keine `sessionId`. Fehler: `conflict`, wenn ein Projekt geöffnet ist oder verlegt wird (ergänzt am 02.01.2027 mit AP6a; im Port des Speichers `useUsualFolder`) |

`app.info` bleibt, wie es ist, und nennt den Ort der Projekte nicht: Was `app.info` liefert, steht auch in der ersten Zeile des Protokolls und in der Diagnosedatei, und dort darf kein Pfad des Rechners stehen (`04-code-aufbau.md`, Abschnitt 3; `CLAUDE.md`, Abschnitt 9). Ein Test prüft Protokoll und Diagnosedatei darauf.

**Die Auswahl** (`selection`), wie `files.dropped` und `files.pick` sie liefern:

```ts
interface Selection {
  token: string;                                  // benennt die Auswahl im Dienst, bis aufgenommen oder verworfen ist
  files: number;                                  // Zahl der Dateien, die aufgenommen würden
  bytes: number;                                  // ihre Gesamtgröße
  skipped: number;                                // ausgelassen: Ausnahmeliste und symbolische Verknüpfungen
  rejected: Array<{ name: string; reason: 'name' | 'unreadable' }>;
  folder?: string;                                // der Name, wenn genau ein Ordner gewählt ist
  byType: Array<{ folder: string; files: number }>; // wie 'by-type' sie verteilen würde
}
```

**Pfade in diesen Aufrufen** sind immer Pfade im Projekt (`files/…`), wie sie im Modell und im Dateizustand stehen. Der Dienst prüft jeden: Er folgt den Regeln aus `01-datenschema.md`, Abschnitt 7.9, und liegt unter `files/`. Ein Pfad, der etwas Vorhandenes meint (die Datei zum Umbenennen, Verschieben, Löschen, Öffnen), bezeichnet etwas, das der letzte Abgleich gesehen hat; für einen neuen Namen (`files.create`, `files.createFolder`, das Ziel von `files.rename`, `files.move` und `files.add`) gelten nur die Regeln für Pfade. Ein Pfad des Rechners steht in keiner Nachricht vom Fenster (wie in v0.1a) und in keiner zum Fenster, mit der einen Ausnahme `app.projectsFolder`.

### Ereignisse für Dateien (v0.1b)

| Thema | Inhalt |
| --- | --- |
| `files.changed` | `{ sessionId, status }`: der ganze Dateizustand, sobald er sich geändert hat. Ändert derselbe Abgleich auch das Modell, geht `session.changed` zuerst hinaus |
| `files.progress` | `{ sessionId, selection, files, bytes }`: wie viele Dateien und Bytes von `files.add` schon kopiert sind; höchstens zehnmal je Sekunde, und der letzte Stand kommt immer, auch früher als 0,1 s nach dem vorletzten |
| `app.moveProgress` | `{ files, bytes, totalFiles, totalBytes }`: der Stand von `app.moveProjects`; höchstens zehnmal je Sekunde, und der letzte Stand kommt immer |

Die Befunde zu Dateien („Missing“, „Unclear“, Pfad zu lang) stehen in `session.findings` bei den übrigen; ändert sie ein Abgleich, meldet der Dienst `session.findingsChanged`.
