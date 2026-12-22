# Auftrag AP7a Rahmen des Fensters

| | |
| --- | --- |
| Stufe | v0.1a |
| Zweig, den du anlegst | `ap/v0.1a/07a-rahmen` |
| Basis | Zweig `stufe-v0.1a`, mit den zusammengeführten AP4 (`89c6a12`) und AP6a (`340709c`). Den genauen Commit nennt dir die Startnachricht; er enthält diesen Auftrag |
| Rolle | Bau-Agent (`builder`), Opus, Denkstufe hoch (`high`) |
| Dein Bericht | `docs/plan/v0.1a/ap07a-bericht.md` in deinem Zweig |
| Runde | 1 (Korrektur nach dem roten Lauf am Mac und der Prüfung, siehe „Korrektur, Runde 1“ am Ende) |

## 1. Ziel

Das Fenster steht, in dem alle Ansichten leben: die fünf Zonen nach `docs/design.md`, Abschnitt 7, in Hell und Dunkel, mit eigener Titelleiste und dem Menü der Anwendung. Die Oberfläche hält eine Kopie des Modells, schickt Befehle an den Dienst, kann Undo und Redo und zeigt Fehler und Meldungen. Dazu gibt es die gemeinsamen Bausteine, aus denen AP7b, AP8, AP9, AP10 und AP11 ihre Bildschirme bauen. Diese Pakete beginnen, sobald deines zusammengeführt ist; sie arbeiten dann gleichzeitig in `packages/ui`. Baue deshalb so, dass jedes von ihnen einen eigenen Ordner bekommt und keines deine Dateien umbauen muss.

Gebaut und geprüft wird gegen den Ersatz-Dienst aus `packages/testing`. Den echten Dienst baut AP6b zur selben Zeit.

## 2. Zuerst lesen

Pflicht, in dieser Reihenfolge:

1. `CLAUDE.md`
2. `docs/plan/v0.1a.md`, Abschnitt AP7 ganz, mit dem Absatz „Zwei Aufträge“: Dir gehört Teil a. Teil b (Projektliste, Dialoge, Einstellungs-Seiten, Diagnosedatei) gehört nicht dir
3. `docs/design.md`: „Wie diese Datei zu lesen ist“; Abschnitte 1 bis 6 ganz; Abschnitt 7 ohne 7.6 und 7.7; aus Abschnitt 8 die Bausteine aus Abschnitt 3 dieses Auftrags; Abschnitte 12 bis 16 ganz; 17.1, 17.2, 17.6, 17.7; Abschnitt 21 zum Nachschlagen der benannten Werte; „Hinweise für den Bau“, Zeilen 1 bis 4, 13, 15 und 19 bis 21
4. `docs/design/tokens/` (alle Dateien, auch `build-css.mjs`), `docs/design/muster/01-fenster.html`, `02-bedienelemente.html`, `06-meldungen.html`, `07-zustaende.html`, `bausteine.css` und `symbole.json`. Die Musterseiten sind die Vorlage für Aufbau und Stilregeln; was sie nur zum Ansehen tun (Schrift aus dem Netz, Klassen `.is-hover` und ähnliche), gehört nicht in die Anwendung
5. `docs/skizzen/v0.1a/01-fenster.html` mit den zwei Bildern: die Anordnung, die der Nutzer gesehen hat
6. `docs/architecture/04-code-aufbau.md`, Abschnitte 3, 4 (mit „Kanal für die Schale“), 5, 7 und 8
7. `docs/architecture/03-module.md`, Abschnitte 3 und 5
8. `docs/architecture/02-befehle.md`, Abschnitt 6 (Undo und Redo) und Abschnitt 8 ganz (Aufrufe, Ereignisse, die acht Regeln)
9. `docs/architecture/05-teststrategie.md`, Abschnitt 2 (T7, T8, T9) und Abschnitt 8
10. `docs/architecture/06-speicher.md`, Abschnitt 1 (`window.json`)
11. `docs/architecture/07-pakete.md`: die Zeilen der Pakete aus Abschnitt 8 dieses Auftrags, die Hinweise 12 bis 14, Abschnitte 6 und 7
12. `docs/plan/v0.1a/ap06a-bericht.md`, Abschnitte 4 und 9; `docs/plan/v0.1a/ap04-bericht.md`, „Für die Nachbarn“; `docs/plan/v0.1a/ap01-bericht.md`, Abschnitte 4 und 9 (Schale, Inhaltsrichtlinie)

## 3. Umfang

Enthalten:

1. **Design-Tokens.** `docs/design/tokens/` bleibt die Quelle. Ein Skript erzeugt daraus die Dateien für `packages/ui`; ein Test prüft, dass beide gleich sind. Hell und Dunkel nutzen dieselben Namen. Der Kontrastmodus nach `docs/design.md`, 3.5.
2. **Schrift und Symbole,** mit der Anwendung ausgeliefert, nie aus dem Netz: IBM Plex Sans und Mono unverändert, eigene `@font-face`-Regeln ohne `local()`; Carbon Icons, angesprochen nur über die Bedeutung aus `symbole.json`. Die Lizenztexte liegen der gebauten Anwendung bei (`07-pakete.md`, Abschnitt 6).
3. **Gemeinsame Bausteine** nach `docs/design.md`, Abschnitt 8, mit allen dort genannten Zuständen: 8.1 Schaltfläche, 8.2 Schaltfläche nur mit Symbol, 8.3 Eingabefeld, 8.4 Auswahl, 8.5 Kontrollkästchen, Schalter und Einfachauswahl, 8.6 Statusanzeige, 8.7 Etikett, 8.8 Objekt-Verweis, 8.10 Menü und Kontextmenü (der Baustein, nicht die Einträge), 8.11 Tooltip und Popover, 8.12 Dialog, 8.13 Meldung und Hinweisband, 8.14 kleine Reiter, 8.15 Abschnitt mit Kopf, 8.16 Rollbalken, 8.17 Hinweis auf eine Taste, 8.20 Warten, 8.21 leerer Zustand. Nicht: 8.9, 8.18, 8.19, 8.24 (AP8, AP11, AP9).
4. **Das Fenster mit seinen fünf Zonen** (7.1 bis 7.5, 7.8, 2.1): obere Leiste, Navigation, Arbeitsfläche mit Reitern, rechte Leiste mit dem Titel „Inspector“ und leerem Inhalt, Prüfleiste. Leisten in der Größe ändern und einklappen; was der Rechner sich je Projekt merkt, geht über `local.get` und `local.set`. Das Feld „Search or run a command“ ist da und öffnet noch nichts (AP11).
5. **Die Schale im Hauptprozess** (2.3 bis 2.7, „Hinweise für den Bau“ 1 bis 4): eigene Titelleiste am Mac und unter Windows; kleinste Fenstergröße, Größe beim ersten Start, gemerkte Größe und Lage; Hell, Dunkel, System; Größe der Oberfläche; das Menü der Anwendung nach 2.7, am Mac in der Menüleiste, unter Windows als Menü-Knopf in der oberen Leiste. Linux verhält sich wie Windows. Dazu der Kanal für die Schale (`04-code-aufbau.md`, Abschnitt 4) und `window.json` (`06-speicher.md`, Abschnitt 1).
6. **Aktionen und Tastenkürzel.** Eine Liste der Aktionen: je Aktion Kennung, Text, Kürzel für Mac und Windows, ob sie gerade geht, und was sie tut. Menü, Tastenkürzel und die Knöpfe der oberen Leiste lesen daraus; AP11 baut darauf Befehlspalette und Kontextmenü. Das Menü hat alle Einträge aus 2.7. Ein Eintrag, dessen Aktion noch kein Paket angemeldet hat, ist deaktiviert, nicht versteckt. Du meldest an: Undo, Redo, die drei Leisten, Reiter wechseln und schließen, die Bereiche (`⌘1` bis `⌘4`), nächste und vorige Zone (`F6`), Theme, Interface size, Vollbild. „Cut“, „Copy“, „Paste“, „Select all“ und die Einträge, die das Betriebssystem stellt, kommen vom System. Fokus und Wechsel zwischen den Zonen nach Abschnitt 14.
7. **Kopie des Modells und Befehle.** Die Oberfläche öffnet eine Sitzung, hält den Abzug, führt ihn aus `session.changed` nach und holt ihn neu, wenn ein Ereignis fehlt oder unlesbar war (`02-befehle.md`, Abschnitt 8, Regeln 2 und 7). Gelesen wird mit den Lesefunktionen aus `core/model` und den Einstiegen `model` der Module. Befehle gehen über `session.execute`; Undo und Redo über Tastatur, Menü und die zwei Knöpfe, mit dem Namen der Aktion im Tooltip und im Menü und der Rückmeldung nach 15.5.
8. **Meldungen und Fehler** nach 15.1, 15.3 und 15.5: welcher Weg für welche Nachricht, die Fehlerbilder der Stufe, soweit sie nicht zu einem Bildschirm eines anderen Pakets gehören. Der Text zu jedem Fehler kommt über seinen Schlüssel aus `packages/texts`.
9. **Prüfleiste** nach Abschnitt 12 und 15.4: die Liste der Befunde aus `session.findings`, nachgeführt bei `session.findingsChanged`, zugeklappt mit den Zählern. Beim ersten Öffnen eines Projekts ist sie zugeklappt (Abschnitt 7).
10. **Oberflächen-Seiten der Module.** Die Typen dafür im Einstieg `ui` von `extension-api` (`03-module.md`, Abschnitt 3). Jedes der drei Module meldet seine Einträge für Navigation und Ansichten der Stufe an (`docs/design.md`, 7.2 und 17.2); die Anmelde-Datei ist `apps/desktop/src/renderer/module-uis.ts`. Eine Ansicht, die ihr Paket noch nicht gebaut hat, öffnet als Reiter mit dem Aufbau aus 7.9 und einem leeren Inhalt; erfinde dafür keinen Text.
11. **Ausblenden eines Moduls als Lesefunktion** (`03-module.md`, Abschnitt 5): welche Objekte sichtbar sind, wie viele Verknüpfungen eines Objekts zu ausgeblendeten Objekten führen, welche Beiträge der Oberfläche fehlen. Alle späteren Listen, der Graph und die Suche nutzen diese eine Stelle. Die Schalter dazu baut AP7b.
12. **Schaufenster für Tests.** Eine Seite nur für Tests, die die echte Oberfläche mit dem Ersatz-Dienst und dem Beispielprojekt zeigt. Sie läuft im Rahmen von `pnpm test:app` in Electron, mit denselben Sicherheitseinstellungen und derselben Inhaltsrichtlinie wie das echte Fenster, und macht Bilder in Hell und Dunkel nach `apps/desktop/dist/pictures/`. Kein Testcode gelangt in die gebaute Anwendung; der Lauf bei GitHub lädt dafür nichts Zusätzliches herunter. AP7b bis AP11 und die Prüfung nutzen sie, bis der echte Dienst da ist.

