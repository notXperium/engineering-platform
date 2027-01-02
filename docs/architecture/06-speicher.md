# Speicher, Dateien und Abgleich

Stand: Ergebnis der Architektur-Sitzung (Stufe 0), vom Nutzer freigegeben am 20.12.2026. Abschnitt 1 bis 7 sind genau für v0.1a. Abschnitt 8 ist seit dem 28.12.2026 genau für Dateien (v0.1b), Abschnitt 9 der Grundriss für den Abgleich mit GitHub (v0.1c). Die Grundrisse stützen sich auf die Versuche in `docs/spikes/`.

## 1. Wo ein Projekt liegt

Der Nutzer wählt keinen Speicherort. Die Anwendung legt alles in ihr Datenverzeichnis:

| System | Datenverzeichnis |
| --- | --- |
| macOS | `~/Library/Application Support/Platform/` |
| Windows | `%LOCALAPPDATA%\Platform\` |
| Linux | `~/.local/share/Platform/` |

Unter Windows ist es bewusst der lokale Teil, nicht der mitwandernde: Der Pfad ist kürzer, und kein Abgleichdienst des Systems fasst die Dateien an. Ein solcher Dienst verträgt sich nicht mit Git.

```text
<Datenverzeichnis>/
├── projects/
│   └── <kurzname>-<6 Zeichen>/     eine Arbeitskopie je Projekt, Aufbau wie in 01-datenschema.md
├── backups/
│   └── <Projekt-id>/               Sicherungskopien, bis v0.1c
├── cache/                          ab v0.1c: leichte Abzüge für das Portfolio, Vorschauen
├── logs/                           service.log und bis zu vier ältere (04-code-aufbau.md, Abschnitt 8)
├── settings.json                   Einstellungen der Anwendung, ohne Zugangsdaten; schreibt nur der Dienst
└── window.json                     Darstellung und Fenster auf diesem Rechner; schreibt nur der Hauptprozess
```

- `<kurzname>`: der Name des Projekts in Kleinbuchstaben, nur `a–z`, `0–9` und Bindestrich, höchstens 24 Zeichen. `<6 Zeichen>`: das Ende der Projekt-`id`. Der Ordnername ändert sich nie, auch wenn das Projekt umbenannt wird.
- Die Liste der Projekte entsteht, indem die Anwendung `projects/` durchsieht und je Ordner `project.json` liest. Eine eigene Liste gibt es nicht. Ausgenommen sind Projekte, die der Nutzer mit `projects.remove` ohne `deleteFiles` aus der Liste genommen hat (`02-befehle.md`, Abschnitt 8): Ihre Kennungen stehen in `settings.json`, und die Liste lässt sie weg. Je Projekt nennt die Liste außerdem, wann es hier zuletzt geöffnet wurde (aus `local/state.json`), und die Zahl seiner Objekte, je Sicherungskopie ebenfalls die Zahl der Objekte; beide Zahlen werden beim Auflisten gezählt, nicht gespeichert (`02-befehle.md`, Abschnitt 8, „Angaben in `projects.list`“).
- Der Ort ist als Einstellung gedacht: Als Ausweg soll er sich auf einen sichtbaren Ordner legen lassen, ohne dass sich am Code etwas ändert. In v0.1a steht er fest (`packages/store/src/data-folder.ts`); verlegen lässt er sich nur über das Startargument `--user-data-dir` (`apps/desktop/src/main/data-folder.ts`), das die Tests benutzen, eine Einstellung in der Oberfläche gibt es nicht, weil der Nutzer dort noch keine Dateien ins Projekt legt; einstellbar wird er mit v0.1b (Entscheidung der leitenden Sitzung L-51 vom 23.12.2026).
- **Der Ort der Projekte ist ab v0.1b einstellbar** (genau gefasst am 28.12.2026; L-51). Verlegt wird nur der Ordner `projects/`; Sicherungskopien, Protokoll und Einstellungen bleiben im Datenverzeichnis. Der Ort steht als `projectsFolder` in `settings.json`; fehlt die Angabe, gilt `<Datenverzeichnis>/projects`. Der Nutzer wählt den neuen Ordner in den Einstellungen über den Dialog des Systems (`02-befehle.md`, Abschnitt 8, `app.moveProjects`); ein Pfad steht dabei in keiner Nachricht des Fensters. Zum Anzeigen in den Einstellungen gibt es den Aufruf `app.projectsFolder`; sein Ergebnis steht in keinem Protokoll und nicht in der Diagnosedatei. Regeln: Es geht nur, wenn kein Projekt geöffnet ist. Der neue Ordner ist leer oder noch nicht vorhanden, liegt nicht im alten und umschließt ihn nicht, und er ist beschreibbar. Die Anwendung kopiert alles, was unter `projects/` liegt, vollständig an den neuen Ort (auch Projekte, die aus der Liste genommen oder nicht zu öffnen sind), mit den Änderungszeiten der Dateien, so genau, wie Node sie setzen kann (unter Windows kopiert das System die Zeit mit). Ein fremdes Programm wie `touch` ruft die Anwendung dafür nicht auf; weicht die Zeit danach in den letzten Stellen ab, werden die Arbeitsdateien beim nächsten Abgleich einmal neu gehasht (geändert am 01.01.2027, L-76; vorher: „damit danach nicht alles neu gehasht wird“). Sie prüft Zahl und Größe der Dateien, schreibt dann die Einstellung und legt erst danach die alten Projektordner in den Papierkorb. Scheitert etwas vor dem Schreiben der Einstellung oder bricht der Nutzer ab, legt sie die begonnenen Kopien in den Papierkorb, und alles bleibt, wie es war. Währenddessen meldet sie den Fortschritt (`app.moveProgress`). Den Ort kennt außer dem Dienst auch der Hauptprozess: Er liest `projectsFolder` selbst aus `settings.json`, weil er vor dem Öffnen einer Datei prüft, dass sie im Ordner der Projekte liegt. Die Einstellungen nennen den Ort und sagen dazu, dass ein Ordner, den ein Cloud-Dienst abgleicht (iCloud, OneDrive, Dropbox), sich mit dem späteren Sichern bei GitHub nicht verträgt. Wozu das Ganze: Öffnet ein Programm des Nutzers Dateien aus dem versteckten Ordner nicht klaglos, legt er die Projekte in einen sichtbaren Ordner (`08-klaerungen.md`, Punkt 26; Prüfpunkt der Abnahme von v0.1b).
- `window.json` (festgelegt am 22.12.2026 vor AP7a) hält, was der Hauptprozess schon vor dem ersten Bild braucht: Hell, Dunkel oder System, die Größe der Oberfläche, Größe und Lage des Fensters (`docs/design.md`, 2.1, 2.3 und 2.4). Nur der Hauptprozess liest und schreibt sie, atomar; so schreibt nie mehr als ein Prozess in dieselbe Datei. Fehlt die Datei oder ist sie unlesbar, gelten die Vorgaben. Was der Rechner sich je Projekt merkt (etwa die Breite der Leisten), liegt weiter in `local/` des Projekts (`local.get`, `local.set`).

**Pfadlänge unter Windows:** Der feste Teil bleibt bei rund 80 Zeichen. Die Anwendung warnt, wenn der Pfad einer Datei innerhalb des Projekts länger als 150 Zeichen wird (ab v0.1b: In v0.1a legt der Nutzer keine Dateien ins Projekt, es kann nicht vorkommen, und die Warnung ist noch nicht gebaut). Die Anwendung selbst nutzt die langen Pfade des Systems; ob ein fremdes Programm das auch kann, liegt an diesem Programm.

## 2. Öffnen

1. Sperre setzen (`local/lock`). Ist das Projekt in einer anderen laufenden Anwendung offen, wird es nicht geöffnet. Eine Sperre eines beendeten Prozesses wird erkannt und übernommen.
2. Schreibvormerkung prüfen (Abschnitt 4). Liegt eine vor, den unterbrochenen Schreibvorgang zu Ende führen oder verwerfen.
3. `project.json` lesen. Fehlt die Datei oder ist sie kein gültiges JSON: abbrechen, nichts schreiben. Das Projekt steht in der Liste als „nicht zu öffnen“ mit dem Grund und dem Angebot, die letzte Sicherungskopie einzuspielen (Aufruf `projects.restoreBackup`, Abschnitt 6). Dasselbe gilt für `schema.json`. Ist `formatVersion` größer als bekannt: abbrechen, nichts schreiben, Meldung. Ist sie kleiner: Sicherungskopie, dann Migration (Abschnitt 6).
4. `schema.json` und alle Datendateien lesen. Jede Zeile wird gegen das wirksame Schema geprüft. Beschädigtes wird isoliert (siehe `01-datenschema.md`, Abschnitt 3).
5. Zusammenhang prüfen: Verknüpfungen ins Leere, doppelte Kennungen, auch in zwei verschiedenen Dateien, mehr als ein übergeordnetes Element, Kreise. Verstöße werden isoliert und als Befund gemeldet; das Projekt öffnet trotzdem. Das gilt auch, wenn die Zeile des Wurzelelements beschädigt ist oder fehlt: Vor dieser Prüfung setzt die Anwendung einen Ersatz für das Wurzelelement ein, damit der Aufbau erhalten bleibt, meldet es als Befund und bietet an, die letzte Sicherungskopie einzuspielen (`01-datenschema.md`, Abschnitt 3; Abschnitt 6 hier).
6. Das Modell steht bereit, der Dienst liefert den Abzug an die Oberfläche.

Öffnen ändert keine Datei des Projekts, außer bei einer Migration. In `local/` setzt der Speicher beim Öffnen die Sperre und hält in `state.json` fest, wann das Projekt geöffnet wurde (`01-datenschema.md`, Abschnitt 10); `local/` gehört nur diesem Rechner.

## 3. Speichern

Die Anwendung speichert von selbst (Festlegung des Konzepts: jede Änderung sofort auf die Platte).

- Nach jedem Änderungssatz merkt sich der Speicher, welche Dateien betroffen sind.
- Spätestens 250 ms nach der letzten Änderung, und sofort beim Schließen, schreibt er sie.
- Geschrieben wird immer die ganze Datei in strenger Schreibweise. Bei 5.000 Objekten sind das wenige Megabyte.
- Der Dienst meldet `session.saved` mit der Revision, bis zu der alles auf der Platte liegt. Die Oberfläche zeigt den Zustand „gespeichert“ erst danach.
- Schlägt das Schreiben fehl (Platte voll, Datei gesperrt), bleibt das Modell im Arbeitsspeicher erhalten. Der Dienst meldet `session.saveFailed`, versucht es erneut und lässt das Schließen des Projekts erst nach einer Rückfrage zu. Genauer seit AP6b (22.12.2026): `projects.close` antwortet dann mit einem Fehler, und das Projekt bleibt offen; erst mit der Angabe `discardUnsaved` schließt der Dienst und verwirft, was nicht auf der Platte liegt. Beim Beenden wartet die Anwendung, bis alles geschrieben ist; gelingt das nicht, beendet sie sich nicht von selbst. Die Rückfrage dazu zeigt die Oberfläche.

## 4. Atomar über mehrere Dateien

Die verbindliche Regel 5 verlangt atomares Schreiben. Ein Änderungssatz betrifft oft zwei Dateien, etwa `elements.jsonl` und `links.jsonl`. Ein Abbruch dazwischen soll keine Mischung hinterlassen.

Ablauf:

1. Jede betroffene Datei wird vollständig in eine Nachbardatei mit der Endung `.next` geschrieben und auf die Platte gezwungen: `<name>.jsonl.next` für Datendateien, ebenso `project.json.next` und `schema.json.next`.
2. Die Schreibvormerkung `.platform/pending.json` wird atomar geschrieben und samt ihrem Ordner auf die Platte gezwungen. Sie nennt jede Datei des Schreibvorgangs mit der Prüfsumme ihres neuen Inhalts, und die Dateien, die gelöscht werden sollen.
3. Jede `.next`-Datei wird über ihr Original umbenannt. Leere Dateien werden gelöscht. Danach werden die Ordner `data/` und `.platform/` auf die Platte gezwungen.
4. Die Schreibvormerkung wird gelöscht. Das Löschen wird wie ihr Anlegen samt Ordner auf die Platte gezwungen.

Die Vormerkung liegt bewusst nicht in `local/`. Dieser Ordner darf gelöscht werden; eine Vormerkung darf dabei nicht verloren gehen. Sie wird nie gesichert (Ausnahmeliste in Abschnitt 8).

Beim Öffnen:

| Zustand | Bedeutung | Handlung |
| --- | --- | --- |
| Keine Vormerkung, keine `.next`-Dateien | Normalfall | nichts |
| `.next`-Dateien ohne Vormerkung | Abbruch vor Schritt 2 | `.next`-Dateien löschen. Es gilt der alte Stand |
| Vormerkung vorhanden | Abbruch in Schritt 3 oder 4 | Jede `.next`-Datei, deren Prüfsumme zur Vormerkung passt, über ihr Original tauschen; alle anderen `.next`-Dateien löschen. Die zu löschenden Dateien löschen, Vormerkung löschen. Es gilt der neue Stand |

So gilt nach jedem Abbruch entweder der alte oder der neue Stand aller Dateien, auch nach einem Stromausfall: Die Vormerkung verschwindet erst von der Platte, wenn alle Umbenennungen dort angekommen sind. Taucht nach einem Stromausfall doch eine alte Vormerkung wieder auf, tauscht sie keine `.next`-Datei eines späteren Schreibvorgangs, weil deren Prüfsumme nicht passt.

Unter Windows kann das Umbenennen kurz scheitern, wenn ein Virenscanner oder die Indizierung die Datei hält. Der Speicher wiederholt dann bis zu fünfmal mit wachsender Pause.

## 5. Änderungen von außen

Die Datendateien können sich ändern, ohne dass ein Befehl sie geschrieben hat: durch ein KI-Werkzeug im Projektordner, später durch den Abgleich.

- Der Speicher merkt sich je Datei Größe, Änderungszeit und Hash dessen, was er zuletzt gelesen oder geschrieben hat.
- Er prüft **alle** Dateien unter `.platform/` (ohne `local/`), nicht nur die, die er gerade schreiben will: wenn das Fenster wieder nach vorn kommt, und vor jedem Schreiben. Größe und Änderungszeit genügen als erste Stufe, gehasht wird nur bei Abweichung. Ab v0.1b meldet auch die Dateiüberwachung Änderungen.
- Weicht eine Datei ab, schreibt er nicht. Er lädt das Projekt neu wie beim Öffnen. Was beschädigt ist, wird isoliert und gemeldet.
- Schritte, deren Ergebnis noch nicht auf der Platte lag, gehen dabei nicht still verloren. Der Dienst führt nicht die Befehle erneut aus, sondern wendet die gemerkten Änderungssätze dieser Schritte auf den neu geladenen Stand an, in ihrer Reihenfolge und je Feld wie beim Undo (`02-befehle.md`, Abschnitt 6). Das schließt Schritte von Undo und Redo ein. Lässt sich ein Änderungssatz nicht anwenden, weil das Objekt fehlt oder ein betroffenes Feld anders ist, wird er ausgelassen, und die Oberfläche sagt dem Nutzer, welcher Schritt nicht übernommen wurde.
- Danach meldet der Dienst `session.reloaded` und leert Undo und Redo.
- Ab v0.1c führt die Anwendung in diesem Fall zusammen, mit derselben Funktion wie beim Abgleich zweier Rechner.

## 6. Sicherungskopien und Migration

**Sicherungspunkt bis v0.1c.** Der Kern gibt die Schnittstelle „Sicherungspunkt anlegen“ vor. Bis v0.1c erfüllt sie eine Kopie:

- Kopiert wird `.platform/` ohne `local/` nach `backups/<Projekt-id>/<Zeitpunkt>-<Anlass>/`.
- Anlässe: `migration` (immer vor einer Migration), `daily` (beim ersten Öffnen an einem Tag) und `restore` (vor dem Einspielen einer Sicherungskopie).
- Aufbewahrt werden alle Kopien vor Migrationen und vor dem Einspielen sowie die letzten 14 Tageskopien.
- **Einspielen:** Der Aufruf `projects.restoreBackup` (`02-befehle.md`, Abschnitt 8) spielt die genannte Sicherungskopie ein, nach einer Kopie des jetzigen Stands. Die Oberfläche bietet das an, wenn ein Projekt nicht zu öffnen ist, und in der Projektliste.
- Ab v0.1c ist der Sicherungspunkt ein Sicherungspunkt in Git. Die Tageskopien entfallen dann.

**Migration.**

1. Sicherungspunkt anlegen.
2. Alle Dateien lesen und die Migrationsschritte der Reihe nach im Arbeitsspeicher anwenden. Ein Schritt ist eine reine Funktion von den Dateiinhalten der Version `n` auf die der Version `n+1`.
3. Das Ergebnis vollständig prüfen.
4. Alle Dateien über den Ablauf aus Abschnitt 4 schreiben.

Scheitert ein Schritt, wird nichts geschrieben. Die Anwendung nennt den Fehler und den Ort der Sicherungskopie.

## 7. Was der Speicher dem Kern zusagt

Der Kern kennt den Speicher nur über einen Port:

```ts
interface ProjectStore {
  list(): Promise<ProjectEntry[]>;
  create(init: ProjectInit): Promise<ProjectHandle>;
  open(projectId: Id): Promise<{ handle: ProjectHandle; files: ProjectFiles; findings: Finding[] }>;
  write(handle: ProjectHandle, changed: ChangedFiles): Promise<void>;   // atomar über alle Dateien
  checkpoint(handle: ProjectHandle, reason: string): Promise<void>;     // Sicherungspunkt
  onExternalChange(handle: ProjectHandle, listener: () => void): Unsubscribe;
  close(handle: ProjectHandle): Promise<void>;
}
```

`ProjectEntry` trägt, was `projects.list` nennt (`02-befehle.md`, Abschnitt 8): Kennung, Name, Formatversion, ob sich das Projekt öffnen lässt und sonst den Grund, den Zeitpunkt des letzten Öffnens, die Zahl der Objekte und die Sicherungskopien mit Kennung, Zeitpunkt, Anlass und Zahl der Objekte. `ProjectFiles` und `ChangedFiles` sind Dateiinhalte als Text. Das Lesen und Schreiben der Zeilen selbst (Schreibweise, Prüfung) liegt im Kern. Für Tests gibt es denselben Port im Arbeitsspeicher; beide bestehen dieselbe Vertragstestreihe.

**Erweitert am 22.12.2026 (AP5 von v0.1a).** Der Port oben reicht nicht für alles, was `02-befehle.md`, Abschnitt 8, und Abschnitt 5 hier vom Dienst verlangen. Die leitende Sitzung hat deshalb festgelegt; die endgültige Form mit allen Typen wird nach dem Zusammenführen von AP5 hier eingetragen:

- Jede Funktion, die scheitern kann, gibt den Fehler als Wert zurück: eine Kennung und einen Verweis auf den Text, nie einen Satz und nie einen Pfad (`04-code-aufbau.md`, Abschnitt 7). `list` scheitert nie als Ganzes; ein Projekt, das sich nicht lesen lässt, steht darin als „nicht zu öffnen“ mit der Kennung des Grundes.
- `open` gibt zusätzlich den gelesenen Graphen und, falls das Wurzelelement ersetzt wurde, den Ersatz zurück. So liest der Dienst das Projekt nicht ein zweites Mal.
- `checkpoint` nimmt nur die drei festen Anlässe `migration`, `daily`, `restore`.
- Neu: Änderungen von außen prüfen, wenn das Fenster nach vorn kommt (`checkForChanges`); das offene Projekt neu laden, ohne die Sperre loszulassen (`reload`); eine Sicherungskopie einspielen (`restoreBackup`); ein Projekt aus der Liste nehmen und wieder aufnehmen (`setListed`); den Ordner eines Projekts für den Papierkorb nennen (`locate`; der Pfad steht nie in einer Meldung oder einem Protokoll); Einstellungen dieses Rechners unter `local/` lesen und schreiben (`readLocal`, `writeLocal`; nur einfache Namen, nie Pfade, nie Sperre oder `state.json`).
- Das wirksame Schema gibt der Aufrufer hinein. `store` kennt keine Module.
- Nicht Teil dieses Ports: die Protokolldatei des Dienstes und die Diagnosedatei (AP6b).

### Endgültige Form nach AP5 (22.12.2026)

Maßgeblich ist der Code in `packages/core/src/ports`. `StoreResult<T>` ist `{ ok: true, value: T }` oder `{ ok: false, problem: StoreProblem }`. **Keine Funktion wirft oder gibt eine abgelehnte Zusage zurück.**

| Funktion | Ergebnis | Mögliche Fehler neben `disk-failed` und `unexpected` |
| --- | --- | --- |
| `list()` | `ProjectEntry[]`, scheitert nie, schreibt nichts | – |
| `create(init)` | `StoreResult<ProjectHandle>`. Das Projekt ist danach offen | `invalid-name`, `project-exists`, alle `OpenProblem` |
| `open(projectId)` | `StoreResult<OpenedProject>` | `unknown-project`, `project-in-use`, `duplicate-project`, `migration-failed`, alle `OpenProblem` |
| `write(handle, changed)` | `StoreResult` | `changed-outside`, `invalid-name`, `project-not-open` |
| `checkpoint(handle, reason)` | `StoreResult` | `project-not-open` |
| `onExternalChange(handle, listener)` | `Unsubscribe`. Der Melder wird bis zum nächsten `reload` höchstens einmal gerufen | – |
| `checkForChanges(handle)` | `StoreResult<boolean>` | `project-not-open` |
| `reload(handle)` | `StoreResult<OpenedProject>`. Scheitert es, bleibt das Projekt offen | wie `open`, dazu `project-not-open` |
| `close(handle)` | `void`, scheitert nie | – |
| `restoreBackup(projectId, backupId)` | `StoreResult` | `unknown-project`, `unknown-backup`, `project-in-use` |
| `setListed(projectId, isListed)` | `StoreResult` | `unknown-project`, `project-in-use` |
| `locate(projectId)` | `StoreResult<{ folder }>` | `unknown-project`, `project-in-use` |
| `readLocal(handle, name)` | `StoreResult<string \| undefined>` | `invalid-name`, `project-not-open` |
| `writeLocal(handle, name, text)` | `StoreResult` | `invalid-name`, `project-not-open` |

| Typ | Felder |
| --- | --- |
| `ProjectInit` | `files`: alle Dateien des neuen Projekts, auch `project.json` mit seiner `id` |
| `ProjectHandle` | `projectId`. Gilt nur für den Speicher, der es ausgegeben hat |
| `ChangedFiles` | Name und Text; `undefined` oder leerer Text löscht eine Datendatei |
| `OpenedProject` | `handle`, `files`, `graph`, `findings`, `rootReplacement?`, `backupProblem?` (offen, aber die Tageskopie gelang nicht) |
| `ProjectEntry` | `id`, `name`, `formatVersion?`, `problem?`, `lastOpened?` (nur ein gültiger Zeitpunkt), `objectCount?`, `backups` (neueste zuerst). `id` ist ein Text; verrät `project.json` die Kennung nicht, steht hier der Name des Ordners, und alle Aufrufe nehmen ihn an |
| `BackupEntry` | `id`, `time`, `reason` (`migration`, `daily`, `restore`), `objectCount` |
| `StoreProblem` | `code` und `message` (Verweis auf den Text). Dazu bei `disk-failed` `system` (die Kennung des Systems, etwa `ENOSPC`), bei `unexpected` `cause`, bei `migration-failed` `cause` und `backupId`, bei den Gründen aus dem Lesen `file` |

Regeln dazu:

- `cause`, `system`, `file` und Pfade werden nie gezeigt und nie in eine Nachricht des Protokolls übernommen; der Dienst gibt nur `code` und `message` weiter (AP6b, mit Test).
- Erlaubte Dateinamen beim Schreiben und Anlegen: `project.json`, `schema.json`, `data/<Buchstaben, Ziffern, _ und ->.jsonl`. Kein Name führt aus dem Ordner hinaus.
- Namen für `readLocal` und `writeLocal`: 1 bis 64 Buchstaben, Ziffern und Bindestriche; nicht `lock`, `state`, `files-index`, `device`.
- Die Uhr, die der Aufrufer gibt, darf jede Genauigkeit haben; der Speicher bringt jeden Zeitpunkt auf Sekunden in Weltzeit.
- Der Speicher im Arbeitsspeicher für Tests ist derselbe Speicher auf einer Platte im Arbeitsspeicher; beide Platten bestehen dieselbe Testreihe.

### Nachträge aus AP5 zu den Abschnitten 1 bis 6

Alles Genauere, nichts Widersprechendes. Grundsatz für das atomare Schreiben: **Was eine abgestürzte Anwendung hinterlassen hat, gilt als noch nicht auf der Platte; wer darauf aufbaut, zwingt es zuerst.**

| Abschnitt | Was gilt |
| --- | --- |
| 1 | `settings.json` führt die aus der Liste genommenen Projekte unter `unlistedProjects`; ist sie unlesbar, wird sie beim nächsten `setListed` neu angelegt. Zwei Ordner mit derselben Projekt-Kennung: Der mit dem vom Speicher vergebenen Namen gilt, der andere steht als `duplicate-project` in der Liste |
| 2, Schritt 1 | Nach dem Setzen der Sperre werden `projects/` und das Datenverzeichnis auf die Platte gezwungen, ebenso beim Anlegen. Ein Projekt und eine Sicherungskopie entstehen unter einem Namen, der mit `.unfinished-` beginnt, und werden am Ende umbenannt; Reste räumt der nächste Vorgang weg |
| 4, Schritt 1 | Nach den `.next`-Dateien werden auch ihre Ordner auf die Platte gezwungen, vor der Vormerkung |
| 4, Schritt 2 | Form von `pending.json`: `{"files":{"<Name>":"<SHA-256 des neuen Inhalts>"},"removed":{"<Name>":"<SHA-256 des alten Inhalts>"}}`. Gelöscht wird nur, was noch den alten Inhalt hat |
| 4, Schritt 3 | Gezwungen werden die Ordner, in denen etwas getauscht oder gelöscht wurde; `.platform/` also nur, wenn `project.json` oder `schema.json` dabei sind |
| 4, „Beim Öffnen“, Vormerkung vorhanden | Vor dem Tauschen `.platform/` auf die Platte zwingen; vor dem Löschen der Vormerkung alle Ordner des Projekts. Erkennt der Speicher eine neuere Formatversion in einem unterbrochenen Schreibvorgang, führt er ihn nicht zu Ende und ändert nichts |
| 4 | Schreibfehler: Der nächste Aufruf bringt zuerst in Ordnung, was der gescheiterte hinterlassen hat; der Dienst kann denselben Aufruf wiederholen. Unverändertes wird nicht geschrieben |
| 5 | Verglichen werden Größe, Änderungszeit, `ctime` und die Nummer der Datei, erst dann der Hash. Es zählen alle Dateien unter `.platform/` außer `local/`, `pending.json`, `*.next` und dem, was Systeme und Editoren hinterlassen (Namen mit Punkt am Anfang, `Thumbs.db`, `desktop.ini`, `*.bak`, `*.tmp`, `*.swp`, `*~`). Eine Lücke bleibt: Ändert jemand eine Datei, nachdem der Speicher sie geprüft hat und bevor er seine Fassung an ihre Stelle setzt, geht die fremde Änderung verloren; kein System bietet einen bedingten Tausch. Ab dem Umbenennen bemerkt der Speicher jede Änderung |
| 6 | Der Tag gilt in Weltzeit; die Tageskopie entsteht nach dem gelungenen Öffnen, und misslingt sie, öffnet das Projekt trotzdem (`backupProblem`). Ordnername einer Kopie: `2026-03-01T08-00-00Z-daily`, bei mehreren in derselben Sekunde mit `-2`, `-3`; der Inhalt von `.platform/` liegt direkt darin. Nach dem Anlegen einer Kopie werden auch die Ordner darüber gezwungen. Scheitert eine Migration wiederholt, gibt es je Stand nur eine Kopie |
| Sperre | Inhalt in `01-datenschema.md`, Abschnitt 10. Ob der Prozess aus der Sperre noch läuft, fragt der Speicher das System (Linux: `/proc`; macOS: `ps`; Windows: PowerShell, mit 20 s Frist); ohne Antwort gilt das Projekt als geöffnet. Der Dienst setzt dafür keine kürzere Frist |

### Nachträge aus AP5b von v0.1b (01.01.2027): der Ort der Projekte und das Verlegen

Alles Genauere zu Abschnitt 1 („Der Ort der Projekte ist ab v0.1b einstellbar“), zu Abschnitt 4 und zum Port in Abschnitt 7. Grundsatz: **Der Speicher löscht beim Verlegen nichts. Er nennt, was in den Papierkorb gehört, und nennt die alten Ordner erst, wenn der neue Ort einen Stromausfall sicher übersteht.**

| Abschnitt | Was gilt |
| --- | --- |
| 1, Ablauf | Ablehnen, was nicht geht (bis hier ist nichts geschrieben). Alle Projekte sperren, die sich öffnen lassen. Das Ziel anlegen, falls es fehlt, und mit einer Probedatei beschreiben. Kopieren (drei Dateien zugleich), jede Datei und jeden Ordner auf die Platte zwingen. Prüfen: am Ziel Namen, Art und Größe, unter `.platform/` den Inhalt; danach den alten Ort noch einmal ansehen. Die Ordner über dem Ziel auf die Platte zwingen, die Einstellung schreiben, das Datenverzeichnis zwingen. Erst danach werden die alten Ordner für den Papierkorb genannt |
| 1, was abgelehnt wird | Ein Ziel, das nicht leer ist, im alten Ordner liegt, ihn umschließt, derselbe Ordner in anderer Schreibweise ist, im Datenverzeichnis liegt (außer `projects`), eine Datei ist, kein voller Pfad ist oder sich nicht beschreiben lässt; jedes Verlegen, solange hier oder in einer anderen laufenden Anwendung ein Projekt geöffnet ist. Als leer gilt ein Ordner auch, wenn darin nur `.DS_Store`, `.localized`, `desktop.ini` oder `Thumbs.db` liegen |
| 1, die Einstellung | Ein Wert von `projectsFolder`, der kein voller Pfad ist, zählt als fehlende Angabe. Zurück nach `<Datenverzeichnis>/projects` nimmt die Angabe aus `settings.json` heraus. Der Speicher fragt den Ort bei jedem Aufruf neu |
| 1, währenddessen | Alle Projekte, die sich öffnen lassen, sind gesperrt, und Öffnen wird abgelehnt. Anlegen, die Liste ändern, eine Sicherungskopie einspielen und den Ordner eines Projekts erfragen warten, bis das Verlegen zu Ende ist (dieselbe Reihe des Speichers). Der Dienst lehnt sie währenddessen ab (AP6a) |
| 1, Änderung von außen | Ändert ein anderes Programm am alten Ort etwas, während verlegt wird (eine Datei geändert oder gelöscht, ein neuer Ordner), scheitert das Verlegen mit `projects-changed`, und alles bleibt, wie es war. Verglichen werden Namen (in NFC), Art, Größe und für Dateien und Verknüpfungen die Änderungszeit. Die Zeit eines Ordners zählt nicht, und was das System selbst ablegt (`.DS_Store`, `desktop.ini`, `Thumbs.db`, `._…`), auch nicht |
| 1, was mitkommt | Alles unter `projects/`, auch lose Dateien direkt darin. `*.next`, `pending.json` und Ordner, die mit `.unfinished-` beginnen, unverändert: Am neuen Ort entscheidet das nächste Öffnen genauso wie am alten. `local/lock` nicht. Verknüpfungen als Verknüpfungen (eine Verknüpfung mit vollem Pfad in den alten Ordner zeigt danach ins Leere); Sockets und Pipes bleiben weg |
| 1, Zeiten | Die Änderungszeit einer Kopie setzt nur Node; gemessen auf Linux weicht sie höchstens 1,1 Mikrosekunden ab, unter Windows kopiert das System sie mit. Kein fremdes Programm (L-76). Nach dem Verlegen wird einmal neu gehasht, wo die Zeit in den letzten Stellen abweicht |
| 1, der gewählte Ordner fehlt | `projectsFolder()` meldet `projects-folder-missing`, die Liste ist leer, Anlegen meldet `disk-failed`, Verlegen wird abgelehnt. Nichts fällt still auf den üblichen Ort zurück. Offen für AP6a und AP7: eine Handlung „wieder den üblichen Ordner nehmen“ |
| 1, Papierkorb | Die alten Ordner werden nur genannt, wenn (a) die Einstellung und das Datenverzeichnis auf der Platte sind und (b) der Ordner direkt über dem Ziel und jeder Ordner, in dem das Verlegen einen neuen Namen angelegt hat, sich auf die Platte zwingen ließen. Sonst gilt der neue Ort, das Ergebnis ist `ok: true` mit leerem `forTrash`, und die alten Ordner bleiben liegen; der Dienst sagt es dem Nutzer. Das ist unter Windows der übliche Fall, wenn das Ziel direkt auf einem Laufwerk liegt (`D:\Projekte`). Nach einem Fehler oder Abbruch nennt `forTrash` die begonnenen Kopien |
| 1, hingenommen (L-78) | Verbietet das System das Zwingen eines Ordners weiter oben (`EPERM`, `EACCES`; unter Windows meist das Laufwerk selbst) und hat das Verlegen dort nichts angelegt, zählt das nicht als unsicher. Hat der Nutzer dort kurz vorher selbst einen Ordner angelegt, könnte ein Stromausfall diesen im ungünstigsten Fall nehmen, während die alten Ordner schon im Papierkorb liegen; von dort lassen sie sich zurückholen. Ein Dateisystem, das Ordner gar nicht zwingen kann (`EINVAL`, `ENOTSUP`), gilt als gezwungen, wie beim Schreiben (Abschnitt 4). Ein Abbruch wirkt zwischen zwei Dateien, nicht mitten in einer |
| 4, Schritt 1 | Die `.next`-Dateien werden nacheinander geschrieben und zugleich auf die Platte gezwungen; Schritt 2 beginnt erst, wenn alle fertig sind. Kein Schritt entfällt. Gemessen bei GitHub am 01.01.2027: unter Windows und Linux ohne messbaren Gewinn, auf dem Mac rund 3 ms (`05-teststrategie.md`, Abschnitt 6) |
| 7, Port | Neu: `projectsFolder()` gibt `{ folder, problem? }` (`folder` ist ein Pfad des Rechners, nur zum Anzeigen; er steht in keinem Protokoll). `moveProjects(folder, control)` gibt `{ ok: true, forTrash }` oder `{ ok: false, problem, forTrash }` und wirft nie; `control` trägt `onProgress({ files, bytes, totalFiles, totalBytes })` und `isCancelled()`. `forTrash` wird immer abgearbeitet, auch bei `ok: false`; Einträge können auch Dateien sein. `MoveProblem` trägt nur eine Kennung und keinen Verweis auf einen Text: `project-open`, `projects-folder-missing`, `folder-not-empty`, `folder-overlaps`, `folder-not-usable`, `projects-changed`, `copy-incomplete`, `cancelled`, dazu `disk-failed` und `unexpected`. Die Texte legt AP6a an |


## 8. Dateien (genau für v0.1b)

Genau gefasst von der leitenden Sitzung von v0.1b am 28.12.2026, vor dem ersten Arbeitspaket mit Dateien; vorher stand hier ein Grundriss. Einzelheiten und Messwerte des Versuchs: `docs/spikes/03-umbenannte-dateien.md`. Das Format steht in `01-datenschema.md` (Abschnitte 7.9, 8 und 10), Befehle und Aufrufe stehen in `02-befehle.md` (Abschnitte 7 und 8), die Verteilung auf die Pakete in `04-code-aufbau.md`.

### Grundsätze

1. **Die Platte sagt, was da ist.** Ob es eine Datei gibt, wo sie liegt, wie groß sie ist und was in ihr steht, liest die Anwendung von der Platte. Das Modell hält davon nur fest, was die Verknüpfungen brauchen: je aufgenommener Datei ein Artefakt mit `path`, `size` und `hash`.
2. **Verknüpfungen zeigen auf das Artefakt, nie auf den Pfad.** Darum bricht Umbenennen und Verschieben keine Verknüpfung.
3. **Auch Nachtragen ist ein Befehl.** Stellt die Anwendung fest, dass sich eine Datei geändert hat oder woanders liegt, ändert sie das Modell über einen Befehl, wie jede andere Änderung (verbindliche Regel 1).
4. **Im Zweifel fragen.** Eine Datei wird einem Artefakt nur dann von selbst zugeordnet, wenn der Inhalt sie eindeutig bestimmt. Sonst fragt die Anwendung.
5. **Nie endgültig löschen.** Die Anwendung legt Dateien in den Papierkorb des Betriebssystems.
6. **Undo fasst die Platte nie an.** Undo und Redo ändern das Modell, keine Datei. Was das für die einzelnen Aktionen heißt, steht unter „Undo und Dateien“.

### Wer was tut

| Teil | Aufgabe |
| --- | --- |
| Paket `artifacts` | Alles an der Platte: auflisten, Größe, Änderungszeit und Kennung lesen, hashen, `local/files-index.json` führen, überwachen, kopieren, verschieben, anlegen, Stücke einer Datei lesen. Es kennt das Modell nicht |
| Modul `resources`, Einstieg `model` | Der Abgleich als reine Funktion, die Regeln für Pfade, der Standardordner je Dateityp, die Befunde zu Dateien |
| Modul `resources`, Einstieg `engine` | Die Befehle für Artefakte |
| `host` | Der Dateidienst je geöffnetem Projekt: lässt die Platte lesen, ruft den Abgleich, führt die Befehle aus, hält den Dateizustand und meldet ihn dem Fenster |
| `apps/desktop` | Was nur das System kann: Papierkorb, Öffnen im zugehörigen Programm, Dateiverwalter, der Dialog zum Wählen von Dateien, gezogene Dateien annehmen |

### Was gelesen wird

Alles unter `files/` der Arbeitskopie, mit allen Unterordnern. Ausgelassen werden: was die Ausnahmeliste nennt, symbolische Verknüpfungen, und alles, was keine gewöhnliche Datei ist. Dateien, deren Name mit einem Punkt beginnt, zählen mit, wenn die Ausnahmeliste sie nicht nennt.

Ordner gibt es nur auf der Platte; sie stehen in keiner Datendatei. Die Dateiansicht zeigt jeden Ordner unter `files/`, auch einen leeren. Ein Ordner entsteht, wenn der Nutzer ihn anlegt oder wenn die erste Datei hineinkommt (Entscheidung 23). Hinweis für v0.1c: Git kennt keine leeren Ordner; ein leerer Ordner kommt auf dem zweiten Rechner nicht an.

### Zustände einer Datei

Was das Modell eingetragen hat und was auf der Platte liegt, kann auseinanderfallen. Der Dienst berechnet daraus je Datei einen Zustand. Er wird nie gespeichert (verbindliche Regel 3).

| Zustand | Bedeutung | Wort in der Oberfläche |
| --- | --- | --- |
| vorhanden | Artefakt und Datei, Inhalt wie eingetragen | keines. Die Wörter „On this computer“ und „Only on GitHub“ kommen erst mit v0.1c, wenn es beides gibt |
| fehlt | Es gibt das Artefakt, aber seine Datei liegt nicht an ihrem Platz, und keine Datei kommt dafür in Frage | „Missing“, Befund der Stufe „Warnung“ |
| unklar | Es gibt das Artefakt, aber die Anwendung kann nicht sicher sagen, welche Datei seine ist: Seine Datei fehlt und andere könnten es sein, oder an seinem Platz liegt vielleicht eine andere Datei | „Unclear“, Befund der Stufe „Warnung“, mit der Rückfrage |
| nicht aufgenommen | Es gibt die Datei, aber kein Artefakt | „Not added“, kein Befund |
| noch nicht fertig | Die Datei wird gerade geschrieben (Regel „fertig“, unten) | keines; ihr voriger Zustand gilt, bis sie fertig ist |

Zeichen, Ton und Wortlaut stehen in `docs/design.md`, Abschnitt 13, sobald der Nutzer die Skizzen bestätigt hat (`docs/skizzen/v0.1b/`).

### Abgleich

Der Abgleich läuft beim Öffnen eines Projekts, nach jedem Hinweis der Dateiüberwachung, wenn das Fenster nach vorn kommt, und nach jeder Dateiaktion der Anwendung selbst. Es ist immer derselbe Ablauf, und je Projekt läuft immer nur einer (unten, „Eine Reihe je Projekt“).

1. **Lesen** (`artifacts`): alle Dateien unter `files/` auflisten. Je Datei Größe und Änderungszeit mit `local/files-index.json` vergleichen. Stimmen beide, gilt der gespeicherte Hash. Nur neue und abweichende Dateien werden gehasht, und nur, wenn sie „fertig“ sind. Eine Datei, die noch nicht fertig ist, nimmt an diesem Lauf nicht teil; ihr Artefakt behält seinen Zustand.
2. **Vergleichen** (`resources`, reine Funktion `reconcile`): die Artefakte der Art `file` aus dem Modell gegen die gefundenen Dateien, mit dem Gedächtnis aus dem Index. Eingaben und Ergebnis sind nur Werte. Ausgangspunkt für den Code ist `docs/spikes/code/rename/src/reconcile.ts`.
3. **Handeln** (`host`): Was eindeutig ist, trägt der Dienst sofort ein, als ein Änderungssatz. Alles andere steht danach im Dateizustand. Das neue Gedächtnis gibt der Dienst an `artifacts` zurück; es steht danach im Index.

**Namen.** Der Pfad einer Datei im Modell ist ihr Name auf der Platte in NFC. Trägt die Platte den Namen in anderer Form (am Mac bei Umlauten üblich), ist das kein Verstoß: `artifacts` merkt sich die Form der Platte und greift damit zu. Zwei Dateien, deren Namen in NFC gleich sind oder sich nur in Groß- und Kleinschreibung unterscheiden, heißen hier **Zwillinge**; sie lassen sich über ihren Pfad nicht unterscheiden.

**Was der Abgleich weiß.** Aus dem Modell je Artefakt: Pfad, Größe, Hash; das ist der Stand, bei dem Modell und Platte zuletzt übereinstimmten, denn nur der Abgleich ändert ihn. Von der Platte je Datei: Pfad, Größe, Hash und die Kennung im Dateisystem. Aus dem Gedächtnis (`01-datenschema.md`, Abschnitt 10): eine Zählung der Läufe; je Datei der Lauf, bei dem sie an ihrem Pfad zuerst gesehen wurde; je Artefakt der letzte Lauf, bei dem seine Datei mit seinem Hash an seinem Pfad lag, und deren Kennung im Dateisystem. Dazu `rejected`.

Begriffe:

- **Frei** ist eine Datei, die in diesem Lauf (noch) keinem Artefakt gehört.
- **Neu für ein Artefakt** ist eine Datei, die an ihrem Pfad erst nach dem letzten Lauf gesehen wurde, bei dem das Artefakt seine Datei hatte. Eine solche Datei kann die bewegte Datei des Artefakts sein; eine Datei, die schon daneben lag, als das Artefakt seine Datei noch hatte, kann es nicht. Fehlt die Angabe (Index gelöscht, erster Lauf), gilt eine Datei für Rückfragen als neu, für das Zuordnen von selbst nicht.
- **Derselbe Inhalt** heißt: gleicher Hash und Größe über 0. Leere Dateien haben alle denselben Hash; über ihn allein wird nie zugeordnet.
- **Abgelehnt** für ein Artefakt ist eine Datei, zu der der Nutzer „None of these“ gesagt hat oder die er für sich aufgenommen hat, während sie in Frage kam. Sie ist für dieses Artefakt nie Kandidatin, weder von selbst noch in einer Rückfrage. Gemeint ist die Datei, nicht ihr Pfad (geändert am 01.01.2027, AP4b, L-87; vorher machte Umbenennen eine abgelehnte Datei wieder zur Kandidatin): Wiedererkannt wird sie an ihrer Kennung. Fehlt die Kennung, ist es die Datei am gemerkten Pfad, wenn sie noch denselben Inhalt hat, sonst die am Pfad und jede mit dem gemerkten Inhalt. Ist die Kennung nirgends mehr da, gilt die Datei am gemerkten Pfad als neu gespeichert und bleibt abgelehnt, außer sie lag vorher woanders. Eine andere Datei an diesem Pfad ist nur dann nicht abgelehnt, wenn sie aus dem Projekt dorthin kam (`from`), wenn die abgelehnte woanders liegt oder wenn der Pfad einen Lauf lang leer war; eine dort neu entstandene oder von außerhalb gekommene gilt als die neu gespeicherte abgelehnte. Regel 1 achtet nicht auf „abgelehnt“: Liegt der eingetragene Inhalt am Pfad, gehört er dem Artefakt.
- **Halter eines Pfads.** Tragen mehrere Artefakte denselben Pfad, gilt für die Regeln 1, 3, 4 und 7 nur eines von ihnen als das Artefakt an diesem Pfad, der Halter: zuerst das, dessen Hash zur Datei dort passt; unter mehreren, oder wenn keiner passt, das mit dem jüngsten gemerkten Lauf; dann das, dessen gemerkte Kennung die Datei trägt; dann das mit der kleineren `id`. Die anderen gelten als Artefakte, an deren Platz keine Datei liegt (Regeln 2, 5 und 6). So ist immer bestimmt, wem die Datei gehört, und das Ergebnis hängt nicht von einer Reihenfolge ab. Hat der Halter seine Datei in diesem Lauf woanders gefunden und ist die Datei am Pfad noch frei, ist das nächste Artefakt mit diesem Pfad der Halter. Für es gilt Lage (c) der Regel 3: Es hatte dort bisher nichts Eigenes, also wird gefragt (01.01.2027, AP4b: Vorher fiel das erst im nächsten Lauf auf, und ein zweiter Lauf ergab etwas Neues).
- **Nicht fertig.** Ein Artefakt, dessen Datei gerade geschrieben wird, behält seinen Zustand und nimmt an den Regeln nicht teil. Für andere Artefakte zählt es als eines, das seine Datei noch nicht hat (Regel 2), und seine Datei ist für niemanden Kandidatin. Eine Ausnahme (01.01.2027, AP4b): Liegt am Platz des Artefakts unfertig eine Datei, die im vorigen Lauf fertig am Pfad eines anderen Artefakts lag, gilt das Artefakt schon als eines, das seine Datei verloren hat (Merkmal `lost`); sobald die Datei fertig ist, fragt Lage (f) der Regel 3.

**Die Regeln, in dieser Reihenfolge.** Zuerst nimmt der Abgleich alle Zwillinge heraus: Sie kommen nur in den Regeln 7 und 8 vor und sind für kein Artefakt Kandidatin. Danach sieht jede Regel nur Artefakte und Dateien, die die Regeln davor noch nicht vergeben haben. Die Regeln 2, 2a und 4 werden zusammen wiederholt, bis sich nichts mehr ändert: Eine Zuordnung kann den Platz für die nächste frei machen (Datei von B nach p3, Datei von A an den alten Platz von B), und wer nach Regel 3 keinen Zweifel hat, bekommt nach Regel 4 seine Datei; danach werden alle übrigen neu geprüft. Erst was dann noch im Zweifel ist, wird gefragt. So ergibt ein zweiter Lauf nie etwas Neues, und das Ergebnis hängt nicht von der Reihenfolge der Artefakte ab.

**Genauer gefasst am 01.01.2027 aus dem Bau von AP4b** (Entscheidungen L-85 der leitenden Sitzung; der Zufallstest mit 10.000 bis 160.000 Folgen hat jede dieser Lücken gezeigt): Zwillinge, nicht fertige Dateien und Dateien mit unerlaubtem Namen sind nie Kandidatin. Für die Lagen (a), (b) und (e) der Regel 3 zählen sie trotzdem: Liegt die gesuchte Datei vielleicht unter ihnen, wird gefragt. Die Rückfrage nennt dann nur, was sich wählen lässt (die Datei am alten Platz und „None of these“); die andere Datei steht daneben als „Not added“ mit ihrem Grund. Eine freie Datei, deren Name die Regeln für `path` verletzt, wird nie zugeordnet und nie angeboten: Das Artefakt fehlt, die Datei steht mit ihrem Grund da (Regel 8); nach dem Umbenennen greift im nächsten Lauf die gewöhnliche Regel. Die Datei am Platz einer offenen Rückfrage steht nicht unter den nicht aufgenommenen, auch wenn sie Kandidatin eines anderen Artefakts ist.

| Nr. | Lage | Ergebnis |
| --- | --- | --- |
| 1 | Am Pfad des Artefakts liegt eine Datei mit seinem Hash | Vorhanden. Nichts zu tun; das Gedächtnis merkt sich den Lauf und die Kennung |
| 2 | Am Pfad des Artefakts liegt keine freie Datei (dort liegt nichts, oder eine Datei, die schon einem anderen Artefakt gehört oder für dieses abgelehnt ist). Genau eine freie, nicht abgelehnte Datei hat denselben Inhalt, oder unter mehreren trägt genau eine die gemerkte Kennung; kein anderes Artefakt, das seine Datei noch nicht hat, trägt diesen Hash; und die Datei ist neu für das Artefakt oder trägt die gemerkte Kennung im Dateisystem | **Bewegt.** Der Dienst trägt den neuen Pfad nach (`artifact.relink`). Die Datei darf auch an einem Pfad liegen, den ein anderes Artefakt hält, dessen eigene Datei nicht mehr dort liegt |
| 2a | Wie 2, aber mehrere Artefakte, die ihre Datei noch nicht haben und an deren Pfad keine freie Datei liegt, tragen denselben Hash, ebenso viele freie neue Dateien haben diesen Inhalt, und die Dateinamen (letzter Teil des Pfads) ordnen sie eindeutig eins zu eins zu | **Bewegt**, je Paar. Das ist der umbenannte Ordner mit gleichen Dateien darin |
| 3 | Am Pfad liegt eine freie, nicht abgelehnte Datei mit anderem Hash, und eine der folgenden Lagen trifft zu: (a) eine andere freie Datei, die neu für das Artefakt ist, hat denselben Inhalt, den das Artefakt bisher hatte (Größe über 0); ist eine der Kennungen unbekannt, zählt auch eine alte; (b) die Datei am Pfad hat eine andere Kennung im Dateisystem als gemerkt, und die gemerkte Kennung trägt eine andere Datei, gleich wem sie gehört; (c) die Datei am Pfad ist neu für das Artefakt (dazwischen lag dort nichts), oder in einem Lauf seitdem lag an seinem Pfad nichts Eigenes: Es fehlte, oder die Datei dort gehörte einem anderen (Merkmal `lost`, `01-datenschema.md`, Abschnitt 10); (d) die Datei am Pfad trägt die gemerkte Kennung eines anderen Artefakts, das seine Datei noch nicht hat, oder denselben Inhalt wie dieses (Größe über 0); (e) die Datei am Pfad hat eine andere Kennung als gemerkt oder eine der beiden Kennungen ist unbekannt, und es gibt eine freie Datei gleicher Endung, die neu für das Artefakt ist; (f) die Datei am Pfad trägt nicht die gemerkte Kennung und lag im vorigen Lauf fertig am Pfad eines anderen Artefakts (Angabe `from` des Adapters), und sie ist für dieses nicht abgelehnt: Die Datei eines anderen Artefakts wurde über die eigene geschoben. Eine Datei, die an keinem Pfad eines Artefakts lag, eine von außerhalb, eine neu entstandene und eine Kopie zählen dagegen als neue Fassung (Regel 4) | **Unklar, Art „ersetzt“.** Rückfrage: Kandidatinnen sind die Datei am Pfad und die genannten anderen Dateien. Nichts wird von selbst eingetragen |
| 4 | Am Pfad liegt eine freie, nicht abgelehnte Datei mit anderem Hash, und keine Lage aus Regel 3 trifft zu | **Geändert.** Der Dienst trägt Größe und Hash nach (`artifact.updateFromDisk`) |
| 5 | Das Artefakt hat keine Datei. Es gibt freie, nicht abgelehnte Dateien, die es sein könnten: mit demselben Inhalt (gleich ob neu); oder neu für das Artefakt und ihm ähnlich (gleiche Endung und ähnlicher Name, derselbe Ordner oder die gemerkte Kennung; die Bewertung stammt aus dem Versuch, höchstens fünf) | **Unklar, Art „fehlt“.** Rückfrage mit diesen Kandidatinnen. Sie führt und zeigt höchstens fünf; „None of these“ lehnt alle ab, die in Frage kamen, auch die nicht gezeigten, und eine, die später dazukommt, wird gezeigt |
| 6 | Das Artefakt hat keine Datei und keine Kandidatin | **Fehlt** |
| 7 | Am Pfad des Artefakts liegen Zwillinge; es genügt, dass sich sein Pfad von ihren nur in Groß- und Kleinschreibung unterscheidet | **Unklar, Art „Zwilling“**, ohne Auswahl: Die Zeile sagt, dass zwei Dateien denselben Namen tragen; der Nutzer benennt eine im Dateiverwalter um |
| 8 | Jede Datei, die danach noch frei ist | **Nicht aufgenommen.** Verletzt ihr Name die Regeln für `path` oder ist sie ein Zwilling, steht der Grund dabei; sie lässt sich erst nach dem Umbenennen aufnehmen |

Regel 3 enthält den **Sonderfall aus dem Versuch** („Falle 1“: umbenannt, am alten Namen eine neue Datei, die umbenannte Datei danach neu gespeichert). Von außen ist nicht zu unterscheiden, ob die Datei am alten Platz die geänderte ist oder eine andere. Lage (a) und (b) sind die Regeln des Versuchs; Lage (e) ist sein Vorschlag, hier ohne die Beschränkung auf denselben Ordner, weil eine Datei auch in einen anderen Ordner verschoben worden sein kann. Abnahmepunkt in AP4b: Der Zufallstest zeigt null falsche Zuordnungen, und der Bericht nennt, welcher Anteil der Fälle von selbst zugeordnet wird (im Versuch 94 bis 97 %) und wie oft Lage (e) fragt, obwohl nur gespeichert wurde. **Stand 01.01.2027:** Null gilt bis auf drei Lagen, die zwischen zwei Läufen entstehen und auf der Platte nichts anderes hinterlassen als ein Speichern. (i) und (ii): umbenannt, neu gespeichert, am alten Namen eine neue Datei, und dazu (i) die Endung geändert oder (ii) über eine vorhandene Datei geschoben (auch eine, die erst an den Platz kam, während die eigene geschrieben wurde). (iii): die Datei eines anderen Artefakts **über** die eigene geschoben und dort neu gespeichert, beides zwischen zwei Läufen; die eigene Datei gibt es dann nicht mehr. Nennt das Dateisystem keine Kennungen, reicht weniger: (i) entsteht schon, wenn die umbenannte Datei gewöhnlich geändert wurde oder leer ist, (ii) auch, wenn sie nach ihrem Inhalt einem anderen Artefakt gehört, (iii) auch ohne neues Speichern, wenn die Datei leer ist oder ihr Inhalt am alten Platz noch liegt. Der Test zählt die drei Lagen und lässt nur sie zu. Lage (f) (AP4b, Runden 1 und 2, L-87, L-89, L-90) erkennt einen Teil von (iii): Hat das andere Artefakt seine Datei noch, greift schon vorher etwas anderes (unverändert zieht es nach Regel 2 mit um, und das überfahrene fehlt; verändert, aber mit derselben Kennung, fragt Lage (d)); (f) zählt, wenn das andere Artefakt selbst in einer Rückfrage steht und an seinem Pfad eine Datei liegt. Nicht erkannt wird (iii), wenn das andere Artefakt seine Datei schon in einem früheren Lauf verloren hatte und sie unter einem Namen lag, den kein Artefakt trägt: Es steht sichtbar auf „Missing“ oder in einer Rückfrage, die Datei als „Not added“; über die Datei eines Artefakts geschoben, zählt sie als neue Fassung, wie jede Datei ohne Artefakt; dafür genügt das Darüberschieben allein, auch bei laufender Anwendung (ohne Kennungen auch, wenn die Datei dort noch geschrieben wurde, als der Lauf kam). War sie Kandidatin in der offenen Rückfrage des anderen Artefakts, verliert diese dabei ihre Kandidatin: Aus „Unclear“ wird „Missing“. Gemessen auf denselben Folgen (ein Startwert; ohne (f) / mit (f)): (iii) 146 / 128 in 20.000 Folgen mit Pausen, 4 / 2 in 4.000 Folgen mit einem Lauf nach jeder Änderung; Rückfragen der Art „ersetzt“ 0,4 % und 2 % mehr. Eine weitere Fassung von (f), die bei jeder Datei des Projekts fragte (Runde 1), kam auf 117 und 0, fragte aber 2 % und 15 % öfter, bei laufender Anwendung fast nur bei Dateien ohne Artefakt (eine neue Fassung liegt im Projekt und wird über die alte geschoben; ein Programm speichert über eine Hilfsdatei): Das widerspräche dem, was der Nutzer kennt (ersetzen zählt als neue Fassung), und ist deshalb nicht gebaut. **Der Nutzer hat am 01.01.2027 entschieden (Entscheidung Nr. 98): Die drei Lagen werden hingenommen.** Die Anwendung bleibt dann ohne Rückfrage bei der Datei am alten Namen; die andere Datei steht als „Not added“ da, und der Nutzer stellt es von Hand richtig. Die andere Möglichkeit, Lage (e) ohne „gleiche Endung“ (dann fragte nach einer Pause der Anwendung rund jede zweite statt jede fünfte gespeicherte Datei, und ein Teil der Lagen bliebe trotzdem), ist damit verworfen.

**Viele Dateien auf einmal** (01.01.2027, AP4b, Runde 1): Kommen für die Regeln 3 und 5 mehr als hundert Dateien aus demselben Grund in Frage, werden für ein Artefakt nur die hundert nächstliegenden verglichen: die fünfzig im Alphabet um seinen Namen und fünfzig aus seinem Ordner; von langen Namen zählen die ersten 32 Zeichen. Sind diese alle abgelehnt, sieht der Abgleich die übrigen an. Ist unter den verglichenen keine ähnliche, gilt Regel 6. So bleibt ein Lauf auch mit 2.000 gespeicherten und 2.000 neuen Dateien bei rund 110 ms (vorher rund 2 s). Der Preis: Unter mehr als hundert neuen Dateien gleicher Endung kann eine ähnliche Datei, die weder im Namen noch im Ordner nahe liegt, nicht unter den fünf stehen; im Grenzfall steht das Artefakt dann auf „fehlt“ statt in einer Rückfrage. Still falsch zugeordnet wird dadurch nichts.

Warum die Rückfragen selten bleiben: Solange die Anwendung läuft, kommt der Abgleich kurz nach jeder Änderung; „neu für das Artefakt“ ist dann nur, was im selben Augenblick dazukam. Mehr sammelt sich nur an, während die Anwendung geschlossen war.

**Zwei Artefakte mit demselben Pfad** sind im Modell erlaubt. Sie entstehen, wenn eine Datei an den Platz einer fehlenden tritt (bewegt nach Regel 2, oder dort neu aufgenommen), oder durch Undo. Die Datei gehört dem Artefakt, dem die Regeln sie geben; das andere ist fehlend oder unklar. Ein fehlendes Artefakt hält also keinen Platz frei: Eine andere Datei darf dorthin, in der Anwendung wie außerhalb.

**Eine offene Rückfrage bleibt offen.** Die Regeln 3 und 5 stützen sich nur auf das Modell und das Gedächtnis, und beide ändern sich für ein Artefakt erst, wenn es seine Datei wieder hat oder der Nutzer geantwortet hat. Ein weiterer Abgleich und ein Neustart ergeben dieselbe Rückfrage, solange sich an der Platte nichts ändert (Gesetz in `05-teststrategie.md`, Abschnitt 3). Beruht die Rückfrage nur auf Lage (e), gilt die Regel, die dann passt, sobald sich die Platte so ändert, dass die Lage eindeutig wird. Beruht sie auf (a) bis (d) oder (f), bleibt sie, bis der Nutzer geantwortet hat oder die Datei mit dem eingetragenen Inhalt wieder da ist (geändert am 01.01.2027, AP4b: Sonst trug Regel 4 still „geändert“ ein, wenn der Nutzer vor seiner Antwort die umbenannte Datei speicherte).

**Das Gedächtnis läuft mit.** Seit dem 01.01.2027 (AP4b) bekommt der Abgleich immer alle Dateien: Liest der Adapter nur einen Ausschnitt neu, gibt er trotzdem das Ganze zurück, und alles andere steht darin, wie es zuletzt gelesen wurde; der Abgleich weiß vom Ausschnitt nichts. Das Gedächtnis läuft nicht mit, solange die Datei eines Artefakts nicht fertig ist: Was in dieser Zeit auftaucht, bleibt neu für das Artefakt. (Vorher galt ein Artefakt außerhalb des Ausschnitts oder mit nicht fertiger Datei als gesehen; bei der nicht fertigen Datei machte das eine zugleich aufgetauchte Datei „alt“ und führte später still zu „geändert“.) Wird ein Artefakt gelöscht, behält der Dienst sein Gedächtnis, bis das Projekt geschlossen wird: Holt Undo es zurück, weiß der Abgleich noch, was es zuletzt hatte, und zeigt „Missing“ statt einer Rückfrage. Solange es nicht im Modell ist, gilt für seinen Platz, was Lage (c) sagt: Was danach dort liegt und nicht den eingetragenen Inhalt hat, nimmt es nicht still an (01.01.2027, AP4b).

**Die Rückfrage** (`docs/skizzen/v0.1b/02-dateien-dialoge`): Sie nennt das Artefakt und je Kandidatin Ordner, Größe und Datum der letzten Änderung; die Datei am alten Platz ist als solche benannt. Wählt der Nutzer eine Datei, trägt der Dienst Pfad, Größe und Hash nach (`artifact.relink`, am alten Platz `artifact.updateFromDisk`); die übrigen Kandidatinnen bleiben frei. Wählt er „None of these“, kommen alle Kandidatinnen in `rejected`, und das Artefakt gilt als fehlend; lag eine davon an seinem Platz, steht sie danach als eigene, nicht aufgenommene Datei da. Bricht er ab, bleibt es unklar. Die Anwendung öffnet die Rückfrage nie von selbst über die Arbeit des Nutzers; sie steht an der Zeile der Datei und am Befund.

**Heilen.** Stimmt bei einem vorhandenen Artefakt der Titel nicht mit dem Dateinamen überein (das kann nur von außen oder ab v0.1c durch das Zusammenführen kommen), trägt der Dienst den Titel beim Abgleich nach (`artifact.relink` auf denselben Pfad).

**Vormerkung für v0.1c:** Der Abgleich erkennt dann Platzhalter nicht geladener großer Dateien (Zeigerdateien, Abschnitt 9) und hält sie nicht für geändert.

**Solange die Anwendung läuft,** liefert die Dateiüberwachung nur den Hinweis, dass sich etwas geändert hat. **Wann sie begonnen hat** (AP5a, 01.01.2027): Der Start der Überwachung gilt erst, wenn sie eine eigene Änderung gemeldet hat: Die Anwendung ändert dafür eine eigene Hilfsdatei im Projektordner, nicht unter `files/` (`.watch.platform-part`, danach gelöscht), ohne je einer Verknüpfung zu folgen. Grund: Unter Windows kehrt die Bibliothek zurück, bevor sie überwacht; bei GitHub gingen ohne die Hilfsdatei 1 und 3 von 200 Änderungen gleich nach dem Start verloren, auf einem ausgelasteten Rechner 180 und 196, mit ihr keine. Liegt unter dem Namen der Hilfsdatei etwas anderes als eine gewöhnliche Datei, die leer ist oder genau ein „x“ enthält (eine Verknüpfung, ein Ordner, eine fremde Datei), rührt die Anwendung es nicht an, und die Überwachung gilt als nicht möglich; ebenso, wenn sie 10 Sekunden lang nichts meldet oder die Anwendung die Datei dort nicht anlegen kann. Der Dienst liest beim Öffnen sofort und, sobald die Überwachung begonnen hat, noch einmal. Die Bibliothek verschweigt außerdem eine Datei, die ersetzt und im selben Augenblick gelöscht oder wegbewegt wird; der Adapter vergleicht deshalb bei jedem Hinweis auch die Änderungszeiten der bekannten Ordner. **Was die Überwachung am Mac nie meldet** (AP6a, 02.01.2027, gemessen auf dem Mac bei GitHub, zwei Messläufe; Rohdaten in `docs/plan/v0.1b/ap06a-messwerte/`): Eine Datei, die einmal einen zweiten Namen hatte (`link`, dann `unlink`), meldet dort ihr endgültiges Löschen nicht mehr, auch nicht nach einem neuen Start der Überwachung. Aus dem Projekt hinausbewegt (so legt ein Dateiverwalter eine Datei in den Papierkorb; mit dem Papierkorb des Systems selbst ist es nicht gemessen), umbenannt, geändert und neu gespeichert wird auch sie gemeldet. Der Adapter vergibt am Mac deshalb an keiner Datei, die bleibt, einen zweiten Namen mehr (unten, „Umbenennen, ohne je zu ersetzen“). Es bleibt: Hat eine Datei des Nutzers selbst einen zweiten Namen, bemerkt die Anwendung am Mac ihr endgültiges Löschen erst beim nächsten Lesen. Nach dem Quelltext der Bibliothek lässt sie auf jedem System außerdem weg, was sie in einem Bündel als angelegt und wieder gelöscht sieht; beobachtet ist das nicht. Hat der Dienst eine solche Datei dazwischen gelesen, gilt sie als vorhanden bis zum nächsten Lesen. **Was das auffängt:** Gelesen wird beim nächsten Hinweis im selben Ordner, nach jeder eigenen Dateiaktion und immer, wenn das Fenster nach vorn kommt (`host.checkForChanges()`); ein Test hält fest, dass der Dienst dann findet, was keine Überwachung gemeldet hat. Zusätzlich nach einer eigenen Dateiaktion ein zweites Mal zu lesen, ist geprüft und verworfen (AP6a: ein Lesen mehr je Handlung, und es schlösse die Lücke am Mac nicht). 150 ms nach dem letzten Hinweis läuft der Abgleich, spätestens aber 1 s nach dem ersten (Versuch 3), damit ein Programm, das laufend schreibt, ihn nicht für immer aufschiebt. Er darf sich auf die betroffenen Ordner beschränken, wenn das Ergebnis dasselbe ist wie beim Abgleich über alles; ein Test belegt das. Kommt während des Lesens ein Hinweis zu einem Ordner, der schon gelesen ist, wird neu gelesen, höchstens dreimal hintereinander; danach gilt das letzte Ergebnis, und der nächste Hinweis stößt den nächsten Lauf an. Startet die Überwachung nicht (etwa auf einem Netzlaufwerk), arbeitet die Anwendung ohne sie weiter: Der Abgleich läuft dann, wenn das Fenster nach vorn kommt und nach jeder eigenen Dateiaktion; das Protokoll des Dienstes hält es fest.

**Eine Reihe je Projekt.** Alles, was der Dateidienst an einem Projekt ändert, läuft nacheinander: Abgleich, Aufnehmen, Umbenennen, Verschieben, Löschen, Anlegen, die Antwort auf eine Rückfrage. Neben der Reihe laufen die Aufrufe, die nur lesen oder einen Dialog öffnen: der Dateizustand, das Lesen für die Vorschau, das Wählen und Annehmen von Dateien, Öffnen, Zeigen, Pfad kopieren. Eine Vorschau wartet also nie hinter einem langen Kopieren; Umbenennen und Löschen warten dahinter. Kopiert die Anwendung gerade einen Ordner hinein, wartet der Abgleich, bis die Dateien eingetragen sind; er sieht also nie halb aufgenommene Dateien. Befehle am Modell warten darauf nicht: Der Nutzer arbeitet weiter. Wird das Projekt geschlossen, während kopiert wird, bricht das Kopieren ab wie bei `files.cancel` (unten, „Aufnehmen“).

**Beim Öffnen wartet niemand auf den Abgleich.** `projects.open` antwortet sofort mit dem Modell. Der Dateizustand trägt `scanning: true`, bis der erste Abgleich fertig ist; erst danach zeigt die Oberfläche Zustände an Dateien.

### Der Dateizustand

Der Dienst hält je Sitzung, was der letzte Abgleich ergeben hat, und gibt es dem Fenster (`files.status`, Ereignis `files.changed`; `02-befehle.md`, Abschnitt 8):

```ts
interface FileStatus {
  scanning: boolean;                 // der erste Abgleich läuft noch
  watching: boolean;                 // die Dateiüberwachung läuft
  folders: string[];                 // alle Ordner unter files/, auch leere, als Pfade
  missing: Id[];                     // Artefakte ohne Datei und ohne Kandidatin
  unclear: Array<{
    artifact: Id;
    kind: 'missing' | 'replaced' | 'twin';
    candidates: Array<{ path: string; size: number; modified: string; inPlace?: boolean }>;
  }>;
  unregistered: Array<{ path: string; size: number; modified: string; problem?: 'name' | 'twin' }>;
  problem?: { code: string; message: TextRef }; // das letzte Lesen scheiterte; es gilt der Stand davor. `message` ist wie bei jeder Meldung ein Verweis auf einen Text, nicht der Text
}
```

`modified` ist die Änderungszeit als Zeitpunkt in UTC, auf Sekunden genau, nur zum Anzeigen. `problem` am Dateizustand selbst (ergänzt am 02.01.2027 mit AP6a) steht dabei, wenn das letzte Lesen scheiterte, etwa weil das Laufwerk weg ist: Der Dienst trägt dann nichts ein, und alles andere im Dateizustand ist der Stand davor. `inPlace` kennzeichnet die Kandidatin, die am Pfad des Artefakts liegt. Eine Kandidatin, die nicht am Platz ihres Artefakts liegt, steht auch unter `unregistered` und lässt sich aufnehmen; das gilt für die fragenden Artefakte als Ablehnung dieser Datei. Der Dateizustand enthält nur Pfade innerhalb des Projekts, nie einen Pfad des Rechners.

### Was von selbst geschieht und was nicht

| Ereignis | Die Anwendung |
| --- | --- |
| Eine aufgenommene Datei wurde außerhalb geändert | trägt Größe und Hash nach |
| Eine aufgenommene Datei wurde außerhalb umbenannt oder verschoben, Inhalt gleich | trägt den Pfad nach; der Titel folgt dem Dateinamen |
| Umbenannt und zugleich geändert, oder mehrere Kandidatinnen | fragt |
| Eine aufgenommene Datei wurde außerhalb gelöscht | zeigt „Missing“. Das Artefakt und seine Verknüpfungen bleiben, bis der Nutzer es löscht. Taucht die Datei wieder auf, ist der Zustand weg |
| Ein Programm legt eine neue Datei unter `files/` ab | zeigt sie als „Not added“. Sie wird nicht von selbst aufgenommen |

Warum eine neue Datei nicht von selbst aufgenommen wird: Programme legen neben ihre Dateien Hilfsdateien, die keine Ausnahmeliste vollständig kennt. Würde jede davon ein Artefakt, bekäme sie ein Kürzel, stünde in jeder Liste und ließe sich nur über einen Befehl wieder entfernen. So entscheidet der Nutzer mit einem Klick, was zum Projekt gehört; der Versuch 3 hat neue Dateien ebenso als Zustand geführt. Ab v0.1c werden auch nicht aufgenommene Dateien gesichert; sie gehen also nicht verloren.

**Vom Nutzer am 31.12.2026 mit der Skizze 1 bestätigt (Entscheidung Nr. 94).** Das Konzept sagt, von ihm bestätigt: „Eine neue Datei aus einem Programm zieht der Nutzer in die Anwendung, oder er speichert sie über ‚Im Dateimanager zeigen‘ direkt in den Ordner.“ Mit „Not added“ bleibt das möglich, kostet aber einen Klick mehr. Die Leitung hat ihn mit der Skizze 1 gefragt (28.12.2026); er hat der gezeichneten Fassung zugestimmt, und ihm ist gesagt, dass es sich leicht umstellen lässt. Wollte er später „sofort von selbst“, änderte sich nur eines: Der Dienst nähme eine Datei der Regel 8 ohne Namensproblem sofort auf (`artifact.register` mit der Herkunft `external`, kein Undo-Schritt); „Not added“ bliebe dann nur für Dateien, deren Name nicht geht, und für Zwillinge.

Wo eine nicht aufgenommene Datei erscheint: im Ordnerbaum an ihrem Platz, und in der Ansicht „Unlinked“ als eigene Gruppe über der Tabelle (das Konzept verlangt „eine Liste zeigt Dateien ohne Zuordnung“). Nicht in „All files“ und nicht in der Suche: Beide zeigen Objekte, und eine nicht aufgenommene Datei ist keines. An ihr hängt keine Verknüpfung und keine Notiz, und sie hat keinen Inspector; aufnehmen, öffnen, im Dateiverwalter zeigen, umbenennen und löschen gehen.

### Aufnehmen

Drei Wege führen zu einem Artefakt. Jeder ist für das Modell ein Undo-Schritt.

1. **Von außerhalb: ziehen oder wählen.** Der Nutzer zieht Dateien oder einen Ordner ins Fenster oder wählt sie über „Add files“. Die Anwendung kopiert sie nach `files/`; die Originale bleiben, wo sie sind. Danach führt der Dienst einen `batch` aus: je Datei `artifact.register`, und wenn auf ein Objekt gezogen wurde, je Datei eine Verknüpfung `has-file`.
2. **Schon im Projekt:** eine Datei im Zustand „Not added“ aufnehmen. Nichts wird kopiert.
3. **Neu anlegen:** eine leere Datei mit einem Namen, den der Nutzer eingibt (Konzept, „Dateiverwaltung“: „Neue Dateien und Ordner lassen sich direkt in der Anwendung anlegen“).

Regeln für das Kopieren:

- **Wohin.** Auf eine Ordnerzeile gezogen: in diesen Ordner. Sonst schlägt die Anwendung je Datei den Standardordner ihres Typs vor (unten). Bei einem ganzen Ordner wählt der Nutzer in der Vorschau: den Ordner behalten (`files/<Name des Ordners>/…`, mit seinen Unterordnern) oder die Dateien nach Typ einsortieren.
- **Vorschau bei einem Ordner** (`08-klaerungen.md`, Punkt 31): Zahl der Dateien, Gesamtgröße, wie viele die Ausnahmeliste auslässt. Einzelne Dateien nimmt die Anwendung ohne Rückfrage auf.
- **Gleicher Name am Ziel** (so entschieden vom Nutzer am 31.12.2026 mit der Skizze 2; vorher bekam die neue Datei still eine Zahl am Namen). Zuerst die Fälle ohne Rückfrage: Trägt ein Artefakt ohne Datei genau diesen Pfad und denselben Inhalt, wird die Datei dorthin kopiert und nicht neu aufgenommen; der Abgleich gibt sie dem fehlenden Artefakt zurück, mit allen seinen Verknüpfungen. Liegt dort schon eine Datei mit demselben Inhalt, wird nichts kopiert; ist sie nicht aufgenommen, wird sie aufgenommen. Liegt dort eine Datei mit anderem Inhalt, **fragt die Anwendung, bevor sie etwas kopiert**, mit drei Möglichkeiten, die für alle betroffenen Dateien dieses Vorgangs gelten:
  - **Ersetzen:** Die vorhandene Datei kommt in den Papierkorb, die neue tritt an ihre Stelle. Ihr Artefakt bleibt dasselbe, mit Kürzel und allen Verknüpfungen; der Dienst trägt Größe und Hash nach (`artifact.updateFromDisk`). War die vorhandene Datei nicht aufgenommen, wird die neue aufgenommen. Ersetzen ist kein Undo-Schritt; die alte Fassung liegt im Papierkorb.
  - **Beide behalten:** Die neue Datei bekommt eine Zahl vor der Endung (`case-2.step`) und wird als eigene Datei aufgenommen.
  - **Abbrechen:** Der ganze Vorgang endet; nichts ist kopiert, nichts eingetragen.

  Überschrieben wird auch beim Ersetzen nichts: Erst wenn die alte Datei im Papierkorb liegt, wird die neue an ihren Platz gebracht; nimmt der Papierkorb sie nicht an, bleibt alles, wie es war.
- **Atomar je Datei.** Die Kopie entsteht unter einem Hilfsnamen im Zielordner (Endung `.platform-part`, steht in der Ausnahmeliste), wird auf die Platte gezwungen und dann umbenannt. Bricht etwas ab, liegt nie eine halbe Datei unter dem endgültigen Namen. Findet der Abgleich beim Öffnen eine liegengebliebene Hilfsdatei, löscht er sie. Endgültig löscht die Anwendung nur Dateien, die sie selbst angelegt hat, und zwar drei Arten (seit AP5a, 01.01.2027): die Hilfsdateien der Kopien; eine leere Datei, die kurz einen neuen Namen freihält; die Hilfsdatei, mit der die Überwachung ihren Beginn prüft (unten, „Solange die Anwendung läuft“). **Umbenennen, ohne je zu ersetzen:** Node hat dafür keinen Aufruf. Unter Linux und Windows bekommt eine Datei deshalb zuerst einen zweiten Namen (das scheitert, wenn dort etwas liegt) und verliert dann den alten; das ist lückenlos. **Am Mac geht es anders** (AP6a, Entscheidung L-104 vom 02.01.2027): Dort hält eine leere Datei mit Markierung den Platz, und die fertige Datei wird über sie umbenannt, beim Aufnehmen, Ersetzen, Umbenennen und Verschieben. Unmittelbar davor prüft der Adapter, dass am Platz noch seine eigene leere Datei liegt: eine gewöhnliche Datei, leer, Dateinummer und Laufwerk wie ihre Markierung. Sonst lehnt er ab wie bei „Name vergeben“ und fasst nichts Fremdes an, auch keinen Ordner und keine Verknüpfung. Zwischen dieser Prüfung und dem Umbenennen bleibt ein Fenster von zwei Aufrufen: Was jemand genau dann unter diesen neuen Namen legt, wird ersetzt. Der Grund für den anderen Weg steht oben („Was die Überwachung am Mac nie meldet“); der Preis ist dieses Fenster, und am Mac liegt kurz, nach einem Absturz bis zum nächsten Öffnen, eine leere Datei unter dem endgültigen Namen. Die leere Datei hält den Platz außerdem für einen Ordner unter Windows (Windows setzte sonst einen Ordner an die Stelle einer Datei, die zwischen Prüfen und Umbenennen dort auftaucht; auch hier mit dem Vergleich von Dateinummer und Laufwerk) und, auf jedem System, für eine Datei, wo das Dateisystem keinen zweiten Namen für eine Datei kennt (etwa exFAT); dort zählt vor dem Umbenennen nur „noch leer“, weil die Dateinummern dort nicht verlässlich sein müssen. Welcher Weg gilt, sagt die Platte; die Abbruch-Tests und die Testreihe des Ports laufen unter Linux und Windows auch mit dem Weg des Mac. Nach einem Absturz entfernt das nächste Öffnen sie nur, wenn sie der zweite Name ihrer Markierung und noch leer ist (`*.place.platform-part`); die Markierung selbst entfernt es immer. Wo es keine zweiten Namen gibt, bleibt sie liegen: Nichts unterschiede sie von einer leeren Datei des Nutzers. **Das Kennzeichen „aus dem Netz geladen“** (L-93): Unter Windows behält die Kopie es (`Zone.Identifier`), wo das Dateisystem am Ziel es tragen kann; lässt es sich nicht übertragen, wird trotzdem kopiert. Am Mac behält sie es in v0.1b nicht: Node hat dort keinen Zugang zu den Zusatzangaben einer Datei (offen, `docs/STATUS.md`).
- **Abbruch.** Scheitert eine Datei (kein Platz, nicht lesbar), bricht der Nutzer ab (`files.cancel`) oder wird das Projekt währenddessen geschlossen, entfernt die Anwendung die schon kopierten Dateien dieses Vorgangs wieder, über den Papierkorb, und das Modell bleibt, wie es war. Eingetragen wird erst, wenn alle Dateien da sind. Genauer seit dem 01.01.2027 (der Port aus AP4b): Kopiert wird in zwei Schritten. Zuerst entstehen alle Kopien vollständig unter Hilfsnamen; dann bekommen sie ihre Namen, alle oder keine. Bis dahin liegt unter keinem endgültigen Namen etwas, also gibt es bei einem Abbruch nichts, was in den Papierkorb müsste: Die Hilfsdateien werden verworfen. Beim Ersetzen legt der Dienst die alte Datei erst dann in den Papierkorb, wenn die neue sicher unter ihrem Hilfsnamen liegt.
- **Namen.** Ein Name wird in NFC gebracht. Verletzt er die Regeln für `path` (`01-datenschema.md`, 7.9), nennt die Anwendung die Datei mit dem Grund und nimmt sie nicht auf; die übrigen kommen an.
- Symbolische Verknüpfungen in einem gezogenen Ordner werden ausgelassen und mitgezählt.

**Verweise** (`url`, `cloud`) haben keine Datei. Sie entstehen mit dem Befehl `artifact.addReference`, ohne Platte.

### Standardordner je Dateityp

Der Vorschlag hängt nur an der Endung, ohne Rücksicht auf Groß- und Kleinschreibung. Die Liste ist ein Anfang und wächst mit den Integrationen.

| Ordner | Endungen |
| --- | --- |
| `electronics` | `kicad_pro`, `kicad_sch`, `kicad_pcb`, `kicad_sym`, `kicad_mod`, `kicad_dru`, `kicad_wks`, `sch`, `brd`, `lbr`, `gbr`, `gtl`, `gbl`, `gts`, `gbs`, `gto`, `gbo`, `gko`, `gm1`, `drl`, `xln`, `net`, `cir`, `asc` |
| `mechanical` | `step`, `stp`, `iges`, `igs`, `stl`, `3mf`, `amf`, `obj`, `ply`, `f3d`, `f3z`, `fcstd`, `sldprt`, `sldasm`, `slddrw`, `x_t`, `sat`, `scad`, `dxf`, `dwg`, `gcode`, `bgcode`, `blend` |
| `documentation` | `pdf`, `md`, `markdown`, `txt`, `rtf`, `doc`, `docx`, `odt`, `xls`, `xlsx`, `ods`, `csv`, `ppt`, `pptx`, `odp`, `html`, `htm`, `tex` |
| `assets` | Bilder, Ton und Film (`png`, `jpg`, `jpeg`, `gif`, `webp`, `bmp`, `tif`, `tiff`, `svg`, `heic`, `ico`, `psd`, `xcf`, `ai`, `mp3`, `wav`, `mp4`, `mov`, `webm`) und alles, was keine der anderen Zeilen nennt |
| `tests` | keine. Diesen Ordner wählt der Nutzer selbst |

Dieselbe Liste gibt die Vorgabe für die Rolle einer neuen Verknüpfung: `document`, wenn der Standardordner `documentation` ist, sonst `original`. Der Nutzer ändert sie im Inspector.

### Umbenennen, Verschieben und Löschen in der Anwendung

Reihenfolge immer: erst die Platte, dann das Modell. Gelingt der Schritt an der Platte nicht, ändert sich nichts, und der Aufruf antwortet mit dem Fehler.

| Aktion | An der Platte | Im Modell |
| --- | --- | --- |
| Datei umbenennen | umbenennen | `artifact.relink`: neuer Pfad, der Titel folgt |
| Dateien verschieben | verschieben; mehrere als Ganzes oder gar nicht | je Datei `artifact.relink`, zusammen ein Änderungssatz |
| Ordner umbenennen oder verschieben | den Ordner | `artifact.relink` für jedes Artefakt darin, ein Änderungssatz |
| Datei löschen | in den Papierkorb | `object.delete` |
| Ordner löschen | den ganzen Ordner in den Papierkorb | `object.delete` für alle Artefakte darin, ein Änderungssatz |
| Eintrag einer fehlenden Datei löschen | nichts | `object.delete` |
| Datei im Zustand „Not added“ löschen | in den Papierkorb | nichts |

- Ein Ziel, an dem auf der Platte schon etwas liegt, lehnt die Anwendung ab; sie überschreibt nie, was sie dort vorfindet (am Mac und auf Dateisystemen ohne zweite Namen mit dem Fenster aus „Umbenennen, ohne je zu ersetzen“). Das gilt auch, wenn sich die Namen nur in Groß- und Kleinschreibung oder in der Normalform unterscheiden. Ausnahme: Dieselbe Datei nur in der Schreibweise umbenennen (`Case.step` → `case.step`) geht. Geprüft wird vor dem Schritt an der Platte, gegen die Platte. Ein fehlendes Artefakt hält seinen Platz nicht frei: Eine Datei darf dorthin, und danach tragen zwei Artefakte denselben Pfad (oben, „Zwei Artefakte mit demselben Pfad“).
- Ein Pfad in einem Aufruf meint die Datei dort und das Artefakt, dem der Abgleich sie gegeben hat. Ein zweites, fehlendes Artefakt mit demselben Pfad bleibt, wie es ist. Bei einem Ordner gehen auch die fehlenden Artefakte mit, deren Pfad in ihm liegt: Wird er umbenannt oder verschoben, folgt ihr Pfad; wird er gelöscht, werden sie mitgelöscht. Sonst blieben Einträge in einem Ordner zurück, den es nicht mehr gibt.
- Vor dem Löschen zeigt die Rückfrage, was mitgeht: die Zahl der Dateien und der Verknüpfungen. Welche Artefakte betroffen sind, sagt der Dienst (`files.previewDelete`); die Oberfläche rät es nicht aus Pfaden.
- Den Papierkorb erreicht der Dienst über die Schnittstelle, die `apps/desktop` bereitstellt, wie bei `projects.remove`. Nimmt der Papierkorb die Datei nicht an, bleibt alles, wie es war.
- Unter Windows kann eine Datei, die ein anderes Programm geöffnet hat, gesperrt sein. Die Anwendung sagt dann, dass die Datei gerade benutzt wird, und ändert nichts.

### Undo und Dateien

Die Regel: **Undo und Redo ändern das Modell und fassen die Platte nie an.** Daraus folgt je Aktion:

| Aktion | Auf dem Undo-Stapel | Was Undo bewirkt |
| --- | --- | --- |
| Aufnehmen (ziehen, wählen, „Add to project“, neue Datei), mit den Verknüpfungen eines Ziehens auf ein Objekt | ja, ein Schritt | Artefakte und Verknüpfungen verschwinden. Die Dateien bleiben unter `files/` und stehen als „Not added“ da. Redo nimmt sie wieder auf |
| Verknüpfen, Rolle ändern, Beschreibung ändern, Verweis anlegen oder ändern | ja | wie bei jedem Objekt |
| Löschen | ja, ein Schritt | Artefakt und Verknüpfungen kommen zurück. Die Datei liegt im Papierkorb; bis der Nutzer sie von dort zurücklegt, steht „Missing“ da. Die Rückfrage vor dem Löschen sagt das |
| Umbenennen und Verschieben in der Anwendung | nein | – |
| Was die Anwendung nachträgt, weil sich außerhalb etwas geändert hat (Pfad, Größe, Hash), auch nach der Antwort auf eine Rückfrage | nein | – |

Warum Umbenennen und Verschieben keine Undo-Schritte sind: Der Pfad im Modell trägt nur nach, wo die Datei liegt. Nähme Undo ihn zurück, läge die Datei weiter am neuen Ort, und der nächste Abgleich trüge den neuen Pfad sofort wieder ein. Ein Undo, das auch die Datei zurückbewegt, müsste scheitern können, wenn sich an der Platte inzwischen etwas getan hat, und stünde dann allen älteren Schritten im Weg. Zurücknehmen heißt hier: noch einmal umbenennen. Alles, was nur den Stand der Platte nachträgt, läuft mit der Herkunft `external` (`02-befehle.md`, Abschnitt 6).

### Öffnen, zeigen, lesen

- **Öffnen:** Ein Doppelklick öffnet die Datei im Programm, das das System dafür vorsieht. Das tut der Hauptprozess; der Pfad des Rechners kommt nie ins Fenster. Die Anwendung startet dabei selbst kein Programm mit einer Befehlszeile. **Ausführbare Dateien öffnet sie nie;** sie zeigt sie stattdessen im Dateiverwalter. Als ausführbar gilt, geprüft im Hauptprozess am Namen, wie er im Augenblick des Öffnens auf der Platte steht, ohne Rücksicht auf Groß- und Kleinschreibung:
  - unter Windows üblich: `exe`, `com`, `scr`, `pif`, `cpl`, `msi`, `msp`, `msc`, `bat`, `cmd`, `ps1`, `psm1`, `vbs`, `vbe`, `js`, `jse`, `wsf`, `wsh`, `hta`, `reg`, `scf`, `lnk`, `url`, `inf`, `jar`, `application`, `appref-ms`, `gadget`;
  - am Mac üblich: `app`, `command`, `tool`, `action`, `workflow`, `scpt`, `scptd`, `applescript`, `osax`, `prefpane`, `pkg`, `mpkg`, `dmg`, `terminal`, `inetloc`, `webloc`, `fileloc`;
  - unter Linux und überall: `sh`, `bash`, `zsh`, `fish`, `csh`, `ksh`, `run`, `bin`, `desktop`, `appimage`, `deb`, `rpm`, `py`, `pyw`, `pl`, `rb`, `php`;
  - am Mac und unter Linux außerdem jede Datei ohne Endung, die das Ausführungsrecht trägt.

  Die Liste steht fest an einer Stelle in `apps/desktop` und gilt auf jedem System ganz; ein Test prüft jeden Eintrag.
- **Verweis öffnen:** Eine Adresse öffnet der Hauptprozess im Browser des Nutzers, und nur, wenn sie mit `https://` oder `http://` beginnt. Geprüft wird beim Anlegen und noch einmal vor dem Öffnen.
- **Im Dateiverwalter zeigen** und **Pfad kopieren** (`08-klaerungen.md`, Punkt 26): ebenfalls über den Hauptprozess.
- **Lesen für die Vorschau:** Das Fenster bekommt den Inhalt einer aufgenommenen Datei in Stücken über das Protokoll (`files.read`). Es lädt nie selbst eine Datei von der Platte, und die Inhaltsrichtlinie des Fensters bleibt, wie sie ist. Was eine Vorschau hat, entscheidet die Endung:
  - **Bild** (`png`, `jpg`, `jpeg`, `gif`, `webp`, `bmp`): bis 25 MB; darüber steht „No preview“ mit „Open file“.
  - **PDF** (`pdf`): ohne Obergrenze; geladen werden nur die Stücke, die die gezeigte Seite braucht.
  - **Text** (`txt`, `md`, `markdown`, `csv`, `tsv`, `json`, `xml`, `yaml`, `yml`, `toml`, `ini`, `log`, `tex`, `c`, `h`, `cpp`, `hpp`, `ino`, `py`, `js`, `ts`, `html`, `css`, `sh`, `scad`, `gcode`, `kicad_sch`, `kicad_pcb`, `kicad_pro`, `net`): die ersten 256 KiB, gelesen als UTF-8 (mit oder ohne BOM; UTF-16 nur mit BOM); `md` und `markdown` gelesen als Markdown, alles andere in Festbreitenschrift. Enthält der Anfang ein Null-Byte, gilt die Datei nicht als Text.
  - **Alles andere:** keine Vorschau in v0.1b („No preview for this file type“), mit Name, Größe und „Open file“.

  Jedes Stück trägt ein Kennzeichen aus Größe und Änderungszeit der Datei; ändert es sich zwischen zwei Stücken, beginnt die Vorschau neu. `files.read` und `files.progress` schreiben keine Zeile je Aufruf ins Protokoll des Dienstes, nur Fehler.

