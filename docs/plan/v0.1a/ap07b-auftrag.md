# Auftrag AP7b Projekte und Einstellungen

| | |
| --- | --- |
| Stufe | v0.1a |
| Zweig, den du anlegst | `ap/v0.1a/07b-projekte` |
| Basis | Zweig `stufe-v0.1a`, mit den zusammengeführten AP7a, AP6b und AP9 (Merge-Commit `a285819`). Den genauen Commit nennt dir die Startnachricht; er enthält diesen Auftrag |
| Rolle | Bau-Agent (`builder`), Opus, Denkstufe hoch (`high`) |
| Dein Bericht | `docs/plan/v0.1a/ap07b-bericht.md` in deinem Zweig |
| Runde | 0 (erster Auftrag) |

## 1. Ziel

Ein Nutzer kann die Anwendung starten, ein Projekt anlegen, öffnen, wechseln, schließen und aus der Liste entfernen, und er kann die Einstellungen des Projekts und der Anwendung ändern. Am Ende steht ohne offenes Projekt die Liste der Projekte da, wie `docs/design.md`, 7.7, und die Skizzen `docs/skizzen/v0.1a/02a` bis `02c` sie zeigen, und alles läuft gegen den echten Dienst: in der gebauten Anwendung lässt sich ein Projekt wirklich anlegen, öffnen und nach einem Neustart wiederfinden.

## 2. Zuerst lesen

Pflicht, in dieser Reihenfolge:

1. `CLAUDE.md`
2. `docs/plan/v0.1a.md`, Abschnitt AP7, mit dem Absatz „Zwei Aufträge“: Dir gehört Teil b
3. `docs/design.md`: „Wie diese Datei zu lesen ist“, „Änderungen seit der Design-Runde“; 2.5, 2.7; 7.6 und 7.7 ganz, 7.9; aus Abschnitt 8 die Bausteine, die du nutzt; Abschnitt 10 (die Projektliste ist die Tabelle, mit Zellen, die sich nicht bearbeiten lassen); Abschnitte 13, 14, 15 ganz (vor allem 15.2 und 15.3: Projekt anlegen, Projekt nicht zu öffnen, Sicherungskopie einspielen, Projekt aus einer neueren Version, Schreiben fehlgeschlagen, Schließen oder Beenden, während das Schreiben scheitert, unerwarteter Fehler, „Save diagnostics file“, Entfernen oder Einspielen scheitert, Projekt aus der Liste entfernen); 17.1 bis 17.7
4. `docs/design/muster/01-fenster.html` (Einstellungen), `06-meldungen.html`; die Skizzen `docs/skizzen/v0.1a/02a-projektliste`, `02b-projekt-anlegen`, `02c-projekteinstellungen` (je HTML und zwei Bilder)
5. `docs/plan/v0.1a/ap07a-bericht.md`, Abschnitte 4, 5 und 9 (Teil AP7b); `docs/plan/v0.1a/ap06b-bericht.md`, Abschnitt 9 (Teil AP7b); `docs/plan/v0.1a/ap09-bericht.md`: wie man die Tabelle für eine Liste nutzt
6. `docs/architecture/02-befehle.md`, Abschnitt 7 (`project.update`, `project.setModules`) und Abschnitt 8 ganz (alle Aufrufe zu Projekten, `app.saveDiagnostics`, `session.save`, die Ereignisse, die Regeln)
7. `docs/architecture/03-module.md`, Abschnitt 5; `04-code-aufbau.md`, Abschnitte 3, 4, 7 und 8; `06-speicher.md`, Abschnitte 1, 3 und 6

## 3. Umfang

Enthalten: der Inhalt von AP7 im Plan, soweit er zu Teil b gehört. Im Einzelnen:

1. **Liste der Projekte** (7.7, Skizze 2a): ohne offenes Projekt und als Reiter „Projects“; Spalten Name, Last opened, Objects; nach „Last opened“ geordnet, das zuletzt geöffnete oben (die Reihenfolge von `projects.list` trägt keine Bedeutung); der leere Zustand; ein Projekt, das sich nicht öffnen lässt, mit Grund und „Restore backup“ in seiner Zeile (15.3); „Show in Finder“ über `projects.reveal`.
2. **Projekt anlegen** (15.3, Skizze 2b): der Dialog mit Name, Beschreibung und den Modulen; die Oberfläche gibt `viewTitle` („Overview“) und die neun Phasen mit ihren Namen mit (`defaultNameTexts`, `phaseTexts`, `defaultPhaseIds`). Danach ist das Projekt offen.
3. **Öffnen, wechseln, schließen:** aus der Liste, über das Menü am Projektnamen und das Menü der Anwendung. Meldet `projects.open` ein `backupProblem`, erscheint der Satz dazu; ein Projekt aus einer neueren Version zeigt den Dialog aus 15.3.
4. **Sicherungskopie einspielen** und **Projekt aus der Liste entfernen** (15.3), mit den eigenen Sätzen, wenn es scheitert, weil das Projekt offen ist; unter Windows heißt der Papierkorb „Recycle Bin“.
5. **Project settings** (7.6, Skizze 2c): Name, Beschreibung, die Schalter der Module. Ein ausgeblendetes Modul: Seine Objekte fehlen in Listen, Graph und Suche, seine Beiträge in Navigation und Reitern, und nach dem Einblenden ist alles wieder da (Abnahmepunkt 7; die Lesefunktion dafür gibt es seit AP7a).
6. **Settings** der Anwendung (7.6): Theme und Interface size, über die Schale wie die Menüeinträge.
7. **„Save diagnostics file“** (15.3): der kleine Dialog mit dem Kästchen, aus dem Menü „Help“, aus dem Hinweisband und aus dem Dialog „Something went wrong“. Den Ort fragt das Betriebssystem; der Aufruf ist `app.saveDiagnostics { sessionId?, includeProject? }`.
8. **Speichern scheitert:** „Try again“ im Hinweisband ruft `session.save` (die Aktion ist seit AP7a angelegt und wartet auf dich). Das Band flackert nicht, wenn `session.saveFailed` mehrmals je Sekunde kommt. Trägt das Ereignis einen Schlüssel `error.open-project.…` (Neuladen gescheitert), steht dessen Text da, nicht „could not be written“.
9. **Schließen oder Beenden, während das Schreiben scheitert** (15.3, Entscheidung Nr. 88 des Nutzers): die Rückfrage „Close without saving?“. Beim Schließen eines Projekts: Antwortet `projects.close` mit dem Fehler, erscheint sie; bei Ja folgt `projects.close` mit `discardUnsaved: true`. Beim Beenden der Anwendung: Der Hauptprozess bleibt offen und gibt dem Fenster Bescheid (`end-of-work.ts`, `onStay`; `ap06b-bericht.md`, Abschnitt 9); bei Ja schließt die Oberfläche mit `discardUnsaved` und beendet noch einmal. Gefragt wird vor dem Beenden, nicht danach.
10. **`session.reloaded` mit Grund:** „This project was changed outside Platform“ nur bei `reason: 'outside'`; bei `'damaged-lines'` ein eigener Satz nach 17.1, der sagt, dass eine beschädigte Zeile wieder gilt und Rückgängig für frühere Schritte nicht mehr geht (im Bericht als abgeleitet nennen). Nach `session.reloaded` holt die Oberfläche die Befunde neu.
11. **Aktionen des Menüs,** die zu Projekten gehören: „New project“, „Switch project“, „Project settings“, „Close project“, „Settings“, „Save diagnostics file“, „Restore backup“ am Befund zum ersetzten Wurzelelement.
12. **Nichts Getipptes geht beim Schließen verloren** (Nachprüfung von AP9, N1): Wer ein Projekt schließt, wechselt oder die Anwendung beendet, während ein Feld bearbeitet wird, verliert die Eingabe bisher, weil die Sitzung schon weg ist, wenn das Feld speichern will. Vor dem Schließen und vor dem Beenden nimmt der Rahmen deshalb dem Feld den Fokus (die Felder übernehmen dann, `docs/design.md`, 8.3 und 11.3) und wartet auf laufende Befehle; erst danach folgt `projects.close`. Lehnt der Dienst die Eingabe ab, bleibt das Projekt offen und der Grund steht am Feld. Tests am Schaufenster (Tabelle) und, soweit es sich nachstellen lässt, an der gebauten Anwendung beim Beenden.

