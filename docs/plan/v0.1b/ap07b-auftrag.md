# Auftrag AP7b Dateien aufnehmen

| | |
| --- | --- |
| Stufe | v0.1b |
| Zweig, den du anlegst | `ap/v0.1b/07b-aufnehmen` |
| Basis | Zweig `stufe-v0.1b`; den Commit nennt dir die leitende Sitzung in der Startnachricht (AP7a ist dort zusammengeführt) |
| Rolle | Bau-Agent (`builder`), Opus, Denkstufe hoch (`high`) |
| Dein Bericht | `docs/plan/v0.1b/ap07b-bericht.md` in deinem Zweig |
| Runde | 0 (erster Auftrag) |

Entwurf der leitenden Sitzung vom 01.01.2027, geschrieben, während AP5a baut. AP7 aus dem Plan ist geteilt (Entscheidung L-92); dies ist der zweite Teil. Die Leitung gleicht den Auftrag mit dem ab, was AP6a, AP6b und AP7a gebaut haben, bevor sie dich startet; bei Widerspruch gilt die Startnachricht.

## 1. Ziel

Der Nutzer bringt Dateien und Ordner in das Projekt: über „Add files“ und „Add folder“ und durch Ziehen aus dem Dateiverwalter. Er sieht vorher, was geschieht, entscheidet bei gleichem Namen, sieht den Fortschritt und kann abbrechen. Dazu kommt die Zeile in den Einstellungen, mit der er den Ordner der Projekte verlegt.

## 2. Zuerst lesen

Pflicht, in dieser Reihenfolge:

1. `CLAUDE.md`
2. `docs/plan/v0.1b.md`, Abschnitt 0 und die Abschnitte AP7a und AP7b
3. `docs/design.md`: Abschnitt 10.9 („Bedienung“, „Dialoge“: Ordner aufnehmen, gleicher Name; „Einstellungen“), 8.12 (Dialog; höchstens drei Schaltflächen), 8.20 (Fortschritt), 14 (Tastatur), 15.3 (Ablehnungen), 17.6 mit der Tabelle „Ablehnungen und Befunde an Dateien“
4. Die Skizze `docs/skizzen/v0.1b/02-dateien-dialoge.html` (hell und dunkel als Bild daneben)
5. `docs/architecture/02-befehle.md`, Abschnitt 8: `files.dropped`, `files.pick`, `files.add`, `files.cancel`, `files.progress`, „Die Auswahl“, dazu `app.projectsFolder`, `app.moveProjects`, `app.cancelMove`, `app.moveProgress`
6. `docs/architecture/06-speicher.md`, Abschnitt 8: „Aufnehmen“ (mit „Gleicher Name am Ziel“ und „Abbruch“), „Standardordner je Dateityp“, „Ausnahmeliste“; Abschnitt 1 mit „Nachträge aus AP5b von v0.1b“ (das Verlegen und seine Gründe zum Ablehnen)
7. `docs/architecture/04-code-aufbau.md`, Abschnitt 4, „Gezogene Dateien“ (das Token der Brücke) und Abschnitt 3 (Importgrenzen)
8. `docs/architecture/03-module.md`, Abschnitt 4a: der Beitrag für gezogene Dateien
9. Die Berichte von AP6a, AP6b und AP7a, je „Für die Nachbarn“

## 3. Umfang

Enthalten:

1. **„Add files“ und „Add folder“** in der Kopfzeile des Bereichs „Files“ (`files.pick`, dann `files.add`); „Add files“ ist die Schaltfläche, „Add folder“ steht in „More actions“.
2. **Ziehen aus dem Dateiverwalter** auf einen Ordner im Baum (dorthin) und auf die freie Fläche (nach Art einsortiert): `ui` holt das Token von der Brücke und gibt es über den Beitrag für gezogene Dateien an die Oberflächen-Seite des Moduls; `ui` kennt dabei kein Modul beim Namen. Das Ziel zeigt beim Ziehen, wohin die Dateien kämen. Das Ziehen auf ein Objekt (Zeile, Kasten) baut AP8 auf demselben Beitrag.
3. **Der Dialog „Add the folder …?“** nach 10.9 und Skizze 2, mit den Zahlen aus der Auswahl (`files`, `bytes`, `skipped`, `byType`) und der Wahl „Keep the folder“ (vorgewählt) oder „Sort the files by type“. Einzelne Dateien kommen ohne Dialog nach ihrer Art in den Standardordner, außer der Nutzer hat sie auf einen Ordner gezogen.
4. **Gleicher Name am Ziel** (Entscheidung Nr. 95): Antwortet `files.add` mit `conflicts`, zeigt die Oberfläche den Dialog „Replace …?“ mit „Cancel“, „Keep both“ und „Replace file“ und ruft noch einmal. Nichts wird ohne die Antwort ersetzt.
5. **Fortschritt und Abbruch:** Während kopiert wird, zeigt die Kopfzeile „Adding 14 files…“ mit „Cancel“ (`files.progress`, `files.cancel`). Nach dem Abbruch ist das Modell, wie es war. Das Aufnehmen eines Ordners ist ein Undo-Schritt.
6. **Was nicht aufgenommen wurde,** sagt die Oberfläche: ausgelassene Dateien (Ausnahmeliste), abgelehnte Namen, nicht lesbare Dateien, mit den Sätzen aus 17.6.
7. **Die Zeile „Projects folder“ in „Settings“** mit dem Ort (`app.projectsFolder`), der Schaltfläche „Move projects“, dem Hinweis zu Ordnern eines Cloud-Dienstes, dem Fortschritt (`app.moveProgress`) mit Abbruch und den Sätzen je Grund, aus dem das Verlegen abgelehnt wird oder die alten Ordner liegen bleiben (`packages/texts`, angelegt mit AP6a).
8. **Der Abnahme-Test** legt die zehn Dateien des Beispielprojekts jetzt über die Oberfläche an; der Vergleich mit dem Beispielprojekt nimmt Dateien und Verweise wieder auf (`05-teststrategie.md`, Abschnitt 5). `has-file` bleibt ausgelassen, bis AP8 das Verknüpfen baut.

**Übernommen aus AP6a** (Bericht, Abschnitt 9, und Prüfung, R2 und H3; 02.01.2027):

- Der Fortschritt (`files.progress`, `app.moveProgress`) kommt höchstens zehnmal je Sekunde, und der letzte Stand kommt immer, vor der Antwort. Bricht das Kopieren oder Verlegen ab, kommt keiner mehr.
- `app.moveProgress` trägt keine `sessionId`; die Oberfläche abonniert es über `ServiceClient.on('app.moveProgress', listener)` (`packages/ui/src/service-client.ts`).
- Die zwei Sätze nach einem Abbruch durch den Nutzer („Adding the files was stopped. Nothing was added.“, „Moving the projects was stopped. They stay where they were.“) sind Hinweise, keine Ablehnungen; du zeigst sie als Hinweis oder gar nicht. Der Satz „Can’t change the projects: they are being moved. …“ kommt auch beim Öffnen eines Projekts; wo dein Bildschirm die wirkliche Aktion kennt, schlägst du der Leitung einen eigenen Satz nach `docs/design.md`, 15.3 und 17.1, vor, bevor du ihn baust. Alle 36 Sätze des Dienstes stehen in `docs/design.md`, 17.6.
- Der Ersatz-Dienst hat nur dann Dateien, wenn das Projekt `workFiles` mitbekommt, oder für neue Projekte mit `newProjectsHaveFiles`.

Nicht enthalten:

- **Vorschau, Verknüpfen mit Rolle, Ziehen auf ein Objekt, die Ebene im Graph:** AP8.
- **Der Dienst und die Schale:** fertig mit AP6a und AP6b. Brauchst du dort etwas, hältst du an und meldest es.

## 4. Dateien

| Du darfst anlegen und ändern | Du darfst nur lesen | Gemeinsame Dateien |
| --- | --- | --- |
| `packages/ui/**`, `packages/modules/resources/src/ui/**`, `packages/extension-api/**` | alles unter `packages/core`, `protocol`, `host`, `artifacts`, `store`; `apps/desktop/src/main/**` | `apps/desktop/src/renderer/**`: nur das Weiterreichen der Brücke für gezogene Dateien an `ui` |
| `packages/texts/**` | `docs/architecture/**`, `docs/design.md`, `docs/skizzen/**`, `tools/**`, `.github/**` | `packages/testing/**`: nur, was der Ersatz-Dienst für deine Tests braucht; nichts an bestehenden Erwartungen |
| `apps/desktop/e2e/**`: neue Tests; der Abnahme-Test und sein Vergleich mit dem Beispielprojekt | | `package.json` der berührten Pakete und `pnpm-lock.yaml`: nur Verweise im Arbeitsbereich |
| `docs/plan/v0.1b/ap07b-bericht.md`, `ap07b-messwerte.md` | | |

Verlangt etwas eine geschützte Datei (die Liste steht in `tools/dev/protected-files.ts`), hältst du an und meldest es, bevor du sie änderst.

## 5. Was schon da ist