### Ausnahmeliste

Diese Muster werden nie als Artefakt aufgenommen, nie in der Dateiansicht gezeigt und nie gesichert. Ein Muster gilt für jeden Teil eines Pfads; ohne Rücksicht auf Groß- und Kleinschreibung, weil Windows und der Mac sie bei Namen nicht unterscheiden. `*.platform-part` ist seit v0.1b dabei (Hilfsname beim Kopieren, Abschnitt „Aufnehmen“). Die Anwendung legt sie ab v0.1c als `.gitignore` ins Projekt. Integrationen ergänzen ihre eigenen Muster.

```gitignore
# Betriebssystem
.DS_Store
.AppleDouble
._*
.Spotlight-V100
.fseventsd
.Trashes
Thumbs.db
ehthumbs.db
[Dd]esktop.ini
$RECYCLE.BIN/

# Office: Besitzer- und Sperrdateien
~$*
.~lock.*#

# KiCad: Sperrdatei, lokale Einstellungen, Cache, Sicherungen
~*.lck
*.kicad_prl
fp-info-cache
*-backups/
*-bak
_autosave-*

# FreeCAD: Sicherungen
*.FCStd[0-9]
*.FCStd[0-9][0-9]
*.FCBak

# PlatformIO
.pio/

# Editoren
*.bak
*.tmp
*.swp
*~

# Anwendung
.platform/local/
.platform/pending.json
.platform/**/*.next
*.platform-part
```

