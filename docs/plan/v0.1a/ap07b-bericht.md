# Bericht AP7b Projekte und Einstellungen

| | |
| --- | --- |
| Zweig | `ap/v0.1a/07b-projekte` |
| Geprüfter Commit | `812a239` (danach nur noch dieser Bericht) |
| Basis | `stufe-v0.1a` bei `7de0494` |
| Runde | 0 |
| Modell | Claude Opus 5.6 (`claude-opus-5-6`); Denkstufe laut Auftrag hoch, von mir nicht nachprüfbar |

## 1. Ergebnis

Fertig. Projekte lassen sich über die Oberfläche anlegen, öffnen, wechseln, schließen, aus der Liste nehmen und aus einer Sicherungskopie zurückholen, auch in der gebauten Anwendung mit dem echten Dienst und nach einem Neustart. Beim Schließen, Wechseln und Beenden geht nichts Getipptes verloren, und ungespeicherte Änderungen gehen nur nach der Rückfrage verloren. Zwei Lücken am Mac ohne Fenster stehen in Abschnitt 8.

## 2. Abnahmepunkte

Kürzel der Testdateien: **UI** `packages/ui/src/projects/projects.test.tsx` (jsdom, Ersatz-Dienst); **SF** `apps/desktop/e2e/projects.test.ts` (Schaufenster, Ersatz-Dienst); **ECHT** `apps/desktop/e2e/projects-service.test.ts` (gebaute Anwendung, echter Dienst, echte Dateien).

| Nr. | Punkt, in Stichworten | Test | Stand |
| --- | --- | --- | --- |
| 1 | Aufbau wie die Skizzen 2a bis 2c | SF: „looks like the sketch, and keeps to the sizes…“, „look like the sketch 2b and the pattern“, „of the project look like the sketch…“ | erfüllt, Bilder selbst verglichen |
| 2 | Anlegen und öffnen aus der Oberfläche | UI: Gruppe „creating a project“; ECHT: „a project is created, closed, found again…“ | erfüllt |
| 5 | Gegen den echten Dienst | ECHT, alle fünf Tests | erfüllt |
| 6 | Diagnosedatei ohne Inhalt, außer angekreuzt | ECHT: „the diagnostics file has no content of the project unless the box is ticked“; UI: Gruppe „the diagnostics file“ | erfüllt |
| 7 | Ausgeblendetes Modul fehlt und kommt wieder | UI: „hide a module and bring everything back“; SF: „hide a module everywhere and bring it back“; ECHT: erster Test | erfüllt für Navigation, Reiter, Tabellen. Graph und Suche gibt es in diesem Stand noch nicht; beide lesen dieselbe Stelle (AP7a) |
| 8 | Sicherungskopie anbieten, Projekt entfernen | UI: Gruppen „a backup“, „removing a project“; ECHT: „a project that does not open gets its backup back, and can go to the trash“ | erfüllt |
| P9 | Bilder hell und dunkel, Maße | SF: 23 Bilder in `apps/desktop/dist/pictures/` (`projects-…`, `project-settings-…`, `settings-…`) | erfüllt |
| P10 | Der ganze Weg an der gebauten Anwendung | ECHT: erster Test, mit eigenem Datenordner und zwei Neustarts | erfüllt |
| P11 | Texte wörtlich nach 15.3 | `packages/texts/src/projects.test.ts` | erfüllt |
| P12 | „Close without saving?“ | UI: Gruppe „leaving a project“; ECHT: „asks before changes are lost that cannot be written“; `apps/desktop/src/main/end-of-work.test.ts`, `shell.test.ts` | erfüllt, Beenden auch mit dem echten Dienst |
| P13 | Tastatur und Fokus | SF: „a project is created, left, found and opened again“; UI: „works with the keyboard alone“ | erfüllt |
| Punkt 12 | Nichts Getipptes geht verloren | UI: Gruppe „nothing typed is lost…“; SF: Gruppe „what is typed in a table while the project is closed“; ECHT: „takes along what is still being typed“ (Beenden, und Schließen des letzten Fensters unter Windows und Linux) | erfüllt |
| Host | Befunde nach `projects.list` | `packages/host/src/external-changes.test.ts`: „tell that the findings are others, also if the list of projects had them written“ (vorher gescheitert) | erfüllt |

