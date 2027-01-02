# Auftrag AP7a Dateiansicht: sehen und pflegen

| | |
| --- | --- |
| Stufe | v0.1b |
| Zweig, den du anlegst | `ap/v0.1b/07a-dateiansicht` |
| Basis | Zweig `stufe-v0.1b`; den Commit nennt dir die leitende Sitzung in der Startnachricht (AP6a und AP6b sind dort zusammengeführt) |
| Rolle | Bau-Agent (`builder`), Opus, Denkstufe hoch (`high`) |
| Dein Bericht | `docs/plan/v0.1b/ap07a-bericht.md` in deinem Zweig |
| Runde | 0 (erster Auftrag) |

Entwurf der leitenden Sitzung vom 01.01.2027, geschrieben, während AP5a baut. AP7 aus dem Plan ist geteilt (Entscheidung L-92): AP7a baut den Bereich „Files“ und alles, was der Nutzer an vorhandenen Dateien sieht und tut; AP7b baut das Hineinbringen neuer Dateien und die Zeile in den Einstellungen. Die Leitung gleicht den Auftrag mit dem ab, was AP6a und AP6b gebaut haben, bevor sie dich startet; bei Widerspruch gilt die Startnachricht.

## 1. Ziel

Der Nutzer sieht alle Dateien des Projekts in der Anwendung, mit ihrem Zustand, und pflegt sie dort: Ordner anlegen, umbenennen, verschieben, löschen, öffnen, eine Rückfrage beantworten, einen Verweis anlegen. Neue Dateien von außerhalb hineinzubringen gehört zu AP7b; bis dahin kommen Dateien in deinen Tests über das Protokoll oder liegen schon im Projekt.

## 2. Zuerst lesen

Pflicht, in dieser Reihenfolge:

1. `CLAUDE.md`
2. `docs/plan/v0.1b.md`, Abschnitt 0 und die Abschnitte AP7a und AP7b
3. `docs/design.md`: Abschnitt 10.9 ganz (der Bereich „Files“), 10.8 (der Baum), 10.5 und 10.7 (Tabelle, Gruppen, Zellen), 8.12 (Dialog), 8.20 und 8.21 (Fortschritt, leerer Zustand), 11 (Inspector), 13 (Zustände; die drei neuen), 14 (Tastatur; 14.4 mit `⌘4` und `⌘5`), 15.3 und 15.4 (Ablehnungen, Befunde), 17.1 bis 17.7, darin in 17.6 die Tabelle „Ablehnungen und Befunde an Dateien“
4. Die Skizzen, die der Nutzer bestätigt hat: `docs/skizzen/v0.1b/01-dateien-ordner.html` und `02-dateien-dialoge.html` (je hell und dunkel als Bild daneben)
5. `docs/architecture/03-module.md`, Abschnitt 3 und 4a („Was die Oberflächen-Seite dafür Neues braucht“)
6. `docs/architecture/02-befehle.md`: Abschnitt 7 („Resources“) und in Abschnitt 8 „Aufrufe für Dateien“, „Ereignisse für Dateien“, „Regeln“
7. `docs/architecture/06-speicher.md`, Abschnitt 8: „Zustände einer Datei“, „Der Dateizustand“, „Die Rückfrage“, „Umbenennen, Verschieben und Löschen in der Anwendung“, „Undo und Dateien“, „Öffnen, zeigen, lesen“
8. `docs/architecture/04-code-aufbau.md`, Abschnitt 3 (Importgrenzen: `ui` kennt kein Modul beim Namen; Module importieren einander nie) und Abschnitt 4
9. `docs/architecture/05-teststrategie.md`, Abschnitt 2 (T7, T8, T9), Abschnitt 5 (was der Abnahme-Test an der Oberfläche nachbaut), Abschnitt 6 (Grenzen für Tabelle und Baum)
10. Die Berichte von AP6a und AP6b, je „Für die Nachbarn“; `docs/plan/v0.1b/ap02-bericht.md`, Abschnitt 9 (was neue Flächen tun müssen)

## 3. Umfang

Enthalten:

