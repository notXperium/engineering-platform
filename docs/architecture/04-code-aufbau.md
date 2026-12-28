# Aufbau des Codes

Stand: Ergebnis der Architektur-Sitzung (Stufe 0), vom Nutzer freigegeben am 20.12.2026. Dieser Aufbau gilt ab dem ersten Arbeitspaket von v0.1a. Jede Abweichung wird hier nachgetragen und dem Nutzer gemeldet (Entscheidung 31). Seit dem 28.12.2026 steht hier auch, wohin der Code für Dateien gehört (v0.1b): Abschnitt 2, Abschnitt 4 („Dateien und die Schale“) und Abschnitt 6.

## 1. Schichten und Richtung

```text
Oberfläche (Fensterprozess)
   │  Befehle, Aufrufe  ▲ Änderungssätze, Ereignisse        ── Protokoll ──
   ▼                    │
Dienst (Hintergrundprozess): setzt alles zusammen
   │
   ├── Fachkern: Schema, Graph, Befehle, Regeln, Zusammenführen – reines TypeScript
   │       ▲ gibt Schnittstellen vor (Ports)
   └── Adapter: Projektspeicher, Versionierung, Artefakte, Integrationen
           │
           ▼
Außenwelt: Dateien, Git, GitHub, fremde Programme
```

Feste Richtung: Oberfläche und Adapter hängen vom Fachkern ab, nie umgekehrt. Der Fachkern kennt weder Oberfläche noch Dateisystem (verbindliche Regel 2).

## 2. Pakete

Ein Repository mit getrennten Paketen (pnpm-Workspaces). Paketnamen tragen den Platzhalter `@platform/`.

```text
apps/
└── desktop/            Electron-Schale: Hauptprozess, Brücke zum Fenster, Start des Dienstes, Verteilung
packages/
├── core/               Fachkern
│   └── src/
│       ├── model/      Schema-Beschreibung, Graph, Lesefunktionen, deterministische Schreibweise
│       ├── engine/     Befehle ausführen, Transaktion, Undo, Prüfung, Zusammenführen, Migrationslogik
│       └── ports/      Schnittstellen nach außen: Projektspeicher, Uhr, Kennungen, seit v0.1b Arbeitsdateien, später Versionierung
├── protocol/           Nachrichten zwischen Oberfläche und Dienst: Typen und Prüfregeln
├── extension-api/      Schnittstelle der Module: Einstiege model, engine, ui, host
├── store/              Datendateien lesen und schreiben, atomar; Schreibvormerkung; Sicherungskopien; Migration ausführen; Änderungen von außen erkennen
├── host/               Der Dienst: verbindet Kern, Adapter und Module, spricht das Protokoll. Kennt Electron nicht
├── modules/
│   ├── kernel/         src/model, src/engine und src/ui
│   ├── architecture/
│   ├── requirements/
│   └── resources/      seit v0.1b: Artefakt, Abgleich, Dateiansicht; weitere Module mit ihren Stufen
├── ui/                 Rahmen der Oberfläche: Fensteraufbau, Arbeitsfläche, Inspector-Rahmen, gemeinsame Tabelle, Graph-Fläche, Bausteine, Design-Tokens, Kopie des Modells
├── texts/              Alle Texte der Oberfläche an einer Stelle (englisch)
├── testing/            Hilfen für Tests: feste Uhr, feste Kennungen, Speicher im Arbeitsspeicher, Probeprojekte
├── artifacts/          seit v0.1b: Arbeitsdateien auf der Platte (auflisten, hashen, Index, überwachen, kopieren, verschieben, lesen)
├── vcs/                ab v0.1c: Git-Schnittstelle und dugite-Adapter
└── integrations/       ab v0.5: github, kicad, vscode, fusion, …
tools/                  Entwicklungswerkzeuge, kein Produktcode: checks (pnpm check und seine Wächter-Tests),
                        dev (Skripte der Sitzungen), handmodell-check
docs/                   Architektur, Plan, Stand, Versuche, Beispielprojekt
```