Nicht enthalten: Projektliste, Dialog „Create project“, Einspielen einer Sicherungskopie, Entfernen eines Projekts, die Seiten „Project settings“ und „Settings“, „Save diagnostics file“ (alles AP7b; der Menüeintrag ist da und deaktiviert). Inhalte des Inspectors (AP8). Tabellen und Strukturbaum (AP9). Graph (AP10). Suche, Befehlspalette, Einträge des Kontextmenüs (AP11). Ohne offenes Projekt zeigt die gebaute Anwendung nach diesem Paket die obere Leiste und darunter eine leere Fläche; die Projektliste setzt AP7b dorthin.

## 4. Dateien

Dir gehören in dieser Welle:

| Ort | Was |
| --- | --- |
| `packages/ui/**` | alles. Lege Ordner an, die sich nach Aufgabe trennen (Tokens, Bausteine, Fenster, Zustand, Aktionen), und nenne im Bericht, welchen neuen Ordner AP7b, AP8, AP9, AP10 und AP11 je bekommen |
| `packages/extension-api/src/ui/**` | die Typen der Oberflächen-Seite |
| `packages/modules/*/src/ui/**` und die `package.json` der drei Module | nur die Anmeldung von Navigation und Ansichten |
| `packages/texts/src/**` | neue Dateien für die Texte des Rahmens (Bereiche, Menü, Aktionen, Meldungen); vorhandene Dateien nur ergänzen |
| `apps/desktop/src/renderer/**`, `src/preload/**`, `src/shared/**` | Fenster, Brücke, Nachrichten der Schale |
| `apps/desktop/src/main/**` | nur Fenster, Menü, Darstellung und `window.json`; `service-process.ts` und alles zum Dienst gehört AP6b. In `index.ts` nur das Nötige zum Anschließen |
| `apps/desktop/e2e/**`, die `package.json` und die Bau-Einstellungen von `apps/desktop` | Tests an der gebauten Anwendung, das Schaufenster, Schrift und Stilregeln im Bau |
| `pnpm-lock.yaml` | durch die Pakete aus Abschnitt 8 |

Geschützte Dateien: Erlaubt sind mit dem Etikett `regeln` genau diese Änderungen, jede ohne etwas zu lockern: die Regeln von `eslint-plugin-react-hooks` einschalten; was nötig ist, damit Stilregeln und Schriftdateien als Dateien neben `.ts` und `.tsx` liegen dürfen; ein Test, der fest eingetragene Farben und Schriftgrößen findet (Abnahmepunkt R3). Nenne jede solche Änderung im Bericht mit der Ausgabe vorher und nachher. Brauchst du mehr, hältst du an.

AP6b arbeitet zur selben Zeit in `packages/host`, `apps/desktop/src/service/**` und an den Dateien des Hauptprozesses zum Dienst. Fasse diese Dateien nicht an.

## 5. Was schon da ist

Stand nach AP1, AP4 und AP6a. Lies die Dateien selbst; hier steht, wo du anfängst.