1. **Der Bereich `files` in der Navigation,** zwischen „Engineering“ und „History“, mit `⌘4`; „History“ rückt auf `⌘5`. Ansichten „Folders“ (die erste), „All files“ und „Unlinked“.
2. **Der Baum als allgemeiner Baustein in `ui`:** Zeilen mit Einzug, Auf- und Zuklappen, Ziehen, Tastatur wie in `docs/design.md`, 10.8. Der Strukturbaum der Elemente benutzt ihn danach und verhält sich wie vorher; seine bestehenden Tests bestehen unverändert.
3. **Die Ansicht „Folders“** nach 10.9 und Skizze 1: Ordner mit Zahl der Dateien, Dateien mit Kennung, Name, Zustand und Größe, nicht aufgenommene Dateien ohne Kennung mit „Add to project“ (das ruft `files.register`), darunter die Gruppe „Web links“. Kopfzeile mit „Files of ‹Projekt›“, „Find in view“ und „More actions“ (New folder, New file, Add web link). Die Einträge „Add folder“ und die Schaltfläche „Add files“ baut AP7b; du lässt ihren Platz frei, ohne eine tote Schaltfläche zu zeigen.
4. **Die Ansichten „All files“ und „Unlinked“** mit der gemeinsamen Tabelle: die Spalte über Verknüpfungen (`links.<Beziehung>.<out oder in>`) als neue Art von Spalte in `ui`, „Used by“ darauf; „Unlinked“ ist der Filter „Used by is empty“, darüber die Gruppe „Not added“. Die Größe als `integer` mit `format: 'bytes'` (10.7).
5. **Zustände** „Missing“, „Unclear“, „Not added“ an der Zeile, in der Tabelle und im Kopf des Inspectors, aus dem Dateizustand (`files.status`, `files.changed`), der Teil des Zustands der Sitzung in `ui` wird. Solange der erste Abgleich läuft (`scanning`), zeigt die Oberfläche keine Zustände.
6. **Pflegen:** New folder, New file (leere Datei, L-57), umbenennen (`F2`, im Inspector über den Titel), verschieben (Ziehen im Baum; `⌘X`, Pfeiltasten, `⌘V`), löschen (`⌫`; der Dialog „Delete …?“ aus 10.9 mit der Vorschau aus `files.previewDelete`), öffnen (`↵`, Doppelklick), „Show in Finder“ oder „Show in File Explorer“, „Copy path“. Im Kontextmenü der Zeile stehen dieselben Aktionen. Eine Ablehnung des Dienstes zeigt den Satz aus `docs/design.md`, 17.6.
7. **Die Rückfrage** bei unklarer Zuordnung (Dialog aus 10.9 und Skizze 2): höchstens fünf Kandidatinnen, nichts vorgewählt, „Use this file“ oder „Mark as missing“; an der Art „Zwilling“ gibt es nichts zu wählen, die Zeile sagt nur, was zu tun ist. Sie öffnet sich nie von selbst: Der Nutzer öffnet sie am Zustand der Zeile oder am Befund.
8. **Verweise:** „Add web link“ legt einen Verweis an (`artifact.addReference`); Titel, Adresse und Art sind im Inspector änderbar (`artifact.updateReference`).
9. **Inspector einer Datei:** Titel ist der Dateiname; Abschnitt „Properties“ mit Kind, Path und Size (schreibgeschützt, mit Schloss) und Description; bei einem Verweis Kind und Address. Die Abschnitte „Preview“ und „Links“ mit „Used by“ baut AP8; „Open file“ und „Show in Finder“ stehen bis dahin im Kopfmenü des Inspectors.
10. **Die Beiträge in `extension-api`** nach `03-module.md`, 4a: der Schreibweg für ein verwaltetes Feld (Name einer Datei, Titel, Adresse und Art eines Verweises; alles andere bleibt mit Schloss schreibgeschützt, auch in der Zelle der Tabelle), der Beitrag zum Löschen je Typ (eine Datei über `files.delete`), Aufrufe des Dienstes aus einer Oberflächen-Seite. `ui` kennt dabei kein Modul beim Namen. Den Beitrag für gezogene Dateien baut AP7b.
11. **Die Oberflächen-Seite von `resources`** (`packages/modules/resources/src/ui/`), angemeldet in `apps/desktop/src/renderer` wie die zwei anderen Module. In den Projekteinstellungen und in „Create project“ steht „Resources“ als Zeile „always on“ (`docs/design.md`, Abschnitt 17, Eintrag vom 01.01.2027).
12. **Die Befunde zu Dateien** in der Prüfleiste, mit den Sätzen aus 10.9 und 17.6 und der Aktion „Choose file“ am unklaren Artefakt. Am Verweis sagt der Satz des Befunds „fehlerhaftes Artefakt“ nicht „file“.
13. **Leerer Zustand** und alle neuen Texte in `packages/texts`.
14. **Übernommen aus den Paketen davor:**
    - Aus AP2 (Bericht, Abschnitt 9): Eine Ansicht, die nur einen Teil der Auswahl zeigt, nimmt `DeleteShown` und `isPartial`; jede neue Fläche blendet aus und legt `LetsEscapeThrough` hinein.
    - Aus `docs/STATUS.md`, „Was offen bleibt“: Eine Taste in den ersten 0,1 bis 0,2 s nach `↵` in der Liste einer Zelle geht verloren; der Dialog „Delete …?“ und das Menü nach dem Verbinden zweier Kästen verschwinden beim Beantworten ohne Ausblenden. Beides behebst du, je mit einem Test, der den Fehler zeigt.
    - `packages/ui/src/table/object-table.test.tsx`: Die Tests dieser Datei sind so geschnitten, dass einzelne unter Last in die allgemeine Grenze von 5 s laufen (dreimal gesehen). Du schneidest sie kleiner, ohne eine Erwartung zu ändern und ohne eine Grenze anzufassen; der Bericht nennt die längste Dauer eines Tests vorher und nachher.
    - Aus AP6a (Entscheidung L-99): Die Liste der Module des Fensters (`apps/desktop/src/renderer/module-models.ts`) bekommt `resources`; ihr Kommentar „host has the same list“ stimmt seit AP4a nicht. Danach entfernst du die Sonderzeilen, mit denen AP6a den Ersatz-Dienst der Musterseite (`apps/desktop/e2e/showcase/open-showcase.ts`) um `resources` ergänzt hat, so dass es wieder eine Liste gibt. Ein Test hält fest, dass das Fenster und der Dienst dieselben Module kennen.
    - Aus AP6a (Bericht, Abschnitt 9, und Prüfung, R2): Eine Rückfrage bekommt der Ersatz-Dienst im Test über `service.filesOf(projectId).ask(artifact, 'missing' | 'replaced', paths)`, bevor der Test die Dateien ändert; er verhält sich danach wie der echte Dienst (gemeinsame Testreihe). Drei Sätze gelten für mehrere Aufrufe und nennen deshalb eine allgemeine Aktion: „Can’t use “…”: it is no longer in the files of the project. Choose another one.“ (auch beim Löschen einer Datei, die schon weg ist) und „Can’t continue: the files were changed in the meantime. …“ (Rückfrage und Ersetzen). Wo dein Bildschirm die wirkliche Aktion kennt, schlägst du der Leitung einen eigenen Satz nach `docs/design.md`, 15.3 und 17.1, vor, bevor du ihn baust. Alle 36 Sätze des Dienstes stehen in `docs/design.md`, 17.6.
    - Aus AP6a (Prüfung, Schlussblick): Der Ersatz-Dienst kennt `problem: 'name'` an einer nicht aufgenommenen Datei nicht und lehnt das Aufnehmen einer solchen Datei nicht ab; der echte Dienst lehnt ab („Can’t add “…”: some systems don’t allow this name. Rename the file first.“). Du gleichst den Ersatz an (ein Fall in der gemeinsamen Testreihe `service-files-contract.ts`), bevor du die Zeile „Not added“ mit diesem Zustand baust. Der Satz „Can’t use the name “…”: Platform leaves out files and folders with such names. …“ passt in zwei seltenen Fällen des Adapters nicht (`packages/artifacts/src/problems.ts:54`, `paths.ts:31`); triffst du sie am Bildschirm, meldest du es mit Vorschlag.