### Änderungen gegenüber dem Vorschlag im Konzept

| Änderung | Grund |
| --- | --- |
| Neu: `protocol` | Die Nachrichten zwischen Oberfläche und Dienst sind ein Vertrag zwischen zwei Prozessen. Als eigenes Paket können beide Seiten ihn nutzen, ohne einander zu importieren |
| Neu: `host` | Der Dienst ist von Electron getrennt. So lässt sich die ganze Anwendung ohne Fenster testen, und derselbe Dienst kann später der KI als MCP-Server dienen |
| Neu: `texts` | Festlegung des Konzepts: Alle Texte liegen gesammelt an einer Stelle |
| Neu: `testing` | Gemeinsame Testhilfen, damit jedes Paket den Kern gleich prüft |
| Neu: `modules/kernel` | Projekt, Notiz, Ansicht und Variante brauchen ein Zuhause, das wie jedes Modul gebaut ist |
| `core` innen dreigeteilt | `model` darf auch in der Oberfläche laufen (nur lesen), `engine` nur im Dienst |
| Kern-Seite eines Moduls mit zwei Einstiegen | Aus demselben Grund: `model` (Typen, Regeln, Abfragen) darf die Oberfläche laden, `engine` (Befehle) nicht |
| Migration: Logik in `core`, Ausführung in `store` | Die Umrechnung ist eine reine Funktion und damit ohne Dateien testbar |
| `artifacts` ohne Vorschau-Bausteine und ohne „Registry“ (seit v0.1b, 28.12.2026) | Das Konzept nannte für `artifacts` „Datei-Registry, Hashes, Vorschau-Bausteine“. Die Registry ist das Modell selbst (der Typ `artifact` im Modul `resources`); ein zweites Verzeichnis daneben wäre ein gespeicherter abgeleiteter Wert. Die Vorschau läuft im Fenster, und das Fenster darf `artifacts` nicht laden (Abschnitt 3); sie ist deshalb ein Baustein von `ui` und bekommt den Inhalt über das Protokoll. `artifacts` ist damit ein reiner Adapter zur Platte, wie `store` |
| Der Abgleich liegt im Modul `resources`, nicht in `artifacts` (seit v0.1b) | Er ist eine reine Funktion über Werte und kennt die Felder des Artefakts. `artifacts` darf kein Modul einbinden, und ein Modul darf keine Dateien lesen. Der Dienst (`host`) bringt beide zusammen |

## 3. Wer wen importieren darf

| Paket | Darf importieren | Darf nicht |
| --- | --- | --- |
| `core` | nur Zod | alles andere, insbesondere `node:*`, Electron, React |
| `core/model` | – | `core/engine` |
| `protocol` | `core` | `node:*`, Electron, React |
| `extension-api` | `core` (Einstieg `ui` zusätzlich React-Typen) | `node:*`, Electron |
| `store`, `vcs`, `artifacts` | `core`, `node:*`, ihre eigenen Bibliotheken | Electron, React, `ui`, `host`, Module |
| `modules/*/model` | `core/model`, `extension-api` | `core/engine`, `node:*`, Electron, React, andere Module |
| `modules/*/engine` | `core`, `extension-api`, das eigene `model` | `node:*`, Electron, React, andere Module |
| `modules/*/ui` | `core/model`, `extension-api`, `ui`, `texts`, das eigene `model` | `core/engine`, das eigene `engine`, `store`, `host`, `node:*`, Electron, andere Module |
| `integrations/*/host` | `core`, `extension-api` | `node:*` direkt (nur über den erteilten Zugang), Electron, React |
| `host` | `core`, `protocol`, `store`, `vcs`, `artifacts`, `extension-api`, die Einstiege `model`, `engine` und `host` der Module | Electron, React, `ui` |
| `ui` | `core/model`, `protocol`, `extension-api`, `texts` | Module, `core/engine`, `store`, `host`, `node:*`, Electron |
| `texts` | – | alles |
| `testing` | `core`, `protocol`, `store` | Electron |
| `apps/desktop`: Hauptprozess, Brücke, Dienst | alles | – |
| `apps/desktop`: Code des Fensters (`src/renderer`) | `ui`, `texts`, `protocol`, `core/model`, `extension-api`, die Einstiege `model` und `ui` der Module | `core/engine`, `host`, `store`, `vcs`, `artifacts`, die Einstiege `engine` und `host` der Module, `node:*`, Electron |