| Ort | Was |
| --- | --- |
| `packages/ui/src/mount-app.tsx` | `mountApp({ root, channel, moduleUis })`: der eine Einstieg, den `apps/desktop/src/renderer/main.ts` ruft. Zeigt bisher nur die Seite mit den Versionen (`app-info-page.tsx`, aus AP1). Diese Seite ersetzt du durch das Fenster. Der Aufruf `app.info` beim Start bleibt (Protokollversion, `02-befehle.md`, Abschnitt 8, Regel 6); wo die Versionen zu sehen sind, sagt das Design („About Platform“). Der Selbsttest (`apps/desktop/src/main/self-test.ts`) und der Test in `apps/desktop/e2e/app.test.ts` lesen heute den Text dieser Seite; passe sie so an, dass sie weiter belegen: Das Fenster ist da, der Dienst hat geantwortet, kein Verstoß gegen die Inhaltsrichtlinie. Nenne die Änderung im Bericht |
| `packages/ui/src/service-client.ts` | `createServiceClient(channel)` mit `call(method, params)` (liefert immer `{ ok: true, result }` oder `{ ok: false, error }`, lehnt nie ab), `on(topic, listener)`, `onUnreadable(listener)` und `onListenerError(listener)`. Melde `onListenerError` in `mountApp` an und zeige den Fehler nach 15.1; ohne Melder wirft der Aufruf-Teil die Ursache in einem eigenen Schritt |
| `packages/testing` | `createStandInService({ schema?, commands?, modules?, rules?, clock?, ids?, projects?, onCrash? })` mit `serve(channel)`, `send(topic, payload)` für Ereignisse wie `session.saveFailed`, `hold(method)` (verzögert Antworten), `failNext(method, error)` (lässt den nächsten Aufruf scheitern) und `revealed`. `loadSampleProject()` und `loadBrokenProject(name)` liefern Projekte dafür. Nur Testdateien und das Schaufenster binden `testing` ein |
| `packages/texts` | eine Datei je Bereich; bisher `appName`, `appInfoTexts`, `typeTexts`, `countOf`, `fieldTexts`, `fieldName`, `commonFieldTexts`, `inputFieldTexts`, `choiceTexts`, `relationTexts`, `moduleTexts`, `defaultNameTexts`, `phaseTexts`, `messageTexts` und `messageText` (macht aus einem Verweis mit Schlüssel und Angaben den Satz). Die Texte zu allen Fehlern und Befunden des Kerns, des Speichers und des Protokolls sind da. Es fehlt der freigegebene Satz für das gescheiterte Schreiben („The project file could not be written. Your changes are kept in memory.“, `docs/design.md`, 15.3): Lege ihn mit dem Hinweisband an |
| `packages/extension-api/src/ui/index.ts` | `ModuleUi` mit bisher nur `id`. Die übrigen Formen aus `03-module.md`, Abschnitt 3, kommen von dir, soweit dieses Paket sie braucht (`navigation`, `pages`; `actions` für die Liste der Aktionen). `inspector`, `tables` und `graphLayers` legst du als Typen an, ohne sie zu nutzen, damit AP8, AP9 und AP10 nicht dieselbe Datei umbauen müssen |
| `packages/modules/*/src/model` | die Modell-Seiten der Module, vom Fenster ladbar: Schema, Regeln, Abfragen (etwa `architecture.unplacedElements`), in `kernel` auch `defaultPhaseIds`. `host` gibt seine Liste der Module nicht heraus: Das Fenster braucht eine eigene Liste der Einstiege `model`, neben `module-uis.ts` |
| `apps/desktop/src/renderer/` | `main.ts` (ruft `mountApp`), `module-uis.ts` (die Liste der Oberflächen-Seiten, bisher leer), `service-channel.ts` (holt den Kanal zum Dienst) |
| `apps/desktop/src/shared/bridge.ts`, `src/preload/index.ts` | die Brücke mit bisher einer Funktion, `requestServicePort()`. Der Kanal für die Schale kommt hier dazu |
| `apps/desktop/src/main/` | `main-window.ts` und `window-options.ts` (Fenster und Sicherheitseinstellungen), `page-address.ts` (Adresse der Seite und Inhaltsrichtlinie), `session-rules.ts`, `app-pages.ts`, `self-test.ts`, `service-process.ts` (gehört AP6b) |
| `packages/ui/package.json` | nennt schon `@carbon/icons`, `@ibm/plex-sans`, `@ibm/plex-mono`, `react`, `react-dom` |

Für spätere Pakete schon bekannt, damit du nichts verbaust: `element.move` mit `position` im selben übergeordneten Element ersetzt nur `x` und `y`, `view.setNodes` den ganzen Eintrag (AP10). Das Schreiben in die Zwischenablage ist im Fenster gesperrt; „Copy key“ kommt mit AP8 oder AP11.

