# Technische Versuche der Stufe 0

Stand: 20.12.2026. Ergebnis der Architektur-Sitzung, vom Nutzer am selben Tag freigegeben.

Drei Versuche sollten vor dem Bau klären, ob die kritischen Stellen der Technik tragen. Zu jedem Versuch hat die Sitzung eine Messgröße und einen Zielwert vorgeschlagen, auf Linux, Mac und Windows über GitHub gemessen und die Berichte der Agenten selbst nachgeprüft. Dazu kommt ein Probelauf für den Bau der Testversionen.

Die Zielwerte hat der Nutzer am 20.12.2026 bestätigt (`docs/freigabe.md`, Punkt 14).

## Ergebnis auf einen Blick

| Versuch | Frage | Zielwert (Vorschlag) | Ergebnis | Bericht |
| --- | --- | --- | --- | --- |
| 1 Graph-Editor | Ab wie vielen sichtbaren Kästen wird der Systemgraph träge? Geht das Verschachteln sauber? | 500 sichtbare Kästen bei mindestens 30 Bildern je Sekunde; 150 Kästen bei mindestens 50 | **Erreicht mit einer Auflage.** Beide Werte gehalten auf Linux, Windows und Mac mit Apple-Chip. Der Intel-Mac von GitHub ist nicht aussagekräftig. Auflage: Linien an zugeklappten Subsystemen werden auf die gemeinsame Ebene gehoben; ohne das ist ein großes Projekt zu träge | [01-graph-editor.md](01-graph-editor.md) |
| 2 Abgleich mit großen Dateien | Gehen Abgleich, Laden bei Bedarf und Konflikte zuverlässig mit dem mitgelieferten Git? | 16 von 16 Abläufen auf allen Systemen, kein Inhalt verloren, nichts ungefragt geladen; Zusammenführen unter 0,2 s | **Erreicht.** 16 von 16 auf Linux, macOS und Windows. Zusammenführen in rund 0,1 s. Zwei Wege mussten anders gebaut werden als zuerst gedacht | [02-synchronisation.md](02-synchronisation.md) |
| 3 Umbenannte Dateien | Erkennt die Anwendung umbenannte und verschobene Dateien sicher und schnell? | Keine falsche automatische Zuordnung; Abgleich beim Start höchstens 1 s | **Erreicht.** 60 von 60 Fällen auf vier Systemen, Start in 57 ms. Ein seltener Sonderfall ist offen | [03-umbenannte-dateien.md](03-umbenannte-dateien.md) |
| Probelauf Testversion | Lassen sich Testversionen für Mac und Windows ohne bezahlte Signatur bauen und ausliefern? | Fertige Dateien zum Herunterladen für Mac (beide Chips) und Windows | **Erreicht.** Drei Dateien von je rund 120 MB, Bau in 2 bis 4 Minuten. Das Öffnen auf einem echten Gerät kann nur der Nutzer prüfen | [04-testversion-probelauf.md](04-testversion-probelauf.md) |

## Was sich durch die Versuche an der Architektur geändert hat

| Aus Versuch | Änderung | Steht in |
| --- | --- | --- |
| 1 | Linien an zugeklappten Subsystemen werden auf die gemeinsame Ebene gehoben und tragen eine Zahl | `01-datenschema.md`, Abschnitt 7.6; `docs/plan/v0.1a.md`, AP10 |
| 1 | Acht feste Vorgaben für den Bau des Graphen, darunter: Anordnung nur im Hintergrund, vereinfachte Kästen bei kleiner Zoomstufe | `docs/plan/v0.1a.md`, AP10 |
| 1 | Zeitgrenzen für den Graph in den automatischen Tests | `05-teststrategie.md`, Abschnitt 6 |
| 2 | Zusammenführen, ohne die Arbeitskopie anzufassen | `06-speicher.md`, Abschnitt 9 |
| 2 | Große Dateien werden über das Auschecken genau eines Pfads geladen | `06-speicher.md`, Abschnitt 9 |
| 2 | Eigene Git-Einstellung der Anwendung; Prüfung der Dateinamen vor dem Sichern | `06-speicher.md`, Abschnitt 9 |
| 2 | Regel für Eigenschaftstests: immer auf das Ergebnis warten | `05-teststrategie.md`, Abschnitt 8 |
| 3 | Automatische Zuordnung nur bei eindeutigem Hash, sonst Rückfrage; die Dateiüberwachung ist nur ein Auslöser | `06-speicher.md`, Abschnitt 8 |
| 3 | Pfade in einheitlicher Unicode-Schreibweise; gleich aussehende Namen werden gemeldet | `06-speicher.md`, Abschnitt 8 |
| Probelauf | Einstellungen und Stolperstellen für den Bau | `docs/testversionen.md` |

