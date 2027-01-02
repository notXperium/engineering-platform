# Datenschema und Dateiformat

Stand: Ergebnis der Architektur-Sitzung (Stufe 0), vom Nutzer freigegeben am 20.12.2026. Feldgenau für alles, was v0.1a, v0.1b und das Beispielprojekt brauchen. Spätere Stufen stehen als Grundriss in Abschnitt 11. Seit v0.1b gilt Formatversion 2 (Abschnitt 9.2): Dazugekommen sind Dateien (Abschnitte 7.9, 8 und 10), genau gefasst von der leitenden Sitzung am 28.12.2026.

Bezeichner in den Dateien sind englisch. Dieses Dokument erklärt sie deutsch. Die maschinenlesbare Fassung des Schemas liegt in `tools/handmodell-check/src/schema.ts`; sie prüft das Beispielprojekt in `docs/handmodell/`. Weichen Text und Code voneinander ab, ist das ein Fehler, der sofort behoben wird.

## 1. Grundsätze

1. Das Modell ist ein Eigenschaftsgraph aus **Objekten** und **Verknüpfungen**. Beide haben eine unveränderliche Kennung (`id`), einen Typ und Eigenschaften.
2. Welche Typen es gibt, bestimmt das **Schema**. Das Schema ist selbst ein Datenobjekt. Es entsteht aus den Beiträgen der Module und aus `schema.json` des Projekts.
3. Jedes Objekt existiert genau einmal. Alle Verweise zeigen auf die `id`, nie auf Kürzel, Titel oder Pfad.
4. Gespeichert wird nur, was gesetzt wurde. Abgeleitete Werte werden berechnet und nie gespeichert (verbindliche Regel 3).
5. Ein Feld „zuletzt geändert“ gibt es nicht. Diese Auskunft liefert der Verlauf.
6. Die Serialisierung ist deterministisch (verbindliche Regel 6). Derselbe Modellzustand ergibt auf jedem Rechner dieselben Bytes.
7. Lesen ist nachsichtig, Schreiben ist streng. Unbekannte Felder bleiben erhalten.

## 2. Dateien im Projekt

```text
<projekt>/                          Arbeitskopie, ab v0.1c zugleich Projekt-Repository
├── .platform/                      versteckter Ordner der Anwendung (Platzhalter-Name)
│   ├── project.json                Projektobjekt mit Formatversion
│   ├── schema.json                 projektspezifische Ergänzungen des Schemas
│   ├── pending.json                nur während eines Schreibvorgangs vorhanden, wird nie gesichert
│   ├── data/
│   │   ├── elements.jsonl          eine Datei je Objekttyp, eine Zeile je Objekt
│   │   ├── functions.jsonl
│   │   ├── interfaces.jsonl
│   │   ├── requirements.jsonl
│   │   ├── notes.jsonl
│   │   ├── views.jsonl
│   │   ├── variants.jsonl
│   │   ├── artifacts.jsonl         Dateien und Verweise, ab v0.1b (Abschnitt 7.9)
│   │   ├── links.jsonl             alle Verknüpfungen, eine Zeile je Verknüpfung
│   │   └── …                       weitere Typen mit späteren Stufen (Abschnitt 11)
│   └── local/                      nur dieser Rechner, wird nie gesichert (Abschnitt 10)
├── files/                          Arbeitsdateien (ab v0.1b); Ordner darin legt der Nutzer frei an
├── .gitattributes                  ab v0.1c
└── .gitignore                      ab v0.1c
```

Regeln:

- Der Dateiname einer Datendatei ist die Mehrzahl des Typs: `element` → `elements.jsonl`. Die Zuordnung steht im Schema (`file`).
- Eine Datendatei existiert genau dann, wenn sie mindestens eine Zeile enthält. Eine leere Datei wird gelöscht, eine fehlende Datei bedeutet „keine Objekte“.
- `project.json` und `schema.json` existieren immer.
- Die Zahl der Dateien hängt nur von der Zahl der Typen ab, nie von der Größe des Projekts.

### Abweichung vom Arbeitsstand des Konzepts: Verknüpfungen in eigener Datei

Das Konzept zeigte Verknüpfungen als Feld `links` in der Zeile des Ausgangsobjekts. Dieser Entwurf legt sie in `links.jsonl`. Gründe:

- Eine Verknüpfung braucht ohnehin eine eigene Kennung (Zusammenführen, Varianten-Vermerk, Prüfmarkierung). Mit eigener Zeile ist sie beim Zusammenführen ein Objekt wie jedes andere. Es braucht keine Sonderlogik für verschachtelte Listen.
- Eine Objektzeile enthält nur die eigenen Angaben. „Was hat sich an diesem Objekt geändert“ ist damit der Unterschied genau einer Zeile.
- Bestätigungen von Prüfmarkierungen ändern nur Verknüpfungszeilen, nicht die Objekte.
- Der Verlauf eines Objekts kann eingehende und ausgehende Verknüpfungen gleich behandeln.

Nachteil: Wer `elements.jsonl` allein liest, sieht den Aufbau nicht. Dafür gibt es `links.jsonl` mit dem Typ `contains`. Die Entscheidung steht in `docs/freigabe.md`.

## 3. Kodierung und deterministische Schreibweise

Gilt für alle `.jsonl`-Dateien:

| Punkt | Regel |
| --- | --- |
| Zeichensatz | UTF-8 ohne BOM |
| Zeilenende | LF. Die Datei endet mit genau einem LF. Keine Leerzeilen |
| Zeile | Ein JSON-Objekt, ohne Leerraum zwischen den Zeichen, geschrieben wie `JSON.stringify` in ECMAScript ohne Einrückung |
| Reihenfolge der Zeilen | Aufsteigend nach `id`, im selben Vergleich. Bei ULIDs ist das die Reihenfolge des Anlegens |
| Reihenfolge der Felder | Oberste Ebene in der festen Reihenfolge aus Abschnitt 5 und 6. Unbekannte Felder danach, alphabetisch |
| Schlüssel in `props` | Aufsteigend nach UTF-16-Codeeinheiten, auf jeder Ebene. Das ist der Vergleich `<` für Zeichenketten in JavaScript; für die üblichen Bezeichner ist es die alphabetische Reihenfolge. Das gilt auch für Schlüssel, die wie Zahlen aussehen: `{"10":1,"9":2}` ist richtig, `{"9":2,"10":1}` ist falsch |
| Listen | Listen, die Mengen sind (im Schema `set`), aufsteigend sortiert und ohne Doppelte. Andere Listen behalten ihre Reihenfolge |
| Leere Werte | Werden weggelassen: nicht gesetzt, leere Zeichenkette, leere Liste, leeres Objekt. `null` kommt nicht vor. Das gilt auch innerhalb unbekannter Felder |
| Vorgabewerte | Ein Wert, der der Vorgabe des Schemas entspricht, wird weggelassen. „Nicht vorhanden“ bedeutet dann die Vorgabe. Vorgaben ändern sich nur mit einer Migration |
| Zahlen | Ganzzahlen ohne Nachkommastellen, sonst die kürzeste eindeutige Darstellung. Kein `NaN`, kein `Infinity` |
| Texte | Unicode-Normalform NFC. Zeilenenden in mehrzeiligen Texten als LF |

`project.json` und `schema.json` sind JSON mit zwei Leerzeichen Einrückung, fester Feldreihenfolge, LF und abschließendem LF.

**Hinweis für die Schreibfunktion:** Sie setzt die Zeichenkette selbst in der verlangten Reihenfolge zusammen. Sie verlässt sich nicht auf die Reihenfolge der Schlüssel in einem JavaScript-Objekt: Die ordnet Schlüssel, die wie ganze Zahlen aussehen (etwa `"9"` und `"10"`), von selbst nach vorn und nach Zahlenwert. `JSON.stringify` eines solchen Objekts ergibt deshalb nicht die Reihenfolge aus der Tabelle.

**Lesen** ist nachsichtiger: BOM, CRLF, Leerzeilen, beliebige Feld- und Zeilenreihenfolge werden angenommen. Als Leerzeile gilt nur eine Zeile, die leer ist oder nur aus Leerzeichen, Tabulatoren und CR besteht; ein BOM wird nur am Anfang der Datei entfernt. Eine Zeile reicht bis zum LF; alle CR unmittelbar davor gehören zum Zeilenende. Beginnt eine beiseitegelegte Zeile selbst mit einem BOM und steht sie beim Schreiben am Anfang der Datei, schreibt der Kern einen BOM davor, damit ihr Wortlaut beim nächsten Lesen erhalten bleibt. Das ist der einzige Fall, in dem eine geschriebene Datei mit einem BOM beginnt (ergänzt am 22.12.2026 nach AP2). Beim nächsten Schreiben der Datei entsteht die strenge Form. Eine Datei wird nur neu geschrieben, wenn sich ihr Inhalt fachlich ändert.

**Beiseitegelegte Zeilen und spätere Befehle** (festgelegt am 22.12.2026 vor AP6b). Eine beiseitegelegte Zeile bleibt unverändert in ihrer Datei. Ob sie gilt, entscheidet jedes Lesen neu. Ein Befehl kann den Grund wegnehmen, aus dem sie beiseitegelegt wurde: Das Objekt mit derselben Kennung wird gelöscht, oder das Element verliert sein erstes übergeordnetes Element. Dann würde die Anwendung die Zeile beim nächsten Öffnen als gültig lesen, und der Stand im Arbeitsspeicher wiche von dem auf der Platte ab. Deshalb gilt: Hat ein Projekt beiseitegelegte Zeilen, vergleicht der Dienst nach jedem Befehl den Stand im Arbeitsspeicher mit dem, was sich aus den Dateien lesen lässt, die er daraus schreibt. Weichen beide ab, gilt das Gelesene: Der Dienst übernimmt es, meldet `session.reloaded` und leert Undo und Redo, wie nach einer Änderung von außen (`06-speicher.md`, Abschnitt 5). So zeigt die Anwendung nie etwas anderes, als auf der Platte steht. In einem Projekt ohne beiseitegelegte Zeilen entfällt der Vergleich; dort sichern die Eigenschaftstests, dass Schreiben und Lesen denselben Stand ergeben.

**Probe:** Lesen und sofort wieder Schreiben einer streng geschriebenen Datei ergibt dieselben Bytes. Das ist ein Pflichttest (siehe Teststrategie).

### Beschädigte Zeilen

Verbindliche Regel 5 verlangt, dass eine beschädigte Zeile das Projekt nicht blockiert. Das gilt auch für die Zeile des Wurzelelements (letzte Zeile der Tabelle).