**Gegenproben** (Code verändert, Test scheitert, Code zurück): ohne das Übernehmen vor dem Schließen scheitern 6 Tests; mit bloßem `blur` statt eines neuen Fokus 1 (Liste mit mehreren Werten); ohne Rückfrage 4; Band beim Neuladen gelöscht 1; Befunde nicht neu geholt 2.

## 3. Prüfbefehle

Ausgeführt auf Commit `812a239`. Auf dem Rechner arbeiteten andere Agenten mit (Last um 10 bei 4 Kernen).

    $ pnpm check
    ok     types (test) (33.0 s)
    ok     lint (73.5 s)      (alle acht Schritte ok)

    $ pnpm test
     Test Files  128 passed (128)
          Tests  4588 passed (4588)
       Duration  239.21s
    passed: 52, failed: 0

    $ pnpm app:build                (ohne Fehler)

    $ pnpm app:self-test
    SELF-TEST-OK electron=45.8.2 platform=linux arch=x64 picture=yes window="… Projects Projects No projects yet …"

    $ pnpm test:app                 (dritter Versuch, siehe unten)
     Test Files  10 passed (10)
          Tests  94 passed (94)

**`pnpm test:app` war auf demselben Commit vorher zweimal rot,** beide Male nur `service.test.ts` („page.reload: net::ERR_ABORTED“ und „page.reload: Timeout“, danach ist die Anwendung weg). Das ist ein älterer Wettlauf, nicht dieses Paket: `connect` in dem Test lädt die Seite neu, während der Hauptprozess noch auf `loadURL` wartet; das bricht ab, und `start().catch(stop)` in `src/main/index.ts` beendet die Anwendung mit Code 2. Gemessen mit denselben Schritten, je 60 Starts unter Last: Basis `7de0494` 4 betroffen, `812a239` 3 betroffen, mit denselben Fehlerbildern. Wird sofort neu geladen, trifft es auf der Basis 8 von 8. Der Test startet die Anwendung mehrmals, ein Lauf unter Last wird also öfter rot. Beide Dateien durfte ich dafür nicht ändern. Vorschlag: im Test vor `reload` warten, bis der Hauptprozess fertig geladen hat (`webContents.isLoading()`).

Ein voller `pnpm test` auf `4818446` war bei Last 18 rot, fünf Tests an ihrer Zeitgrenze oder als deren Folge. Zwei davon waren meine: Einer tippte 201 Zeichen einzeln und lief in den nächsten hinein. `812a239` behebt das; Zeitgrenzen vorhandener Tests habe ich nicht geändert.

| Lauf bei GitHub | Commit | Linux | Windows | Mac |
| --- | --- | --- | --- | --- |
| 51050248674 | `7a68064` | rot | rot | – |
| 51052242143 | `4818446` | grün | grün | grün |

Rot war nur `app-name.test.ts`: Meine Tests schrieben den Namen der Anwendung aus. Der Lauf auf dem letzten Commit steht in der Abschlussmeldung.

## 4. Was gebaut wurde

| Ort | Inhalt |
| --- | --- |
| `packages/ui/src/projects/projects.ts` | `app.projects`: Liste, Öffnen, Anlegen, Einspielen, Entfernen, Diagnosedatei, und welcher Dialog offen ist (immer höchstens einer) |
| `projects-page.tsx`, `project-settings-page.tsx`, `settings-page.tsx`, `start-page.tsx`, `dialogs.tsx`, `projects-root.tsx` | die Seiten, die Reiter ohne Projekt, die Dialoge, die Aktionen |
| `packages/ui/src/state/leaving.ts` | der eine Weg aus einem Projekt: Eingabe übernehmen, auf Befehle warten, schreiben, wenn nötig fragen |
| `packages/ui/src/state/session.ts` | `save`, `unanswered`, Grund von `session.reloaded`, Text beim gescheiterten Neuladen |
| `packages/texts/src/projects.ts` | Texte der Liste, der Dialoge und der Einstellungen |
| `apps/desktop/src/main/shell.ts`, `end-of-work.ts`, `src/shared/shell-messages.ts`, `src/renderer/shell.ts` | die Nachricht `end` |
| `packages/host/src/host.ts` | die eine Stelle |

**So endet die Anwendung.** Der Hauptprozess schickt `{ kind: 'end' }`. Das Fenster übernimmt, was getippt ist, lässt mit `session.save` schreiben und fragt, wenn das scheitert. Dann antwortet es `{ kind: 'end', isReady }`. Erst nach `true` lässt der Hauptprozess den Dienst schreiben und schließen wie bisher. Ein Hinweis, eine Antwort, kein Inhalt. Gibt es kein Fenster, hört die Seite noch nicht zu, ist sie abgestürzt oder hängt sie, wartet der Hauptprozess nicht.