## 6. Abnahmepunkte

Die Nummern in Klammern sind die des Plans, AP7.

- **R1 (1).** Das Fenster hat die fünf Zonen in der Anordnung der Skizze 1 und mit den Maßen aus den benannten Werten, in Hell und Dunkel. Ein Test am Schaufenster misst Lage und Größe der Zonen gegen die Werte und legt Bilder ab. Die Leisten lassen sich einklappen und in der Größe ändern, mit Maus und Tastatur; die Grenzen aus 2.1 gelten bei der kleinsten Fenstergröße.
- **R2 (3).** Undo und Redo gehen über Tastatur, Menü und die Knöpfe der oberen Leiste und nennen, was sie zurücknehmen („Undo: Rename element“). Gibt es nichts, sind sie deaktiviert und stehen ohne Zusatz da. Belegt gegen den Ersatz-Dienst und am Schaufenster.
- **R3 (4).** Hell und Dunkel nutzen dieselben Tokens. Ein Test belegt, dass die erzeugten Dateien der Quelle gleichen. Ein Test findet keine fest eingetragene Farbe und keine fest eingetragene Schriftgröße in `packages/ui` und in den Oberflächen-Seiten der Module, in Stilregeln wie in Komponenten; zeige mit einer Gegenprobe, dass er anschlägt.
- **R4 (5).** Die Oberfläche läuft gegen den Ersatz-Dienst: Sitzung öffnen, Abzug halten, Befehl senden, aus dem Ereignis nachführen; die Kopie gleicht danach einem frischen Abzug (auch als Eigenschaftstest über Folgen von Befehlen, Undo und Redo); nach einem verlorenen oder unlesbaren Ereignis holt sie den Stand neu. Die gebaute Anwendung startet mit dem echten Dienst ohne Fehler und ohne Verstoß gegen die Inhaltsrichtlinie.
- **R5 (7, der Teil ohne Bildschirm).** Ist ein Modul ausgeblendet, fehlen seine Objekte in der Lesefunktion, seine Beiträge in Navigation und Reitern, und die Zahl der Verknüpfungen zu ausgeblendeten Objekten stimmt. Nach dem Einblenden ist alles wieder da.
- **R6.** Das Menü hat genau die Einträge aus 2.7 in dieser Reihenfolge, am Mac und unter Windows aus derselben Beschreibung gebaut. Zustand, Haken und der Zusatz bei Undo und Redo folgen dem Fenster. Ohne offenes Projekt sind die Einträge deaktiviert, die eines brauchen. Kein Kürzel ist doppelt vergeben; die Liste aus 14.5 ist eingehalten.
- **R7.** Theme und Interface size wirken sofort, stehen nach einem Neustart wieder so da, und das erste Bild nach dem Start hat schon die richtige Darstellung (Test an der gebauten Anwendung mit Neustart). Größe und Lage des Fensters werden gemerkt. Eine fehlende oder unlesbare `window.json` führt zu den Vorgaben, nicht zu einem Fehler.
- **R8.** Jeder Baustein aus Abschnitt 3 hat Tests für seine Zustände und seine Bedienung per Tastatur, und er erscheint im Schaufenster. Der Fokus ist immer sichtbar (14.1); `F6` wechselt die Zonen in der Reihenfolge aus 14.2.
- **R9.** Ein Fehler vom Dienst erscheint auf dem Weg aus 15.1 mit dem Text aus `packages/texts`; `session.saveFailed` zeigt das Hinweisband aus 15.3. Kein Schlüssel wird je roh angezeigt (Test über alle Schlüssel, die der Ersatz-Dienst liefern kann).
- **R10.** Die Navigation zeigt die Bereiche und Ansichten der Stufe aus den Beiträgen der Module; eine Ansicht öffnet höchstens einmal als Reiter. `pnpm check` bleibt sauber: Die Oberfläche bindet weder `core/engine` noch `host`, `store`, `node:*` oder Electron ein.
- **R11.** Schrift und Symbole kommen aus der Anwendung: Der Test an der gebauten Anwendung sieht keinen Abruf aus dem Netz und keinen Verstoß gegen die Inhaltsrichtlinie. Jede benutzte Bedeutung eines Symbols steht in `symbole.json`.

Dazu wie immer: `pnpm check`, `pnpm test`, `pnpm app:build`, `pnpm app:self-test` und `pnpm test:app` sind sauber.

## 7. Festlegungen seit dem Plan