Nicht enthalten: Inspector (AP8), Tabellen (AP9), Graph (AP10), Suche und Befehlspalette (AP11).

## 4. Dateien

| Ort | Was |
| --- | --- |
| `packages/ui/src/projects/**` | Liste, Dialoge, Einstellungs-Seiten (die Einstiege `start-page.tsx`, `projects-root.tsx`, `frame-pages.ts` hat AP7a angelegt) |
| `packages/ui/src/state/**`, `packages/ui/src/window/**` | nur, was die Punkte 8 bis 10 verlangen (Grund von `session.reloaded`, Befunde neu holen, das Hinweisband, Schließen und Beenden), mit den Tests dazu. Sonst änderst du dort nichts |
| `apps/desktop/src/main/**`, `src/shared/**`, `src/preload/**` | nur der Weg für „trotzdem beenden“ (Punkt 9): eine Nachricht der Schale vom Hauptprozess an das Fenster und zurück, in der festen Liste mit Prüfregel |
| `packages/texts/src/**` | eine neue Datei für die Texte der Projekte und Einstellungen; vorhandene Dateien nur ergänzen |
| `apps/desktop/e2e/` | neue Testdateien: am Schaufenster und an der gebauten Anwendung mit dem echten Dienst; vorhandene Dateien nicht ändern |
| `packages/host/src/host.ts` | nur eine Stelle, mit Test (Rest aus der Nachprüfung von AP6b, R2-1): Schreibt `projects.list` ein offenes Projekt und lädt dabei neu, prüft der Dienst danach die Befunde und sendet `session.findingsChanged`, wenn sie sich geändert haben, wie nach dem Schreiben im Hintergrund |
| `pnpm-lock.yaml` | nur, wenn nötig |

Geschützte Dateien fasst du nicht an. Brauchst du eine, hältst du an.

## 5. Was schon da ist

Einzelheiten: `ap07a-bericht.md`, Abschnitt 9; `ap06b-bericht.md`, Abschnitt 9; `ap09-bericht.md`, Abschnitt 9.

| Was | Wo | Hinweis |
| --- | --- | --- |
| Einstiege | `packages/ui/src/projects/start-page.tsx`, `projects-root.tsx`, `frame-pages.ts` (AP7a) | die Seite ohne Projekt und die Seiten „Projects“, „Project settings“, „Settings“ sind angelegt und leer |
| Liste | `<ListTable label items idOf columns sort onOpen menuFor empty />` aus `@platform/ui` (AP9) | ohne offenes Projekt und ohne Sitzung; Beispiel mit „Can’t open“ in `apps/desktop/e2e/showcase/pages/list-table.tsx` |
| Aufrufe des Dienstes | `docs/architecture/02-befehle.md`, Abschnitt 8: `projects.list`, `projects.create` (mit `phases`, `viewTitle`), `projects.open` (kann `backupProblem` melden), `projects.close` (mit `discardUnsaved`), `projects.remove`, `projects.restoreBackup`, `projects.reveal`, `app.saveDiagnostics`, `session.save` | echter Dienst seit AP6b; der Ersatz-Dienst verhält sich gleich (gemeinsame Testreihe) |
| Ereignisse | `session.saved`, `session.saveFailed`, `session.reloaded` (mit `reason` und `skipped`), `session.findingsChanged` | `packages/ui/src/state/session.ts` wertet `reason` noch nicht aus |
| Projekt öffnen | `app.openProject(id)` | liefert den Fehler zurück, statt ihn zu zeigen |
| Aktionen, die auf dich warten | `session.save` („Try again“ im Hinweisband, bisher deaktiviert), `help.save-diagnostics`, `project.restore-backup` | anmelden mit `useAction` oder `registerOwn` |
| Beenden | `apps/desktop/src/main/end-of-work.ts`, `endOnlyWhenSaved` mit `onStay` (AP6b) | scheitert das Schreiben beim Beenden, bleibt die Anwendung offen und ruft `onStay`; dort gibst du dem Fenster Bescheid |
| Vorgaben | `defaultNameTexts`, `phaseTexts` (`packages/texts`), `defaultPhaseIds` (`kernel/model`) | Namen der ersten Ansicht und der neun Phasen |
| Tests | Ersatz-Dienst mit `hold`, `failNext`; an der gebauten Anwendung mit dem echten Dienst: Vorbilder `apps/desktop/e2e/service.test.ts` und `table-restart.test.ts` (eigener Datenordner, Neustart) | |
| Schaufenster | `openShowcase({ theme })`, `showcase.picture(name)`, `showcase.service`, `showcase.complaints` | |