Belege je Eintrag: Bericht des Agenten, zusammengefasst in `08-klaerungen.md`, Punkt 24. Drei Einträge stammen nur aus Sammlungen der Gemeinschaft und nicht vom Hersteller: `.~lock.*#`, `*-backups/`, `_autosave-*`.

### Wann eine Datei „fertig“ ist

Diese eine Regel gilt überall. Sie hat zwei Stufen, weil Erkennen und Sichern verschieden vorsichtig sein müssen.

| Stufe | Wann | Bedingung |
| --- | --- | --- |
| Erkennen: Abgleich und Hash | 150 ms nach dem letzten Ereignis der Dateiüberwachung, und bei jedem Start | Die Änderungszeit der Datei liegt mindestens 0,5 Sekunden zurück, und Größe und Änderungszeit sind vor und nach dem Hashen gleich. Sonst wird später erneut versucht. Liegt die Änderungszeit in der Zukunft (ausgepacktes Archiv, falsche Uhr), zählt stattdessen, dass die Datei 0,5 Sekunden lang unverändert gesehen wurde (AP5a) |
| Sichern: in einen Sicherungspunkt aufnehmen | beim Sichern | Die Datei ist seit mindestens 5 Sekunden unverändert und lesbar: Unter Windows lässt sie sich zum Lesen öffnen. Ist sie ein Archiv (FreeCAD, 3MF, XLSX), ist es vollständig lesbar. Eine Sperrdatei ihres Programms daneben ist nur ein Hinweis |

