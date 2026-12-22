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

### Geschützte Dateien

Erlaubt von der leitenden Sitzung am 22.12.2026 (Etikett `regeln` am Pull Request Nr. 11).

| Datei | Änderung |
| --- | --- |
| `apps/desktop/scripts/third-party-notices.ts` | `textsFromElsewhere`, eine Liste mit einem Eintrag, die nur greift, wenn ein Paket selbst keinen Text mitbringt; die Bezugsquelle für `elkjs`. Ohne Text bricht der Bau weiter ab |
| `apps/desktop/scripts/third-party-notices.test.ts` | drei Tests: die Texte stehen in der Liste; ohne den Eintrag bricht der Bau ab; ein nicht mehr gebrauchter Eintrag lässt den Test scheitern |

    vorher:  Error: react-compiler-runtime has no licence text in …/react-compiler-runtime
    nachher: 101 packages listed in …/dist/THIRD-PARTY-NOTICES.txt

Herkunft von `apps/desktop/resources/licences/react-compiler-runtime.txt`: https://raw.githubusercontent.com/facebook/react/5c15c1cd3442f28044217703b5625f98c40042ee/LICENSE, abgerufen am 22.12.2026. Das ist der Commit, den die npm-Registry für das Paket nennt (`gitHead`). SHA-256 `da6d3703ed11cbe42bd212c725957c98da23cbff1998c05fa4b3d976d1a58e93`; Byte für Byte gleich mit derselben Datei an der Marke `v19.3.1` und mit `LICENSE` aus dem Paket `react` 19.3.1.

Zuerst hatte ich gemeldet, `elkjs` fehle der Text. Das war falsch: Ich hatte nur in seine `package.json` gesehen, nicht in den Ordner. `LICENSE.md` liegt bei.

### Dateien außerhalb der Tabelle

`packages/ui/src/window/app-window.tsx` (erlaubt am 22.12.2026): ein Import und die Zeile, die den immer vorhandenen Baustein neben `<ProjectActions />` einhängt. Noch offen.

## 5. Entscheidungen

Noch offen.

## 6. Abweichungen von docs/architecture/

Bisher keine.

## 7. Neue Abhängigkeiten

Aus Abschnitt 8 des Auftrags: `@xyflow/react` und `elkjs`, beide in `packages/ui`. Alles, was damit in die ausgelieferte Anwendung kommt (gelesen mit `shippedPackages()`):

| Paket | Version | Lizenz |
| --- | --- | --- |
| `@types/d3-color` | 3.1.3 | MIT |
| `@types/d3-drag` | 3.0.7 | MIT |
| `@types/d3-interpolate` | 3.0.4 | MIT |
| `@types/d3-selection` | 3.0.14 | MIT |
| `@types/d3-transition` | 3.0.9 | MIT |
| `@types/d3-zoom` | 3.0.9 | MIT |
| `@xyflow/react` | 13.1.0 | MIT |
| `@xyflow/system` | 1.0.2 | MIT |
| `classcat` | 5.0.5 | MIT |
| `d3-color` | 3.1.1 | ISC |
| `d3-dispatch` | 3.0.2 | ISC |
| `d3-drag` | 3.0.1 | ISC |
| `d3-ease` | 3.0.2 | BSD-3-Clause |
| `d3-interpolate` | 3.0.2 | ISC |
| `d3-selection` | 3.0.1 | ISC |
| `d3-timer` | 3.0.2 | ISC |
| `d3-transition` | 3.0.2 | ISC |
| `d3-zoom` | 3.0.1 | ISC |
| `elkjs` | 0.12.2 | EPL-2.0 OR GPL-3.0-or-later |
| `react-compiler-runtime` | 1.0.0 | MIT |

Die Pakete `@types/…` sind nur Typen; `@xyflow/system` führt sie unter `dependencies`, deshalb stehen sie in der Liste der Lizenzen. Im Programm sind sie nicht enthalten.

## 8. Nicht geprüft

Noch offen.

## 9. Für die Nachbarn

Noch offen.

## 10. Stand

- 22.12., 07:20 Zweig angelegt, Bericht begonnen, Pflichtstellen gelesen. Als Nächstes: die Ableitung der Knoten und Linien.
- 07:40 Ableitung als reine Funktionen mit Tests (`structure.ts`, `placement.ts`, `routes.ts`), Texte, Lizenztext. Als Nächstes: der Editor (Gesten als Befehle) und die Fläche.