Nicht enthalten:

- **Neue Dateien hineinbringen** („Add files“, „Add folder“, Ziehen aus dem Dateiverwalter, die Dialoge zum Ordner und zum gleichen Namen, der Fortschritt) und die Zeile „Projects folder“ in den Einstellungen: AP7b.
- **Vorschau, „Files“ am Objekt, „Used by“, die Ebene „Files“ im Graph, Ziehen auf ein Objekt, Einträge in der Befehlspalette:** AP8.
- **Der Dienst und die Schale:** fertig mit AP6a und AP6b. Brauchst du dort etwas, hältst du an und meldest es.

## 4. Dateien

| Du darfst anlegen und ändern | Du darfst nur lesen | Gemeinsame Dateien |
| --- | --- | --- |
| `packages/ui/**`, `packages/modules/resources/src/ui/**` (neu), `packages/extension-api/**` | `packages/core/**`, `packages/protocol/**`, `packages/host/**`, `packages/artifacts/**`, `packages/store/**`, `packages/modules/*/src/model/**` und `engine/**` | `packages/modules/architecture/src/ui/**`: nur, was der Umzug des Baums in den allgemeinen Baustein verlangt |
| `packages/texts/**` | `docs/architecture/**`, `docs/design.md`, `docs/skizzen/**`, `tools/**`, `.github/**` | `apps/desktop/src/renderer/**`: nur die Anmeldung der Oberflächen-Seite von `resources` |
| `apps/desktop/e2e/**`: neue Tests für den Bereich „Files“; der Abnahme-Test wächst um deine Schritte | `apps/desktop/src/main/**`, `apps/desktop/scripts/**` | `packages/testing/**`: nur, was der Ersatz-Dienst für deine Tests an Dateizuständen braucht; nichts an bestehenden Erwartungen |
| `docs/plan/v0.1b/ap07a-bericht.md`, `ap07a-messwerte.md` | | `package.json` der berührten Pakete und `pnpm-lock.yaml`: nur Verweise im Arbeitsbereich |