Die Tabelle gilt für den Produktcode. Testdateien (`*.test.ts`, `*.test.tsx`) dürfen zusätzlich das Testwerkzeug (Vitest, fast-check, Testing Library) und das Paket `testing` einbinden, sonst nichts über die Grenzen ihres Pakets hinaus. Die Prüfung „`core` importiert nur Zod“ meint den Produktcode.

**Wie die Tabelle zu lesen ist (ergänzt am 21.12.2026 nach AP1 von v0.1a).** Was in der Spalte „Darf importieren“ nicht steht, ist verboten, auch wenn die Spalte „Darf nicht“ es nicht nennt. So setzt `pnpm check` die Tabelle durch. Daraus folgt:

- `host` importiert kein `node:*`. Was der Dienst auf die Platte schreibt (auch seine Protokolldatei und die Diagnosedatei), geht über `store` oder über einen Zugang, den `apps/desktop` dem Dienst beim Start übergibt. So lässt sich `host` ganz im Speicher testen.
- Zod bindet nur `core` ein. `protocol`, `extension-api` und die Module brauchen den Baustein trotzdem, um Nachrichten und die Eingaben ihrer Befehle zu beschreiben und zu prüfen. Sie bekommen ihn von `core`: Der Einstieg `core/model` gibt ihn unter dem Namen `z` heraus (festgelegt am 22.12.2026). So bleibt die Tabelle, wie sie ist, der Plan gilt weiter (`protocol` importiert nur `core`), und die Bibliothek ließe sich an einer Stelle austauschen. Der Einstieg ist `model`, weil `protocol` auch in der Oberfläche läuft und die Oberfläche `core/engine` nie lädt.

Drei Stellen nennt die Tabelle nicht, obwohl der Aufbau sie braucht. Sie gelten so:

- `ui` und `modules/*/ui` dürfen die Bibliotheken der Oberfläche aus `07-pakete.md` einbinden (React und die weiteren dort genannten), soweit sie in der `package.json` des eigenen Pakets stehen. Nie Electron, nie das Testwerkzeug im Produktcode.
- `testing` darf zusätzlich `node:*` (Probedaten lesen) und das Testwerkzeug einbinden, weil das Paket nur von Tests benutzt wird; sonst keine npm-Bibliothek. `testing` reicht außerdem das Vergleichsschema aus `tools/handmodell-check/src/schema.ts` an Tests weiter. Produktcode bindet nichts aus `tools/` ein.
- Die Zeile für den Code des Fensters hält fest, was Abschnitt 4 schon sagt: Im Fenster laufen nur `ui`, die Oberflächen-Seiten der Module und `texts`, ohne Node. Sie ist seit dem 21.12.2026 eine eigene Regel in `pnpm check` (Befund 8 der Prüfung von AP1).
- Fremde Pakete werden nur über ihren Namen und ihre `exports` eingebunden. Ein relativer Import, der das eigene Paket verlässt, ist verboten.
- Die Zeile für den Code des Fensters gilt auch für `apps/desktop/src/shared`, weil das Fenster diese Dateien mitlädt.
- `host` bekommt nicht nur Dateien, sondern auch Zeitgeber, `console` und `process` nur über einen Zugang von außen. Im Fachkern und in `host` sind auch die Umwege über `globalThis` und gleichwertige Namen verboten.
- **Seit v0.1b:** `host` erreicht Arbeitsdateien nur über den Port für Arbeitsdateien aus `core/ports`; `artifacts` setzt ihn um, `apps/desktop` gibt ihn dem Dienst beim Start mit, wie den Projektspeicher. Pfade des Rechners gehen dabei als Werte durch `host` (vom Hauptprozess zum Port), stehen aber in keiner Nachricht an das Fenster und in keinem Protokoll. `artifacts` bindet weder `store` noch ein Modul ein. Die Dateiüberwachung (`@parcel/watcher`) sitzt in `artifacts` hinter einer eigenen kleinen Schnittstelle; nur eine Datei bindet die Bibliothek ein.
- Ausgelieferter Code bindet nur Pakete aus `dependencies` ein, keine aus `devDependencies` (Ausnahme: Electron und reine Typen). Nur so ist die Liste der Lizenzen aus dem Bau vollständig.
- Quelldateien enden auf `.ts` oder `.tsx`. Andere Endungen (`.mts`, `.cts`, `.jsx`, in den Ordnern `src` auch `.js`, `.mjs`, `.cjs`) lassen `pnpm check` scheitern, weil die Verbote dort sonst nicht gälten.
- Kein Test wird übersprungen: `pnpm check` verbietet die Schreibweisen dafür, und `pnpm test` und `pnpm test:app` scheitern zusätzlich, sobald ein Test nicht gelaufen ist.
- Die Einstiege von `extension-api` richten sich nach der Seite, der sie dienen: `model` für die Modell-Seite der Module, `engine` für die Kern-Seite, `host` für den Dienst, `ui` für die Oberfläche. Damit die Oberfläche `core/engine` auch mittelbar nie lädt, gilt seit AP4 (22.12.2026): Die Einstiege `model` und `ui` von `extension-api` binden aus `core` nur `core/model` ein; und die Einstiege `model` und `ui` der Module, das Paket `ui` und der Code des Fensters binden von `extension-api` nur die Einstiege `model` und `ui` ein, nie `engine` und nie `host`.

Nur `apps/desktop` importiert `electron`. Ein späterer Wechsel der Schale betrifft damit nur dieses Paket.

Das Paket `ui` kennt kein einzelnes Modul. `apps/desktop` meldet die Oberflächen-Seiten aller Module beim Start bei `ui` an; den Vertrag dafür gibt `extension-api` vor.

**Durchsetzung:** `dependency-cruiser` mit genau dieser Tabelle und der Regel für Testdateien als Regeln. Der Lauf ist Teil von `pnpm check` und der automatischen Läufe bei GitHub. Ein verbotener Import bricht den Bau. Zusätzlich legt jedes Paket in seiner `package.json` fest, welche Einstiege es anbietet (`exports`); tiefe Importe in fremde Pakete sind damit nicht möglich.

## 4. Prozesse

| Prozess | Aufgabe | Enthält |
| --- | --- | --- |
| Hauptprozess (Electron) | Fenster, Menü, Lebenszyklus, startet den Dienst und stellt den Nachrichtenkanal her, Schlüsselbund | `apps/desktop`. Keine Fachlogik |
| Brücke (preload) | Gibt dem Fenster genau zwei Dinge: den Nachrichtenkanal zum Dienst und einen schmalen Kanal zum Hauptprozess für die Schale (Menü, Darstellung, Fenster; siehe unten) | wenige Zeilen |
| Fensterprozess | Die Oberfläche | `ui`, Oberflächen-Seiten der Module, `texts` |
| Hintergrundprozess (Dienst) | Fachkern, Speicher, später Git und Integrationen | `host` und alles darunter |
| Arbeiter im Fenster | Rechenlast ohne Ruckeln: automatische Anordnung des Graphen, später Vorschauen | ELK |