| Fall | Verhalten |
| --- | --- |
| Zeile ist kein JSON-Objekt, hat keine gültige `id` oder einen fremden `type` | Die Zeile wird als „undurchsichtige Zeile“ im Wortlaut aufbewahrt. Sie erscheint nicht im Modell. Beim Schreiben steht sie unverändert am Ende der Datei, in der ursprünglichen Reihenfolge |
| `id` kommt in der Datei doppelt vor | Die erste Zeile gilt. Jede weitere wird wie eine undurchsichtige Zeile behandelt |
| Zeile ist ein Objekt mit gültiger `id`, verletzt aber das Schema (falscher Datentyp, unbekannter Wert einer Auswahlliste) | Das Objekt wird geladen. Das fehlerhafte Feld bleibt im Wortlaut erhalten und wird als Befund gemeldet. Der Inspector zeigt es als fehlerhaft mit seinem Wortlaut. Der Nutzer kann es durch einen gültigen Wert ersetzen oder leeren; alle anderen Felder des Objekts bleiben normal änderbar (siehe `02-befehle.md`, Abschnitt 4) |
| Verknüpfung zeigt auf ein Objekt, das es nicht gibt | Die Verknüpfung wird wie eine undurchsichtige Zeile aufbewahrt und gemeldet. Beim Laden ist nicht bekannt, warum das Ziel fehlt, deshalb wird nichts entfernt |
| Ein Element hat zwei übergeordnete Elemente, oder `contains` bildet einen Kreis | Von den beteiligten Verknüpfungen wird die mit der größten `id` (die jüngste) wie eine undurchsichtige Zeile aufbewahrt und gemeldet, bis die Regel wieder gilt. Genauer: Die Verknüpfungen werden aufsteigend nach `id` betrachtet; herausgenommen wird jede, die mit den bis dahin geltenden die Regel verletzt. So bleibt so viel wie möglich bestehen. Dasselbe gilt für einen Kreis in jeder anderen Beziehung, die nach Abschnitt 8 keinen Kreis bilden darf (`runs-on`, `derives-from`) |
| Eine Verknüpfung hat dasselbe Objekt als Ausgang und Ziel, oder sie gibt dem Wurzelelement ein übergeordnetes Element | Die Verknüpfung wird wie eine undurchsichtige Zeile aufbewahrt und gemeldet (ergänzt am 21.12.2026 nach AP2; erlaubt waren beide nach Abschnitt 6 und 8 nie) |
| Eine Zeile enthält eine Zahl, die sich nicht unverändert halten lässt (mehr Stellen, als eine Zahl in JavaScript trägt, oder außerhalb ihres Bereichs; gleich in welcher Schreibweise), sie nennt in einem Objekt denselben Schlüssel zweimal, oder sie ist tiefer als 100 Ebenen verschachtelt | Die ganze Zeile wird wie eine undurchsichtige Zeile aufbewahrt und gemeldet. Sonst stünde nach dem Schreiben etwas anderes da als vorher (ergänzt am 21.12.2026 nach AP2). Kommazahlen mit überflüssigen Stellen sind kein solcher Fall; sie werden beim Schreiben gekürzt. Trifft einer dieser Fälle `project.json` oder `schema.json`, gilt die Datei als nicht lesbar (`06-speicher.md`, Abschnitt 2) |
| Unter `data/` liegt eine Datei, zu der das wirksame Schema keinen Typ kennt | Die Datei bleibt, wie sie ist: Sie wird nie geschrieben und nie gelöscht. Ihr Inhalt erscheint nicht im Modell. Ein Befund nennt die Datei, ohne Zeile (ergänzt am 21.12.2026 nach AP2) |
| Dieselbe Verknüpfung (Typ, Ausgang, Ziel; bei symmetrischen Typen in beliebiger Richtung) steht doppelt da, und ihre Varianten überschneiden sich (ohne Vermerk: alle Varianten; Regel in Abschnitt 6) | Die mit der kleineren `id` gilt. Die andere wird wie eine undurchsichtige Zeile aufbewahrt und gemeldet. Zwei solche Verknüpfungen mit getrennten Varianten-Mengen sind kein Fall dieser Zeile; beide gelten |
| Dieselbe `id` steht in zwei verschiedenen Dateien | Beide Zeilen werden wie undurchsichtige Zeilen aufbewahrt und gemeldet. Das Projekt öffnet. Ausnahme: die `id` aus `root`, siehe letzte Zeile |
| Die Zeile des Wurzelelements (`root` in `project.json`) ist beschädigt oder fehlt | Eine beschädigte Zeile wird wie jede undurchsichtige Zeile aufbewahrt. Das Projekt öffnet. Vor der Prüfung des Zusammenhangs setzt die Anwendung einen Ersatz ein: ein Element mit der `id` aus `root`, dem Titel des Projekts und dem nächsten Kürzel. Weil die `id` dieselbe ist, gelten die Verknüpfungen des Wurzelelements weiter, und der Aufbau bleibt erhalten; verloren sind nur die eigenen Angaben des Wurzelelements. Der Ersatz gilt als Eintrag der Anwendung: Sein Änderungssatz trägt `origin: 'external'` (`02-befehle.md`, Abschnitt 5); das Feld `origin` am Objekt bleibt leer. Er wird mit dem nächsten Speichern geschrieben und steht nicht auf dem Undo-Stapel (`02-befehle.md`, Abschnitt 6). Die Anwendung meldet das als Befund der Stufe „Problem“ und bietet an, das Projekt zu schließen und die letzte Sicherungskopie einzuspielen (`06-speicher.md`, Abschnitt 6). **Trägt noch etwas anderes die `id` aus `root`** (eine Zeile in einer anderen Datei, eine Verknüpfung, eine weitere Zeile in `elements.jsonl`), gilt die erste Elementzeile mit dieser `id` in `elements.jsonl` als Wurzelelement. Alles andere mit dieser `id` wird wie eine undurchsichtige Zeile aufbewahrt und gemeldet, und zwar bevor die Regel „dieselbe `id` in zwei Dateien“ greift. Gibt es keine solche Elementzeile, entsteht der Ersatz einmal und ist von da an diese Zeile. Öffnen, Speichern und wieder Öffnen ergibt so nie einen zweiten Ersatz (ergänzt am 21.12.2026 nach AP2; ohne diesen Zusatz kam mit jedem Öffnen und Speichern ein weiterer Ersatz dazu) |

Jeder Fall erzeugt einen Befund für die Prüfliste. Nichts wird stillschweigend gelöscht.

## 4. Kennungen und Kürzel

### Kennung `id`

- ULID: 26 Zeichen, Crockford-Base32 in Großbuchstaben, zum Beispiel `01JFA7M3K2Q8ZV5T9XH4B6N0RD`.
- Die ersten 10 Zeichen sind der Zeitpunkt des Anlegens in Millisekunden, die übrigen 16 sind Zufall. Innerhalb einer Millisekunde zählt der Erzeuger hoch („monoton“), damit auch ein Stapel neuer Objekte in Anlege-Reihenfolge sortiert bleibt.
- Die `id` ändert sich nie und wird nie wiederverwendet.
- Objekte, Verknüpfungen und das Projekt selbst haben Kennungen aus demselben Raum.
- Der Zeitpunkt des Anlegens lässt sich aus der `id` lesen. Ein eigenes Feld dafür gibt es nicht.
- **Eine Ausnahme: die Vorgabe-Ansicht einer Tabelle** (Abschnitt 7.6; festgehalten am 22.12.2026 nach der Prüfung von AP9). Ihre Kennung wird nicht erzeugt, sondern folgt aus dem Projekt und dem Typ: die ersten 10 Zeichen der Kennung des Projekts, dann 16 Zeichen, die aus dem Text „‹Kennung des Projekts› table ‹Typ›“ berechnet werden (`firstViewId` in `packages/ui/src/table/view-config.ts`; ohne Uhr und Zufall). Sie hat dieselbe Form wie jede Kennung. Ihr vorderer Teil nennt deshalb den Zeitpunkt, an dem das Projekt angelegt wurde, nicht den der Ansicht; so steht sie vor allen anderen Ansichten.

### Kürzel `key`

- Form: `<PRÄFIX>-<Nummer>`, die Nummer mit mindestens drei Stellen: `REQ-012`, `EL-007`, `REQ-1024`.
- Das Präfix gehört zum Typ (Abschnitt 7). Typen ohne Präfix haben kein Kürzel.
- Das Kürzel dient nur der Anzeige. Kein Verweis nutzt es.
- Die nächste Nummer ist `counters[PRÄFIX] + 1` aus `project.json`. Der Zähler wird in derselben Änderung erhöht und geht nie zurück, auch nicht bei Undo und Redo: Beim Anwenden eines Änderungssatzes, vorwärts wie rückwärts, gilt je Zähler der größere aus dem jetzigen und dem festgehaltenen Wert (`02-befehle.md`, Abschnitt 6). Setzt der Nutzer ab v0.1c das Projekt auf einen früheren Sicherungspunkt zurück, bleibt ebenfalls der höhere Zähler (`06-speicher.md`, Abschnitt 9). Eine einmal vergebene Nummer wird nicht neu vergeben.
- Innerhalb eines Projekts ist ein Kürzel eindeutig. Befehle erzwingen das.

**Doppelte Kürzel nach getrennter Arbeit:** Legen zwei Rechner ohne Verbindung je eine Anforderung an, tragen beide zum Beispiel `REQ-013`. Beim Zusammenführen gilt:

1. Der Zähler wird das Maximum beider Seiten.
2. Tragen zwei Objekte dasselbe Kürzel, behält das Objekt mit der kleineren `id` (das ältere) sein Kürzel. Das andere bekommt die nächste freie Nummer.
3. Die Umnummerierung steht in der Zusammenfassung des Abgleichs („REQ-013 vom anderen Rechner heißt jetzt REQ-014“).

Weil alle Verweise auf die `id` zeigen, bricht dabei nichts.

## 5. Objektzeile: gemeinsame Felder

Feste Reihenfolge der Felder: `id`, `type`, `key`, `title`, `status`, `variants`, `origin`, `props`, `description`.

| Feld | Datentyp | Pflicht | Bedeutung |
| --- | --- | --- | --- |
| `id` | ULID | ja | Unveränderliche Kennung |
| `type` | Typkennung | ja | Typ aus dem Schema. Muss zur Datei passen |
| `key` | Text | wenn der Typ ein Präfix hat | Kürzel für die Anzeige |
| `title` | Text, eine Zeile, 1 bis 200 Zeichen | ja | Einziges Pflichtfeld für den Nutzer. Ohne Leerraum am Rand |
| `status` | Statuskennung | wenn der Typ eine Statusliste hat | Bearbeitungsstatus. Beim Anlegen der erste Wert der Liste |
| `variants` | Menge von Varianten-`id` | nein | Für welche Varianten das Objekt gilt. Fehlt das Feld, gilt es für alle. Eine leere Menge gibt es nicht |
| `origin` | Objekt | nein | Herkunft, siehe unten. Fehlt das Feld, wurde das Objekt von Hand angelegt |
| `props` | Objekt | nein | Typspezifische Eigenschaften laut Schema |
| `description` | Markdown-Text | nein | Beschreibung |

### `origin` (Grundriss, in v0.1a nie gesetzt)

```json
{"kind":"ai"}
{"kind":"import","source":"kicad-bom","ref":"<id des Artefakts>","fields":["props.partNumber","props.manufacturer"]}
```

- `kind`: `ai` (von KI vorgeschlagen, bis der Nutzer bearbeitet oder bestätigt; dann entfällt das Feld) oder `import`.
- Bei `import` nennt `fields` die Felder, die das fremde System führt. Sie sind in der Anwendung schreibgeschützt und werden beim nächsten Import aktualisiert.

### Unbekannte Felder

Felder auf oberster Ebene und Schlüssel in `props`, die das Schema nicht kennt, bleiben beim Lesen und Schreiben unverändert erhalten. So gehen Ergänzungen von außen nicht verloren. Unbekannte Felder werden als Befund gemeldet, aber nicht entfernt.

Angaben eines Fachmoduls, das im Projekt nicht aktiviert oder wieder abgeschaltet ist, sind keine unbekannten Felder (gilt ab v0.5, mit den Fachmodulen). Die Anwendung kennt die Felder aller Module, die sie mitbringt. Solche Angaben bleiben erhalten und erzeugen keinen Befund je Feld (`03-module.md`, Abschnitt 5). Die Typen ausgeblendeter Kernmodule bleiben ohnehin im Schema.