Verlangt etwas eine geschützte Datei (die Liste steht in `tools/dev/protected-files.ts`), hältst du an und meldest es, bevor du sie änderst.

## 5. Was schon da ist

| Wo | Was | Seit |
| --- | --- | --- |
| `packages/ui/src/table/` | Die gemeinsame Tabelle mit Ansichten, Filtern, Gruppen und Suche; `structure-tree.tsx` und `tree-rows.ts` sind der heutige Baum, fest an Elemente gebunden | v0.1a |
| `packages/ui/src/inspector/`, `packages/ui/src/delete/`, `packages/ui/src/context-menu/`, `packages/ui/src/components/` | Inspector, Löschen mit Vorschau, Kontextmenü, Dialog, Statusanzeige, leerer Zustand, Fortschritt | v0.1a, AP2 |
| `packages/ui/src/window/` | Navigation, Prüfleiste, Kurzbefehle (`use-shortcuts.ts`), die Zonen des Fensters | v0.1a |
| `packages/modules/architecture/src/ui/`, `packages/modules/requirements/src/ui/` | Zwei Oberflächen-Seiten als Vorbild: Seiten, Tabellen, Ebenen, Beiträge | v0.1a |
| `packages/modules/resources/src/model/` | Typ `artifact`, der Dateizustand (`FileStatus`) und die Befunde daraus, Pfadregeln, Standardordner und Rolle je Dateityp | AP4a, AP4b |
| `packages/protocol/`, `packages/host/`, `packages/testing/` | Die Aufrufe `files.*` und ihre Ereignisse; der Ersatz-Dienst der Oberflächen-Tests kann sie | AP6a |
| `apps/desktop/e2e/` | Die Tests an der gebauten Anwendung mit dem Beispielprojekt, das seit AP6a zehn Dateien und Verweise hat | v0.1a, AP6a |

Aus den Paketen davor (Stand 01.01.2027):

- **Nichts erfinden.** Jeder Text, jeder Abstand und jede Farbe steht in `docs/design.md` oder folgt aus seinen Regeln. Fehlt dir ein Text oder ein Baustein, hältst du an und meldest es mit einem Vorschlag; die Leitung entscheidet und trägt es im Design nach.
- **Drei Systeme.** Abnahmepunkt 5 verlangt den Test an der gebauten Anwendung auf Linux, macOS und Windows. Melde der Leitung deinen ersten hochgeladenen Zwischenstand; sie legt den Pull Request an, und jeder weitere Upload läuft auf allen drei Systemen (rund 35 Minuten). Plane zwei bis drei Uploads ein.
- **Tests, die auf etwas im Fenster warten,** warten nie eine feste Zeit, sondern bis das Erwartete da ist. Ein Test, der davon abhängt, wer zuerst kommt (das Fenster oder der Test), ist falsch gebaut; AP2 und AP3 haben je einen solchen gefunden.
- **Bilder:** Am Ende liegen Bilder der echten Anwendung vor, hell und dunkel: die Ansicht „Folders“ mit dem Beispielprojekt, eine Zeile in jedem der drei Zustände, die Rückfrage, der Dialog zum Löschen. Die Leitung zeigt eines davon dem Nutzer.
- Neben dir arbeiten zeitweise ein Prüf-Agent und die Leitung am selben Rechner; ein einzelner Test kann dann in die allgemeine Grenze von 5 s laufen. Das ist Überlast: Lauf wiederholen, im Bericht nennen, keine Grenze ändern. Ein eigener Test, der im vollen Lauf nahe an 5 s kommt, ist zu groß gebaut.
- Starte volle Läufe im Hintergrund und mit genug Zeit; an der Sperre wird gewartet. Fahre `pnpm test:app` am Ende zweimal ganz. Bei langen eigenen Läufen höchstens zwei Prozesse zugleich. Du beendest nur Prozesse, die du selbst gestartet hast, über ihre Nummer, nie über einen Namen.
- Eigene Ablage nur in `/tmp/claude-0/s/217207265439/scratchpad/ap07a/`. Alles, worauf sich eine Zahl des Berichts stützt, liegt am Ende als Datei im Zweig. Jede Uhrzeit aus `date -u`.
- Der Bericht nennt jede geänderte bestehende Datei unter den Tests und ihren Hilfen und jede Datei außerhalb von Abschnitt 4. Rückfragen: kurz, mit Vorschlag; bau inzwischen weiter, was nicht davon abhängt.