- Je geöffnetem Projekt gibt es im Dienst eine Sitzung. Das Protokoll trägt die Kennung der Sitzung in jedem Aufruf. Damit sind mehrere Projekte und mehrere Fenster zugleich möglich, ohne das Protokoll zu ändern. v0.1a baut ein Fenster mit einem Projekt.
- Ein Projekt kann auf einem Rechner nur von einer laufenden Anwendung geöffnet sein (Sperrdatei in `local/`).
- **Kanal für die Schale** (festgelegt am 22.12.2026 vor AP7a): Das freigegebene Design verlangt Dinge, die nur der Hauptprozess kann: das Menü der Anwendung (am Mac in der Menüleiste), Hell, Dunkel und System, die Größe der Oberfläche, die eigene Titelleiste, Größe und Lage des Fensters. Dafür gibt die Brücke dem Fenster einen zweiten, schmalen Kanal zum Hauptprozess. Regeln: Die Nachrichten sind eine feste, kleine Liste mit Prüfregeln in `apps/desktop/src/shared`, geprüft auf beiden Seiten. Vom Fenster zum Hauptprozess: der Zustand des Menüs (welche Einträge gehen, welche einen Haken tragen, der Zusatz bei Undo und Redo) und die gewählte Darstellung. Vom Hauptprozess zum Fenster: welcher Menüeintrag gewählt wurde und welche Darstellung gilt. Dazu seit AP7b (22.12.2026) eine Nachricht `end` in beide Richtungen: Vor jedem Beenden der Anwendung fragt der Hauptprozess das Fenster, ob es bereit ist; das Fenster nimmt zuerst dem Feld, in dem gerade getippt wird, den Fokus (die Eingabe wird übernommen), wartet auf laufende Befehle und antwortet mit genau einer Angabe, bereit oder nicht (`isReady`). Erst danach schreibt der Hauptprozess und beendet. Der Hauptprozess wartet auf die Antwort nur eine feste, kurze Zeit; ein hängendes Fenster verhindert das Beenden nicht. Die Nachricht trägt keinen Text und keinen Pfad. Seit der Runde 2 von AP7b nennt die Frage ihr Ziel (`target`: `application` oder `window`): Am Mac schließt der rote Knopf nur das Fenster, die Anwendung und der Dienst laufen weiter; dann übernimmt das Fenster nur, was gerade getippt wird, und stellt keine Rückfrage zum Verwerfen. Ein wieder geöffnetes Fenster fragt den Dienst, welches Projekt offen ist (`projects.list`, `isOpen`), und nimmt es wieder auf. Kein Inhalt des Modells, kein Pfad und keine Zugangsdaten laufen über diesen Kanal; alles Fachliche bleibt beim Dienst. Der Hauptprozess enthält weiter keine Fachlogik: Was ein Menüeintrag tut, entscheidet die Oberfläche. **Eine Ausnahme seit dem 22.12.2026, für „Copy key“** (`docs/design.md`, 8.10): Das Fenster darf nicht in die Zwischenablage schreiben, und das bleibt so. Dafür gibt es vom Fenster zum Hauptprozess eine Nachricht mit genau einer Kennung in der festen Form der Kürzel (`01-datenschema.md`, Abschnitt 4: Präfix in Großbuchstaben, Bindestrich, mindestens drei Ziffern). Der Hauptprozess prüft die Form und legt die Kennung als Text in die Zwischenablage; alles andere weist er ab. Das ist der einzige Inhalt des Modells, der über diesen Kanal läuft.

**Dateien und die Schale (seit v0.1b, festgelegt am 28.12.2026).** Für Arbeitsdateien braucht der Dienst vom Hauptprozess mehr als bisher. Der Weg bleibt derselbe wie beim Papierkorb: Der Dienst bittet den Hauptprozess über ihren eigenen Kanal; das Fenster ist nicht beteiligt und sieht keinen Pfad.