**Sperrdateien und Warten** (Entscheidung 66, gilt ab v0.1c): Eine Sperrdatei eines anderen Programms ist nur ein Hinweis. Das automatische Sichern wartet nicht darauf, dass das andere Programm die Datei schließt. Speichert ein Programm mehrere Dateien nacheinander, kann so ein Zwischenstand gesichert werden; die nächste Sicherung berichtigt das.

- Erfüllt eine Datei die zweite Stufe nicht (nicht lesbar, oder noch keine 5 Sekunden Ruhe), wartet das automatische Sichern. Solange es auf eine Datei wartet, zeigt die Anwendung das deutlich an.
- Beim Sichern von Hand fragt die Anwendung nach.
- Beim Schließen des Projekts fragt die Anwendung, wenn neben einer geänderten Datei noch eine Sperrdatei liegt oder eine Datei gerade nicht lesbar ist: trotzdem sichern, warten, oder ohne Sichern schließen.
- Verwaiste Sperrdateien löscht die Anwendung nie; sie zeigt sie an.

### Mehrere Dateien als ein Eintrag

Ein Artefakt der Art `bundle` führt seine Dateien als Liste. Welche Dateien zusammengehören, sagt die Integration des Programms (v0.5). In v0.1b ist jede Datei ein eigenes Artefakt; ein KiCad-Projekt erscheint als seine einzelnen Dateien.

