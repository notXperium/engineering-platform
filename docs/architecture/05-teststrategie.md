# Teststrategie

Stand: Ergebnis der Architektur-Sitzung (Stufe 0), vom Nutzer freigegeben am 20.12.2026. Seit dem 28.12.2026 mit den Tests, Probedaten und Zeitgrenzen für Dateien (v0.1b) in den Abschnitten 2 bis 6.

## 1. Warum Tests hier mehr tragen als sonst

Der Nutzer wird die Anwendung erst wirklich nutzen, wenn sie zu etwa 70 bis 80 % fertig ist. Bis dahin sieht er jede Stufe nur bei der Abnahme. Fehler fallen also nicht im Alltag auf. Zwei Dinge müssen sie finden: automatische Tests und die Abnahme mit dem Beispielprojekt.

Daraus folgen drei Grundsätze:

1. **Der Fachkern ist ohne Oberfläche vollständig testbar.** Er hat keine Uhr, keinen Zufall und keine Dateien. Jeder Test ist wiederholbar.
2. **Das Beispielprojekt ist der Maßstab.** Die Dateien in `docs/handmodell/projekt/` sind Probedaten für Tests und für die Abnahme jeder Stufe.
3. **Mac und Windows werden automatisch geprüft**, weil der Nutzer nichts von Hand ausführen kann und die Risiken auf diesen beiden Systemen liegen.

## 2. Testarten

| Nr. | Art | Werkzeug | Prüft | Läuft |
| --- | --- | --- | --- | --- |
| T1 | Einzeltests des Kerns | Vitest | Jeden Befehl: Erfolg, jede Ablehnung, Undo, Redo. Jede Regel und jede Abfrage | bei jedem Lauf |
| T2 | Eigenschaftstests | fast-check | Gesetze, die für beliebige Eingaben gelten, siehe Abschnitt 3 | bei jedem Lauf |
| T3 | Probedateien | Vitest | Das Beispielprojekt lädt ohne Fehler und wird bytegleich wieder geschrieben. Jede Migration hat Dateien „vorher“ und „nachher“ | bei jedem Lauf |
| T4 | Speicher auf echter Platte | Vitest | Atomares Schreiben, Abbruch mitten im Schreiben, Schreibvormerkung, beschädigte Zeile, CRLF und BOM, Umlaute, lange Pfade, gesperrte Datei | bei jedem Lauf, auf allen drei Systemen |
| T5 | Vertragstests der Ports | Vitest | Dieselbe Testreihe läuft gegen den Ersatz im Arbeitsspeicher und gegen den echten Adapter. So verhält sich der Ersatz in den Kern-Tests wie die Wirklichkeit | bei jedem Lauf |
| T6 | Dienst über das Protokoll | Vitest | Ganze Abläufe ohne Fenster: Projekt anlegen, Befehle, Undo, schließen, öffnen. Reihenfolge der Ereignisse. Die Kopie der Oberfläche stimmt mit einem frischen Abzug überein | bei jedem Lauf |
| T7 | Bausteine der Oberfläche | Vitest mit Testing Library | Inspector aus dem Schema, Tabelle (Sortieren, Filtern, Gruppieren), Logik des Graphen (Umhängen, Zuklappen), jeweils mit einem Ersatz-Dienst | bei jedem Lauf |
| T8 | Ganze Anwendung | Playwright mit Electron | Der Abnahme-Ablauf der Stufe an der gebauten Anwendung, siehe Abschnitt 5 | in jedem Lauf (`pnpm test:app`); auf allen drei Systemen vor jedem Zusammenführen in den Zweig der Stufe |
| T9 | Architektur | dependency-cruiser, Vitest | Importgrenzen. Kein doppelter Typ. Jeder Typ, jedes Feld, jeder Auswahlwert, jeder Befehl hat einen Text | bei jedem Lauf |
| T10 | Zeitgrenzen | Vitest, Playwright | Messwerte gegen feste Grenzen, siehe Abschnitt 6 | in jedem Lauf zusammen mit T8 (`pnpm test:app`, nacheinander, also ohne Nebenlast); mit dem Etikett `voll` auf allen drei Systemen (berichtigt am 23.12.2026: vorher „vor jeder Testversion“; der Bau der Testversion misst nichts) |
| T11 | Abnahme durch den Nutzer | Prüfliste | „Fertig, wenn“ der Stufe und alle wichtigen Funktionen, Schritt für Schritt | am Ende jeder Stufe |

Playwright nennt seine Electron-Unterstützung „experimentell“. T8 bleibt deshalb schmal: wenige, lange Abläufe statt vieler kleiner. Die Breite liegt in T1 bis T7.

**Was v0.1b in diesen Arten ergänzt** (festgelegt am 28.12.2026):

| Art | Für Dateien |
| --- | --- |
| T1, T2 | Die Befehle von `resources` und der Abgleich als reine Funktion, mit den Gesetzen aus Abschnitt 3. Hier liegt die Breite: Jeder Fall der Tabelle „Abgleich“ in `06-speicher.md`, Abschnitt 8, hat einen eigenen Test |
| T4 | `artifacts` auf echter Platte, auf allen drei Systemen: umbenennen und verschieben außerhalb, nur die Schreibweise ändern (`Case.step` → `case.step`), Namen in NFC und NFD (Mac), Umlaute, lange Pfade, eine Datei, die gerade geschrieben wird, die Ausnahmeliste, eine gesperrte Datei (Windows), Abbruch mitten im Kopieren, ein Ordner mit symbolischen Verknüpfungen |
| T5 | Der Port für Arbeitsdateien: dieselbe Testreihe gegen den Ersatz im Arbeitsspeicher (`testing`) und gegen `artifacts` |
| T6 | Die Aufrufe `files.*` über das Protokoll, mit dem Ersatz im Arbeitsspeicher: aufnehmen, außerhalb ändern, umbenennen, die Rückfrage beantworten, löschen, Undo und Redo; die Reihenfolge der Ereignisse; ein Ersatz für Papierkorb, Öffnen und Dialog, der mitschreibt und nie etwas wirklich löscht oder startet |
| T7 | Ordnerbaum, Tabelle der Dateien, Abschnitte im Inspector, Dialoge, Vorschau je Art mit festen Probedateien |
| T8 | Abschnitt 5 |
| T9 | Die Sicherheitseinstellungen des Fensters und die Inhaltsrichtlinie sind unverändert; kein Pfad des Rechners steht in einer Nachricht (ein Test geht alle Nachrichten eines Ablaufs durch) |