| Aufgabe des Hauptprozesses | Wofür |
| --- | --- |
| Papierkorb, jetzt auch für eine einzelne Datei | `files.delete` |
| Eine Datei im zugehörigen Programm öffnen. Der Hauptprozess prüft selbst noch einmal, dass der Pfad im Ordner der Projekte liegt (den Ort liest er selbst aus `settings.json`) und dass die Datei nicht ausführbar ist (die Liste und die Regel stehen in `06-speicher.md`, Abschnitt 8, „Öffnen, zeigen, lesen“) | `files.open` |
| Eine Adresse im Browser öffnen, nur `https://` und `http://`; auch das prüft der Hauptprozess selbst | `files.open` an einem Verweis |
| Im Dateiverwalter zeigen (gibt es seit v0.1a) | `files.reveal` |
| Einen Pfad als Text in die Zwischenablage legen | `files.copyPath` |
| Den Dialog des Systems zum Wählen von Dateien oder eines Ordners öffnen und die gewählten Pfade dem Dienst geben | `files.pick`, `app.moveProjects` |
| Die Pfade zu einem Token für gezogene Dateien herausgeben, genau einmal | `files.dropped` |

**Gezogene Dateien.** Die Frage war, wie der Pfad einer Datei, die der Nutzer aus dem Dateiverwalter ins Fenster zieht, zum Dienst kommt, ohne dass das Fenster mehr darf als heute (L-27, L-36). So:

1. Das Fenster bekommt beim Loslassen die Dateien als Objekte des Browsers (`File`). Einen Pfad tragen sie dort nicht.
2. Das Fenster gibt diese Objekte an eine Funktion der Brücke. Nur die Brücke kann zu einem solchen Objekt den Pfad erfragen (`webUtils.getPathForFile`). Sie schickt die Pfade direkt an den Hauptprozess und gibt dem Fenster nur ein zufälliges Token zurück.
3. Der Hauptprozess hält die Pfade unter dem Token fest: für höchstens fünf Minuten, für genau eine Abfrage, höchstens 16 offene Token.
4. Das Fenster ruft `files.dropped` mit dem Token. Der Dienst holt die Pfade über seinen Kanal vom Hauptprozess.

Was das Fenster dadurch kann: den Dienst bitten, genau die Dateien aufzunehmen, die der Nutzer selbst hineingezogen hat. Was es weiter nicht kann: einen Pfad nennen, lesen oder erfinden. Ein `File`, das ein Skript im Fenster selbst baut, hat keinen Pfad; die Brücke lässt es weg. Die Brücke bleibt wenige Zeilen: Sie prüft nichts und entscheidet nichts.

**Vorschau ohne gelockerte Inhaltsrichtlinie.** Das Fenster lädt weiter nichts außer dem eigenen Code. Bilder zeichnet es aus den Bytes von `files.read` auf eine Zeichenfläche (`canvas`), PDF-Seiten ebenso; Text zeigt es als Text. Es entstehen keine Adressen der Arten `blob:`, `data:` oder `file:`, und die Inhaltsrichtlinie ändert sich nicht (L-23). Ein Bild, das sich so nicht zeigen lässt (etwa SVG), hat in v0.1b keine Vorschau.

Sicherheitseinstellungen des Fensters, von Anfang an: Kontext-Isolation an, Sandbox an, kein Node im Fenster, strenge Inhaltsrichtlinie, keine fremden Inhalte, keine Navigation aus dem Fenster heraus. Externe Adressen öffnet nur der Hauptprozess im Browser des Nutzers.

## 5. Weg einer Änderung durch die Schichten

Beispiel: Der Nutzer zieht im Systemgraph ein Element in ein anderes.

