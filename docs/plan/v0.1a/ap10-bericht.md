# Bericht AP10 Systemgraph

| | |
| --- | --- |
| Zweig | `ap/v0.1a/10-systemgraph` |
| Geprüfter Commit | noch offen |
| Basis | `stufe-v0.1a` bei `315f242` |
| Runde | 0 |
| Modell | Claude Opus 5.6 (`claude-opus-5-6`); Denkstufe laut Auftrag sehr hoch, von mir nicht nachprüfbar |

## 1. Ergebnis

In Arbeit. Der Stand steht in Abschnitt 10.

## 2. Abnahmepunkte

Vor dem Bau eingetragen: mit welchem Test ich den Punkt belegen will.

| Nr. | Punkt, in Stichworten | Geplanter Test | Stand |
| --- | --- | --- | --- |
| 1 | Aufbau des Beispielprojekts im Graph anlegen und verknüpfen | `packages/ui/src/graph`: ein Test legt den ganzen Aufbau nur über die Gesten der Fläche an und vergleicht mit dem Beispielprojekt; dazu am Schaufenster die Gesten mit echter Maus | offen |
| 2 | Jede Geste ein Befehl und ein Undo-Schritt | je Geste ein Test: genau ein Aufruf `session.execute`, ein Undo stellt den Stand davor her | offen |
| 3 | Lage und „zugeklappt“ nach Neustart | Schaufenster: schließen und wieder öffnen gegen den Ersatz-Dienst; echter Neustart mit AP6b | offen |
| 4 | Zielwerte aus Versuch 1 | `apps/desktop/e2e/graph-speed.test.ts` mit dem großen Projekt | offen |
| 5 | Keine Linie an einem unsichtbaren Kasten, gehobene Linie mit Anzahl und Liste | Eigenschaftstest der Ableitung; Schaufenster: Klick auf die Linie | offen |
| 6 | Änderungen aus Tabelle und Inspector sofort im Graph und umgekehrt | Test mit dem Ersatz-Dienst: Befehl von außen erscheint im Graph, Geste erscheint in der Kopie | offen |
| 7 | Fenster bedienbar während der Anordnung | Messtest: Bildzeiten, während der Arbeiter rechnet | offen |
| 8 | Vorschau beim Löschen nennt die Schnittstellen, ein Undo holt alles zurück | `packages/ui/src/delete`: Zahlen des Mainboards, danach Undo | offen |
| G9 | Bilder in Hell und Dunkel, Maße gegen die benannten Werte | Schaufenster `graph.test.ts` | offen |
| G10 | Ableitung als reine Funktion | `packages/ui/src/graph/derive*.test.ts`, Eigenschaftstest mit fast-check | offen |
| G11 | Jede Geste per Tastatur, Fokus sichtbar | Test je Geste mit der Tastatur; Fokusring am Schaufenster | offen |
| G12 | „Delete“ ohne Graph im Bild | `packages/ui/src/delete`: Auswahl gesetzt, keine Graph-Ansicht offen | offen |
| G13 | Kein Verstoß gegen die Inhaltsrichtlinie, kein Fehler, auch mit Arbeiter | `showcase.complaints` am Ende jedes Tests am Schaufenster | offen |

## 3. Prüfbefehle

Noch offen.

## 4. Was gebaut wurde

Noch offen.

## 5. Entscheidungen

Noch offen.

## 6. Abweichungen von docs/architecture/

Bisher keine.

## 7. Neue Abhängigkeiten

Noch offen.

## 8. Nicht geprüft

Noch offen.

## 9. Für die Nachbarn

Noch offen.

## 10. Stand

- 22.12., 07:20 Zweig angelegt, Bericht begonnen, Pflichtstellen gelesen. Als Nächstes: die Ableitung der Knoten und Linien.