### Was in v0.1b nicht gebaut wird

- Fassungen, Verlauf und Wiederherstellen je Datei, große Dateien nur bei Bedarf, „Changed“, „Only on GitHub“ (v0.1c).
- Die Prüfmarkierung an verknüpften Objekten, wenn sich eine Datei ändert (v0.2). Bis dahin trägt die Anwendung eine Änderung still nach.
- Eine fehlende Datei durch eine andere ersetzen, die außerhalb des Projekts liegt („Replace file“). Wer die Datei noch hat, legt sie zurück an ihren Platz oder aus dem Papierkorb zurück; dann ist „Missing“ weg.

## 9. Abgleich mit GitHub (Grundriss für v0.1c)

Einzelheiten und Messwerte: Versuch 2 in `docs/spikes/`. Zahlen und Quellen zu GitHub: `08-klaerungen.md`.

### Git, eingeschränkt

Festlegung des Konzepts: ein Zweig, Sicherungspunkte statt Commits, Versionen statt Tags, der Verlauf wird nie umgeschrieben. Die Anwendung bringt Git und Git LFS selbst mit (dugite) und ruft sie als Programme auf, hinter dem Port `VersionControl`.

Aus dem Versuch 2:

- **Eigene Einstellung für Git.** Jeder Aufruf läuft mit einer Einstellungsdatei der Anwendung und ohne die Einstellungen des Rechners und des Nutzers. Fremde `GIT_*`-Variablen werden entfernt. Die Einstellungsdatei enthält nie Zugangsdaten. Ihr Inhalt steht in `docs/spikes/02-synchronisation.md`, Abschnitt 5.
- **Aufrufe bündeln.** Jeder Aufruf ist ein eigener Prozess; unter Windows ist das spürbar. Wo Git mehrere Anfragen in einem Aufruf annimmt, nutzt die Anwendung das.
- **Kein erzwungenes Überschreiben.** Ein Test über das Protokoll aller Aufrufe stellt dauerhaft sicher, dass nie mit Zwang hochgeladen wird.