1. Die Graph-Fläche (`ui`) zeigt während des Ziehens einen Zwischenstand, der nur im Fenster lebt.
2. Beim Loslassen schickt die Oberflächen-Seite von `architecture` den Befehl `element.move` mit `session.execute` an den Dienst.
3. Der Dienst (`host`) reicht ihn an den Fachkern weiter. Der Kern prüft die Eingabe, führt `run` in einer Transaktion aus, prüft das Ergebnis und bildet den Änderungssatz.
4. Der Speicher (`store`) schreibt `links.jsonl` atomar. Der Undo-Stapel merkt sich den Änderungssatz.
5. Der Dienst meldet `session.changed`. Die Oberfläche führt ihre Kopie nach, alle Ansichten zeigen den neuen Stand: Graph, Strukturbaum, Tabellen, Inspector.

## 6. Wo kommt was hin

| Vorhaben | Ort |
| --- | --- |
| Neues Feld an einem Typ | `TypeDef` im Einstieg `model` des Moduls, Text für die Beschriftung in `texts`. Der Inspector zeigt das Feld von selbst, weil er aus dem Schema entsteht. Ändert sich dadurch, was eine ältere Anwendung lesen kann: Formatversion erhöhen und Migration schreiben |
| Neuer Objekttyp oder Beziehungstyp | Einstieg `model` des Moduls, dazu Formatversion und Migration im Einstieg `engine` |
| Neue Absicht des Nutzers | Befehl im Einstieg `engine` des Moduls. Vorher prüfen, ob ein allgemeiner Befehl genügt |
| Neue Fachregel oder berechneter Wert | Regel oder Abfrage im Einstieg `model` des Moduls, als reine Funktion mit Tests |
| Neue Seite, Tabelle, Ebene im Graph | Oberflächen-Seite des Moduls, aus den gemeinsamen Bausteinen von `ui` |
| Neuer gemeinsamer Baustein der Oberfläche | `ui`, nach den Vorgaben in `docs/design.md` |
| Zugriff auf Dateien, Git, Netz, fremde Programme | Adapter-Paket hinter einem Port, den `core/ports` vorgibt |
| Etwas an Arbeitsdateien (seit v0.1b) | Was die Platte anfasst: `artifacts`, hinter dem Port für Arbeitsdateien in `core/ports`; der Ersatz im Arbeitsspeicher für Tests liegt in `testing`, und dieselbe Testreihe läuft gegen beide (T5). Was aus Werten etwas folgert (Abgleich, Pfadregeln, Standardordner): Einstieg `model` von `resources`. Was das Modell ändert: Befehl im Einstieg `engine` von `resources`. Der Ablauf dazwischen (lesen, vergleichen, eintragen, melden): der Dateidienst in `host`. Was nur das System kann: `apps/desktop`, über die Schnittstelle `Shell` des Dienstes |
| Vorschau für einen weiteren Dateityp | Baustein in `ui` (`preview`), hinter dessen eigener Schnittstelle |
| Neuer Text | `texts`, nie als Zeichenkette in einer Komponente |
| Neuer Aufruf zwischen Oberfläche und Dienst | `protocol`, dann `host` und `ui` |

## 7. Regeln für den Code

