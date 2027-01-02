# Prüfung: der Speicher und symbolische Verknüpfungen

Bericht eines Prüf-Agenten (`a550b1ab9724e3535`, Fable 5.2, `high`) vom 02.01.2027, ab 01:38 UTC (rund 11 Minuten), im Auftrag der leitenden Sitzung von v0.1b; von ihr unverändert abgelegt. Anlass: der offene Punkt aus AP5a (`ap05a-pruefung.md`). Folge: das Arbeitspaket AP5c (`ap05c-auftrag.md`, Entscheidung L-98). Die Skripte und Protokolle der Versuche lagen im Notizordner der Sitzung (`store-links/notes/`); die Fälle stehen als feste Tests im Paket AP5c.


Stand geprüft: `stufe-v0.1b` @ `9b6ff83` (enthält `7b8a98f`), Linux, 2027-01-02.
Eigene Kopie: `worktree add --detach … 9b6ff83`; `pnpm install` ok. Versuche: `notes/*.mjs`, Protokolle `notes/log-*.txt`.

## Urteil (3 Sätze)

Ja, der Speicher folgt symbolischen Verknüpfungen: `packages/store` hat auf dem Lese- und Schreibweg
keinerlei Schutz (kein `O_NOFOLLOW`, kein `lstat`-Tor, kein `realpath`-Vergleich; `nodeDisk.read/write/create`
sind nackte `fs`-Aufrufe, `node-disk.ts:81,119,120`), anders als `packages/artifacts/node-disk.ts`, das genau
das seit AP5a tut. Ein Projekt aus fremder Hand, das nur als Ordner ankommt (Git-Checkout, entpacktes ZIP;
GNU-`tar` entschärft nach außen zeigende Links selbst), kann damit bei gewöhnlichen Handlungen des Nutzers
Dateien außerhalb des Projekts **überschreiben, neu anlegen, lesen und löschen** und fremden Inhalt in
Sicherung und Diagnosedatei schleusen. Kein laufendes Angreiferprogramm nötig.

## Stellen (Fall -> was geschieht -> Beleg)

| Stelle | Fall | Was geschieht | Beleg |
| --- | --- | --- | --- |
| Schreiben `.next` (`atomic-write.ts:81` `writeNext`, `disk.ts:108` `replaceFile`) | eine Datei `<name>.next` ist ein Link nach außen | **folgt**: neuer Inhalt wird in die fremde Datei geschrieben; danach ersetzt `rename` den Link durch eine echte Datei, die fremde Datei behält den Inhalt | a1/a2/a3/a5 `log-a.txt`: victim bekommt state/pending/elements/frame-Inhalt |
| dito, Ziel fehlt | `<name>.next`-Link zeigt ins Leere | **folgt**: fremde Datei wird **neu angelegt** | a6 `log-a.txt`: target war MISSING, danach 43 B |
| `local/` ist ein Ordner-Link (`lock.ts`, `project-store.ts` state/local) | `.platform/local` -> Ordner außerhalb | **folgt für alles**: `lock`, `state.json` geschrieben; `readLocal` liest fremde Datei; `writeLocal` überschreibt sie; `lock` beim Schließen **gelöscht** | b-local-link `log-b.txt`: readLocal gibt SECRET-TOKEN, frame.json überschrieben, lock nach close weg |
| `data/` ist ein Ordner-Link (`session.ts` Schreiben) | `.platform/data` -> Ordner außerhalb | **folgt**: Datendateien werden nach außen geschrieben; fremder Ordner gelesen | c-data-link `log-b.txt`: y/elements.jsonl 6711 B geschrieben |
| dito, Ziel = `data` eines **anderen Projekts** des Nutzers | relativer Link | **folgt**: fremdes Projekt überschreibt die Daten des eigenen | c2 `log-b.txt`: "elements.jsonl of MY project changed: true" |
| `.platform` ist ein Ordner-Link (`projects.ts`, `session.ts`, `backups.ts`) | -> Ordner mit Projekt + Fremddateien | **folgt**: Fremddateien ins Modell gelesen, in die **Sicherung kopiert**, Schreiben landet außen | d2 `log-b.txt`: backup/deep/private.txt vorhanden |
| `pending.json` (`atomic-write.ts:121` fester Pfad) | Link nach außen | **Lesen folgt** (nur als Prüfsummen geparst, harmlos); Schreiben ersetzt Link sicher | f2 `log-e.txt`: victim unverändert |
| `local/lock` (`lock.ts:79,37`) | Link nach außen | **Lesen folgt**; Ziel vorhanden -> Link wird weggeräumt, echte Sperre; Ziel fehlt -> Projekt dauerhaft `project-in-use` | f1a/f1b `log-e.txt` |
| `local/state.json` (`project-store.ts:145`) | Link nach außen mit `lastOpened` | **Lesen folgt**: fremder Feldwert erscheint als `lastOpened` in `projects.list` (Fenster); Schreiben ersetzt Link sicher | f3b `log-e.txt`: lastOpened "1999-…" in der Liste |
| `readLocal`/`local/<name>.json` (`project-store.ts:385`) | einzelne Datei ist Link | **Lesen folgt**: fremder Inhalt geht an das Fenster; `writeLocal` ersetzt Link sicher | f4 `log-e.txt`: readLocal gibt SECRET-TOKEN |
| Diagnosedatei (`service/shell.ts:40` `modelFiles`, `host/diagnostics.ts`) | `.platform` ist Link | **folgt** den Deckel-Link: Fremddateien wandern in die ZIP (Unterordner-Links aber nicht) | l-diagnostics `log-l.txt`: outside-note.txt, subdir/deeper.txt gepackt |
| einzelne Datendatei / `project.json` als Link | `elements.jsonl` bzw. `project.json` ist Link | **kein Folgen beim Lesen** (`disk.list` filtert Links heraus); Schreiben ersetzt Link sicher | e1/e2 `log-e.txt`: nicht gelesen, Ziel unverändert |
| Projektordner in der Liste als Link (`projects.ts:98`) | `projects/<x>` ist Link auf Ordner | **kein Folgen**: als Nicht-Ordner übersprungen, Projekt erscheint nicht | h1 `log-h.txt`: Liste leer |
| Verlegen (`move.ts`) | Links im Projekt / als lose Einträge | **kein Folgen**: Links werden als Links kopiert (Architektur-konform); Sperre landet aber transient im fremden Zielordner | i-move `log-h.txt`: Links als Links am Ziel |
| Aufräumen `.unfinished-*` / Backups `tidy` / `remove` | Link oder Link im Ordner | `remove`/`list` **folgen nicht** (Link-zu-Ordner wird übersprungen bzw. nur der Link entfernt) | h2, j `log-h.txt` |