### `.gitattributes`

```gitattributes
# Nichts wird beim Ein- oder Auschecken umgewandelt. Der Hash einer Datei ist auf jedem Rechner gleich.
* -text

# Weder Modelldateien noch Dateien des Nutzers führt Git selbst zusammen.
.platform/** -merge
files/** -merge

# Binäre Dateitypen über Git LFS.
*.step filter=lfs diff=lfs -merge -text
*.stp  filter=lfs diff=lfs -merge -text
*.stl  filter=lfs diff=lfs -merge -text
*.3mf  filter=lfs diff=lfs -merge -text
*.f3d  filter=lfs diff=lfs -merge -text
*.FCStd filter=lfs diff=lfs -merge -text
*.pdf  filter=lfs diff=lfs -merge -text
*.png  filter=lfs diff=lfs -merge -text
*.jpg  filter=lfs diff=lfs -merge -text
# … die vollständige Liste legt v0.1c fest
```

Drei Regeln dahinter:

1. **LFS von Anfang an.** Die Datei steht im allerersten Sicherungspunkt. Was einmal ohne LFS im Verlauf liegt, lässt sich nur durch Umschreiben des Verlaufs herausnehmen.
2. **Unbekannte Dateitypen.** Nimmt der Nutzer eine Datei mit unbekannter Endung auf, die binär oder größer als 1 MB ist, trägt die Anwendung die Endung vor dem Sichern in `.gitattributes` nach. So landet nie versehentlich eine große Binärdatei im normalen Verlauf. Wird eine Endung so nachträglich zur „großen Datei“, gilt das für neue Fassungen. Schon gesicherte Fassungen bleiben, wie sie sind.
3. **Kein Zusammenführen durch Git** für Modelldateien und Dateien des Nutzers. Die Vorgabe von Git LFS (`merge=lfs`) wird ersetzt, weil sie ohne weitere Einrichtung Zeigerdateien mit Konfliktmarken erzeugt. Auch das Erkennen von Umbenennungen durch Git ist abgeschaltet; die Anwendung erkennt Umbenennungen selbst über die Artefakte.
4. **Keine Umwandlung von Zeilenenden.** Der Versuch 2 hat gezeigt, dass die übliche automatische Umwandlung Textdateien des Nutzers verändert und ihre Prüfsumme zwischen den Rechnern abweichen lässt.