## 6. Abnahmepunkte

Aus `docs/plan/v0.1a.md`, AP7: die Punkte 1 (für die Skizzen 2a bis 2c), 2, 6, 7 und 8, wörtlich, und der Teil von Punkt 5 „gegen den echten Dienst“. Dazu:

- **P9.** Bilder am Schaufenster in Hell und Dunkel: die Projektliste (leer; mit Projekten; mit einem, das sich nicht öffnen lässt), der Dialog „Create project“, „Project settings“, „Settings“, „Restore a backup“, „Remove … from the list?“, „Close without saving?“, „Save diagnostics file“. Sie gleichen den Skizzen 2a bis 2c und den Mustern. Ein Test misst die Maße der Einstellungs-Seite gegen die benannten Werte.
- **P10.** An der gebauten Anwendung mit dem echten Dienst: Projekt anlegen, es ist offen, schließen, es steht in der Liste, Anwendung neu starten, es steht noch da, öffnen, in den Einstellungen umbenennen, ein Modul ausblenden; alles über die Oberfläche. Das Datenverzeichnis ist dabei ein eigener Ordner des Tests.
- **P11.** Jeder Text der Dialoge stimmt wörtlich mit `docs/design.md`, 15.3 (Test nach dem Vorbild von `approved-names.test.ts`).
- **P12.** Die Rückfrage „Close without saving?“ erscheint beim Schließen und beim Beenden, wenn das Schreiben scheitert; „Cancel“ lässt alles offen, „Close without saving“ schließt; ohne Schreibfehler erscheint sie nie (Test mit `failNext` am Ersatz-Dienst und, für das Beenden, an der gebauten Anwendung, soweit es sich dort nachstellen lässt; sonst nennst du im Bericht, was nicht geprüft ist).
- **P13.** Alles per Tastatur bedienbar; Dialoge halten den Fokus und geben ihn zurück (14.1, 14.2).

Dazu wie immer: `pnpm check`, `pnpm test`, `pnpm app:build`, `pnpm app:self-test`, `pnpm test:app` sind sauber.

## 7. Festlegungen seit dem Plan

- Entscheidung Nr. 87: Für alle Bildschirme dieses Pakets gibt es freigegebene Muster und Skizzen. Fehlt etwas, das der Nutzer sehen würde, hältst du an und meldest es. Was du nach den Regeln ableitest (17.1), listest du im Bericht auf.
- Entscheidung Nr. 88: die Rückfrage „Close without saving?“ mit genau dem Wortlaut aus 15.3.
- Die Liste ist nach „Last opened“ geordnet, das zuletzt geöffnete oben.
- Kein Pfad des Rechners steht in einer Nachricht oder auf dem Bildschirm; „Show in Finder“ und der Ort der Diagnosedatei laufen über den Dienst.
- Die Inhaltsrichtlinie des Fensters wird nicht gelockert.

## 8. Erlaubte neue Abhängigkeiten

Keine.

## 9. Wann du anhältst und meldest

- Die Architektur passt nicht zu dem, was du bauen sollst.
- Du brauchst eine Datei außerhalb von Abschnitt 4 oder eine geschützte Datei.
- Ein Abnahmepunkt ist so nicht erfüllbar.
- Im Design fehlt etwas, das der Nutzer sehen würde, oder zwei Stellen widersprechen sich.
- Ein Aufruf des Dienstes verhält sich anders als `02-befehle.md`, Abschnitt 8, oder der Ersatz-Dienst.
- Die Nachricht der Schale für „trotzdem beenden“ bräuchte mehr als einen Hinweis und eine Antwort.

## 10. Fertig

Wie in deiner Agenten-Datei beschrieben. Führe im Bericht von Anfang an eine kurze Liste „Stand“. Zusätzlich im Bericht: was an der gebauten Anwendung mit dem echten Dienst geprüft ist und was nur am Schaufenster; alles Abgeleitete. Deine Abschlussmeldung: höchstens 15 Zeilen.
