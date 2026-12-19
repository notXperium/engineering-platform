# Teststrategie

Stand: Entwurf der Architektur-Sitzung (Stufe 0).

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
| T8 | Ganze Anwendung | Playwright mit Electron | Der Abnahme-Ablauf der Stufe an der gebauten Anwendung, siehe Abschnitt 5 | vor jedem Zusammenführen in den Zweig der Stufe |
| T9 | Architektur | dependency-cruiser, Vitest | Importgrenzen. Kein doppelter Typ. Jeder Typ, jedes Feld, jeder Auswahlwert, jeder Befehl hat einen Text | bei jedem Lauf |
| T10 | Zeitgrenzen | Vitest, Playwright | Messwerte gegen feste Grenzen, siehe Abschnitt 6 | vor jeder Testversion, auf allen drei Systemen |
| T11 | Abnahme durch den Nutzer | Prüfliste | „Fertig, wenn“ der Stufe und alle wichtigen Funktionen, Schritt für Schritt | am Ende jeder Stufe |

Playwright nennt seine Electron-Unterstützung „experimentell“. T8 bleibt deshalb schmal: wenige, lange Abläufe statt vieler kleiner. Die Breite liegt in T1 bis T7.

## 3. Gesetze für die Eigenschaftstests

Diese Gesetze gelten für zufällig erzeugte Modelle und zufällige Folgen von Befehlen. Der Zufall hat einen festen Startwert; ein Fehlschlag lässt sich wiederholen.

| Gesetz | Ab |
| --- | --- |
| Schreiben und wieder Lesen ergibt dasselbe Modell | v0.1a |
| Lesen und wieder Schreiben einer streng geschriebenen Datei ergibt dieselben Bytes | v0.1a |
| Die Reihenfolge der Zeilen und Felder in der Eingabe ändert die geschriebenen Bytes nicht | v0.1a |
| Befehl, dann Undo ergibt bytegleich den Ausgangszustand. Undo, dann Redo ergibt den Zustand nach dem Befehl | v0.1a |
| Nach jeder Folge gültiger Befehle ist das Modell gültig: Schema eingehalten, keine Verknüpfung ins Leere, kein Kreis in `contains`, höchstens ein übergeordnetes Element, Kürzel eindeutig | v0.1a |
| Ein abgelehnter Befehl ändert nichts | v0.1a |
| Die Kopie der Oberfläche, aus Änderungssätzen nachgeführt, gleicht einem frischen Abzug | v0.1a |
| Zusammenführen: ändert nur eine Seite, gewinnt diese Seite. Ändern beide dasselbe gleich, bleibt es so. Nicht überlappende Änderungen gehen nie verloren. Das Ergebnis hängt nicht davon ab, welcher Rechner zusammenführt | v0.1c |
| Wiedererkennung von Dateien: nie eine falsche automatische Zuordnung | v0.1b |

## 4. Probedaten

| Probe | Ort | Zweck |
| --- | --- | --- |
| Beispielprojekt Tangara | `docs/handmodell/projekt/` | Maßstab für T3, T6, T8 und die Abnahme. Wird mit jeder Stufe um deren Typen erweitert |
| Großes Projekt | zur Laufzeit erzeugt, fester Startwert: 5.000 Objekte, 15.000 Verknüpfungen | T10 |
| Kaputte Projekte | `packages/testing/fixtures/broken/` | Beschädigte Zeile, doppelte Kennung, Verknüpfung ins Leere, neuere Formatversion, halb geschriebene Datei |
| Migrationen | `packages/testing/fixtures/migrations/<von>-<nach>/` | Dateien vorher und nachher |

Das Werkzeug `tools/handmodell-check` prüft das Beispielprojekt schon in Stufe 0. In v0.1a übernehmen die Tests des Kerns diese Aufgabe; das Werkzeug bleibt als unabhängige Gegenprobe, bis der Kern dieselben Fälle abdeckt.

## 5. Der Abnahme-Ablauf als Test (T8)