### Große Dateien erst bei Bedarf

- Jeder Aufruf von Git läuft so, dass beim Auschecken nur Zeiger geschrieben werden.
- „Öffnen“ lädt genau diese Datei nach: Zeigerdatei löschen und genau diesen Pfad auschecken, dabei das Laden für diesen einen Aufruf einschalten und den Pfad wörtlich nehmen. Der Befehl von Git LFS mit einem Pfadmuster ist dafür ungeeignet; er versagt stumm bei Namen mit Komma oder eckigen Klammern.
- „Alles auf diesem Rechner bereithalten“ lädt die aktuelle Fassung aller Dateien. Alte Fassungen kommen nur, wenn der Nutzer sie ansieht, und dann in einen Zwischenspeicher der Anwendung, nie in die Arbeitskopie.
- „Freigeben“ löscht die Datei, holt den Zeiger zurück und entfernt den Inhalt aus dem Speicher von Git LFS auf dem Rechner. Freigegeben wird nur, was unverändert ist und schon bei GitHub liegt. Den Zeigertext selbst in die Datei zu schreiben, geht nicht: Git meldet dann eine Änderung.
- **Die Anwendung merkt sich je Datei, ob sie geladen sein soll** (`local/device.json`). Hat der andere Rechner eine geladene Datei geändert, liegt nach dem Holen wieder nur der Zeiger da. Die Anwendung lädt dann nach.
- Die Anwendung prüft vor jedem Hochladen, dass keine Datei, die über LFS laufen soll, als gewöhnliche Datei festgehalten wurde. Ausgenommen sind Fassungen, die schon gesichert waren, bevor ihre Endung zur „großen Datei“ wurde.
- Eine Zeigerdatei wird nie als Inhalt an ein Programm oder eine Vorschau gegeben.
- **Namen werden geprüft**, bevor ein Stand gesichert oder übernommen wird: Namen, die sich nur in Groß- und Kleinschreibung unterscheiden, unter Windows verbotene Zeichen und Namen, zerlegte Umlaute, sehr lange Pfade. Im Zweifel wird nicht automatisch gesichert. Umbenannt wird über Git, nicht nur auf der Platte, weil Mac und Windows eine reine Änderung der Schreibweise sonst nicht bemerken.