- **Kanal für die Schale und `window.json`** (22.12.2026): `04-code-aufbau.md`, Abschnitt 4, und `06-speicher.md`, Abschnitt 1. Über den Kanal läuft nur, was dort steht. Was ein Menüeintrag tut, entscheidet die Oberfläche; der Hauptprozess enthält keine Fachlogik.
- **Inhaltsrichtlinie.** Sie wird nicht gelockert: keine `<style>`-Blöcke zur Laufzeit, keine `data:`-Bilder, keine Schrift aus dem Netz. Stilregeln sind Dateien, Symbole sind SVG im Dokument. Legt eine Bibliothek zur Laufzeit Stilregeln an, die die Richtlinie sperrt, suchst du den Weg, den die Bibliothek dafür vorsieht; gibt es keinen, hältst du an.
- **Prüfleiste:** beim ersten Öffnen eines Projekts zugeklappt; danach gilt, was der Rechner sich für das Projekt gemerkt hat.
- **Knopf „Navigation ein und aus“:** eingeschaltet dargestellt, solange die Leiste sichtbar ist (7.1).
- **Reihenfolge:** Der Dienst sendet Ereignisse vor der Antwort (`02-befehle.md`, Abschnitt 8, Regel 7). Verlass dich darauf, aber bleib richtig, wenn die Antwort zuerst käme.
- **Kein eigener Wert, kein eigener Text.** Fehlt im Design ein Wert oder ein Wortlaut, leitest du ihn nach den Regeln in `docs/design.md` ab (17.1 für Texte) und listest alles Abgeleitete im Bericht auf. Sieht der Nutzer dadurch etwas, das in keinem Muster steht, hältst du an und meldest es.
- **Nicht gefangene Fehler im Fenster.** Die Tests an der gebauten Anwendung und am Schaufenster scheitern bei jedem nicht gefangenen Fehler im Fenster (`pageerror`), nicht nur bei Zeilen in der Konsole. `apps/desktop/e2e/app.test.ts` sammelt bisher nur die Konsole; ergänze das.
- **Zustand der Oberfläche** liegt in `zustand`; das Modell selbst ändert die Oberfläche nie von Hand, nur über Befehle.

## 8. Erlaubte neue Abhängigkeiten

Nur diese, in den Versionen aus `docs/architecture/07-pakete.md`: `zustand`, `radix-ui`, `react-resizable-panels`, `@ibm/plex-sans`, `@ibm/plex-mono`, `@carbon/icons`, `eslint-plugin-react-hooks`, und für Tests `@testing-library/react`, `@testing-library/dom`, `@testing-library/user-event`, `jsdom`. Beim Installieren der Schrift `IBM_TELEMETRY_DISABLED=true` setzen.

## 9. Wann du anhältst und meldest

- Die Architektur passt nicht zu dem, was du bauen sollst.
- Du brauchst eine Datei außerhalb von Abschnitt 4, eine weitere geschützte Datei oder ein Paket, das nicht in Abschnitt 8 steht.
- Ein Abnahmepunkt ist so nicht erfüllbar, oder die Inhaltsrichtlinie müsste gelockert werden.
- Im Design fehlt etwas, das der Nutzer sehen würde, oder zwei Stellen des Designs widersprechen sich.
- Der Kanal für die Schale bräuchte eine Nachricht, die nicht zu Menü, Darstellung oder Fenster gehört.

## 10. Fertig

Wie in deiner Agenten-Datei beschrieben. Zusätzlich im Bericht: die Ordner für die Nachbarn; je Baustein, wie man ihn einbindet; wie ein Paket eine Aktion, einen Menüeintrag und ein Kürzel anmeldet; wie man das Schaufenster startet und ein Bild macht; alles Abgeleitete. Deine Abschlussmeldung: höchstens 15 Zeilen.

## Korrektur, Runde 1

Stand: 22.12.2026. Zwei Anlässe: Der volle Lauf 50984611919 auf `21254ec` ist am Mac rot, und der Prüfbericht `docs/plan/v0.1a/ap07a-pruefung.md` urteilt „nicht bestanden“ (5 „muss“, 6 „sollte“). Architektur, Importgrenzen und Sicherheit des Fensters sind eingehalten; die Bilder passen zu Skizze 1. Alle elf Befunde werden behoben.

**Zuerst:** Führe `origin/stufe-v0.1a` in deinen Zweig zusammen (`git merge`, kein `rebase`); dort haben sich nur Dokumente geändert. Lies den Prüfbericht ganz.

**Regeln für diese Runde:** Jede Behebung beginnt mit einem Test, der die Lücke zeigt und vorher scheitert. Je Befund die kleinste Änderung. Die Nummern sind die des Prüfberichts.