## 3. Gesetze für die Eigenschaftstests

Diese Gesetze gelten für zufällig erzeugte Modelle und zufällige Folgen von Befehlen. Der Zufall hat einen festen Startwert; ein Fehlschlag lässt sich wiederholen.

| Gesetz | Ab |
| --- | --- |
| Schreiben und wieder Lesen ergibt dasselbe Modell | v0.1a |
| Lesen und wieder Schreiben einer streng geschriebenen Datei ergibt dieselben Bytes | v0.1a |
| Die Reihenfolge der Zeilen und Felder in der Eingabe ändert die geschriebenen Bytes nicht | v0.1a |
| Befehl, dann Undo ergibt bytegleich den Ausgangszustand, bis auf die Zähler der Kürzel. Undo, dann Redo ergibt den Zustand nach dem Befehl | v0.1a |
| Zähler gehen nie zurück, auch nicht über Undo und Redo, in beliebiger Folge von Befehlen, Undo und Redo | v0.1a |
| Undo nimmt nur die Felder zurück, die der Befehl geändert hat: Eine fremde Änderung an einem anderen Feld desselben Objekts bleibt nach Undo stehen. Ist ein Feld, das der Befehl geändert hat, inzwischen anders, lehnt Undo ab und ändert nichts | v0.1a |
| Nach jeder Folge gültiger Befehle ist das Modell gültig: Schema eingehalten, keine Verknüpfung ins Leere, kein Kreis in `contains`, höchstens ein übergeordnetes Element, Kürzel eindeutig | v0.1a |
| Ein abgelehnter Befehl ändert nichts | v0.1a |
| Die Kopie der Oberfläche, aus Änderungssätzen nachgeführt, gleicht einem frischen Abzug | v0.1a |
| Zusammenführen: ändert nur eine Seite, gewinnt diese Seite. Ändern beide dasselbe gleich, bleibt es so. Nicht überlappende Änderungen gehen nie verloren. Das Ergebnis hängt nicht davon ab, welcher Rechner zusammenführt | v0.1c |
| Wiedererkennung von Dateien: nie eine falsche automatische Zuordnung. **Stand 01.01.2027 (AP4b, L-85; vom Nutzer am 01.01.2027 so entschieden, Entscheidung Nr. 98):** Ausgenommen sind drei Lagen, die auf der Platte nichts anderes hinterlassen als ein Speichern oder Ersetzen (`06-speicher.md`, Abschnitt 8, nach der Tabelle „Abgleich“: (i) bis (iii); (i) und (ii) entstehen zwischen zwei Läufen, (iii) seit Runde 2 von AP4b auch bei laufender Anwendung, wenn das andere Artefakt seine Datei schon verloren hatte); der Test zählt sie und lässt nur sie zu. Geprüft an einer gedachten Platte: Für jede zufällige Folge aus Anlegen, Ändern, sicherem Speichern (neue Datei an alter Stelle), Umbenennen, Verschieben, Kopieren und Löschen, mit und ohne Abgleich dazwischen, bindet der Abgleich ein Artefakt von selbst nur an die Datei, die aus seiner eigenen hervorgegangen ist, oder an eine Datei mit demselben Inhalt, die erst aufgetaucht ist, nachdem seine eigene fehlte (das ist von außen nicht zu unterscheiden und ändert nichts am Inhalt). Der Sonderfall aus Versuch 3 (umbenannt, am alten Namen eine neue Datei, die umbenannte danach neu gespeichert) führt zur Rückfrage: null falsche Zuordnungen in allen Läufen | v0.1b |
| Der Abgleich ist beständig: Was er von selbst einträgt, einmal angewendet und noch einmal abgeglichen, ergibt nichts Neues. Der Abgleich über einen Ausschnitt (nach einem Hinweis der Überwachung) ergibt dasselbe wie der Abgleich über alles. Eine offene Rückfrage bleibt über weitere Abgleiche und über einen Neustart (Gedächtnis aus dem Index neu gelesen) dieselbe, solange sich an der gedachten Platte nichts ändert. Bei zwei Artefakten mit demselben Pfad hängt das Ergebnis nicht von der Reihenfolge ab, in der sie geprüft werden. Eine abgelehnte Kandidatin wird diesem Artefakt nie zugeordnet und nie wieder angeboten | v0.1b |
| Nachtragungen stören Undo nicht: Für jede Folge aus Befehlen und Nachtragungen (`artifact.relink`, `artifact.updateFromDisk`) gelingt jedes Undo, das ohne die Nachtragungen gelungen wäre (`02-befehle.md`, Abschnitt 6) | v0.1b |
| Für jede Folge aus Befehlen, Undo, Redo, Nachtragungen und Änderungen an der gedachten Platte gilt nach dem nächsten Abgleich: Jede Datei gehört höchstens einem Artefakt, auch wenn zwei Artefakte denselben Pfad tragen; der Titel jeder vorhandenen Datei ist ihr Dateiname | v0.1b |

Neben dem Zufall gibt es feste Probefälle für die Schreibweise. Einer davon sind Schlüssel, die wie Zahlen aussehen: `{"10":1,"9":2}` ist die richtige Reihenfolge, `{"9":2,"10":1}` die falsche (`01-datenschema.md`, Abschnitt 3).

## 4. Probedaten