## Was ein mitgebrachtes Projekt erreichen kann

- **Fremde Dateien überschreiben/neu anlegen** (schwerster Fall): via `<name>.next`-Link oder via Ordner-Link
  `local`/`data`/`.platform`. Auslöser: Öffnen (state.json), Bearbeiten (Datendateien, pending.json),
  Sicherung einspielen, `writeLocal`. Nur ein Ordner nötig, kein laufendes Angreiferprogramm.
- **Eigenes anderes Projekt beschädigen**: `data`-Link auf ein anderes Projekt (c2).
- **Fremden Inhalt sichtbar machen**: `.platform`-Link -> Fremddateien landen in `backups/<id>/…` (d2) und in der
  Diagnose-ZIP, die der Nutzer herausgibt (l). `state.json`-/`readLocal`-Link -> Feldwert bzw. Inhalt ins Fenster.
- **Sperren/DoS**: `local/lock` als ins Leere zeigender Link macht das Projekt dauerhaft „in Benutzung" (f1b).
- **Schutz greift** nur dort, wo über `disk.list` gelesen (Links gefiltert) oder über `.next`+`rename` geschrieben
  wird, und beim Verlegen/Löschen. Das rettet die einzelnen Datendateien und `project.json`, nicht aber
  feste Lesepfade (lock/pending/state/readLocal) und **nicht** Links in einem Ordner-Link.

## Windows und Mac (nur am Code gelesen, nicht belegt)

- **Mac**: POSIX-Links wie Linux, kein Sonderrecht; meine Linux-Funde übertragen sich.
- **Windows**: Datei-Symlinks brauchen ein Sonderrecht, **Ordner-Verbindungspunkte (junctions) nicht** und werden
  transparent verfolgt; `node-disk.ts:57` legt für Ordner-Links sogar selbst junctions an. Git (core.symlinks)
  und Archive können sie tragen. Also gelten die **Ordner-Fälle (local/data/.platform)** auf Windows ohne
  Sonderrecht; die Datei-Fälle nur mit. Nicht selbst prüfbar (nur Linux).

## Vorschläge (kleinste sichere Änderung, Größe, Dringlichkeit)

1. **Lese-/Schreib-Tor in `node-disk.ts`** analog `packages/artifacts/node-disk.ts`: `read/write/create` mit
   `O_NOFOLLOW` (Linux/Mac) bzw. Nummernvergleich (Windows) öffnen; `.next`-Ziel nie durch einen Link schreiben.
   Größe: mittel (eine Datei, Muster existiert schon). Deckt die schweren Schreib-Fälle und readLocal ab.
2. **Strukturprüfung beim Öffnen/Auflisten**: `.platform`, `local`, `data` müssen echte Ordner, die festen
   Dateien echte gewöhnliche Dateien sein (`lstat`), sonst Ablehnung mit benanntem Fehler (z. B. `unsafe-link`).
   Größe: klein–mittel. Schließt die Ordner-Link-Fälle (Windows-junctions!) und die Diagnose/Backup-Lecks.
3. **Diagnose/`modelFiles`** (`service/shell.ts`): Deckel-`.platform` wie Unterordner mit `lstat` prüfen.
   Größe: klein.

**Dringlichkeit**: Für diese Stufe heute öffnet der Nutzer nur eigene Projekte – latent. Der Schreib-Ausbruch
(Fälle a/b/c/d) ist aber schwer (beliebige Datei außerhalb überschreiben/anlegen) und wird **spätestens vor
v0.1c (Git) zwingend = muss**; da ein Archivordner laut Auftrag schon heute ankommen kann, empfehle ich
Vorschläge 1+2 **vor der Übergabe dieser Stufe** (sollte, mit Nachdruck). Vorschlag 3 + lock/DoS: sollte.
Architektur: `06-speicher.md` Abschnitt 1–7 verbietet/erwähnt für den Store keine Links; dies ist eine Lücke,
die die AP5a-Prüfung bereits vermerkt hat (`ap05a-pruefung.md:195,213`). Kein gebrochenes Architekturgebot,
aber ein fehlender Schutz.

## Nicht geprüft

- Windows und Mac zur Laufzeit (nur Linux vorhanden) – s. o., nur am Code abgeleitet.
- Keine vollen Läufe (`pnpm test`/`test:app`) – parallel baut ein Agent; nur Einzelskripte.
- Wettlauf „Datei im letzten Augenblick gegen Link tauschen" nicht nachgestellt (auf Linux folgt der Schreibweg
  schon ohne Wettlauf; der Befund steht fest).
- Das Verhalten echter ZIP-Entpacker außer GNU-`tar` (das Links nach außen entschärft) nicht geprüft.