Für v0.1a lautet „Fertig, wenn“: Die Struktur des Beispielprojekts lässt sich vollständig anlegen und verknüpfen und lädt nach einem Neustart unverändert.

Der Test dazu:

1. Die gebaute Anwendung startet mit leerem Datenverzeichnis.
2. Ein Skript legt über die Oberfläche das Beispielprojekt an: Projekt, Elemente im Graph und in der Tabelle, Funktionen, Schnittstellen mit ihren Enden, Anforderungen, Notizen, Verknüpfungen. Es nutzt dabei jede Eingabeart mindestens einmal: Graph, Tabelle, Inspector, Befehlspalette, Tastatur.
3. Die Anwendung wird beendet und neu gestartet.
4. Das Modell wird mit dem Beispielprojekt verglichen. Kennungen und Zeitpunkte unterscheiden sich naturgemäß; verglichen wird nach Kürzel, Titel, Eigenschaften und Verknüpfungen.
5. Die Dateien auf der Platte werden gelesen und sofort wieder geschrieben: bytegleich.

Derselbe Ablauf läuft ein zweites Mal ohne Fenster über das Protokoll (T6). Schlägt nur T8 fehl, liegt der Fehler in der Oberfläche.

## 6. Zeitgrenzen (T10)

Vorschläge, gemessen am großen Projekt. Die Werte werden mit den ersten Messungen in v0.1a bestätigt oder begründet geändert.

| Messung | Grenze |
| --- | --- |
| Projekt mit 5.000 Objekten und 15.000 Verknüpfungen laden, bis das Modell bereitsteht | 1 s |
| Einen Befehl ausführen, einschließlich Prüfung des Ergebnisses | 10 ms |
| Betroffene Dateien nach einem Befehl schreiben | 100 ms |
| Abzug des ganzen Modells an die Oberfläche übertragen | 300 ms |
| Suche über alle Objekte | 50 ms |
| Systemgraph | die Werte aus `docs/spikes/` |

## 7. Wo die Tests laufen

| Ort | Was | Wann |
| --- | --- | --- |
| Arbeitsverzeichnis des Agenten (Linux) | `pnpm check` und `pnpm test`: T1 bis T7, T9 | vor jedem Hochladen |
| GitHub, Linux | dasselbe, dazu T8 | bei jedem Hochladen in einen Arbeitszweig |
| GitHub, Windows | T1 bis T9 | bei jedem Zusammenführen in den Zweig der Stufe |
| GitHub, macOS | T1 bis T9 | bei jedem Zusammenführen in den Zweig der Stufe |
| GitHub, alle drei | T10 und Bau der Testversion | vor jeder Testversion |

Im privaten Repository sind die Läufe bei GitHub begrenzt, und Mac-Minuten sind etwa zehnmal so teuer wie Linux-Minuten. Die Aufteilung oben hält den Verbrauch klein. Zahlen und Wahlmöglichkeiten stehen in `docs/testversionen.md` und `docs/freigabe.md`.

## 8. Regeln

1. Ein Arbeitspaket ist erst fertig, wenn seine Tests bestehen, `pnpm check` sauber ist und ein Prüf-Agent, nie der Autor, den Code gegen `docs/architecture/` gelesen hat.
2. Jede Fehlerbehebung beginnt mit einem Test, der den Fehler zeigt.
3. Kein Test hängt von der Uhr, vom Zufall ohne festen Startwert, vom Netz oder von der Reihenfolge anderer Tests ab.
4. Jeder Befehl, jede Regel, jede Abfrage und jede Migration hat eigene Tests. Das wird bei der Gegenprüfung kontrolliert, nicht über eine Prozentzahl.
5. Tests schreiben nie in das echte Datenverzeichnis der Anwendung. Sie nutzen ein eigenes temporäres Verzeichnis.
6. Ein Test, der nur auf einem Betriebssystem fehlschlägt, wird nicht abgeschaltet, sondern behoben oder mit Begründung in `docs/STATUS.md` als offener Punkt geführt.
7. Nach jedem Zusammenführen läuft die gesamte Testreihe.