| Probe | Ort | Zweck |
| --- | --- | --- |
| Beispielprojekt Tangara | `docs/handmodell/projekt/` | Maßstab für T3, T6, T8 und die Abnahme. Wird mit jeder Stufe um deren Typen erweitert. Bleibt die Abbildung der Vorlage mit 60 Objekten und 110 Verknüpfungen, seit v0.1b mit zehn Dateien und Verweisen dazu 70 Objekte und 121 Verknüpfungen (`docs/handmodell/README.md`, „Dateien seit v0.1b“); ergänzt ist nur, was an Zahl und Aussage nichts ändert: mindestens ein Zeichen außerhalb von ASCII und ein Zeilenumbruch in der Beschreibung einer eigenen Notiz |
| Probeprojekt „Grenzfälle“ | `packages/testing/fixtures/edge-cases/`, legt AP2 an | Heikle Fälle der Schreibweise und des Modells, die das Beispielprojekt nicht zeigt. Für T3 (lesen und bytegleich wieder schreiben) und die Tests des Kerns. Inhalt siehe unten |
| Großes Projekt | zur Laufzeit erzeugt, fester Startwert: 5.000 Objekte, 15.000 Verknüpfungen | T10 |
| Kaputte Projekte | `packages/testing/fixtures/broken/` | Beschädigte Zeile, doppelte Kennung, Verknüpfung ins Leere, neuere Formatversion, halb geschriebene Datei und die übrigen Fälle der Tabelle unten |
| Migrationen | `packages/testing/fixtures/migrations/<von>-<nach>/`, ab der ersten Migration; bis dahin steht die Probe in `packages/testing/src/sample-migration.ts` | Dateien vorher und nachher. Seit v0.1b gibt es die erste echte Migration: `1-2/` mit dem Beispielprojekt und dem Probeprojekt „Grenzfälle“ im Stand von v0.1a als „vorher“. Die Probe-Migration zieht eine Version weiter (von 2 nach 3), damit weiter belegt ist, dass eine Kette aus zwei Schritten läuft |
| Arbeitsdateien des Beispielprojekts (seit v0.1b) | `docs/handmodell/projekt/files/`: wenige, kleine, selbst erzeugte Dateien (`docs/handmodell/README.md`, „Dateien“) | T3, T6, T8 und die Abnahme: je eine Datei für jede Art der Vorschau und für „keine Vorschau“, dazu ein Verweis |
| Viele Dateien | zur Laufzeit erzeugt, fester Startwert: 2.000 Dateien in 40 Ordnern, zusammen rund 200 MB, aus wiederholbarem Zufall | T10: Abgleich beim Start |

**Probeprojekt „Grenzfälle“** (Auftrag an AP2, gilt ab v0.1a). Es ist gültig und enthält mindestens:

- ein loses Element („noch nicht eingeordnet“),
- eine Schnittstelle mit einem Ende,
- einen Kenngrößen-Wert als Eigenanteil neben einem Gesamtwert, dazu Leistung und Kosten,
- einen Varianten-Vermerk an einer Verknüpfung,
- zwei Verknüpfungen zwischen denselben Objekten mit getrennten Varianten (`01-datenschema.md`, Abschnitt 6),
- Umlaute und mehrzeiligen Text,
- Schlüssel, die wie Zahlen aussehen (`01-datenschema.md`, Abschnitt 3).

Die kaputten Projekte und was der Kern mit ihnen tun muss. Das Werkzeug `tools/handmodell-check` meldet alle diese Fälle; der Kern muss sie zusätzlich richtig behandeln:

| Fall | Erwartetes Verhalten des Kerns |
| --- | --- |
| Zeile ist kein JSON | Zeile isolieren, Befund, Projekt öffnet. Beim Schreiben bleibt die Zeile im Wortlaut |
| Unbekannter Wert einer Auswahl, falscher Datentyp | Objekt laden, Feld als fehlerhaft melden. Das Feld lässt sich ersetzen oder leeren, die übrigen Felder bleiben änderbar |
| Unbekanntes Feld | Laden, erhalten, Befund |
| Verknüpfung ins Leere | Verknüpfung isolieren, Befund |
| Zwei übergeordnete Elemente, Kreis in `contains` | Die jüngste beteiligte Verknüpfung isolieren, Befund |
| Doppelte Kennung in derselben Datei, doppelte Verknüpfung mit sich überschneidenden Varianten | Die erste Zeile bzw. die mit der kleineren `id` gilt, die andere isolieren, Befund |
| Dieselbe Kennung in zwei verschiedenen Dateien | Beide Zeilen isolieren, Befund, Projekt öffnet. Ausnahme: die Kennung des Wurzelelements, nächste Zeile |
| Zeile des Wurzelelements beschädigt | Zeile isolieren. Das Projekt öffnet mit einem Ersatz für das Wurzelelement (gleiche Kennung, Titel des Projekts); der Aufbau bleibt erhalten. Befund der Stufe „Problem“ und Angebot, die letzte Sicherungskopie einzuspielen (`01-datenschema.md`, Abschnitt 3). Trägt noch etwas anderes die Kennung des Wurzelelements, gilt die erste Elementzeile in `elements.jsonl`, alles andere mit dieser Kennung wird isoliert. Öffnen, Schreiben und wieder Öffnen ergibt keinen zweiten Ersatz |
| Zeile mit doppeltem Schlüssel, mit einer Zahl, die sich nicht unverändert halten lässt, oder mit mehr als 100 Ebenen (ergänzt am 21.12.2026 nach AP2) | Zeile isolieren, Befund. Beim Schreiben bleibt die Zeile im Wortlaut |
| Doppeltes Kürzel | Laden, Befund. Umnummeriert wird nur beim Zusammenführen |
| Unerlaubte Beziehung (falsche Typen an den Enden) | Verknüpfung isolieren, Befund |
| Zeilen in falscher Reihenfolge, CRLF, BOM | Laden ohne Befund. Die strenge Form entsteht beim nächsten Schreiben |
| Neuere Formatversion | Nicht öffnen, nichts schreiben, Meldung |
| `project.json` fehlt oder ist kein JSON | Nicht öffnen, nichts schreiben. In der Projektliste als „nicht zu öffnen“ mit Grund |
| Halb geschriebener Stand (Abbruch beim Schreiben) | Nach dem Öffnen gilt der alte oder der neue Stand aller Dateien |

Das Werkzeug `tools/handmodell-check` prüft das Beispielprojekt schon in Stufe 0. In v0.1a übernehmen die Tests des Kerns diese Aufgabe; das Werkzeug bleibt als unabhängige Gegenprobe, bis der Kern dieselben Fälle abdeckt.