- TypeScript im strikten Modus, dazu `noUncheckedIndexedAccess` und `exactOptionalPropertyTypes`. Kein `any`.
- Nur ES-Module. Keine Default-Exporte.
- Dateinamen klein mit Bindestrich. Tests liegen neben dem Code als `*.test.ts`. Ausnahme: Die Tests an der gebauten Anwendung und am Schaufenster liegen gesammelt in `apps/desktop/e2e/`, weil sie die ganze Anwendung prüfen und zu keiner einzelnen Datei gehören (ergänzt am 23.12.2026 nach AP12).
- Bezeichner, Kommentare und Commit-Nachrichten auf Englisch. Dokumente unter `docs/` auf Deutsch, in einfacher Sprache, wo der Nutzer sie liest.
- `core`: nur reine Funktionen und unveränderliche Daten. Zeit und Zufall kommen über Ports. Fehler an den Grenzen sind Werte, keine Ausnahmen quer durch die Schichten.
- Kein Paket bringt eigene Farben, Schriftgrößen oder Abstände mit. Aussehen kommt aus den Design-Tokens.
- Abgeleitete Werte werden nie gespeichert (verbindliche Regel 3).
- Zugangsdaten liegen nur im Schlüsselbund (verbindliche Regel 8). Sie tauchen in keinem Protokoll, keiner Datei und keiner Fehlermeldung auf.
- **Texte, die gespeichert werden** (gilt ab v0.1a): Der Dienst erfindet keine Texte der Oberfläche. Braucht ein Befehl oder Aufruf einen Vorgabetext, etwa den Titel der ersten Graph-Ansicht beim Anlegen eines Projekts oder den Titel einer per Ziehen angelegten Schnittstelle, gibt die Oberfläche ihn aus der Textsammlung in der Eingabe mit; fehlt er, lehnt der Befehl ab (`02-befehle.md`, `projects.create` und `interface.connect`). Was die Anwendung später selbst festhält, etwa Einträge im Logbuch oder die Beschreibung automatischer Sicherungspunkte, speichert sie als Daten (Art und Angaben), nicht als fertigen Satz; die Oberfläche zeigt daraus den Text. Die Beschreibung eines Sicherungspunkts in Git ist ein fester englischer Wortlaut, den die Anwendung aus diesen Daten bildet; sie ist kein Text der Oberfläche.

## 8. Fehler und Diagnose

Der Nutzer kann nicht selbst nach Fehlern suchen. Die Anwendung muss einer späteren Sitzung genug mitgeben, um einen Fehler zu finden.

- Der Dienst schreibt ein Protokoll in das Datenverzeichnis (`logs/`), höchstens 5 Dateien zu je 1 MB. Es enthält Befehle mit Namen, Fehler und Zeiten, aber keine Inhalte von Projekten und keine Zugangsdaten.
- Ein unerwarteter Fehler schließt nie stillschweigend das Projekt. Die Oberfläche zeigt eine verständliche Meldung und bietet „Diagnosedatei speichern“ an.
- Die Diagnosedatei ist ein Archiv mit dem Protokoll, den Versionen (Anwendung, Format, Betriebssystem) und, nur wenn der Nutzer es ankreuzt, dem Ordner `.platform/` des offenen Projekts ohne `local/`. Der Nutzer gibt sie der Sitzung, die den Fehler beheben soll.
- Derselbe Menüpunkt ist immer erreichbar, auch ohne Fehler.

## 9. Werkzeuge

| Zweck | Werkzeug | Hinweis |
| --- | --- | --- |
| Laufzeit für Entwicklung und Läufe | Node 22.23.5 | Festgelegt in `.node-version`; die Läufe bei GitHub lesen die Datei. Der Dienst der Anwendung läuft mit dem Node, das Electron mitbringt |
| Pakete verwalten | pnpm-Workspaces | Version über `packageManager` in der `package.json` festgelegt; Installationsskripte fremder Pakete laufen nur, wenn `pnpm-workspace.yaml` sie erlaubt |
| Bauen | electron-vite, Vite | electron-vite pflegt eine einzelne Person. Ausweg ohne Umbau: drei eigene Vite-Konfigurationen |
| Verteilen | electron-builder | Siehe `docs/testversionen.md` |
| Prüfen | TypeScript, ESLint, Prettier, dependency-cruiser | Ein Befehl `pnpm check` für alles (`tools/checks/check.ts`). Je Umgebung eine eigene Einstellung für TypeScript unter `tsconfig/` (`pure`: weder Node noch Browser; `node`; `web`; `preload`; `test`). Eine Datei, die in keiner davon vorkommt, lässt die Prüfung scheitern |
| Testen | Vitest, fast-check, Playwright | Siehe `05-teststrategie.md` |

Die geprüften Pakete mit Version, Lizenz und Urteil stehen in `07-pakete.md`.