| Befund | Stufe | Verlangt |
| --- | --- | --- |
| 1 | muss | `⇧F10` öffnet das Kontextmenü auch am Mac (`docs/design.md`, 2.5 und 14.4): eigene Behandlung der Taste im Baustein. Der Test prüft es auf allen drei Systemen. Sieh nach, ob andere Stellen dieselbe Annahme treffen |
| 2 | muss | Was aus dem Menü des Systems kommt, geht durch dieselben Prüfungen wie der Tastenweg. Bei offenem Dialog läuft keine Aktion dahinter, und die Einträge des Menüs sind dann deaktiviert (2.7: was nicht geht, ist deaktiviert). Im Eingabefeld wirken Kürzel ohne Haupttaste (`F2`, `⌫`, `⇧1`, Pfeile) nicht auf Objekte (14.3, Regel 4), auch nicht über die Menüleiste am Mac: Kläre an der Dokumentation von Electron, wie ein Eintrag sein Kürzel zeigt, ohne die Taste im Feld abzufangen (etwa indem der Zustand des Menüs dem Fokus folgt), und baue das. Tests im Fenster (Aktion aus dem Menü bei offenem Dialog und im Feld läuft nicht) und an der gebauten Anwendung, sodass der Lauf am Mac es wirklich prüft: Im Feld löscht `⌫` ein Zeichen und nicht das ausgewählte Objekt; ein Kürzel wirkt nie doppelt |
| 3 | muss | Der Wächter-Test `tools/checks/fixed-values.test.ts` findet alle 29 Proben des Prüf-Agenten: jeden Farbnamen von CSS (prüfe besser, was erlaubt ist, als eine Liste verbotener Namen zu führen), Farbe an jeder Eigenschaft, Längen als Zahl in Komponenten (`style={{ width: 240 }}`, `padding: 7`, Maße an `svg`), alle Längeneinheiten, und Dauer, Ebene und Deckkraft, soweit `docs/design.md` dafür benannte Werte hat (5.3, Abschnitt 16). Ausnahmen stehen einzeln im Test, je mit Datei, Wert und Grund (etwa `44ch` aus dem Muster, berechnete Werte); keine Ausnahme nach Muster. Das ist die erlaubte Änderung an einer geschützten Datei aus Abschnitt 4; nichts wird gelockert |
| 4 | muss | Ein Test hält fest, dass der Hauptprozess eine Nachricht der Schale nur vom eigenen Fenster und von der eigenen Seite annimmt (`shell.ts`); die Gegenprobe des Prüf-Agenten scheitert danach |
| 5 | muss | Ein Test hält fest, dass `window.json` atomar geschrieben wird (Hilfsdatei, dann Umbenennen; ein Abbruch mitten im Schreiben lässt die alte Datei ganz); die Gegenprobe scheitert danach |
| 6 | sollte, wird behoben | Bei der kleinsten Breite der Arbeitsfläche bleibt vom Satz eines Befunds etwas stehen, gekürzt mit Auslassungspunkten (2.1, Regel 4), und die Aktion stößt nicht an den Rand. Der Bericht wird berichtigt, wo er etwas anderes sagt |
| 7 | sollte, wird behoben | Die Revision in der Antwort von `session.execute`, `session.undo` und `session.redo` wird mit der Kopie verglichen; ist die Antwort neuer als die Kopie, holt die Oberfläche den Stand neu. So fällt auch das letzte verlorene Ereignis auf |
| 8 | sollte, wird behoben | Es gibt eine Funktion für das Datenverzeichnis, nicht zwei: Der Hauptprozess nutzt `dataFolder` aus `@platform/store`; was `apps/desktop/src/main/data-folder.ts` darüber hinaus tut (eigener Ordner in Tests und im Selbsttest), bleibt dort als dünne Hülle. AP6b nutzt dieselbe Stelle |
| 9 | sollte, wird behoben | „Restore backup“ am Befund zum ersetzten Wurzelelement ist per Tastatur erreichbar |
| 10 | sollte, wird behoben | Die Höhe der Reiter wird genau geprüft, wie die anderen Maße |
| 11 | sollte, wird behoben | Für die Nachbarn: `react` steht in der `package.json` der drei Module, und jede Seite hat ihre eigene Datei, in der ihr Paket später den Inhalt einhängt, sodass AP9 und AP10 nicht dieselbe Datei ändern. Nenne im Bericht je Seite die Datei |

### Bericht und Abschluss

- Kopfzeile „Runde 1“, neuer geprüfter Commit; oben ein Abschnitt „Runde 1“ mit einer Zeile je Befund; unter „Geschützte Dateien“ die Änderung am Wächter-Test mit der Ausgabe vorher und nachher und der Liste der Ausnahmen.
- Fertig bist du, wenn `pnpm check`, `pnpm test`, `pnpm app:build`, `pnpm app:self-test` und `pnpm test:app` sauber sind und der volle Lauf auf deinem allerletzten Commit auf Linux, Mac und Windows grün ist. Abschlussmeldung: höchstens 12 Zeilen, mit dem letzten Commit und der Nummer des Laufs.

