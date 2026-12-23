# Speicher, Dateien und Abgleich

Stand: Ergebnis der Architektur-Sitzung (Stufe 0), vom Nutzer freigegeben am 20.12.2026. Abschnitt 1 bis 7 sind genau für v0.1a. Abschnitt 8 ist der Grundriss für Dateien (v0.1b), Abschnitt 9 der Grundriss für den Abgleich mit GitHub (v0.1c). Die Grundrisse stützen sich auf die Versuche in `docs/spikes/`.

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

## 8. Dateien (Grundriss für v0.1b)

Einzelheiten und Messwerte: Versuch 3 in `docs/spikes/`.

### Artefakt und Datei

- Jede Arbeitsdatei hat im Modell ein Artefakt mit fester Kennung. Verknüpfungen zeigen auf das Artefakt, nie auf den Pfad.
- Das Artefakt hält `path`, `size` und `hash` (SHA-256 des Inhalts). Derselbe Hash ist die Kennung des Inhalts in Git LFS; die Anwendung kann daran erkennen, ob ein Inhalt schon auf dem Rechner liegt.
- Änderungszeit und alles Weitere, was je Rechner verschieden ist, liegt in `local/files-index.json`.
- Pfade sind relativ zum Projekt, mit Schrägstrich, in Unicode-Normalform NFC. Zwei Namen, die sich nur in Groß- und Kleinschreibung unterscheiden, sind im selben Ordner verboten.

### Abgleich beim Start

1. Alle Dateien unter `files/` auflisten, ohne die Ausnahmeliste.
2. Je Datei Größe und Änderungszeit mit `local/files-index.json` vergleichen. Stimmen beide, gilt die Datei als unverändert.
3. Nur neue und abweichende Dateien werden gehasht.
4. Zuordnen:
   - Bekannter Pfad, anderer Hash: geändert. Ab v0.1c erkennt die Anwendung Platzhalter nicht geladener großer Dateien (Zeigerdateien, Abschnitt 9) und hält sie nicht für geändert.
   - Bekanntes Artefakt fehlt, und genau eine neue Datei hat denselben Hash: umbenannt oder verschoben. Automatisch zugeordnet.
   - Mehrere Kandidaten, oder umbenannt und zugleich geändert: Rückfrage mit Kandidaten. Nie eine automatische Zuordnung im Zweifel.
   - Neue Datei ohne passendes fehlendes Artefakt: neu, ohne Zuordnung.
   - Artefakt ohne Datei: fehlt.

Solange die Anwendung läuft, liefert die Dateiüberwachung Hinweise auf Änderungen; zugeordnet wird nach derselben Regel.

### Ausnahmeliste

Diese Muster werden nie als Artefakt aufgenommen und nie gesichert. Die Anwendung legt sie ab v0.1c als `.gitignore` ins Projekt. Integrationen ergänzen ihre eigenen Muster.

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
```

Belege je Eintrag: Bericht des Agenten, zusammengefasst in `08-klaerungen.md`, Punkt 24. Drei Einträge stammen nur aus Sammlungen der Gemeinschaft und nicht vom Hersteller: `.~lock.*#`, `*-backups/`, `_autosave-*`.

### Wann eine Datei „fertig“ ist

Diese eine Regel gilt überall. Sie hat zwei Stufen, weil Erkennen und Sichern verschieden vorsichtig sein müssen.

| Stufe | Wann | Bedingung |
| --- | --- | --- |
| Erkennen: Abgleich und Hash | 150 ms nach dem letzten Ereignis der Dateiüberwachung, und bei jedem Start | Die Änderungszeit der Datei liegt mindestens 0,5 Sekunden zurück, und Größe und Änderungszeit sind vor und nach dem Hashen gleich. Sonst wird später erneut versucht |
| Sichern: in einen Sicherungspunkt aufnehmen | beim Sichern | Die Datei ist seit mindestens 5 Sekunden unverändert und lesbar: Unter Windows lässt sie sich zum Lesen öffnen. Ist sie ein Archiv (FreeCAD, 3MF, XLSX), ist es vollständig lesbar. Eine Sperrdatei ihres Programms daneben ist nur ein Hinweis |

**Sperrdateien und Warten** (Entscheidung 66, gilt ab v0.1c): Eine Sperrdatei eines anderen Programms ist nur ein Hinweis. Das automatische Sichern wartet nicht darauf, dass das andere Programm die Datei schließt. Speichert ein Programm mehrere Dateien nacheinander, kann so ein Zwischenstand gesichert werden; die nächste Sicherung berichtigt das.

- Erfüllt eine Datei die zweite Stufe nicht (nicht lesbar, oder noch keine 5 Sekunden Ruhe), wartet das automatische Sichern. Solange es auf eine Datei wartet, zeigt die Anwendung das deutlich an.
- Beim Sichern von Hand fragt die Anwendung nach.
- Beim Schließen des Projekts fragt die Anwendung, wenn neben einer geänderten Datei noch eine Sperrdatei liegt oder eine Datei gerade nicht lesbar ist: trotzdem sichern, warten, oder ohne Sichern schließen.
- Verwaiste Sperrdateien löscht die Anwendung nie; sie zeigt sie an.

### Arbeitsdateien löschen

Die Anwendung löscht Arbeitsdateien über den Papierkorb des Betriebssystems, nie endgültig (gilt ab v0.1b). Bis v0.1c gibt es für Dateien keinen Verlauf, und die Sicherungskopien enthalten nur das Modell; ohne Papierkorb wäre eine gelöschte Datei verloren. Den Papierkorb erreicht der Dienst über eine Schnittstelle, die `apps/desktop` bereitstellt, wie bei `projects.remove` (`02-befehle.md`, Abschnitt 8).

### Mehrere Dateien als ein Eintrag

Ein Artefakt der Art `bundle` führt seine Dateien als Liste. Welche Dateien zusammengehören, sagt die Integration des Programms. Ohne Integration ist jede Datei ein eigenes Artefakt.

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