## 5. Der Abnahme-Ablauf als Test (T8)

Für v0.1a lautet „Fertig, wenn“: Die Struktur des Beispielprojekts lässt sich vollständig anlegen und verknüpfen und lädt nach einem Neustart unverändert.

Der Test dazu:

1. Die gebaute Anwendung startet mit leerem Datenverzeichnis.
2. Ein Skript legt über die Oberfläche das Beispielprojekt an: Projekt, Elemente im Graph und in der Tabelle, Funktionen, Schnittstellen mit ihren Enden, Anforderungen, Notizen, Verknüpfungen. Es nutzt dabei jede Eingabeart mindestens einmal: Graph, Tabelle, Inspector, Befehlspalette, Tastatur. Danach legt es zusätzlich ein loses Element und eine Schnittstelle mit nur einem Ende an, prüft, dass die Prüfleiste beide als Befund zeigt, und löscht beide wieder. So bleibt die Prüfleiste bei der Abnahme nicht leer. Die Zähler der Kürzel stehen danach höher als im Beispielprojekt; sie gehören nicht zum Vergleich.
3. Die Anwendung wird beendet und neu gestartet.
4. Das Modell wird mit dem Beispielprojekt verglichen. Kennungen und Zeitpunkte unterscheiden sich naturgemäß; verglichen wird nach Kürzel, Titel, Status, Eigenschaften, Beschreibung und Verknüpfungen samt deren Angaben. So ist es gebaut (AP12): T8 vergleicht nach dem Neustart, was auf der Platte steht, und prüft im Fenster selbst die Tabellen-Ansicht und die gezogenen Kästen; dass der Dienst das Ganze wieder lädt, belegt T6.

Was der Vergleich umfasst, weil v0.1a nicht alles über die Oberfläche anlegen kann:

| Teil des Beispielprojekts | Über die Oberfläche (T8) | Über das Protokoll (T6) |
| --- | --- | --- |
| Elemente, Funktionen, Schnittstellen, Anforderungen, Notizen und alle Verknüpfungen | angelegt und verglichen | angelegt und verglichen |
| Varianten und Varianten-Vermerke (Bedienung erst ab v0.4) | nicht angelegt, nicht verglichen | mit den allgemeinen Befehlen angelegt und verglichen |
| Dateien, Verweise und ihre Verknüpfungen (ab v0.1b) | ab AP7 und AP8 über die Oberfläche angelegt und verglichen | ab AP6a über `files.*` und `artifact.addReference` angelegt und verglichen, mit dem Ersatz für die Platte. Die allgemeinen Befehle legen kein Artefakt an. Das Beispielprojekt bekommt seine Dateien deshalb erst mit AP6a; bis dahin hat es 60 Objekte in Formatversion 2. Der Vergleich über die Oberfläche (T8) lässt Dateien, Verweise und ihre Verknüpfungen aus, bis AP7 und AP8 sie anlegen können |
| Lage der Knoten in der Graph-Ansicht | Das Skript zieht einige Knoten an feste Stellen und prüft nach dem Neustart genau diese Werte. Die Werte der Probedaten werden nicht verglichen | mit `view.setNodes` gesetzt und verglichen |
| Tabellen-Ansicht (Spalten, Sortierung, Filter, Gruppierung) | angelegt und verglichen. Ausnahme: Die Oberfläche sortiert nach einem Feld (`docs/design.md`, 10.3); die Ansicht des Beispielprojekts sortiert nach zwei. T8 legt eine Sortierung nach einem Feld an und vergleicht alles andere streng | angelegt und verglichen, auch die Sortierung nach zwei Feldern |
5. Die Dateien auf der Platte werden gelesen und sofort wieder geschrieben: bytegleich.

Derselbe Ablauf läuft ein zweites Mal ohne Fenster über das Protokoll (T6). Schlägt nur T8 fehl, liegt der Fehler in der Oberfläche.

**Für v0.1b** lautet „Fertig, wenn“: Eine im Dateimanager umbenannte CAD-Datei behält ihre Verknüpfungen. Der Ablauf von v0.1a bleibt; dazu kommt (festgelegt am 28.12.2026):

1. Die gebaute Anwendung öffnet das Beispielprojekt. Das Skript nimmt über das Fenster eine Datei und einen Ordner auf (der Dialog des Systems ist durch einen Ersatz vertreten, der feste Pfade liefert), verknüpft eine CAD-Datei mit einem Element und legt einen Verweis an.
2. Das Skript benennt die CAD-Datei auf der Platte um, außerhalb der Anwendung, während sie läuft. Im Fenster steht der neue Name, die Verknüpfung hängt noch am Element.
3. Die Anwendung wird beendet. Das Skript benennt die Datei noch einmal um und verschiebt sie in einen anderen Ordner. Nach dem Neustart steht der neue Ort im Fenster, und die Verknüpfung hängt noch daran. Das ist das Kriterium der Stufe, einmal im Betrieb und einmal über einen Neustart.
4. Das Skript ändert den Inhalt einer Datei, legt eine Datei daneben, die als Kandidatin gilt, löscht eine dritte und prüft: Größe nachgetragen, Rückfrage beantwortbar, „Missing“ und der Befund in der Prüfleiste.
5. Umbenennen, Verschieben und Löschen in der Anwendung; der Papierkorb ist durch einen Ersatz vertreten und enthält danach die Datei. Vorschau für Bild, PDF und Text ist zu sehen.
6. Beenden, neu starten, vergleichen: das Modell mit dem erwarteten Stand, die Dateien auf der Platte mit dem Modell. Lesen und wieder Schreiben der Datendateien: bytegleich.

Derselbe Ablauf ohne Fenster läuft über das Protokoll (T6), dort mit dem Ersatz für die Platte und zusätzlich einmal mit `artifacts` auf echter Platte.

## 6. Zeitgrenzen (T10)

Gemessen am großen Projekt. Die Werte waren Vorschläge der Architektur-Sitzung; mit den Messungen von AP12 am 23.12.2026 auf Linux, Mac und Windows (`docs/plan/v0.1a/zeitgrenzen.md`) sind acht bestätigt und zwei begründet geändert (unter der Tabelle). Jede Grenze gilt für den Median mehrerer Messungen ohne Nebenlast, wo nichts anderes dabeisteht.