## 6. Verknüpfungszeile

Datei `links.jsonl`. Feste Reihenfolge: `id`, `type`, `source`, `target`, `variants`, `origin`, `props`, `review`.

| Feld | Datentyp | Pflicht | Bedeutung |
| --- | --- | --- | --- |
| `id` | ULID | ja | Unveränderliche Kennung der Verknüpfung |
| `type` | Beziehungskennung | ja | Beziehungstyp aus dem Schema |
| `source` | Objekt-`id` | ja | Ausgangsobjekt in Leserichtung |
| `target` | Objekt-`id` | ja | Zielobjekt |
| `variants` | Menge von Varianten-`id` | nein | Wie beim Objekt |
| `origin` | Objekt | nein | Wie beim Objekt |
| `props` | Objekt | nein | Eigenschaften laut Beziehungstyp |
| `review` | Objekt | nein | Stand der Prüfmarkierung, ab v0.2 (Abschnitt 11.2) |

Regeln für alle Beziehungstypen:

- `source` und `target` sind verschieden.
- Je Beziehungstyp gibt es zwischen zwei Objekten höchstens eine Verknüpfung, deren Varianten sich überschneiden. Eine Verknüpfung ohne `variants` gilt für alle Varianten und überschneidet sich mit jeder. Zwei Verknüpfungen mit getrennten Varianten-Mengen zwischen denselben Objekten sind erlaubt, etwa zwei Enden einer Schnittstelle am selben Element mit verschiedenem Anschluss je Variante. Bei symmetrischen Typen zählt die Richtung dabei nicht. Das gilt ab Formatversion 1. Für `contains` ist das keine Ausnahme: Ein Element hat unabhängig von Varianten höchstens ein übergeordnetes Element, zwei `contains` mit getrennten Varianten zum selben Element sind nicht erlaubt. Gilt ein Element nur für bestimmte Varianten, trägt das Element selbst den Vermerk (Abschnitt 11.5).
- Wird ein Objekt gelöscht, verschwinden alle Verknüpfungen, an denen es beteiligt ist (Entscheidung 36).
- Eine Verknüpfung gilt für eine Variante nur, wenn sie selbst, ihr Ausgangsobjekt und ihr Zielobjekt für diese Variante gelten.

## 7. Objekttypen der Stufen v0.1a und v0.1b

Übersicht:

| Typ | Datei | Präfix | Statusliste | Modul |
| --- | --- | --- | --- | --- |
| `element` | `elements.jsonl` | `EL` | keine | architecture |
| `function` | `functions.jsonl` | `FN` | keine | architecture |
| `interface` | `interfaces.jsonl` | `IF` | keine | architecture |
| `requirement` | `requirements.jsonl` | `REQ` | `draft`, `approved` | requirements |
| `note` | `notes.jsonl` | keines | keine | kernel |
| `view` | `views.jsonl` | keines | keine | kernel |
| `variant` | `variants.jsonl` | keines | keine | kernel |
| `artifact` (ab v0.1b) | `artifacts.jsonl` | `FILE` | keine | resources |

Der Typ `variant` liegt im Kern, weil das gemeinsame Feld `variants` darauf verweist. Die Bedienung der Varianten bringt das Modul Configuration in v0.4.

Elemente, Funktionen und Schnittstellen haben bewusst keinen Bearbeitungsstatus. Beim Element übernimmt die Phase diese Rolle. Eine Statusliste lässt sich später ohne Datenverlust ergänzen.

### 7.1 `element`

Ein Kasten im Systemgraph, vom ganzen Gerät bis zur Komponente, Hardware und Software.

| Eigenschaft in `props` | Datentyp | Bedeutung |
| --- | --- | --- |
| `label` | Text, bis 40 Zeichen | Frei wählbares Etikett der Ebene, etwa „System“, „Subsystem“, „Assembly“, „Component“, „Firmware“ |
| `disciplines` | Menge aus `electronics`, `mechanical`, `software` | Fachgebiete. Grundlage für Filter und für die späteren Fachmodule. Die Liste ist über das Schema erweiterbar |
| `phase` | Phasenkennung aus `project.json` | Phase dieses Elements, frei setzbar |
| `quantity` | Ganzzahl ≥ 1, Vorgabe 1 | Wie oft dieses Element baugleich in seinem übergeordneten Element vorkommt |
| `manufacturer` | Text, bis 120 Zeichen | Hersteller, wenn das Element als Ganzes gekauft wird |
| `model` | Text, bis 120 Zeichen | Typbezeichnung des Herstellers |
| `partNumber` | Text, bis 120 Zeichen | Bestell- oder Teilenummer |
| `metrics` | Objekt: Kenngröße → Größe | Kenngrößen mit Einheit, siehe 7.8 |

Der Aufbau (was enthält was) steht nicht im Element, sondern als Verknüpfung `contains`.

```json
{"id":"01JFA7M3K2Q8ZV5T9XH4B6N0RD","type":"element","key":"EL-004","title":"LCD-Display","props":{"disciplines":["electronics"],"label":"Component","manufacturer":"Waveshare","metrics":{"mass":{"unit":"g","value":185}},"model":"7inch HDMI LCD (C)","phase":"detailed-design"},"description":"7-Zoll-IPS-Panel mit HDMI-Eingang."}
```

### 7.2 `function`

Was das System tut, unabhängig vom Wie. Keine eigenen Eigenschaften. Der Inhalt steht in `title` und `description`.

### 7.3 `interface`

Eine Verbindung zwischen Elementen. Jede Verbindung im Modell ist ein Interface-Objekt (Festlegung „Mehrdeutige Begriffe“).

| Eigenschaft in `props` | Datentyp | Bedeutung |
| --- | --- | --- |
| `kind` | Auswahl: `mechanical`, `electrical`, `data`, `power` | Art der Schnittstelle |
| `spec` | Text, eine Zeile, bis 120 Zeichen | Kurzangabe für die Linie im Graph, etwa „I2C, 400 kHz, 3,3 V“ |

Die Enden sind Verknüpfungen vom Typ `connects`, je Ende eine. Ein Interface hat in der Regel zwei Enden. Mehr Enden sind erlaubt und bilden einen Bus oder eine Stromschiene ab (siehe 8.2).

### 7.4 `requirement`

| Eigenschaft in `props` | Datentyp | Bedeutung |
| --- | --- | --- |
| `kind` | Auswahl: `goal`, `functional`, `performance`, `constraint` | Art: Ziel, Funktion, Leistungswert, Randbedingung |
| `priority` | Auswahl: `must`, `should`, `could` | Wichtigkeit: Muss, Soll, Kann |
| `verification` | Auswahl: `test`, `analysis`, `inspection`, `demonstration` | Art des Nachweises |
| `rationale` | Markdown-Text | Begründung |
| `limit` | Objekt | Obergrenze mit Zahlenwert, ab v0.3 (Abschnitt 11.4) |

Statusliste: `draft` (Entwurf), `approved` (freigegeben). Ob eine Anforderung erfüllt ist, wird berechnet und steht nicht in der Datei.

```json
{"id":"01JFA7N8Y3D5W0K6R2TQ9C4VHB","type":"requirement","key":"REQ-012","title":"Display-Diagonale 7 Zoll","status":"approved","props":{"kind":"functional","priority":"must","verification":"inspection"},"description":"Das Gerät besitzt ein Display mit 7 Zoll Diagonale."}
```

### 7.5 `note`

Freie Notiz. `title` ist die Überschrift, `description` der übrige Text. Schreibt der Nutzer eine Notiz ohne Überschrift, macht der Befehl `note.create` die erste Zeile zum `title` (höchstens 200 Zeichen, der Rest der Zeile bleibt im Text) und alles Weitere zur `description`.

| Eigenschaft in `props` | Datentyp | Bedeutung |
| --- | --- | --- |
| `date` | Zeitpunkt, Pflicht | Datum der Notiz. Fehlt die Angabe beim Anlegen, setzt `object.create` den aktuellen Zeitpunkt (im Schema: Vorgabe `now`). Änderbar |

Der Bezug zu Objekten entsteht über Verknüpfungen `concerns`, beliebig viele oder keine.

### 7.6 `view`

**Vorgabe-Ansicht einer Tabelle** (festgelegt am 22.12.2026 mit AP9): Die erste Ansicht einer Tabelle („All elements“ und die anderen) steht in keinem neuen Projekt in den Dateien. Die Oberfläche zeigt sie aus den Vorgaben, ohne etwas zu schreiben, und legt sie erst mit der ersten Änderung daran als Objekt `view` an, als ein Undo-Schritt. Wer nur schaut, ändert das Projekt nicht. Ihre Kennung folgt aus Projekt und Typ (Abschnitt 4, „Eine Ausnahme“): Zwei Fenster oder zwei Rechner, die die erste Änderung zugleich machen, legen deshalb dasselbe Objekt an und nie zwei; beim Abgleich zweier Rechner gilt für dieses Objekt die gewöhnliche Regel je Feld (`06-speicher.md`). Dass diese Ansicht die erste ist und nicht gelöscht bleibt (nach dem Löschen oder nach Undo zeigt die Tabelle wieder die Vorgabe, die nächste Änderung legt sie mit derselben Kennung neu an), hängt allein an dieser Kennung. **Folge für spätere Stufen:** Wer ein Projekt kopiert und ihm eine neue Kennung gibt, muss die Kennungen der Vorgabe-Ansichten neu ableiten; sonst stehen die alten als zweite Ansicht „All …“ da.

Eine gespeicherte Ansicht. Sie hält Darstellung getrennt vom Modell (verbindliche Regel 7).

Gemeinsam: `props.kind` ist `graph` oder `table`.

**Graph-Ansicht**

| Eigenschaft in `props` | Datentyp | Bedeutung |
| --- | --- | --- |
| `kind` | `graph` | |
| `scope` | Element-`id` | Wurzel des Diagramms. Fehlt sie, gilt das Wurzelelement des Projekts |
| `nodes` | Objekt: Objekt-`id` → Knotenlage | Lage der Knoten |
| `layers` | Menge aus `requirements`, `functions`, ab v0.1b auch `files` | Eingeblendete Zusatzebenen. Mit späteren Stufen kommt `tasks` dazu |
| `relations` | Menge von Beziehungskennungen | Wenn gesetzt, werden nur diese Beziehungstypen als Linien gezeigt |
| `disciplines` | Menge von Fachgebieten | Wenn gesetzt, werden nur Elemente dieser Fachgebiete gezeigt |

Knotenlage: `{"x":120,"y":80,"w":220,"h":140,"collapsed":true}`. `x` und `y` sind Ganzzahlen in Bildpunkten. Worauf sie sich beziehen, hängt von der Art des Knotens ab: Bei einem Element auf die linke obere Ecke des übergeordneten Knotens, bei einem Element ohne übergeordneten Knoten auf die Zeichenfläche. Beim Knotenpunkt einer Schnittstelle auf die linke obere Ecke des innersten Kastens, der alle ihre Enden enthält. Bei Knoten der Ebenen „Funktionen“ und „Anforderungen“ auf die Zeichenfläche. Einzelheiten zu den beiden letzten in den Regeln unten. `w` und `h` stehen nur bei Knoten, deren Größe der Nutzer festgelegt hat. `collapsed` steht nur bei zugeklappten Knoten.

Regeln für die Lage:

- Hat ein Knoten keinen Eintrag in `nodes`, ordnet die Anwendung ihn beim Anzeigen automatisch an. Gespeichert wird seine Lage erst, wenn der Nutzer ihn zieht oder die automatische Anordnung ausdrücklich übernimmt.
- Wird ein Element umgehängt (`element.move`), entfällt sein Eintrag in allen Graph-Ansichten, weil die alte Lage sich auf das alte übergeordnete Element bezog. Der Befehl kann für eine Ansicht eine neue Lage mitgeben; das ist der Fall beim Ziehen im Graph.
- Das Element aus `scope` wird als äußerster Kasten gezeichnet. Ohne `scope` zeigt die Ansicht alle Elemente ohne übergeordnetes Element auf der Zeichenfläche: das Wurzelelement als äußersten Kasten und daneben die noch nicht eingeordneten Elemente.
- Wird ein Objekt gelöscht, entfällt sein Eintrag in allen Ansichten.
- Die Größe eines Kastens mit Unterelementen rechnet die Anwendung beim Anzeigen: mindestens so groß, dass alle sichtbaren Unterelemente hineinpassen, und mindestens `w` und `h`, falls gesetzt. Gespeichert wird nur die vom Nutzer gezogene Größe.
- Liegt ein Ende einer Linie in einem zugeklappten Kasten, wird die Linie auf die Ebene gehoben, auf der beide Seiten nebeneinander liegen: Sie verbindet die zwei Kästen direkt unter dem gemeinsamen übergeordneten Kasten. Mehrere solche Linien zwischen denselben zwei Kästen zeigt die Anwendung als eine Linie mit Anzahl. Linien zwischen zwei sichtbaren Elementen bleiben unverändert. Das ist reine Darstellung und wird nicht gespeichert (Ergebnis des Versuchs 1, `docs/spikes/01-graph-editor.md`).
- **Knotenpunkt einer Schnittstelle mit drei und mehr Enden** (gilt ab v0.1a): Der Punkt gehört zum innersten Kasten, der alle Enden der Schnittstelle enthält. Seine gespeicherte Lage (Eintrag der Schnittstelle in `nodes`) bezieht sich auf die linke obere Ecke dieses Kastens. Ist dieser Kasten zugeklappt, ist der Punkt unsichtbar. Liegt ein Ende in einem zugeklappten Unterkasten, endet die Linie an diesem Unterkasten.
- Ändert sich der innerste gemeinsame Kasten, etwa durch Umhängen eines Elements, durch ein neues oder ein entferntes Ende, entfällt die gespeicherte Lage des Punktes in allen Graph-Ansichten, wie bei einem umgehängten Element. Das erledigt der Befehl, der die Änderung bewirkt.
- **Knoten der Ebenen „Funktionen“, „Anforderungen“ und, ab v0.1b, „Dateien“** gehören zu keinem Kasten. Ihre Lage bezieht sich auf die Zeichenfläche; sie liegen außerhalb des äußersten Kastens. Ihre Linien zu Elementen in zugeklappten Kästen enden am zugeklappten Kasten.

Ausschnitt und Zoomstufe gehören nicht zur Ansicht. Sie sind Sache des Rechners (Abschnitt 10).

**Tabellen-Ansicht**

| Eigenschaft in `props` | Datentyp | Bedeutung |
| --- | --- | --- |
| `kind` | `table` | |
| `target` | Typkennung | Welcher Objekttyp gezeigt wird |
| `columns` | Liste von `{"field":"props.priority","width":120}` | Spalten in ihrer Reihenfolge. `width` in Bildpunkten, freiwillig |
| `sort` | Liste von `{"field":"key","dir":"asc"}` | Sortierung, `dir` ist `asc` oder `desc` |
| `filter` | Liste von `{"field":"status","op":"eq","value":"draft"}` | Filterbedingungen, alle müssen zutreffen. `op`: `eq`, `ne`, `contains`, `empty`, `not-empty`. `value` ist ein Text und entfällt bei `empty` und `not-empty` |
| `group` | Feldpfad | Gruppierung |

Feldpfade benennen ein Feld des Objekts: `key`, `title`, `status`, `props.<name>`, `props.metrics.<kenngröße>`.

**Spalte über Verknüpfungen (ab v0.1b, Formatversion 2):** Der Feldpfad `links.<Beziehung>.out` oder `links.<Beziehung>.in` benennt die Objekte, die über diese Beziehung am Objekt hängen: `out` von ihm weg, `in` zu ihm hin. In der Tabelle der Dateien zeigt `links.has-file.in`, wovon eine Datei benutzt wird. Die Zelle zeigt die Objekte als Verweise; sortiert wird nach ihrer Zahl, gefiltert mit `empty` und `not-empty` (die Ansicht „Unlinked“ ist der Filter `empty` auf dieser Spalte). Gruppieren nach einer solchen Spalte gibt es nicht. Gespeichert wird nichts Abgeleitetes: Die Ansicht hält nur den Feldpfad.

### 7.7 `variant`

Eine gleichzeitig gültige Ausführung des Produkts. Name in `title`, Erläuterung in `description`. Keine eigenen Eigenschaften.

### 7.8 Kenngrößen

Eine Kenngröße ist im Schema definiert:

| Kenngröße | Einheiten (Faktor zur Grundeinheit) | Wird addiert |
| --- | --- | --- |
| `mass` | `g` (1), `kg` (1000), `mg` (0,001) | ja |
| `power` | `W` (1), `mW` (0,001) | ja |
| `cost` | Die Währung des Projekts: `currency` in `project.json` (Abschnitt 9.1), ohne Angabe `EUR` | ja |

Ein Wert steht am Element als `{"unit":"g","value":185}`. Gespeichert wird in der Einheit, in der der Nutzer eingegeben hat. Freiwillig trägt er `"basis":"total"`: Dann steht er für das ganze Element samt Inhalt. Ohne die Angabe ist er ein Eigenanteil (`own`, wird weggelassen). Das Feld gehört schon zur Formatversion 1; gerechnet wird damit ab v0.3 (Abschnitt 11.4). Eigene Kenngrößen legt der Nutzer ab v0.3 in `schema.json` an.

### 7.9 `artifact` (ab v0.1b, Formatversion 2)

Genau gefasst von der leitenden Sitzung von v0.1b am 28.12.2026, vor dem ersten Arbeitspaket mit Dateien; vorher stand hier nur ein Grundriss (Abschnitt 11.3). In der Oberfläche heißt ein Artefakt „File“, ein Verweis „Link“ (`docs/design.md`, Abschnitt 17). Modul `resources`, verknüpfbar wie ein Element.

```json
{"id":"…","type":"artifact","key":"FILE-007","title":"mainboard-schematic.pdf","props":{"hash":"sha256:9c1f…","kind":"file","path":"files/documentation/mainboard-schematic.pdf","size":655360}}
{"id":"…","type":"artifact","key":"FILE-009","title":"Tangara case in Fusion","props":{"kind":"cloud","url":"https://a360.co/…"}}
```

| Eigenschaft | Datentyp | Pflicht | Bedeutung |
| --- | --- | --- | --- |
| `kind` | `enum`: `file`, `bundle`, `url`, `cloud`, `repo` | ja | Art des Artefakts. `file`: eine Arbeitsdatei unter `files/`. `url`: eine Netzadresse. `cloud`: ein Dokument bei einem Cloud-Dienst, etwa Fusion. Bedienung in v0.1b nur für diese drei. `bundle` (mehrere Dateien als ein Eintrag, mit den Integrationen in v0.5) und `repo` (Software-Repository, v0.4) stehen im Format, damit es sich später nicht ändert; in v0.1b legt sie niemand an |
| `path` | `string` | bei `file` und `bundle` | Ort der Datei, relativ zur Arbeitskopie. Regeln unten |
| `size` | `integer`, mindestens 0, Darstellung `bytes` | bei `file` | Größe in Bytes |
| `hash` | `string` | bei `file` | `sha256:` und 64 kleine Hex-Zeichen: SHA-256 über den Inhalt. Derselbe Wert, den Git LFS als Kennung nutzt. In der Oberfläche nicht gezeigt (`hidden`, Abschnitt 12) |
| `url` | `string`, höchstens 2.000 Zeichen | bei `url`, `cloud`, `repo` | Adresse. Sie beginnt mit `https://` oder `http://`; etwas anderes lehnt der Befehl ab, und die Anwendung öffnet es nie |
| `members` | `list` aus `object` mit `hash`, `path`, `size` | bei `bundle` | Die Dateien des Bündels, nach `path` geordnet. Bedienung ab v0.5; bis dahin nicht gezeigt (`hidden`). Bis dahin prüft die Regel `resources.artifact-fields` nur, dass die Felder der Mitglieder da sind, nicht die Form von `hash` und `path` darin (01.01.2027) |

Regeln:

1. **Je Art genau ihre Felder.** Ein Artefakt trägt die Felder seiner Art aus der Tabelle und keines der anderen. Das Schema kann das nicht ausdrücken (es kennt Pflichtfelder nur ohne Bedingung), und es bekommt dafür kein neues Mittel. Es gilt so: Die Befehle von `resources` sind die einzigen, die diese Felder setzen (Regel 3), und jeder prüft seine Eingabe und schreibt genau die Felder der Art. Für eine Zeile, die von außen kommt, meldet eine Regel von `resources` den Befund „fehlerhaftes Artefakt“ (Stufe „Problem“): ein Feld der Art fehlt, ein Feld einer anderen Art ist da, `path`, `hash` oder `url` haben nicht ihre Form. Ein solches Artefakt nimmt am Abgleich nicht teil.
2. **Der Titel einer Datei ist ihr Dateiname.** Bei `file` ist `title` immer der letzte Teil von `path`, mit Endung. Es gibt für eine Datei also einen Namen, nicht zwei. Umbenennen heißt: die Datei umbenennen. Bei `url` und `cloud` ist der Titel frei. Grund: Der Nutzer soll in der Dateiansicht, im Inspector und im Dateiverwalter denselben Namen sehen. Für mehr Worte gibt es die Beschreibung. **Das ist eine benannte Ausnahme von der verbindlichen Regel 3** (Abgeleitetes wird nicht gespeichert): Der Titel wiederholt, was im Pfad steht. Sie ist nötig, weil `title` das Pflichtfeld jedes Objekts ist und Suche, Tabellen und Verweise ihn lesen, ohne den Typ zu kennen. Eingehalten wird sie von den Befehlen; weicht der Titel nach einer Änderung von außen ab, zieht der Abgleich ihn nach (`06-speicher.md`, Abschnitt 8, „Heilen“).
3. **Verwaltete Felder.** `title` und alle Eigenschaften eines Artefakts sind verwaltet (`managed`, Abschnitt 12): Die allgemeinen Befehle `object.create` und `object.update` setzen sie nicht. Nur die Befehle des Moduls `resources` tun es (`02-befehle.md`, Abschnitt 7). `description` und `variants` ändert weiter `object.update`. So kann niemand einen Pfad eintragen, zu dem es keine Datei gibt. Verwaltet heißt nicht in jedem Fall schreibgeschützt für den Nutzer: Den Namen einer Datei und Titel, Adresse und Art eines Verweises ändert er in der Oberfläche; die Oberflächen-Seite von `resources` gibt dafür den Schreibweg vor (`03-module.md`, Abschnitt 4a).
4. **Regeln für `path`.**
   - Beginnt mit `files/`, Teile getrennt mit `/`, mindestens ein Teil dahinter. Unicode-Normalform NFC; trägt die Platte den Namen in einer anderen Normalform, ist der Pfad im Modell trotzdem die NFC-Form (`06-speicher.md`, Abschnitt 8, „Namen“).
   - Kein Teil ist leer, `.` oder `..`. Kein Teil beginnt oder endet mit Leerraum (Leerzeichen, geschütztes Leerzeichen, Tabulator und dergleichen: dieselbe Regel wie für den Rand eines Titels, Abschnitt 12; genauer gefasst am 01.01.2027 aus dem Bau von AP4a, vorher stand hier „Leerzeichen“), keiner endet mit einem Punkt.
   - Keines der Zeichen `< > : " | ? * \` und kein Steuerzeichen (U+0000 bis U+001F, U+007F).
   - Kein Teil ist, mit oder ohne Endung und ohne Rücksicht auf Groß- und Kleinschreibung, ein unter Windows reservierter Name: `CON`, `PRN`, `AUX`, `NUL`, `COM1` bis `COM9`, `LPT1` bis `LPT9`.
   - Jeder Teil hat höchstens 255 Bytes in UTF-8.
   - Die Regeln gelten auf jedem System gleich, damit ein Projekt vom Mac auch unter Windows geht. Eine Datei auf der Platte, deren Name sie verletzt, lässt sich nicht aufnehmen; die Dateiansicht sagt, warum (`06-speicher.md`, Abschnitt 8).
5. **Ein Pfad, höchstens eine Datei.** Zu einem Pfad gibt es auf der Platte höchstens eine Datei, und sie gehört höchstens einem Artefakt. Im Modell dürfen trotzdem zwei Artefakte denselben `path` tragen: Dann hat höchstens eines die Datei, das andere ist fehlend. Das entsteht, wenn eine Datei an den Platz einer fehlenden tritt, oder durch Undo. Wem die Datei gehört, sagt der Abgleich (`06-speicher.md`, Abschnitt 8). Der Dateidienst nimmt keine Datei auf, die schon einem Artefakt gehört, und überschreibt auf der Platte nie etwas; das gilt auch, wenn sich zwei Namen nur in Groß- und Kleinschreibung oder in der Normalform unterscheiden.
6. **Länge.** Das Format kennt keine Grenze für die Länge von `path`. Ist ein Pfad länger als 150 Zeichen, meldet eine Regel von `resources` einen Befund der Stufe „Warnung“ (`06-speicher.md`, Abschnitt 1, „Pfadlänge unter Windows“).
7. **Keine Zeiten.** Änderungszeiten stehen nicht im Artefakt. Sie sind je Rechner verschieden und liegen in `local/files-index.json` (Abschnitt 10).
8. **Nicht jede Datei hat ein Artefakt.** Eine Datei, die ein anderes Programm unter `files/` ablegt, bekommt nicht von selbst ein Artefakt. Die Dateiansicht zeigt sie als „Not added“, bis der Nutzer sie aufnimmt (`06-speicher.md`, Abschnitt 8). Umgekehrt kann ein Artefakt ohne Datei dastehen („Missing“). Beides steht nicht im Modell; der Dienst berechnet es aus dem, was auf der Platte liegt.

## 8. Beziehungstypen der Stufen v0.1a und v0.1b

| Kennung | Von → Nach | Lesart vorwärts / rückwärts | Besondere Regeln | Eigenschaften | Modul |
| --- | --- | --- | --- | --- | --- |
| `contains` | `element` → `element` | contains / part of | Jedes Element hat höchstens ein übergeordnetes Element. Kein Kreis | keine | architecture |
| `realizes` | `element` → `function` | realizes / realized by | | keine | architecture |
| `connects` | `interface` → `element` | connects / interfaces | Siehe 8.2 | `port`, `role` | architecture |
| `runs-on` | `element` → `element` | runs on / hosts | Kein Kreis | keine | architecture |
| `satisfies` | `element`, `function` → `requirement` | satisfies / satisfied by | | keine | requirements |
| `derives-from` | `requirement` → `requirement` | derived from / refined by | Kein Kreis | keine | requirements |
| `depends-on` | beliebig → beliebig | depends on / required by | | keine | kernel |
| `relates-to` | beliebig → beliebig | relates to / relates to | Symmetrisch | keine | kernel |
| `concerns` | `note` → jedes Objekt | about / notes | | keine | kernel |
| `has-file` (ab v0.1b) | beliebig → `artifact` | files / used by | | `role` (Pflicht): `original`, `export`, `document` | resources |

„Beliebig“ meint jeden Objekttyp außer `view` und `variant`. „Jedes Objekt“ bei `concerns` schließt auch diese beiden ein: Das Konzept legt fest, dass Notizen an beliebigen Objekten hängen können, und Ansicht und Variante sind Objekte. Entschieden bei der Prüfung nach Stufe 0 am 20.12.2026 (`docs/pruefung/README.md`, S2).

Die Lesarten sind Texte der Oberfläche und liegen in der Textsammlung, nicht in den Daten. Maßgeblich für den angezeigten Wortlaut ist `docs/design.md`, Abschnitt 17.5 (dort mit großem Anfangsbuchstaben, etwa „Part of“); die Spalte hier dient der Orientierung. Am 21.12.2026 an die freigegebenen Bezeichnungen angeglichen (Entscheidung 85): „interfaces“ statt „has interface“, „about / notes“ statt „concerns / has note“. Das Konzept nennt für `depends-on` zwei Gegenrichtungen („wird benötigt von“, „blockiert“). Technisch ist es eine Gegenrichtung mit zwei Wörtern für die Anzeige.

**`has-file` (ab v0.1b).** Die Rolle sagt, was die Datei für das Objekt ist: `original` (die Quelle, an der gearbeitet wird), `export` (aus einer Quelle erzeugt, etwa ein PDF des Schaltplans) oder `document` (Unterlage, etwa ein Datenblatt). Sie ist Pflicht; eine Verknüpfung ohne Rolle aus einer Änderung von außen ist ein fehlerhaftes Feld. Dieselbe Datei kann an mehreren Objekten hängen, mit je eigener Rolle. Die Wörter der Oberfläche („Files“ am Objekt, „Used by“ an der Datei) stehen in `docs/design.md`, Abschnitt 17.5.

Beziehungstypen späterer Stufen stehen in Abschnitt 11.1.

### 8.1 Aufbau über `contains`

- `source` ist das übergeordnete Element, `target` das enthaltene.
- Das Wurzelelement steht in `project.json` (`root`). Es ist das Gerät, das beim Anlegen des Projekts entsteht; sein Titel ist dann der Name des Projekts und lässt sich danach unabhängig ändern.
- Das Wurzelelement hat nie ein übergeordnetes Element und lässt sich nicht löschen. Befehle, die das verletzen würden, werden abgelehnt.
- Ein Element ohne übergeordnetes Element, das nicht das Wurzelelement ist, gilt als „noch nicht eingeordnet“. Das wird berechnet, nicht gespeichert.
- Mehrere gleiche Elemente: ein Element mit `quantity`. Brauchen die Exemplare eigene Angaben, werden es getrennte Elemente.

### 8.2 Enden eines Interface über `connects`

| Eigenschaft der Verknüpfung | Datentyp | Bedeutung |
| --- | --- | --- |
| `port` | Text, bis 60 Zeichen | Anschluss am Element, etwa „J4“, „GPIO2/3“, „M3-Gewinde ×4“ |
| `role` | Text, bis 30 Zeichen | Rolle dieses Endes, etwa `source`, `sink`, `controller`, `peripheral`, `host`, `device` |

- Ein Interface ist vollständig, wenn es mindestens zwei Enden hat. Weniger Enden sind erlaubt, solange der Nutzer daran arbeitet, und erscheinen als Befund.
- **Löschen eines Elements** (Entscheidung 68, gilt ab v0.1a): Löscht der Nutzer ein Element, mit oder ohne Unterelemente, werden Schnittstellen mitgelöscht, die dabei ein Ende verlieren und danach weniger als zwei Enden hätten. Eine Schnittstelle mit danach noch zwei oder mehr Enden bleibt und verliert nur das Ende. Die Vorschau vor dem Löschen nennt die Zahl der mitgelöschten Schnittstellen, etwa „10 Unterelemente, 67 Verknüpfungen, 11 Schnittstellen“ (am Mainboard des Beispielprojekts, seit es Dateien hat; davor 64). Ein Undo-Schritt holt alles zurück. Das leistet der Befehl `element.delete`; die Oberfläche löscht Elemente immer über ihn (`02-befehle.md`, Abschnitt 7). Verliert eine Schnittstelle auf anderem Weg Enden, etwa über `object.delete` oder `link.delete`, bleibt der Befund „Interface mit weniger als zwei Enden“.
- Zwei Enden zeichnet der Graph als Linie. Drei und mehr Enden zeichnet er als Knotenpunkt mit einer Linie je Ende. So lassen sich Bus und Stromschiene abbilden, ohne dass der Nutzer mehrere Einzelverbindungen pflegen muss.
- Das Konzept sprach von „zwei Enden“. Das Beispielprojekt hat gezeigt, dass mehr Enden nötig sind (Ergebnis in `docs/handmodell/README.md`). Der Nutzer hat das am 20.12.2026 freigegeben (`docs/freigabe.md`, Punkt 3).

```json
{"id":"01JFA7Q1ZB6M3X8N5E0R7TDK2C","type":"connects","source":"01JFA7P4H9S2V6C1Y8G3W5M0QA","target":"01JFA7M3K2Q8ZV5T9XH4B6N0RD","props":{"port":"HDMI IN","role":"sink"}}
```

## 9. `project.json` und `schema.json`

### 9.1 `project.json`

Feste Reihenfolge der Felder wie in der Tabelle.

| Feld | Datentyp | Pflicht | Bedeutung |
| --- | --- | --- | --- |
| `formatVersion` | Ganzzahl | ja | Version des Dateiformats für alle Dateien in `.platform/`. Aktuell `1`. Das Konzept-Dokument nennt sie „Schemaversion“; gemeint ist dasselbe |
| `id` | ULID | ja | Kennung des Projekts. Bleibt beim Umbenennen gleich |
| `title` | Text, eine Zeile | ja | Name des Projekts |
| `description` | Markdown-Text | nein | Beschreibung |
| `root` | Element-`id` | ja | Wurzelelement, das Gerät |
| `phase` | Phasenkennung | nein | Gesamtphase. Bedienung ab v0.3 |
| `phases` | Liste von `{"id":"concept","title":"Concept"}` | ja | Phasenmodell in seiner Reihenfolge. Beim Anlegen die neun Phasen der Vorgabe |
| `currency` | Text, drei Großbuchstaben nach ISO 4217 | nein | Währung des Projekts, Einheit der Kenngröße `cost`, etwa `USD`. Fehlt das Feld, gilt `EUR`. Die Vorgabe `EUR` wird nicht geschrieben; ein ausdrückliches `"currency": "EUR"` gilt als nicht in deterministischer Schreibweise (Regel „Vorgabewerte“ in Abschnitt 3, hier auch für `project.json`). Gebraucht ab v0.3 |
| `modules` | Objekt | nein | `{"enabled":[…],"hidden":[…]}`. `enabled`: aktivierte Fachmodule. `hidden`: ausgeblendete Kernmodule. Beides Mengen von Modulkennungen |
| `counters` | Objekt: Präfix → Ganzzahl | nein | Zuletzt vergebene Nummer je Kürzel-Präfix |

Die neun Phasen der Vorgabe: `ideation`, `concept`, `preliminary-design`, `detailed-design`, `implementation`, `integration`, `verification-validation`, `release`, `maintenance`.

```json
{
  "formatVersion": 1,
  "id": "01JFA7K0P6T3N9B4X2M8RZC5WD",
  "title": "Cyberdeck",
  "root": "01JFA7K0QZ1H5V8E3G7Y4D2SNA",
  "phases": [
    {
      "id": "ideation",
      "title": "Ideation"
    },
    {
      "id": "concept",
      "title": "Concept"
    }
  ],
  "counters": {
    "EL": 14,
    "FN": 5,
    "IF": 8,
    "REQ": 12
  }
}
```

Im Beispiel sind die Phasen gekürzt. Unterhalb der obersten Ebene stehen Schlüssel alphabetisch. Die Reihenfolge der Phasen in der Liste ist Inhalt und bleibt, wie der Nutzer sie festlegt. Ein vollständiges Beispiel ist `docs/handmodell/projekt/.platform/project.json`.

### 9.2 Formatversion und Migration

- Die Anwendung kennt genau eine aktuelle Formatversion `N`.
- Projekt mit kleinerer Version: Vor dem Öffnen entsteht ein Sicherungspunkt, dann laufen die Migrationen der Reihe nach vorwärts (verbindliche Regel 4). Danach steht `formatVersion: N` in der Datei.
- Projekt mit größerer Version: Die Anwendung öffnet es nicht und sagt, dass eine neuere Version der Anwendung nötig ist. Sie schreibt in diesem Fall nichts.
- Jede Änderung am Format, die eine ältere Anwendung falsch lesen würde, erhöht die Version. Dazu zählen neue Pflichtfelder, umbenannte oder umgedeutete Felder, neue Typen und neue Vorgabewerte.
- Eine Migration ist eine reine Funktion von den Dateiinhalten der Version `n` auf die der Version `n+1`. Zu jeder Migration gehören Probedateien vorher und nachher.

Folge für zwei Rechner: Hat ein Rechner das Projekt mit einer neueren Anwendung geöffnet, braucht der andere dieselbe oder eine neuere Anwendung. Die ältere Anwendung erkennt das und verändert nichts.

**Die Formatversionen:**

| Version | Stufe | Was neu ist | Migration von der Version davor |
| --- | --- | --- | --- |
| 1 | v0.1a | Ausgangsstand | – |
| 2 | v0.1b | Typ `artifact` mit `artifacts.jsonl`, Beziehung `has-file`; in einer Graph-Ansicht die Ebene `files`; in einer Tabellen-Ansicht Spalten über Verknüpfungen (`links.<Beziehung>.<out oder in>`, Abschnitt 7.6) | Setzt nur `formatVersion` auf 2. Keine Datendatei ändert sich: Ein Projekt der Version 1 enthält nichts, was Version 2 anders liest. Probedateien vorher und nachher gibt es trotzdem (`05-teststrategie.md`, Abschnitt 4) |

Warum Version 2 (Entscheidung der leitenden Sitzung L-56 vom 28.12.2026): Eine Anwendung aus v0.1a kennt weder den Typ noch die Beziehung. Sie würde `artifacts.jsonl` als unbekannte Datendatei melden und jede Verknüpfung `has-file` beiseitelegen; der Nutzer sähe ein Projekt voller Befunde und ohne seine Dateien. „Neue Typen“ nennt dieser Abschnitt ausdrücklich als Grund für eine neue Version. Mit Version 2 sagt die ältere Anwendung stattdessen, dass eine neuere Fassung nötig ist, und ändert nichts.

### 9.3 `schema.json`

Ergänzungen des Projekts zum Schema der Module. In v0.1a ist die Datei leer: `{}`.

Grundriss für später:

```json
{
  "metrics": {
    "battery-life": {"title": "Battery life", "unit": "h", "aggregate": "none"}
  }
}
```

Eigene Objekttypen, Statuslisten und Textfelder kommen erst mit dem Schema-Editor (Entscheidung 35).

## 10. Was nur auf dem Rechner liegt

`.platform/local/` wird nie gesichert und nie übertragen. Der Ordner darf gelöscht werden, ohne dass Projektinhalt verloren geht. Seit AP8 (22.12.2026) liegt dort auch Text des Nutzers, der noch kein Projektinhalt ist: begonnene, noch nicht angelegte Notizen (Schlüssel `inspector-drafts`, je Kennung des Objekts; Einträge gelöschter Objekte fallen beim Laden weg). Wer den Ordner löscht, verliert solche Entwürfe; die Diagnosedatei lässt den Ordner aus. Die Schreibvormerkung liegt deshalb bewusst nicht hier, sondern als `.platform/pending.json` daneben (siehe `06-speicher.md`, Abschnitt 4).

| Datei | Inhalt | Ab |
| --- | --- | --- |
| `frame.json`, `graph.json`, `table-<Typ>.json`, `inspector-sections.json`, `inspector-drafts.json` | Je Thema eine Einstellung dieses Rechners, geschrieben über `local.set` (der Schlüssel ist der Dateiname ohne Endung): geöffnete Reiter, der aktive Reiter, die zuletzt benutzte Ansicht je Bereich, welche Leisten offen sind und ihre Breite und Höhe (`frame`); die zuletzt benutzte Graph-Ansicht und je Ansicht Ausschnitt und Zoom (`graph`); die zuletzt benutzte Ansicht je Tabelle (`table-<Typ>`); auf- und zugeklappte Abschnitte des Inspectors (`inspector-sections`); begonnene Notizen (`inspector-drafts`). Das zuletzt gewählte Objekt merkt sich niemand. (Berichtigt am 23.12.2026 nach AP12; vorher stand hier eine einzige Datei `ui.json`) | v0.1a |
| `lock` | Sperre, damit nicht zwei Fenster dasselbe Projekt gleichzeitig beschreiben. Inhalt (festgelegt mit AP5, 22.12.2026): `{"process":…,"started":…,"number":…}`, unter Linux dazu `"boot"`, die Kennung des Hochfahrens; `started` zählt dort ab dem Hochfahren, sonst ab 1970, in Millisekunden. Die Sperre gilt nur dann wegen des Hochfahrens als verwaist, wenn beide Seiten eines nennen und es verschieden ist | v0.1a |
| `state.json` | Wann das Projekt auf diesem Rechner zuletzt geöffnet wurde: `{"lastOpened":"2026-12-21T20:15:00Z"}`. Der Speicher schreibt die Datei beim Öffnen; die Liste der Projekte liest sie (`02-befehle.md`, Abschnitt 8, `projects.list`) | v0.1a |
| `files-index.json` | Was dieser Rechner über die Arbeitsdateien weiß, für den schnellen Abgleich beim Start. Form und Regeln unter der Tabelle | v0.1b |
| `device.json` | Einstellungen dieses Rechners, etwa „Alles auf diesem Rechner bereithalten“ | v0.1c |

**`files-index.json`** (genau gefasst am 28.12.2026 für v0.1b):

```json
{
  "artifacts": {
    "01MA82GVV8E0EFM5SV2ZTCZ3FA": {"fileId":"4301873","seen":41}
  },
  "files": {
    "files/mechanical/case-front.step": {"fileId":"4301873","first":12,"hash":"sha256:5b0c…","mtimeNs":"1766945000123456789","size":2516582}
  },
  "rejected": {
    "01MA82GVV8E0EFM5SV2ZTCZ3FA": [{"fileId":"4301999","hash":"sha256:77aa…","path":"files/mechanical/old/holder.step"}]
  },
  "scan": 41,
  "version": 1
}
```

Die Datei hat zwei Aufgaben: Sie spart das Hashen, und sie ist das Gedächtnis des Abgleichs (`06-speicher.md`, Abschnitt 8).

- `scan`: zählt die Läufe des Abgleichs.
- `files`: je Datei unter `files/`, ob sie ein Artefakt hat oder nicht. `size`, `mtimeNs` (Änderungszeit in Nanosekunden als Zeichenkette) und `hash`: Stimmen Größe und Änderungszeit mit der Platte, gilt der gespeicherte Hash; nur sonst wird neu gehasht. `first`: der Lauf, bei dem an diesem Pfad zuerst eine Datei gesehen wurde; der Wert bleibt, solange dort bei jedem Lauf eine Datei liegt, auch wenn sie ersetzt wird, und fällt weg, sobald dort keine mehr liegt. Weicht der Name auf der Platte vom Pfad ab (andere Normalform), steht er als `name` dabei. Seit dem 01.01.2027 (AP4b, Runde 1) steht je Datei auch ihre Kennung `fileId`, wo es eine gibt. Ein gespeicherter Hash gilt nur, wenn auch die Kennung gleich ist: Eine gleich große Datei, die an den Platz geschoben wurde, kann dieselbe Änderungszeit haben. Aus den Kennungen berechnet der Adapter je gefundener Datei die Angabe `from`; sie steht nicht im Index: der Pfad, unter dem diese Datei (gleiche Kennung) im zuletzt gemerkten Lauf fertig lag, wenn es ein anderer war; ohne Kennungen die Datei mit demselben Inhalt, wenn sie dort weg ist und hier vorher etwas anderes lag (`06-speicher.md`, Abschnitt 8, Regel 3, Lage (f)).
- `artifacts`: je Artefakt der Art `file`, was galt, als Modell und Platte zuletzt übereinstimmten: `seen` ist der letzte Lauf, bei dem seine Datei mit seinem Hash an seinem Pfad lag; `fileId` ist die Kennung dieser Datei im Dateisystem als Zeichenkette (unter Windows passt sie nicht in eine Zahl); sie fehlt, wo das System keine nennt. Die Zusage seit dem 01.01.2027 (AP4b, L-85): Eine neu angelegte Datei trägt nie die Kennung einer früheren, auch wenn das System die Nummer sofort neu vergibt (Linux tut das); kann ein System das nicht zusagen, fehlt sie. Woraus sie besteht, je System (AP5a, 01.01.2027): Unter Linux und macOS setzt sie sich aus der Nummer im Dateisystem und der Anlegezeit zusammen. Sie fehlt, wenn das System keine Anlegezeit oder die Art des Dateisystems nicht nennt, unter Linux außerhalb von ext2 bis ext4, xfs, btrfs, f2fs, zfs und tmpfs, am Mac auf einem Dateisystem anderer Art als der des Startlaufwerks (APFS), und in den ersten 20 ms nach dem Anlegen, außer sie ist an diesem Pfad schon bekannt. Unter Windows ist sie die Nummer allein: NTFS zählt darin mit, wie oft sie vergeben wurde, und gibt einer Datei, die einen gerade frei gewordenen Namen bekommt, die Anlegezeit der früheren; mit der Anlegezeit wechselte die Kennung dort beim Umbenennen. Unter Windows fehlt sie nur, wenn die oberen 16 Bit der Nummer null sind; auf einem Netzlaufwerk kann Windows also eine Nummer nennen, die nichts zusagt (nicht geprüft, ebenso ReFS, FAT und exFAT unter Windows). `lost` (nur `true` kommt vor, sonst fehlt es) steht bei einem Artefakt, das seit dem gemerkten Lauf einmal nichts Eigenes an seinem Pfad hatte: Es fehlte, es stand in einer Rückfrage der Art „fehlt“ oder in einer der Art „ersetzt“ aus den Lagen (a) bis (d), oder es war nicht im Modell. Ein solches Artefakt nimmt keine Datei mehr still an (`06-speicher.md`, Abschnitt 8, Regel 3, Lage (c)). `lost` entfällt, sobald das Artefakt seine Datei hat, weil dann der ganze Eintrag neu geschrieben wird. Fehlt der Index oder der Eintrag, gilt jede Datei als neu, und die Anwendung fragt; der Adapter gibt das Merkmal unverändert zurück. Beides ändert sich nur, wenn das Artefakt seine Datei hat; `seen` zählt auch in Läufen weiter, die das Artefakt nicht prüfen (`06-speicher.md`, Abschnitt 8, „Das Gedächtnis läuft mit“). Der Eintrag eines gelöschten Artefakts bleibt, bis das Projekt geschlossen wird, damit Undo ihn wiederfindet. Die Kennung ist ein Hinweis, nie allein ein Beweis (`docs/spikes/03-umbenannte-dateien.md`).
- `rejected`: je Artefakt die abgelehnten Dateien: die Kandidatinnen, zu denen der Nutzer in der Rückfrage „None of these“ gesagt hat, und die, die er für sich aufgenommen hat, während sie in Frage kamen. Je Datei `path` (wo sie im letzten Lauf lag; fehlt, wenn sie nicht da war), `fileId` (wo es eine gibt) und `hash` (fehlt bei leeren Dateien); jeder Lauf führt sie nach, denn abgelehnt ist die Datei, nicht ihr Pfad (`06-speicher.md`, Abschnitt 8, „Abgelehnt“). Bis zum 01.01.2027 stand hier eine Liste von Pfaden; die Datei hat vorher keine ausgelieferte Anwendung geschrieben, `version` bleibt 1. Der Eintrag fällt weg, sobald das Artefakt wieder eine Datei hat oder gelöscht ist.
- Schlüssel stehen alphabetisch, geschrieben wird atomar. Nur das Paket `artifacts` liest und schreibt die Datei; `artifacts`, `rejected` und `scan` gibt ihm der Dienst nach jedem Abgleich. `local.get` und `local.set` weisen den Namen ab.
- Gelesen und geschrieben wird der Index nur an seinem eigenen Platz (AP5a, 01.01.2027): Ist `.platform` oder `local` kein echter Ordner (etwa eine Verknüpfung), wird er weder gelesen noch geschrieben; das Gedächtnis beginnt dann leer, und das Speichern antwortet mit einem Fehler, den der Dienst ins Protokoll schreibt. Eine Verknüpfung an der Stelle von `files-index.json` wird nicht gelesen und beim Schreiben ersetzt, nie ihr Ziel.
- Die Datei darf fehlen oder gelöscht werden. Dann wird beim nächsten Start alles neu gehasht, eine schon beantwortete Rückfrage kann wiederkommen, und der Abgleich ordnet bei diesem Lauf nichts von selbst zu, was er nur mit dem Gedächtnis beweisen könnte. Am Modell ändert das nichts.

**Bild im Markdown-Text** (ab v0.1b). Ein Bild in einer Beschreibung oder Notiz nennt ein Artefakt über dessen `id`: `![Front view](01MA82GVV8E0EFM5SV2ZTCZ3FA)`. Verweise zeigen immer auf die `id`; ein Kürzel oder ein Pfad im gespeicherten Text bräche beim Umbenennen oder Umnummerieren. Beim Eingeben darf der Nutzer das Kürzel (`FILE-012`) oder den Pfad schreiben; die Oberfläche setzt beim Übernehmen die `id` ein, wenn es genau ein Artefakt mit einem Bild dazu gibt, und lässt den Text sonst, wie er ist. Gibt es das Artefakt nicht mehr oder ist es kein Bild, steht an der Stelle der Ersatztext. Eine Adresse im Netz wird nie geladen. Das Schema kennt diese Verweise nicht; `object.delete` entfernt sie nicht aus Texten.

Sicherungskopien vor einer Migration liegen bis v0.1c außerhalb des Projektordners im Datenverzeichnis der Anwendung (siehe `06-speicher.md`).

## 11. Grundriss für spätere Stufen

Dieser Abschnitt legt fest, wohin spätere Daten gehören, damit v0.1a nichts verbaut. Die Felder werden in der jeweiligen Stufe feldgenau ausgearbeitet.

### 11.1 Weitere Typen und Beziehungen

Der Typ `artifact` und die Beziehung `has-file` standen bis v0.1b hier; seit dem 28.12.2026 stehen sie genau in den Abschnitten 7.9 und 8.

| Typ | Datei | Präfix | Statusliste | Ab |
| --- | --- | --- | --- | --- |
| `test-case` | `test-cases.jsonl` | `TC` | `draft`, `approved` | v0.2 |
| `test-run` | `test-runs.jsonl` | `TR` | keine | v0.2 |
| `task` | `tasks.jsonl` | `TASK` | `open`, `in-progress`, `done` | v0.3 |
| `milestone` | `milestones.jsonl` | `MS` | `planned`, `reached` | v0.3 |
| `review` | `reviews.jsonl` | `REV` | `planned`, `done` | v0.3 |
| `issue` | `issues.jsonl` | `ISS` | `open`, `in-progress`, `resolved` | v0.3 |
| `risk` | `risks.jsonl` | `RISK` | `open`, `mitigated`, `occurred`, `closed` | v0.3 |
| `decision` | `decisions.jsonl` | `DEC` | `proposed`, `decided`, `superseded` | v0.3 |
| `log-entry` | `log-entries.jsonl` | keines | keine | v0.3 |
| `part` | `parts.jsonl` | `PART` | keine | v0.3 |
| `baseline` | `baselines.jsonl` | `BL` | `draft`, `released` | v0.4 |

| Beziehung | Von → Nach | Eigenschaften | Ab |
| --- | --- | --- | --- |
| `verifies` | `test-case` → `requirement`, `element` | keine | v0.2 |
| `run-of` | `test-run` → `test-case` | keine. Genau eine je Testlauf | v0.2 |
| `uses` | `element` → `part` | `quantity`, `designators` | v0.3 |
| `supersedes` | `decision` → `decision` | keine | v0.3 |
| `concerns` | zusätzlich von `task`, `milestone`, `issue`, `risk`, `decision`, `review`, `log-entry` | keine | v0.3 |

### 11.2 Prüfmarkierung (v0.2)

Die Markierung wird nicht als Flagge gespeichert. Gespeichert wird, **welchen Stand der beteiligten Objekte der Nutzer zuletzt bestätigt hat**. Die Markierung ergibt sich daraus durch Vergleich.

```json
"review":{"*":{"at":"2027-03-02T18:40:00Z","kind":"no-impact","note":"Nur Bezeichnung geändert","seen":{"01JFA7M3K2Q8ZV5T9XH4B6N0RD":"9f3a61c2"}}}
```

- `review` ist ein Objekt mit einem Eintrag je Geltung: `"*"` für alle Varianten, dazu freiwillig ein Eintrag je Varianten-`id`. Für eine Variante gilt ihr eigener Eintrag, sonst der Eintrag `"*"`. So lässt sich eine Änderung für eine Variante als „keine Auswirkung“ bestätigen und für eine andere offen lassen (Konzept, Tabelle „Varianten und Versionen“, vierter Fall). „Für alle bestätigen“ schreibt `"*"` und entfernt die Einträge der Varianten.
- `seen`: je überwachtem Objekt ein Fingerabdruck. Der Fingerabdruck ist ein kurzer Hash über die wirkungsrelevanten Felder des Objekts in deterministischer Schreibweise.
- Welche Enden eine Verknüpfung überwacht, steht am Beziehungstyp (Ausbreitungsregel aus der Tabelle der Beziehungstypen im Konzept).
- Zu jedem überwachten Objekt ist in `seen` ein bestätigter Stand gespeichert. Eine Verknüpfung ist für eine Variante „zu prüfen“, wenn der bestätigte Stand eines überwachten Objekts **weder** zu seinem Stand im letzten Sicherungspunkt **noch** zum aktuellen Arbeitsstand passt. Ein Objekt, das es im letzten Sicherungspunkt noch nicht gibt, wird nur mit dem Arbeitsstand verglichen.
- Eine Bestätigung („geprüft, keine Auswirkung“ = `no-impact`, „angepasst“ = `adapted`) schreibt den aktuellen Arbeitsstand, also die Fingerabdrücke der Objekte, wie sie jetzt sind, samt Zeitpunkt und Bemerkung. Frühere Bestätigungen stehen im Verlauf der Verknüpfungszeile.
- Eine neu angelegte Verknüpfung speichert beim Anlegen den aktuellen Arbeitsstand als bestätigt.
- Eine Sammelbestätigung ist ein Befehl über mehrere Verknüpfungen.
- Folgen, die so gewollt sind: Eine Änderung markiert erst nach dem nächsten Sichern. Nimmt der Nutzer sie vorher zurück, entsteht keine Markierung. Bestätigt er nach einer Anpassung, ist die Markierung sofort weg und kommt nach dem Sichern nicht wieder. Ändert er dasselbe Objekt nach der Bestätigung noch einmal, erscheint die Markierung sofort.
- **Schnittstellen** (Entscheidung 70): Ändert sich ein Element, wird die Schnittstelle „zu prüfen“, an der es hängt, nicht die Elemente an ihren anderen Enden. Der Eintrag in der Prüfliste nennt die übrigen Enden. Ändert sich die Schnittstelle selbst, werden ihre Enden „zu prüfen“. Es bleibt bei einem Schritt. Für die Verknüpfung `connects` heißt das: Sie überwacht beide Seiten; ist sie zu prüfen, weil sich das Element geändert hat, erscheint die Schnittstelle als „zu prüfen“, hat sich die Schnittstelle geändert, erscheint das Element an diesem Ende als „zu prüfen“.

**Die Kette zum Test** (Entscheidung 27) läuft nicht über eine Verknüpfung, denn das geänderte Element ist kein Ende von `verifies`. Der Testlauf hält selbst fest, was er geprüft hat: die Fingerabdrücke der Anforderung und aller Objekte, die sie zu diesem Zeitpunkt über `satisfies` erfüllen (`props.tested`, Objekt-`id` → Fingerabdruck). Ein Testergebnis ist veraltet, wenn einer dieser Fingerabdrücke abweicht oder ein erfüllendes Objekt hinzugekommen oder weggefallen ist. Eine Anforderung gilt als „zu prüfen“, solange eine ihrer Verknüpfungen `satisfies` zu prüfen ist oder eines ihrer Testergebnisse veraltet ist. Eine Anforderung, deren Tests veraltet sind, zeigt „zu prüfen“, nicht „nicht erfüllt“.

**Bestätigung und Tests** (Entscheidung 67): Bestätigt der Nutzer an einer Verknüpfung „geprüft, keine Auswirkung“, gelten die Testergebnisse der betroffenen Anforderung für den bestätigten Stand weiter; sie werden nicht veraltet. Bestätigt er „angepasst“, gelten die Tests als veraltet, und die Anwendung fragt bei dieser Bestätigung einmal: „Gilt das auch für die Tests?“ Antwortet er Ja, bleiben sie gültig. Jede Bestätigung steht im Verlauf. Wie das in den Feldern aussieht, legt v0.2 fest.

**Aufgeteilte Anforderung** (Entscheidung 69): Eine Anforderung ohne eigene Tests, die Teilanforderungen hat, gilt als erfüllt, wenn alle ihre Teilanforderungen erfüllt sind. Sie erscheint dann nicht als „Anforderung ohne Test“. Hat sie eigene Tests, zählen diese zusätzlich.

**Warum so:** Die Regel trägt sich beim Abgleich zweier Rechner von selbst. Ändert ein Rechner das Element und bestätigt der andere zur selben Zeit die Verknüpfung gegen den alten Stand, ist sie nach dem Zusammenführen zu Recht wieder „zu prüfen“. Eine gespeicherte Flagge müsste nach jedem Zusammenführen neu berechnet werden. Bestätigen beide Rechner dieselbe Verknüpfung, gilt beim Zusammenführen je Eintrag die jüngere Bestätigung; das ist kein Konflikt.

**Bewusste Folge:** Macht der Nutzer eine Änderung wieder rückgängig, stimmt der Fingerabdruck wieder, und die Markierung verschwindet ohne Bestätigung. Das Konzept sagte vor der Freigabe, eine Markierung werde nur durch eine Bestätigung aufgehoben. Hier gibt es nichts mehr zu prüfen, weil sich nichts geändert hat. Der Nutzer hat das am 20.12.2026 freigegeben (`docs/freigabe.md`, Punkt 5; Entscheidung 48).

**Grundsatz des Nutzers** (Freigabe am 20.12.2026, Punkte 5 und 12): Geprüft werden muss nur, wenn es etwas zu prüfen gibt, und der Nutzer muss dafür nichts von Hand pflegen. Daran wird jede Regel zur Prüfmarkierung gemessen:

- Die Anwendung rechnet die Markierung selbst. Vom Nutzer kommt nur die Bestätigung per Klick.
- Nur Änderungen an wirkungsrelevanten Feldern lösen eine Markierung aus. Status, Phase und Fachgebiet lösen nichts aus, ebenso das Umbenennen eines Elements. Bei Anforderungen und Funktionen gehört der Titel zum Inhalt und zählt mit: Wer aus „Display 7 Zoll“ „Display 8 Zoll“ macht, hat die Anforderung geändert.
- Wird eine Änderung zurückgenommen, verschwindet die Markierung von selbst.
- Markiert wird nur, was direkt verknüpft ist. Eine Markierung wandert nicht über mehrere Verknüpfungen weiter.
- Zeigt sich in v0.2 am Beispielprojekt, dass eine Regel Markierungen erzeugt, bei denen es nichts zu prüfen gibt, wird die Regel enger gefasst, nicht dem Nutzer mehr Bestätigen zugemutet.

Wirkungsrelevante Felder je Typ (Vorschlag, wird in v0.2 am Beispielprojekt geprüft):

| Typ | Wirkungsrelevant |
| --- | --- |
| `element` | `description`, `props.manufacturer`, `props.model`, `props.partNumber`, `props.metrics`, `props.quantity` |
| `function` | `title`, `description` |
| `interface` | `description`, `props.kind`, `props.spec`, die Menge seiner Enden |
| `requirement` | `title`, `description`, `props.limit` |
| `artifact` | `props.hash` |
| `part` | `props.manufacturer`, `props.partNumber`, `props.metrics` |

Nicht wirkungsrelevant sind `key`, `status`, `variants`, `origin`, beim Element `title`, `props.label`, `props.phase`, `props.disciplines`.

Ändert eine spätere Version die Liste der wirkungsrelevanten Felder, ändern sich alle Fingerabdrücke. Das ist deshalb eine Migration: Sie rechnet für alle Verknüpfungen, die vorher sauber waren, die Fingerabdrücke neu.

Bis v0.2 schreibt die Anwendung kein `review`. Die Migration zu v0.2 setzt für jede bestehende Verknüpfung den aktuellen Stand als gesehen.

### 11.3 Artefakt (v0.1b)

Genau gefasst in Abschnitt 7.9 (28.12.2026). Offen für später bleiben: das Bündel aus mehreren Dateien (`bundle` mit `members`; welche Dateien zusammengehören, sagt die Integration des Programms, v0.5) und der Verweis auf ein Software-Repository (`repo`, mit Adresse und Stand, v0.4).

### 11.4 Kenngrößen, Summen und Obergrenzen (v0.3)

- Kenngröße im Schema: `aggregate` ist `sum` (wird über den Aufbau addiert, etwa Gewicht) oder `none` (gilt nur am Element selbst, etwa Akkulaufzeit).
- Wert am Element mit `basis` (Feld seit Formatversion 1, siehe 7.8): `{"basis":"total","unit":"g","value":420}`.
  - `own` (Vorgabe, wird weggelassen): Eigenanteil. Summe eines Exemplars = eigener Wert + Summen der enthaltenen Elemente + Kleinteile.
  - `total`: Der Wert steht für ein ganzes Exemplar samt Inhalt. Die enthaltenen Elemente und Kleinteile werden für diese Kenngröße nicht addiert. Die Anwendung zeigt daneben, was sie zusammen ergäben.
  - In beiden Fällen gilt: Summe des Elements = Summe eines Exemplars × Menge (`quantity`).
- Obergrenze an der Anforderung: `"limit":{"metric":"mass","op":"max","scope":"<Element-id>","unit":"g","value":900}`. `op` ist `max` oder `min`. Fehlt `scope`, gilt das Wurzelelement.
- Geprüft wird bei `sum` gegen die Summe am Geltungsbereich, bei `none` gegen den Wert am Geltungsbereich selbst.
- Alle Summen werden je Variante berechnet.

### 11.5 Varianten (Bedienung v0.4)

Das Datenmodell trägt Varianten ab der ersten Stufe: Typ `variant`, Feld `variants` an jedem Objekt und jeder Verknüpfung.

- Sichtbarkeit für Variante V: Objekt gilt, wenn `variants` fehlt oder V enthält.
- Ein Element gilt für eine Variante nur, wenn auch sein übergeordnetes Element für sie gilt. Das ist eine Rechenregel, kein Feld; gerechnet wird damit ab v0.4. So erscheinen die Unterelemente eines Elements, das nur für eine Variante gilt, in den anderen Varianten nicht als „noch nicht eingeordnet“.
- Dateien erben die Gültigkeit über ihre Verknüpfung `has-file`.
- Abspalten eines Elements für eine Variante ist ein Befehl: Das Element wird kopiert, das Original bekommt den Vermerk der einen, die Kopie den der anderen Varianten.
- Löschen einer Variante, ab v0.1a: `object.delete` lehnt das Löschen einer Variante ab, solange ein Objekt oder eine Verknüpfung auf sie verweist (`02-befehle.md`, Abschnitt 7).
- Löschen einer Variante, ab v0.4 mit der Bedienung: Wird eine Variante gelöscht, verschwindet ihre `id` aus allen `variants`-Mengen. Würde eine Menge dadurch leer, fragt die Anwendung: Objekt löschen oder für alle Varianten gelten lassen.
- Testlauf: `props.variants` nennt, für welche Varianten das Ergebnis gilt. Fehlt die Angabe, gilt es für alle.
- Baseline: hält fest, welche Varianten sie einfriert, und je Variante die Stände der Software-Repositorys.

## 12. Datentypen

| Datentyp im Schema | In JSON | Regel |
| --- | --- | --- |
| `string` | Zeichenkette | Eine Zeile, NFC, ohne Leerraum am Rand. Das Format kennt keine Längengrenze |
| `text` | Zeichenkette | Markdown, mehrzeilig, LF |
| `integer` | Zahl | Ganzzahl |
| `number` | Zahl | Endliche Zahl |
| `boolean` | `true` | `false` ist die Vorgabe und wird weggelassen |
| `date` | Zeichenkette | `JJJJ-MM-TT` |
| `datetime` | Zeichenkette | `JJJJ-MM-TTThh:mm:ssZ`, immer UTC, auf Sekunden genau. Mit der Vorgabe `now` setzt `object.create` den aktuellen Zeitpunkt, wenn die Angabe fehlt |
| `enum` | Zeichenkette | Ein Wert aus der Liste des Schemas |
| `ref` | Zeichenkette | `id` eines Objekts der erlaubten Typen |
| `phase` | Zeichenkette | Kennung einer Phase aus `phases` in `project.json` (ergänzt am 21.12.2026: Abschnitt 7.1 und das Vergleichsschema nutzen den Datentyp schon) |
| `quantity` | `{"unit":…,"value":…}` | Zahl mit Einheit aus der Kenngröße. Freiwillig `"basis":"total"` |
| `list` | Liste | Mit `set`: sortiert, ohne Doppelte |
| `map` | Objekt | Schlüssel sind Zeichenketten oder `id` |
| `object` | Objekt | Feste Unterfelder laut Schema |

**Drei Angaben am Schema seit v0.1b** (28.12.2026):

- `managed` am Typ: eine Liste von Feldern (`title`, `props.<Name>`), die nur die Befehle des Moduls setzen, dem der Typ gehört. `object.create` und `object.update` lehnen eine Eingabe ab, die ein solches Feld setzt (`read-only`). Undo, Redo und das Einlesen von Änderungen von außen sind davon nicht berührt. In der Oberfläche steht ein solches Feld schreibgeschützt da, mit dem Schloss (`docs/design.md`, 11.3). Vom `origin` eines importierten Objekts (Abschnitt 5) unterscheidet es sich so: `origin.fields` gilt für ein einzelnes Objekt und kommt aus einem Import, `managed` gilt für alle Objekte eines Typs.
- `format: 'bytes'` an einem `integer`: Die Oberfläche zeigt die Zahl als Größe (`640 kB`, `2.4 MB`; `docs/design.md`, 10.7). Am gespeicherten Wert ändert das nichts.
- `hidden` an einer Eigenschaft: Die Oberfläche zeigt sie nirgends (nicht im Inspector, nicht als wählbare Spalte, nicht im Filter). Sie steht weiter im Modell und in der Datei. Gedacht für Angaben, mit denen der Nutzer nichts anfangen kann; am Artefakt sind das `hash` und `members`. Einen Text braucht eine solche Eigenschaft nicht.

Das Prüfwerkzeug der Stufe 0 (`tools/handmodell-check`) meldet einen `string` mit mehr als 500 Zeichen und einen Projekttitel mit mehr als 200 Zeichen. Das ist eine Eigenheit des Werkzeugs, keine Regel des Formats; der Fachkern kennt diese Grenzen nicht (festgehalten am 21.12.2026 nach AP2).

Verweise in Eigenschaften (`ref`, Schlüssel einer `map` mit `id`) kennt das Schema. Wird ein Objekt gelöscht, entfernt der Befehl auch diese Verweise, etwa die Lage des Objekts in allen Ansichten.

## 13. Englische Bezeichner auf einen Blick

| Deutsch im Konzept | Bezeichner |
| --- | --- |
| Projekt, Element, Funktion, Interface | `project`, `element`, `function`, `interface` |
| Anforderung, Testfall, Testlauf | `requirement`, `test-case`, `test-run` |
| Artefakt, Teil (Kleinteil) | `artifact`, `part` |
| Aufgabe, Meilenstein, Review | `task`, `milestone`, `review` |
| Issue (Problem), Risiko | `issue`, `risk` |
| Entscheidung, Logeintrag | `decision`, `log-entry` |
| Baseline, Variante, Ansicht, Notiz | `baseline`, `variant`, `view`, `note` |
| enthält, erfüllt, abgeleitet von | `contains`, `satisfies`, `derives-from` |
| realisiert, verbindet, verifiziert | `realizes`, `connects`, `verifies` |
| hat Datei, verwendet, hängt ab von | `has-file`, `uses`, `depends-on` |
| betrifft, bezieht sich auf, ersetzt | `concerns`, `relates-to`, `supersedes` |
| Durchführung von, läuft auf | `run-of`, `runs-on` |

Schreibweise: Typen, Beziehungen, Status und Auswahlwerte klein mit Bindestrich (`in-progress`). Eigenschaften in `props` in Kamelschreibweise (`partNumber`). Präfixe der Kürzel in Großbuchstaben.