## 6. Abnahmepunkte

Aus `docs/plan/v0.1b.md`, AP7a. Dazu gilt für jedes Arbeitspaket: `pnpm check` und `pnpm test` sind sauber, neue Texte stehen in `packages/texts`, Farben, Schrift und Abstände kommen aus den Design-Tokens, und jede Fehlerbehebung beginnt mit einem Test, der den Fehler zeigt.

1. Umbenennen und Verschieben in der Anwendung ändert die Datei auf der Platte und bricht keine Verknüpfung; Undo ändert nie eine Datei auf der Platte.
2. Bei zwei Kandidatinnen für eine fehlende Datei fragt die Anwendung und ordnet erst nach der Wahl zu; „None of these“ lässt das Artefakt als fehlend stehen.
3. Löschen zeigt vorher, was es trifft, und legt die Datei in den Papierkorb.
4. Alles geht auch mit der Tastatur (`docs/design.md`, Abschnitt 14); der Fokus liegt nach jeder Aktion dort, wo Abschnitt 14 ihn verlangt.
5. Der Test der ganzen Anwendung enthält diese Schritte und besteht auf Linux, macOS und Windows.
6. Der Baum und die Tabelle mit 2.000 Dateien halten die Grenzen der Tabelle mit 5.000 Zeilen (`05-teststrategie.md`, Abschnitt 6); der Strukturbaum ist nach dem Umzug so schnell wie vorher.

Am Ende fährst du `pnpm check`, `pnpm test`, `pnpm app:build`, `pnpm app:self-test` und `pnpm test:app` und nennst die Dauern im Bericht.

## 7. Festlegungen seit dem Plan

- Eine neue Datei unter `files/` wird nicht von selbst aufgenommen; sie steht als „Not added“ da (Entscheidung Nr. 94).
- Undo fasst Dateien nicht an (L-63): Nach Undo des Löschens steht die Datei als „Missing“ da, bis sie aus dem Papierkorb zurückgelegt ist.
- „Abgelehnt“ gilt für die Datei, nicht für ihren Pfad (L-87); eine Rückfrage führt höchstens fünf Kandidatinnen.
- Die Oberfläche bietet eine Beziehung, die eine Pflichtangabe braucht (`has-file` mit Rolle), in „Link to“ erst an, wenn sie die Angabe mitgeben kann (L-82); das baut AP8.
- Ausführbare Dateien öffnet die Anwendung nie; `files.open` antwortet dann mit `'shown'`, und die Oberfläche sagt es mit dem Satz aus 17.6.

## 8. Erlaubte neue Abhängigkeiten

Keine.

## 9. Wann du anhältst und meldest

- Dir fehlt ein Text, ein Zustand oder ein Baustein, der weder in `docs/design.md` noch in den Skizzen steht.
- Der Dienst, das Protokoll oder die Schale müssten sich ändern.
- Der Umzug des Baums ändert das Verhalten des Strukturbaums, oder einer seiner Tests müsste sich ändern.
- Du brauchst eine Datei außerhalb von Abschnitt 4, eine geschützte Datei oder eine neue Abhängigkeit.
- Ein Abnahmepunkt ist so nicht erfüllbar, auf einem der drei Systeme.

## 10. Fertig

Wie in deiner Agenten-Datei beschrieben. Deine Abschlussmeldung: höchstens 15 Zeilen.