| Messung | Grenze |
| --- | --- |
| Projekt mit 5.000 Objekten und 15.000 Verknüpfungen laden, bis das Modell bereitsteht | 1 s |
| Einen Befehl ausführen, einschließlich Prüfung des Ergebnisses | 10 ms; an einer großen Ansicht 15 ms je 1.000 gespeicherte Lagen, mindestens aber 10 ms (also mehr als 10 ms erst ab 667 Lagen) |
| Betroffene Dateien nach einem Befehl schreiben | 100 ms; unter Windows 200 ms |
| Abzug des ganzen Modells an die Oberfläche übertragen | 300 ms |
| Suche über alle Objekte | 50 ms |
| Blättern durch eine Tabelle mit 5.000 Zeilen | Median höchstens 20 ms je Bild, 95 % der Bilder unter 50 ms |
| Systemgraph mit 500 sichtbaren Kästen: Verschieben, Zoomen, Ziehen eines Kastens und eines Subsystems | Median höchstens 33,4 ms je Bild, 95 % der Bilder höchstens 50,5 ms |
| Systemgraph mit 150 sichtbaren Kästen, auch wenn das Projekt 5.000 Elemente hat und der Rest zugeklappt ist | Median höchstens 20 ms je Bild |
| Systemgraph, erste Darstellung bei 500 sichtbaren Kästen | 1,5 s |
| Automatische Anordnung von 500 sichtbaren Kästen, im Arbeiter | 2 s; das Fenster bleibt dabei bedienbar |

**Zeitgrenzen für Dateien (v0.1b, festgelegt am 28.12.2026).** Vorschläge wie die übrigen in Stufe 0; die Messungen von AP4b, AP5a, AP6a und AP9 auf Linux, Mac und Windows bestätigen oder ändern sie, mit Begründung.

| Messung | Grenze | Woher |
| --- | --- | --- |
| Abgleich beim Öffnen bei 2.000 Dateien, wenn sich nichts geändert hat: vom Start bis der Dateizustand feststeht | 1 s | Versuch 3 |
| Eine Datei wird außerhalb umbenannt, während die Anwendung läuft: bis der neue Pfad im Modell steht, gemessen ab dem Zeitpunkt, an dem die Datei „fertig“ ist | 1 s | 150 ms Wartezeit nach dem letzten Hinweis, dann Lesen und Vergleichen |
| `projects.open` mit 2.000 Dateien | wie ohne Dateien: Der Abgleich hält das Öffnen nicht auf | `06-speicher.md`, Abschnitt 8 |
| Der Abgleich als reine Funktion bei 2.000 Artefakten und 2.000 Dateien | 50 ms | damit er nach jedem Hinweis laufen kann |
| Der Abgleich als reine Funktion, zwei seltene Grenzfälle mit vielen Rückfragen auf einmal: 500 gespeicherte und 500 neue Dateien gleicher Endung; 2.000 gespeicherte und 2.000 neue | 100 ms; 400 ms | Festgelegt am 01.01.2027 (AP4b, L-91) aus den Messungen bei GitHub: mindestens das Doppelte des langsamsten Medians, den ein System gezeigt hat, aufgerundet auf volle hundert Millisekunden (Mac: 48,6 ms und 165,9 ms, das Doppelte ist 97,2 und 331,8; Linux 20,6 bis 27,3 und 77,5 bis 105,2; Windows 30,3 bis 34,9 und 113,7 bis 128,2). Die zweite Zeile fängt den Rückfall auf die Zeit vor der Verbesserung (rund 2 s); die erste sagt, dass der alltägliche Umfang schnell bleibt. Gegengelesen: `docs/plan/v0.1b/ap04b-grenzen.md`. Nach AP5a noch einmal gegen dieselbe Regel halten (bisher nur zwei Läufe am Mac) |
| Ordnerbaum und Tabelle mit 2.000 Dateien blättern | wie die Tabelle mit 5.000 Zeilen | dieselben Bausteine |
| Systemgraph mit eingeschalteter Ebene „Files“ | die Grenzen des Graphen gelten unverändert | AP8, Abnahmepunkt 4 |
| Erste Seite eines PDF mit 2 MB und ein Bild mit 5 MB: bis die Vorschau steht | 1 s | Vorschlag; gemessen mit AP8 |

Hashen hat keine Grenze je Datei: Es hängt an der Größe und läuft neben der Bedienung. Gemessen und im Bericht genannt wird der Durchsatz.

**Geändert mit den Messungen von AP12** (Entscheidungen der leitenden Sitzung vom 23.12.2026, L-49 und L-50):