## Korrektur, Runde 2

Stand: 22.12.2026, nach der Nachprüfung (`docs/plan/v0.1a/ap07a-pruefung.md`, Nachtrag; Urteil „bestanden mit Auflagen“). Alle elf Befunde sind geschlossen; dein Stand `d43a7b3` ist in den Stufen-Zweig zusammengeführt. Drei neue Befunde behebst du gleich danach auf demselben Zweig. Sie müssen im Stufen-Zweig sein, bevor AP9 und AP10 fertig werden: AP10 meldet die Aktion „Delete“ an, und beide Pakete schreiben Code, an dem der Wächter-Test sonst zu Unrecht anschlägt.

**Zuerst:** Führe `origin/stufe-v0.1a` in deinen Zweig zusammen (`git merge`, kein `rebase`). Jede Behebung beginnt mit einem Test, der vorher scheitert.

| Befund | Stufe | Verlangt |
| --- | --- | --- |
| N1 | muss | Ein Baustein, der eine Taste ohne Haupttaste selbst braucht und kein Textfeld ist, verliert sie nicht an eine Aktion: nicht über den Tastenweg, nicht über die Menüleiste am Mac, nicht über den Menü-Knopf unter Windows. Das gilt für die Mehrfachauswahl (`⌫` entfernt den letzten Wert, 8.4), für Einträge einer offenen Liste und bei offenem Menü oder Popover. Löse es an der einen Stelle (`window/reach.ts`) so, dass spätere Bausteine nichts vergessen können: Entweder meldet ein Baustein die Tasten an, die er selbst braucht, oder Aktionen mit Kürzel ohne Haupttaste gelten nur, wenn der Fokus in einer Zone steht, die Objekte zeigt, und dort nicht in einem Bedienelement, das die Taste selbst nutzt. Entscheide und begründe es im Bericht. Tests im Fenster und, am Mac mit echten Tasten, am Schaufenster: Fokus in der Mehrfachauswahl, ein Objekt ist ausgewählt, eine Probe-Aktion „Delete“ ist angemeldet; `⌫` entfernt das Etikett, die Aktion läuft nicht. Unter Windows sind „Rename“ und „Delete“ im Menü-Knopf in denselben Lagen deaktiviert wie am Mac |
| N2 | sollte, wird behoben | Der Wächter-Test schlägt nicht mehr bei Erlaubtem an: (a) Rechnen mit Werten: Eine Zahl als Faktor oder Teiler eines berechneten Werts ist erlaubt (`width / 2`, `h * 0.5`, `-x`), eine Zahl als feste Länge, auch als Summand, bleibt verboten (`left: 240`, `x + 240`). (b) Geprüft werden Stilregeln und das, was als Stil an ein Element geht (`style`, Maße an `svg`), nicht jedes Objekt, dessen Schlüssel wie eine Stileigenschaft heißt, und keine Texte. (c) `0` ist überall erlaubt, auch bei `z-index`. (d) Schlüsselwörter von Eigenschaften, die weder Farbe, Schrift, Länge, Dauer, Ebene noch Deckkraft tragen, sind erlaubt (`list-style: disc`, `image-rendering: pixelated`, eigene Stellgrößen mit Schlüsselwort). Die 13 Proben des Prüf-Agenten, die zu Unrecht gemeldet wurden, gehen danach durch; seine 29 und deine 65 mit Verbotenem werden weiter gefunden. Ausnahmen bleiben einzeln in dieser geschützten Datei |
| N3 | sollte, wird behoben | `fontFamily` in einer Komponente wird wieder gefunden. Eine feste Zahl oder Farbe, die über eine Konstante derselben Datei in einen Stil gelangt (`const width = 240; style={{ width }}`), wird gefunden, soweit das ohne Ausführen des Codes geht; was nicht geht, steht als bekannte Grenze im Kopf des Tests und im Bericht |

Das ist die erlaubte Änderung an einer geschützten Datei aus Abschnitt 4 (nur `tools/checks/fixed-values.test.ts`); nichts wird gelockert, was Verbotenes durchließe. Belege im Bericht: die Zahlen der Proben vorher und nachher.

Fertig bist du, wenn `pnpm check`, `pnpm test`, `pnpm app:build`, `pnpm app:self-test` und `pnpm test:app` sauber sind und der volle Lauf auf deinem allerletzten Commit auf Linux, Mac und Windows grün ist. Lade früh einmal hoch, damit die Leitung den neuen Pull Request anlegen kann (der alte ist mit dem Zusammenführen geschlossen). Abschlussmeldung: höchstens 10 Zeilen, mit dem letzten Commit und der Nummer des Laufs.