### Sichern und Abgleichen

1. **Sichern** (Checkpoint): geänderte Dateien festhalten, Beschreibung dazu. Wann große Dateien mitgehen, regelt `08-klaerungen.md`, Punkt 7.
2. **Abgleichen**, sobald eine Verbindung besteht: Stand der Gegenseite holen.
   - Gegenseite unverändert: hochladen.
   - Nur die Gegenseite hat Neues: übernehmen.
   - Beide haben Neues: zusammenführen (nächster Abschnitt), dann hochladen.
3. Ohne Verbindung bleiben Sicherungspunkte auf dem Rechner und gehen später hoch.

### Zusammenführen

Die Anwendung führt zusammen, ohne die Arbeitskopie anzufassen (Ergebnis des Versuchs 2):

1. Sie liest das ganze Modell der drei Stände direkt aus dem Verlauf: den gemeinsamen Ausgangsstand, den eigenen und den der Gegenseite.
2. Sie rechnet das Ergebnis im Arbeitsspeicher und lässt Git nur ermitteln, welche Dateien beide Seiten geändert haben.
3. Gibt es einen Konflikt, hört sie hier auf. Bis dahin ist nichts verändert; der Nutzer arbeitet weiter, bis er entschieden hat.
4. Ohne Konflikt legt sie einen neuen Sicherungspunkt mit zwei Vorgängern an und spult die Arbeitskopie vor.

Der Weg über einen angefangenen Zusammenführungs-Zustand von Git (drei Stände im Index) liefert dasselbe Ergebnis, macht aber eine geladene große Datei wieder zum Zeiger, auch nach einem Abbruch. Er wird deshalb nicht genutzt. Die Befehlsfolgen stehen in `docs/spikes/02-synchronisation.md`, Abschnitt 5.8 und 6. Die Anwendung erwartet genau einen gemeinsamen Ausgangsstand; bei zwei Rechnern und einem Zweig ist das immer so.

- **Vorher:** Haben die drei Stände verschiedene Formatversionen, werden alle drei im Arbeitsspeicher auf die aktuelle Version umgerechnet.
- **Modelldateien:** Die Funktion `merge3` des Fachkerns vergleicht je Objekt und Feld. Ändert nur eine Seite ein Feld, gilt diese Änderung. Ändern beide dasselbe Feld verschieden, ist das ein Konflikt. Gelöscht gegen geändert ist ein Konflikt. Ausnahmen: Ansichten und Verknüpfungen, deren Ende gelöscht wurde (beide unten).
- **Was ein Feld ist:** `title`, `status`, `description` und bei Verknüpfungen `source` und `target` sind je ein Feld. In `props` ist jeder Schlüssel ein eigenes Feld, bei Objekten und Zuordnungen darin wieder jeder Schlüssel (`props.metrics.mass` und `props.metrics.cost` sind verschieden, ebenso die Lage zweier Knoten in einer Ansicht). Eine Größe mit Einheit und eine geordnete Liste sind unteilbar. Ebenso unteilbar sind Mengen, bei denen ein fehlendes Feld etwas anderes bedeutet als eine leere Menge: `variants` an Objekten und Verknüpfungen (fehlt heißt „gilt für alle“) und die Filter einer Ansicht (`relations`, `disciplines`, `layers`). Ändern beide Seiten ein solches Feld verschieden, ist das ein Konflikt; bei einer Ansicht gilt stattdessen die Regel für Ansichten unten. Element für Element zusammengeführt werden nur Mengen, bei denen „fehlt“ und „leer“ dasselbe heißen, etwa `props.disciplines` eines Elements: Was eine Seite hinzufügt, kommt hinzu; was eine Seite entfernt, entfällt. Beleg: Der Versuch 2 hat jede Liste unteilbar gebaut und so getestet (`docs/spikes/code/sync/src/merge3.ts`); die Regel „Element für Element“ für `variants` war nie getestet. Die Zähler der Kürzel nehmen das Maximum. Bei `review` gilt je Eintrag die jüngere Bestätigung.
- **Ansichten:** Objekte vom Typ `view` lösen nie einen Konflikt aus. Haben beide Seiten dieselbe Stelle einer Ansicht verschieden geändert, gewinnt der spätere Sicherungspunkt. Hat eine Seite die Ansicht gelöscht, gilt das Löschen.
- **Danach** läuft immer die Prüfung des Zusammenhangs über das ganze Modell, auch für Dateien, die nur eine Seite geändert hat:
  - Eine Verknüpfung oder ein Verweis in einer Eigenschaft auf ein Objekt, das die andere Seite gelöscht hat, wird entfernt und gemeldet. Das gilt auch für eine Verknüpfung, die hier geändert wurde; es ist kein Konflikt. Hier ist bekannt, dass das Ziel absichtlich gelöscht wurde (Entscheidung 36); anders als beim bloßen Laden, wo nichts entfernt wird.
  - Ausnahme: Würde eine Menge `variants` dadurch leer, dass die andere Seite eine Variante gelöscht hat, ist das ein Konflikt und kein stilles „gilt für alle“.
  - Haben beide Seiten dieselbe Verknüpfung angelegt (gleicher Typ, gleicher Ausgang, gleiches Ziel; bei symmetrischen Typen in beliebiger Richtung) und überschneiden sich ihre Varianten (`01-datenschema.md`, Abschnitt 6), bleibt die mit der kleineren `id`. Unterscheiden sich ihre Angaben, ist das ein Konflikt an dieser Verknüpfung. Zwei solche Verknüpfungen mit getrennten Varianten bleiben beide.
  - Beiseitegelegte, unlesbare Zeilen (`01-datenschema.md`, Abschnitt 3) werden als Text zusammengeführt: Jede verschiedene Zeile bleibt einmal erhalten.
  - Doppelte Kürzel werden umnummeriert (`01-datenschema.md`, Abschnitt 4).
  - Zwei übergeordnete Elemente oder ein Kreis sind ein Konflikt.
- **Binärdateien:** Haben beide Seiten dieselbe Datei geändert, ist das ein Konflikt.
- **In v0.1c:** Ohne Konflikt führt die Anwendung von selbst zusammen. Mit Konflikt hält sie an, und der Nutzer wählt für das ganze Projekt den Stand dieses oder des anderen Rechners (Entscheidung 29). Der andere Stand bleibt im Verlauf.
- **Ab v0.4:** Auflösung je Feld, je Objekt und je Datei (eigene, andere, beide behalten).

### Zurücksetzen auf einen früheren Sicherungspunkt

Setzt der Nutzer ab v0.1c das ganze Projekt auf einen früheren Sicherungspunkt zurück, bleibt je Zähler der Kürzel der höhere Wert aus dem jetzigen und dem früheren Stand. So bekommt kein neues Objekt ein Kürzel, das im Verlauf schon ein anderes hatte (`01-datenschema.md`, Abschnitt 4).

### Anmeldung

OAuth-App mit Gerätecode, siehe `08-klaerungen.md`, Punkt 9. Die Zugangsdaten liegen im Schlüsselbund. Git und Git LFS bekommen sie je Aufruf von der Anwendung gereicht; sie stehen in keiner Datei der Arbeitskopie. Jeder Aufruf hat eine Zeitgrenze, und eine abgelehnte Anmeldung führt zur Erneuerung, nicht zur Wiederholung.

### Verbrauch anzeigen

Die Anwendung kennt die Größe jeder Fassung jeder großen Datei ihrer Projekte und rechnet daraus den Verbrauch. Das Kontingent bei GitHub gilt für das ganze Konto; Repositorys außerhalb der Anwendung kennt sie nicht und sagt das dazu. Warnschwellen: `08-klaerungen.md`, Punkt 32.

### Portfolio

Leichter Abzug je nicht geladenem Projekt, siehe `08-klaerungen.md`, Punkt 28.