- **Ein Befehl an einer sehr großen Ansicht.** Alle Lagen einer Graph-Ansicht stehen in einer Zeile; ein Befehl an dieser Ansicht bringt die ganze Zeile neu in die Schreibweise, prüft und vergleicht sie, die Zeit wächst mit der Zahl der Lagen. Gemessen bei 3.398 gespeicherten Lagen: 20,5 ms (Linux), 23,7 ms (Mac), 30,9 ms (Windows); andere Befehle im selben Projekt rund 1 ms. Die Zeit wächst gleichmäßig mit der Zahl der Lagen (gemessen 6 bis 10 ms je 1.000 Lagen). Die Grenze ist deshalb 15 ms je 1.000 gespeicherte Lagen der Ansicht, mindestens aber 10 ms: Bis 666 Lagen gelten die 10 ms (der Graph ist für 500 sichtbare Kästen gebaut), bei 3.398 Lagen 51 ms (L-53 vom 23.12.2026). Der Test in `apps/desktop/e2e/time-limits.ts` rechnet seit AP1 von v0.1b genau so; davor rechnete er zwischen 501 und 666 Lagen strenger (ohne die Untergrenze). Der größte bei GitHub gemessene Wert war 9,1 ms je 1.000 Lagen (Windows). Diese Zeile wurde am 23.12.2026 dreimal gefasst, jedes Mal nach einem roten Test, und steht deshalb hier offen: zuerst „bis 1.000 Lagen 10 ms, darüber 50 ms“ (L-49; bei genau 1.000 Lagen blieb zu wenig Abstand: 5,9 bis 6,8 ms bei GitHub, 10,3 ms auf dem langsameren Rechner der Sitzung), dann „20 ms je 1.000 Lagen“ (L-52; nach dem Urteil des Prüf-Agenten großzügiger als nötig, weil eine Verschlechterung auf das Doppelte nicht mehr aufgefallen wäre), jetzt 15 ms. Der Nutzer merkt davon nichts: Der Befehl läuft einmal beim Loslassen eines Kastens, nicht während des Ziehens. Nachbessern hieße, eine Zeile nur in ihren geänderten Teilen zu prüfen; das greift in den Kern ein und ist vorgemerkt für den Fall, dass ein echtes Projekt so groß wird.
- **Schreiben unter Windows.** Das Schreiben ist gegen Stromausfall gesichert (`06-speicher.md`, Abschnitt 4); jeder dieser Schritte dauert unter Windows länger, und die Werte schwanken je Rechner (Mediane 76 bis 145 ms, größter Einzelwert 153 ms; Linux 42 bis 69, Mac 53). Unter Windows gilt deshalb 200 ms. Geschrieben wird im Hintergrund; die Bedienung wartet nicht darauf. Für v0.1b vorgemerkt war: die neuen Dateien eines Schreibvorgangs gleichzeitig statt nacheinander auf die Platte zwingen, ohne einen der Schritte wegzulassen. **Gebaut und gemessen mit AP5b am 01.01.2027** (Lauf bei GitHub auf `4f58e89`; drei Dateien schreiben, beide Arten auf demselben Rechner): Windows 85 ms zugleich gegen 79 ms nacheinander, Mac 27 gegen 30 ms, Linux 34 gegen 29 ms. Schreiben im großen Projekt danach: Windows im Median 115 bis 125 ms, Mac 40,6 ms, Linux 54,2 ms. Unter Windows bringt das gleichzeitige Zwingen also nichts Messbares, und 100 ms hält Windows nicht: **Es bleibt bei 200 ms unter Windows.** Das gleichzeitige Zwingen bleibt im Code (geprüft, kein Schritt entfällt, auf dem Mac rund 3 ms schneller).
- **Abzug an die Oberfläche.** Die 300 ms gelten für den Median. Ein einzelner Abzug kann länger dauern, nicht nur der erste (gemessen einzelne Werte von 304 bis 424 ms unter Windows und von 460 und 531 ms am Mac, bei Medianen von 62 bis 93 ms); alle Werte werden mitgemessen und ausgegeben.
- **150 sichtbare Kästen:** Das Messprojekt zeigt 141 Kästen; die Grenze gilt dafür.

**Wo die Grenzen geprüft werden** (L-52 vom 23.12.2026): Die Grenzen dieser Tabelle gelten für die drei Rechner, auf denen gemessen wird: die Läufe bei GitHub auf Linux, Mac und Windows. Dort lässt eine gerissene Grenze den Lauf scheitern. Auf jedem anderen Rechner, auch auf dem Rechner einer Sitzung, eicht sich der Test seit AP1 von v0.1b selbst (`apps/desktop/e2e/computer-speed.ts`, `time-limits.ts`): Im selben Lauf, dicht an jeder Messung, misst er eine feste Vergleichsarbeit, die nichts mit der Anwendung zu tun hat. Für jede Zeile der Tabelle, auch für die Bildzeiten, gilt dort die Grenze mal dem Faktor, um den die Vergleichsarbeit gerade langsamer ist als üblich, und nie weniger als die Grenze selbst. Braucht die Vergleichsarbeit mehr als das Vierfachen des Üblichen, scheitert der Test mit dem Satz, dass der Rechner überlastet ist; das sagt nichts über die Anwendung. Über der so gerechneten Grenze scheitert der Test auf jedem Rechner.

**Die Vergleichsarbeit** (AP1 von v0.1b): vier feste Arbeiten. Rechnen (Zeilen erzeugen, ordnen, in die Schreibweise und zurück) und Schreiben (dasselbe, dann Prüfsumme, schreiben, auf die Platte zwingen, umbenennen) laufen in einem eigenen Prozess; Rechnen in einem Fenster und Zeichnen (2.500 Kästen und Linien, gemessen wird das Mittel der Bildabstände) in einem eigenen Fenster. Nichts davon läuft im Prozess oder im Fenster der Anwendung: Sonst würde alles, was die Anwendung dauernd beschäftigt, auch den Vergleich bremsen und die Grenze unbemerkt anheben. Das Fenster des Vergleichs ist nur zu sehen, während darin gezeichnet wird, nie während einer Messung; bei GitHub entsteht es für Graph und Tabelle erst, wenn alles gemessen ist (für die Zeile „Modell ins Fenster“ ist es da, aber versteckt). Die üblichen Werte stehen in `computer-speed.ts` (`usual`: Rechnen 18 ms, in einem Fenster 13,5 ms, Schreiben 48 ms, Zeichnen 29 ms); sie liegen in der Mitte dessen, was die Linux-Rechner bei GitHub brauchen (L-72). Der Test druckt, was er misst, bei jedem Lauf, auch bei GitHub, als Zeilen `[computer]`: So zeigt jeder Lauf, ob die üblichen Werte noch stimmen. Die Linux-Rechner bei GitHub streuen selbst (am 31.12.2026 beim Zeichnen zwischen 25 und 43 ms). Wer eine Vergleichsarbeit ändert, misst ihren üblichen Wert neu. Ein neuer Messtest nimmt `limitHere` und `speedOf`, vergleicht mit `startComparison()` (Rechnen, Schreiben) oder `compareDrawing(app)` (Zeichnen) und schließt beide vor der Anwendung.

**Was die Eichung nicht leistet:** Unter Last wird der Test gröber, weil er dann mehr erlaubt. Kleine Verschlechterungen zeigt nur ein ruhiger Rechner oder GitHub. Befehle unter rund 4 ms werden unter Last kaum langsamer, die Vergleichsarbeit schon; dort erlaubt die Eichung mehr als nötig. Belegt die Anwendung selbst alle Kerne, sieht das für den Vergleich aus wie fremde Last; das fängt nur GitHub. Überlastet ist zwischen dem Drei- und dem Vierfachen nur für Rechnen und Schreiben gemessen, nicht fürs Zeichnen.