| Wo | Was | Seit |
| --- | --- | --- |
| `packages/modules/resources/src/ui/`, `packages/ui/` | Der Bereich „Files“ mit Baum, Tabellen, Zuständen, Rückfrage und Löschen; die Beiträge in `extension-api` | AP7a |
| `apps/desktop/src/` | Die Brücke mit dem Token für gezogene Dateien; der Dialog des Systems zum Wählen | AP6b |
| `packages/protocol/`, `packages/host/`, `packages/testing/` | `files.dropped`, `files.pick`, `files.add`, `files.cancel`, `files.progress`, `app.moveProjects`; der Ersatz-Dienst kann sie | AP6a |
| `packages/ui/src/components/` | Dialog, Fortschritt (`waiting.tsx`), Banner, Toast | v0.1a |

Aus den Paketen davor gilt, was im Auftrag von AP7a unter „Aus den Paketen davor“ steht (`ap07a-auftrag.md`, Abschnitt 5): nichts erfinden; drei Systeme über einen frühen Pull Request; Tests warten auf das Erwartete, nie eine feste Zeit; Bilder der echten Anwendung am Ende (hell und dunkel: der Dialog zum Ordner, der Dialog zum gleichen Namen, der Fortschritt, die Zeile in den Einstellungen); Überlast; volle Läufe im Hintergrund, `pnpm test:app` am Ende zweimal; höchstens zwei eigene Prozesse bei langen Läufen; nur eigene Prozesse beenden, über ihre Nummer; Ablage nur in `/tmp/claude-0/s/217207265439/scratchpad/ap07b/`; jede Uhrzeit aus `date -u`.

Dazu für dieses Paket:

- **Ziehen im Test:** Ein Test an der gebauten Anwendung nimmt eine gezogene Datei über die Brücke auf, so wie AP6b es vorgemacht hat; ein selbst gebautes `File` ergibt nichts.
- **Echte Dateien im Test** liegen in einem Ordner, den der Test selbst anlegt und wieder entfernt, nie im Repository und nie im Ordner des Nutzers.

## 6. Abnahmepunkte

Aus `docs/plan/v0.1b.md`, AP7b. Dazu gilt für jedes Arbeitspaket: `pnpm check` und `pnpm test` sind sauber, neue Texte stehen in `packages/texts`, und jede Fehlerbehebung beginnt mit einem Test, der den Fehler zeigt.

1. Eine Datei und ein Ordner lassen sich nur über das Fenster aufnehmen; der Ordner ist ein Undo-Schritt.
2. Bei gleichem Namen geschieht nichts ohne die Antwort des Nutzers; „Replace“ legt die alte Datei in den Papierkorb und lässt ihre Verknüpfungen stehen, „Keep both“ legt die neue unter einem freien Namen ab.
3. Ein Abbruch mitten im Kopieren lässt das Modell, wie es war; keine halbe Datei bleibt unter ihrem Namen liegen.
4. Der Ordner der Projekte lässt sich in den Einstellungen verlegen; jede Ablehnung sagt ihren Grund.
5. Alles geht auch mit der Tastatur (`docs/design.md`, Abschnitt 14), außer dem Ziehen selbst, für das „Add files“ und „Add folder“ der Weg sind.
6. Der Test der ganzen Anwendung enthält diese Schritte und besteht auf Linux, macOS und Windows.

Am Ende fährst du `pnpm check`, `pnpm test`, `pnpm app:build`, `pnpm app:self-test` und `pnpm test:app` und nennst die Dauern im Bericht.

## 7. Festlegungen seit dem Plan

- Der Nutzer hat am 31.12.2026 entschieden: Beim Ordner ist „Keep the folder“ vorgewählt; Ordner, Größe und Datum genügen in der Rückfrage; bei gleichem Namen gibt es „Replace“, „Cancel“ und „Keep both“ (Entscheidungen Nr. 94 bis 96).
- Die Dateien werden kopiert; die Originale bleiben, wo sie sind. Von selbst überschreibt die Anwendung nie.
- Nur eine laufende Anwendung je Rechner (L-76).

## 8. Erlaubte neue Abhängigkeiten

Keine.

## 9. Wann du anhältst und meldest

- Dir fehlt ein Text oder ein Baustein, der weder in `docs/design.md` noch in der Skizze steht.
- Der Dienst, das Protokoll, die Brücke oder die Schale müssten sich ändern.
- Du brauchst eine Datei außerhalb von Abschnitt 4, eine geschützte Datei oder eine neue Abhängigkeit.
- Ein Abnahmepunkt ist so nicht erfüllbar, auf einem der drei Systeme.

## 10. Fertig

Wie in deiner Agenten-Datei beschrieben. Deine Abschlussmeldung: höchstens 15 Zeilen.