## 5. Entscheidungen und Abgeleitetes

**Anders als im Auftrag beschrieben:** Der Auftrag nennt `onStay`: erst schreiben, dann bei einem Fehler das Fenster fragen. Punkt 12 verlangt aber, dass das Fenster vor dem Schreiben gefragt wird. Deshalb fragt der Hauptprozess jetzt immer zuerst; `onStay` ist noch da, wird aber nicht mehr gebraucht. Es bleibt bei einem Hinweis und einer Antwort.

**Außerhalb der Dateiliste:** `apps/desktop/src/renderer/shell.ts` mit seinem Test. Abschnitt 4 nennt `main`, `shared` und `preload`; geprüft und weitergegeben wird die Nachricht auf der Seite des Fensters aber dort. Geändert ist nur das. `preload` blieb unverändert.

**Texte, die in keinem Muster stehen** (nach 17.1):

- „A damaged line is valid again and part of the project. Earlier steps can’t be undone.“ (Band nach `damaged-lines`)
- „Can’t save the project: ‹Grund›.“ (nach „Try again“, wenn es wieder scheitert; das Band allein ändert sich ja nicht)
- „Diagnostics file saved.“, „Loading…“, „Can’t restore the backup: there is no backup of this project yet.“
- Nur vorgelesen: „Backups“, „What happens to the files“.

**Was der Nutzer sieht und nirgends stand:**

- In der Zeile eines Projekts, das nicht aufgeht, steht der Menü-Knopf links von „Restore backup“ und nur unter dem Zeiger oder in der gewählten Zeile. So sieht die Zeile in Ruhe aus wie die Skizze, und nichts verrutscht.
- Ist die Liste leer, steht „Create project“ nur im leeren Zustand, nicht zusätzlich oben.
- Doppelklick und `↵` versuchen auch ein Projekt noch einmal, das nicht aufging. Bei einem Projekt aus einer neueren Version erscheint dann der Dialog.
- Das Kontextmenü einer Zeile hat dieselben Einträge wie der Menü-Knopf, darüber „Open“. „Restore backup“ ist aus, wenn es keine Sicherungskopie gibt.
- „Open“ beim schon offenen Projekt führt in dessen Ansicht.
- „Restore backup“ am Befund zum Wurzelelement schließt das Projekt, spielt ein und öffnet es wieder. In der Liste bleibt es bei der Ablehnung „the project is open“, wie 15.3 es sagt.
- Leerzeichen vor und nach einem Projektnamen fallen weg, wie bei den Titeln in der Tabelle.
- Steht irgendwo noch eine abgelehnte Eingabe, lässt sich das Projekt nicht schließen und die Anwendung nicht beenden, bis sie berichtigt oder mit `Esc` verworfen ist. Das Feld bekommt den Fokus.
- Bricht der Nutzer beim Wechseln ab, bleibt das alte Projekt offen, und das neue wird wieder geschlossen.

**Technik:** Die Oberfläche darf `kernel` nicht einbinden (Importgrenzen). Die neun Phasen kommen deshalb aus der Reihenfolge von `phaseTexts`; ECHT vergleicht das Ergebnis mit `defaultPhaseIds`. `Shell.end` ist freiwillig, damit vorhandene Tests mit einer kleinen Schale weiter übersetzen.

**Geänderte vorhandene Tests.** Sie hielten fest, dass etwas „bis AP7b“ fehlt oder aus ist:

| Datei | Änderung |
| --- | --- |
| `packages/ui/src/window/window.test.tsx` | Sechs Tests: unter der oberen Leiste steht jetzt ein Reiter; fünf Aktionen gehen auch ohne Projekt; „Restore backup“, „Try again“, „Save diagnostics file“ und die drei Einträge am Projektnamen sind an. Dass `↵` bei ausgeschalteter Aktion das Objekt zeigt, wird weiter geprüft |
| `apps/desktop/src/main/shell.test.ts`, `end-of-work.test.ts`, `src/shared/shell-messages.test.ts`, `src/renderer/shell.test.ts` | nur ergänzt; das nachgestellte Fenster kann jetzt Ereignisse auslösen |

## 6. Abweichungen von docs/architecture/