## Was offen bleibt

| Punkt | Warum offen | Wann es geklärt wird |
| --- | --- | --- |
| Wie viele Verknüpfungen in einem echten Projekt quer durch das Projekt laufen | Der Messfall ist künstlich (ein Fünftel quer). Davon hängt ab, wie viele Linien im Alltag zu zeichnen sind | Mit echten Projektdaten, frühestens in v0.1a |
| Geschwindigkeit des Graphen auf echten Rechnern | Die Rechner von GitHub haben keine Grafikkarte. Die Werte sind eine untere Schranke | Mit der ersten Testversion auf Mac und PC des Nutzers |
| Graph auf einem Intel-Mac | Der Rechner von GitHub zeigt nur rund 30 Bilder je Sekunde, gleich bei welcher Last | Entfällt: Der Mac des Nutzers hat einen Apple-Chip (M3, Antwort auf Frage F1 in `docs/freigabe.md`) |
| Seltener Sonderfall beim Umbenennen | Vorschlag liegt vor (nachfragen statt annehmen), ist aber nicht gemessen | Abnahmepunkt in v0.1b |
| Dateien im Gigabyte-Bereich beim Abgleich | Bewusst nicht gemessen, um den kostenlosen Speicher bei GitHub zu schonen | v0.1c, mit dem echten Projekt-Repository |
| Absturz mitten im Zusammenführen | Der Schutz folgt aus dem Aufbau, ist aber nicht durch absichtliches Abbrechen geprüft | Abnahmepunkt in v0.1c |
| Öffnen einer unsignierten Testversion | Geht nur an einem echten Mac und PC | Mit der ersten Testversion von v0.1a (Antwort auf Frage F3 in `docs/freigabe.md`) |

## Wie nachgeprüft wurde

Kein Ergebnis wurde aus einem Bericht übernommen, ohne dass die Sitzung es selbst geprüft hat:

- Jeder Lauf bei GitHub wurde über die Schnittstelle von GitHub abgefragt: Zustand je Betriebssystem und Laufzeiten.
- Die Rohdaten der Läufe wurden stichprobenweise gegen die Tabellen der Berichte gehalten.
- Jeder Versuch wurde auf dem Linux-Rechner der Sitzung noch einmal ausgeführt.
- Wo ein Bericht einen Ausweg nur vorschlug, hat die Sitzung ihn nachgemessen: Im Versuch 1 hat sie die Regel für Linien an zugeklappten Subsystemen selbst eingebaut und auf allen vier Systemen gemessen.
- Welche Läufe, Zahlen und Stichproben das waren, steht am Anfang jedes Berichts unter „Selbst nachgeprüft“.

## Code der Versuche

| Ordner | Inhalt | Brauchbar als Ausgangspunkt für |
| --- | --- | --- |
| `code/graph/` | Graph-Fläche mit verschachtelten Kästen, Messprogramm, Rohdaten | AP10 in v0.1a |
| `code/sync/` | Abläufe des Abgleichs, Zusammenführen als reine Funktion mit Tests, Rohdaten | v0.1c |
| `code/rename/` | Abgleich von Dateien als reine Funktion, Messprogramm, Rohdaten | v0.1b |
| `code/testbuild/` | Einstellungen und Ablauf für den Bau der Testversion | AP1 (richtet den Bau ein) und AP12 in v0.1a |

Das ist Versuchscode. Er zeigt, dass ein Weg geht, und er liefert Messwerte. Er wird nicht in die Anwendung kopiert, sondern dort nach `docs/architecture/` neu gebaut und getestet.

Die Versuche liefen im öffentlichen Wegwerf-Repository, weil automatische Läufe dort nichts kosten. Es enthält keine Inhalte des Konzepts und kann nach der Freigabe gelöscht werden.