**Bekannt und hingenommen** (L-72 vom 31.12.2026): Bildzeiten fallen auf Vielfache von 16,7 ms, das Erlaubte nicht. Neben vier rechnenden Prozessen scheiterte deshalb in 14 Läufen einer an einer Bildgrenze, um ein Bild (83,3 ms bei erlaubten 78,7). Das Erlaubte wird nicht aufgerundet: Sonst bekäme schon ein um 1 % langsamerer Rechner ein ganzes Bild mehr. Scheitert ein Lauf unter Last so, wird er wiederholt, wenn der Rechner ruhiger ist; beide Läufe stehen dann mit ihren Werten in `messwerte.md`. Kein üblicher Wert und keine Grenze wird deshalb geändert.

**Bis zum Ende von v0.1a galt** (L-52, L-53): Auf anderen Rechnern scheiterten die Zeilen des Dienstes erst über dem Doppelten der Grenze, und die Tests der Bildzeiten scheiterten überall an der festen Grenze; sie brauchten einen ruhigen Rechner. Der Rechner der Sitzung war am 23.12.2026 nach einem Neustart rund anderthalbmal so langsam wie davor (Schreiben 99 bis 104 ms statt 65 ms), und das sagt nichts über die Anwendung.

**Ausnahme für beschädigte Projekte** (festgelegt am 22.12.2026 nach AP6b): Die Grenze von 10 ms je Befehl gilt für Projekte ohne beiseitegelegte Zeilen. Hat ein Projekt beiseitegelegte Zeilen, liest der Dienst nach jedem Befehl zurück (`01-datenschema.md`, Abschnitt 3); im großen Projekt dauert ein Befehl dann 240 bis 650 ms (gemessen in AP6b). Das wird für v0.1a hingenommen, weil es nur große, schon beschädigte Projekte trifft. Eine Abkürzung über die berührten Kennungen hat die Prüfung als nicht sicher gezeigt; eine sichere Lösung braucht eine Funktion im Kern und ist für später vorgemerkt.

Die Werte für den Systemgraph stammen aus dem Versuch 1 (`docs/spikes/01-graph-editor.md`). Drei Hinweise dazu:

- Die Rechner von GitHub haben keine Grafikkarte. Die Grenzen für die Bildzeit werden auf Linux, Windows und dem Mac mit Apple-Chip geprüft. Auf einem Intel-Mac wird nicht gemessen: Der Nutzer hat einen Mac mit Apple-Chip (M3), und der Intel-Mac von GitHub zeigt ohnehin nur rund 30 Bilder je Sekunde.
- Bildzeiten fallen auf Vielfache von 16,7 ms. Eine Grenze von 20 ms heißt: Im Normalfall fällt kein Bild aus. 33,4 ms heißt: Höchstens jedes zweite fällt aus.
- Die Grenze für 150 Kästen im großen Projekt gilt mit der Regel für Linien an zugeklappten Subsystemen (`01-datenschema.md`, Abschnitt 7.6). Ohne die Regel hat der Versuch sie verfehlt (bis 33 ms beim Zoomen, 1.563 Linien), mit ihr gehalten (17 ms, 391 Linien). Das Messprogramm des Versuchs (`docs/spikes/code/graph/bench/`) ist die Vorlage für diesen Test.

## 7. Wo die Tests laufen

Entscheidung des Nutzers (Freigabe, Punkt 10, Möglichkeit C, und Fragen F1 und F2): Das Repository bleibt privat. Der Mac ist der wichtigste Rechner des Nutzers; er hat einen Apple-Chip (M3), Läufe auf macOS nutzen deshalb Rechner mit Apple-Chip. Kosten über dem Freibetrag sind in Ordnung. Ein Zahlungsmittel ist bei GitHub noch nicht hinterlegt; der Nutzer hinterlegt es, sobald es nötig wird. Bis dahin halten die Läufe an, wenn der Freibetrag verbraucht ist.

| Ort | Was | Wann |
| --- | --- | --- |
| Arbeitsverzeichnis des Agenten (Linux) | `pnpm check` und `pnpm test`: T1 bis T7, T9 | vor jedem Hochladen |
| GitHub, Linux | dasselbe, dazu T8 und T10 | bei jedem Hochladen in einen Arbeitszweig, zu dem ein Pull Request in den Zweig der Stufe offen ist. Ohne Pull Request startet nichts; so kostet das Sichern des Zwischenstands nichts |
| GitHub, macOS | T1 bis T10 | vor jedem Zusammenführen in den Zweig der Stufe, auf genau dem Stand, der zusammengeführt wird: Die leitende Sitzung setzt am Pull Request das Etikett `voll`. Früher im Arbeitszweig, wenn ein Arbeitspaket etwas berührt, das sich auf dem Mac anders verhält |
| GitHub, Windows | T1 bis T10 | wie macOS |
| GitHub, Mac und Windows | Bau der Testversion (`test-build.yml`; er misst nichts) | vor jeder Testversion, und immer wenn der Nutzer eine Testversion verlangt |

Regeln für den Verbrauch:

1. **Der Mac geht vor.** Muss gespart werden, entfällt zuerst ein Lauf auf Windows oder Linux, nie der Mac-Lauf beim Zusammenführen.
2. Jeder Auftrag hat eine Zeitgrenze (`timeout-minutes`): **90 Minuten seit dem 01.01.2027** (AP1b von v0.1b), davor 40 Minuten seit dem 22.12.2026, vorher 20. Grund der Änderung vom 01.01.2027: Mit jedem Paket kommen Tests dazu; der Auftrag mit dem Etikett `voll` brauchte auf dem Mac 24 bis 34 Minuten und unter Windows 20 bis 33, und acht Pakete mit Tests standen noch aus. Die Grenze soll mindestens das Doppelte des längsten gemessenen Auftrags sein. **Anlass zum Nachlesen:** Läuft ein Auftrag länger als 45 Minuten, gilt das nicht mehr; dann wird die Grenze mit Messwerten neu gefasst, von einem Prüf-Agenten gegengelesen, oder der Lauf wird geteilt. Ebenso hat der Test, der `pnpm check` ganz auf einer Kopie fährt (`tools/checks/check.test.ts`), eine eigene Frist von 600 s (vorher 180 s; auf dem Mac bei GitHub gemessen 88 bis 207 s, im Gleichschritt mit der Dauer von `pnpm test`, also mit dem Tempo des Rechners); sie meldet einen zu langen Lauf erst nach dessen Ende, beendet ihn aber nicht. Rohdaten: `docs/plan/v0.1b/ap01b-messwerte.md`. Seit dem 01.01.2027 (AP1c von v0.1b) läuft die Stilprüfung von `pnpm check` in Teilen zu höchstens 1,2 MB Quelltext, je in einem eigenen Prozess mit 2.048 MB, zwei zugleich und auf einem Rechner mit höchstens 8 GB nacheinander: In einem Prozess brauchte sie über 3 GB, und auf dem Mac-Rechner bei GitHub erlaubt Node rund 2 GB. Geprüft wird dasselbe wie vorher; ein Test hält die Menge der geprüften Dateien fest (`tools/checks/lint-parts.test.ts`). Zur Änderung vom 22.12.2026: Mit den Tests an der gebauten Anwendung (Graph, Tabellen, Projekte, Kürzel) brauchte der Auftrag auf Linux 19:59 Minuten und wurde auf Windows nach 20 Minuten abgebrochen; die Tests sind nicht langsamer geworden, es sind mehr. Die Grenze bleibt ein Schutz gegen hängende Läufe, kein Maß für die Tests. Ein neuer Lauf bricht den laufenden desselben Pull Requests ab (`concurrency` mit `cancel-in-progress`). Läufe starten am Pull Request (`pull_request`) und beim Hochladen in den Zweig `testversion`, sonst nie.
3. Preise, Stand Dezember 2026: Linux 0,006, Windows 0,010, macOS 0,062 US-Dollar je Minute; 12 US-Dollar im Monat sind frei. Ein Bau der Testversion kostet rund 0,35 US-Dollar.
4. Die leitende Sitzung rechnet nach jedem Zusammenführen aus den Laufzeiten der Aufträge, was die Läufe im laufenden Monat gekostet haben (`tools/dev/ci-cost`), und trägt es in `docs/STATUS.md` ein. Ist der Freibetrag zu drei Vierteln verbraucht (9 US-Dollar), meldet sie es dem Nutzer, damit er das Zahlungsmittel hinterlegen kann, bevor die Läufe anhalten. Die Abrechnung selbst kann eine Sitzung nicht einsehen.
5. Die Ausgabengrenze bei GitHub setzt der Nutzer (`docs/testversionen.md`, Abschnitt 6). Keine Sitzung verlässt sich darauf, dass sie gesetzt ist: Regel 2 gilt immer.
6. Entscheidung des Nutzers vom 21.12.2026 (Nr. 72): Solange das Vorhaben für Fremde nicht interessant ist, darf das Repository öffentlich sein. Dann kosten die Läufe bei GitHub nichts. Stellt der Nutzer es wieder auf privat, gilt wieder, was hier für das private Repository steht (Freibetrag, Zahlungsmittel, Ausgabengrenze). Die Zeitgrenzen der Läufe und alle Regeln zum Sparen bleiben in beiden Fällen. Weil ein öffentliches Repository jeder lesen kann, gilt dann besonders: keine Zugangsdaten, Schlüssel oder persönlichen Angaben ins Repository (`CLAUDE.md`, Abschnitt 9), und Läufe für Pull Requests von Fremden starten nur nach Freigabe durch den Nutzer (Einstellung bei GitHub: Actions, „Require approval for all external contributors“). Zuvor galt (Freigabe, Punkt 10): privat. Das Wegwerf-Repository der Stufe 0 wird nicht mehr gebraucht.

Was die Tests im Monat kosten, ist erst mit v0.1a messbar. Die Schätzung der Architektur-Sitzung: In einem Monat mit viel Bauarbeit zwischen nichts und rund 15 US-Dollar über dem Freibetrag. Zahlen zum Bau der Testversion stehen in `docs/testversionen.md`. Schätzung der Vorbereitung der Entwicklung vom 21.12.2026 für die ganze Stufe v0.1a: 15 bis 30 US-Dollar, gerechnet aus den Minutenpreisen und angenommenen Laufzeiten (`docs/arbeitsweise/README.md`, Abschnitt 7.7). Gemessen wird ab AP1.

## 8. Regeln

1. Ein Arbeitspaket ist erst fertig, wenn seine Tests bestehen, `pnpm check` sauber ist und ein Prüf-Agent, nie der Autor, den Code gegen `docs/architecture/` gelesen hat.
2. Jede Fehlerbehebung beginnt mit einem Test, der den Fehler zeigt.
3. Kein Test hängt von der Uhr, vom Zufall ohne festen Startwert, vom Netz oder von der Reihenfolge anderer Tests ab.
4. Jeder Befehl, jede Regel, jede Abfrage und jede Migration hat eigene Tests. Das wird bei der Gegenprüfung kontrolliert, nicht über eine Prozentzahl.
5. Tests schreiben nie in das echte Datenverzeichnis der Anwendung. Sie nutzen ein eigenes temporäres Verzeichnis.
6. Ein Test, der nur auf einem Betriebssystem fehlschlägt, wird nicht abgeschaltet, sondern behoben oder mit Begründung in `docs/STATUS.md` als offener Punkt geführt.
7. Nach jedem Zusammenführen läuft die gesamte Testreihe.
8. Jeder Eigenschaftstest wartet auf sein Ergebnis (`await fc.assert(…)`). In fast-check 5 liefert `fc.assert` ein Versprechen; ohne das Warten meldet der Testläufer „bestanden“, obwohl die Eigenschaft verletzt ist. Das ist im Versuch 2 wirklich passiert. Ein eigener Test mit einer absichtlich verletzten Eigenschaft belegt dauerhaft, dass ein Verstoß den Lauf scheitern lässt.