Keine im Code. Bitte nachtragen: `04-code-aufbau.md`, Abschnitt 4, „Kanal für die Schale“, zählt die Nachrichten auf; dort fehlt `end` in beide Richtungen.

## 7. Neue Abhängigkeiten

Keine.

## 8. Nicht geprüft

- **Mac ohne Fenster, zwei Lücken.** Der rote Knopf schließt am Mac nur das Fenster, nicht das Projekt und nicht die Anwendung. Was gerade getippt wird, geht dabei verloren; der Auftrag nennt nur Schließen, Wechseln und Beenden. Und: Ist kein Fenster offen und das Schreiben scheitert, bleibt die Anwendung beim Beenden offen, ohne dass der Nutzer etwas sieht. Beides ließe sich im Hauptprozess beheben; ich habe es nicht getan, weil es über den Auftrag hinausgeht.
- Ist das Fenster beim Beenden minimiert, holt die Rückfrage es nicht nach vorn.
- **Der Anlass „Before the update to format version …“** nennt die neueste Version, weil `projects.list` die Version nicht liefert. Ab Formatversion 3 stimmt das für ältere Kopien nicht mehr; dann braucht der Aufruf die Angabe.
- Papierkorb, Dateiverwalter und der Dialog für den Ort der Diagnosedatei sind in den Tests ersetzt; ihre Wirkung auf dem Rechner habe ich nicht gesehen.
- „Already open in another window“ und der gescheiterte Papierkorb nur mit dem Ersatz-Dienst.
- „Restore backup“ am Befund nur mit dem Ersatz-Dienst, über die Aktion.
- Ein hängendes oder abgestürztes Fenster beim Beenden nur mit nachgestelltem Electron.
- Mac und Windows nur über die Läufe bei GitHub; Bilder von dort habe ich nicht gesehen.
- Vorleseprogramme mit eigenen Ohren.

Nur am Schaufenster und in jsdom geprüft: alle Bilder und Maße, die Einstellungen der Anwendung, das Band nach `session.reloaded`, der Dialog zur neueren Version, das Wechseln mit Rückfrage. Alles andere aus Abschnitt 2 auch mit dem echten Dienst.

## 9. Für die Nachbarn

- **AP8, AP10:** Wer eine Eingabe ablehnt, setzt am `input`, `textarea` oder `contenteditable` `aria-invalid="true"`, solange der abgelehnte Text dasteht. Nur daran erkennt der Rahmen, dass beim Schließen etwas verloren ginge. Ein fehlerhafter Wert, den niemand bearbeitet, darf es an einem solchen Element nicht tragen, sonst lässt sich das Projekt nicht schließen.
- **Tests am Schaufenster:** `showcase.close()` beendet die Anwendung. Steht dann noch eine abgelehnte Eingabe oder die Rückfrage da, endet sie nicht, und der Test hängt bis zur Zeitgrenze. Vorher `Esc` oder „Cancel“.
- **AP10:** `app.closeProject()` gibt jetzt `boolean` zurück. An `show` in `app.ts` ist nichts geändert.
- **AP11:** Alle Aktionen des Menüs zu Projekten sind angemeldet, auch ohne Projekt: `project.new`, `project.switch`, `app.settings`, `help.save-diagnostics`, `go.projects`. Ein Dialog über Projekte öffnet mit `app.projects.show(…)`.
- `session.save()` und `session.unanswered()` stehen allen Ansichten offen.
- `apps/desktop/e2e/showcase/pages/real-window.ts` gibt es, „because no list to open a project from exists yet“. Die Liste gibt es jetzt; wer den Test zum Neustart der Tabelle anfasst, kann die Seite sparen.

## 10. Stand

- 11:30 `9d7eb89` Zweig angelegt, Bericht begonnen.
- 11:43 `5ff2053` Liste, Dialoge, Einstellungen, Weg aus dem Projekt, Nachricht der Schale, Stelle im Dienst, mit Tests.
- 11:51 `7a68064` Tests am Schaufenster und mit dem echten Dienst.
- 12:01 `4818446` Name der Anwendung aus den Tests; Tests am Schaufenster zu Punkt 12. Lauf auf allen drei Systemen grün.
- 12:13 `812a239` eigene Tests unabhängig von der Last.
- 12:45 alle Prüfungen auf `812a239` sauber, Wettlauf in `service.test.ts` eingegrenzt. Als Nächstes: Prüfung durch einen anderen Agenten.
