# Bericht AP5 Speicher

| | |
| --- | --- |
| Zweig | `ap/v0.1a/05-speicher` |
| Geprüfter Commit | folgt |
| Basis | `stufe-v0.1a` bei `bb56c22` |
| Runde | 0 |
| Modell | Claude Opus 5.6 (`claude-opus-5-6`), Denkstufe laut Auftrag `xhigh` |

## 1. Ergebnis

In Arbeit.

## 2. Abnahmepunkte

Geplanter Beleg je Punkt; wird während der Arbeit durch die wirklichen Namen ersetzt.

| Nr. | Punkt, in Stichworten | Test (Datei und Name) | Stand |
| --- | --- | --- | --- |
| 1 | Speichertests auf Linux, macOS und Windows | der volle Lauf bei GitHub; kein Test wird übersprungen | offen |
| 2 | Abbruch hinterlässt den alten oder den neuen Stand | `store`: Abbruch an jeder Stelle auf echter Platte, auch mit gelöschtem `local/`; dazu ein nachgestellter Stromausfall, der alles verliert, was nicht auf die Platte gezwungen war | offen |
| 3 | Beschädigte Zeile: lädt, Befund, Wortlaut | `store`: alle Proben aus `fixtures/broken/`; eine Zeile mit ungültigen UTF-8-Bytes bleibt Byte für Byte | offen |
| 4 | Neuere Formatversion: nicht öffnen, nichts schreiben | `store`: Vergleich des ganzen Ordners vorher und nachher | offen |
| 5 | Sicherungskopie vor der Migration; Probe-Migration | `store`: Probe-Migration nur im Test, dazu ein Schritt, der scheitert | offen |
| 6 | Dieselbe Vertragstestreihe | `testing`: Reihe gegen den Speicher im Arbeitsspeicher; `store`: gegen den auf der Platte | offen |
| 7 | Umlaute, lange Pfade, CRLF | `store`: Umlaute in beiden Formen, Pfade über 260 Zeichen, CRLF, BOM | offen |
| 8 | Änderung von außen | `store`: Datei ändert sich, die gerade nicht geschrieben wird; gleiche Größe und Änderungszeit | offen |
| 9 | `project.json` fehlt oder ist kein JSON; Wurzelelement beschädigt | Vertragstestreihe und `store` | offen |
| 10 | Tageskopie, 14 Stück; Kopien vor Migrationen bleiben | `store`, mit fester Uhr | offen |
| 11 | Kein zweites Öffnen; Sperre eines beendeten Prozesses | `store`, mit einem wirklich beendeten Prozess und mit nachgestellten Prozessen | offen |
| 12 | Alte Schreibvormerkung trifft spätere `.next`-Dateien | `store` | offen |

## 3. Prüfbefehle

Folgt.

## 4. Was gebaut wurde

Folgt.

## 5. Entscheidungen

Folgt.

## 6. Abweichungen von docs/architecture/

### Vorschlag zum Port `ProjectStore` (wartet auf Antwort der Leitung)

Der Port aus `06-speicher.md`, Abschnitt 7, reicht nicht für das, was `02-befehle.md`, Abschnitt 8, und `06-speicher.md`, Abschnitt 5, vom Dienst verlangen. Vorschlag: Die sieben Funktionen bleiben, mit zwei Genauigkeiten, und sieben Funktionen kommen dazu.

**Genauer gefasst**

| Funktion | Heute in Abschnitt 7 | Vorschlag | Grund |
| --- | --- | --- | --- |
| `create`, `open`, `write`, `checkpoint` | geben das Ergebnis direkt | geben `StoreResult<T>`: `{ ok: true, value }` oder `{ ok: false, problem }`. `problem` hat eine Kennung (`code`) und einen Verweis auf den Text (`message`), nie einen Satz und nie einen Pfad mit dem Namen des Nutzers | Fehler an den Grenzen sind Werte (`04-code-aufbau.md`, Abschnitt 7) |
| `open` | `{ handle, files, findings }` | dazu `graph` und `rootReplacement` aus `readProject` | Der Speicher liest das Projekt ohnehin, um die Befunde zu nennen. Ohne `graph` läse der Dienst es ein zweites Mal (rund 0,2 s beim großen Projekt). `rootReplacement` verlangt der Auftrag |
| `checkpoint` | `reason: string` | `reason: 'migration' \| 'daily' \| 'restore'` | Die Anlässe stehen fest (Abschnitt 6) und werden Teil eines Ordnernamens |

**Neu**

| Funktion | Wozu |
| --- | --- |
| `checkForChanges(handle)` | Prüft alle Dateien auf Änderungen von außen. Abschnitt 5 verlangt das, „wenn das Fenster wieder nach vorn kommt“; bisher gibt es nur den Melder `onExternalChange`, aber nichts, womit der Dienst die Prüfung auslöst |
| `reload(handle)` | Lädt das offene Projekt neu wie beim Öffnen, ohne die Sperre loszulassen (Abschnitt 5). Schließen und Öffnen ließe eine Lücke |
| `restoreBackup(projectId, backupId)` | Aufruf `projects.restoreBackup` |
| `setListed(projectId, listed)` | Aus der Liste nehmen und wieder aufnehmen (`projects.remove` ohne `deleteFiles`) |
| `locate(projectId)` | Nennt den Ordner eines Projekts, das nicht geöffnet ist. Den braucht AP6 für den Papierkorb (`projects.remove` mit `deleteFiles`) |
| `readLocal(handle, name)`, `writeLocal(handle, name, text)` | Einstellungen dieses Rechners in `local/<name>.json`, zurzeit nur `ui` (`local.get`, `local.set`). `host` darf keine Dateien anfassen |

## 7. Neue Abhängigkeiten

Folgt.

## 8. Nicht geprüft

Folgt.

## 9. Für die Nachbarn

Folgt.

## 10. Stand

- 22.12., 00:35 Berichtsdatei angelegt, Vorschlag zum Port gemeldet
