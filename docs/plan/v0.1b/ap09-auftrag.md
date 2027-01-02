# Auftrag AP9 Abnahme der Stufe

| | |
| --- | --- |
| Stufe | v0.1b |
| Zweig, den du anlegst | `ap/v0.1b/09-abnahme` |
| Basis | Zweig `stufe-v0.1b`; den Commit nennt dir die leitende Sitzung in der Startnachricht (alle Pakete davor sind dort zusammengeführt) |
| Rolle | Bau-Agent (`builder`), Opus, Denkstufe hoch (`high`) |
| Dein Bericht | `docs/plan/v0.1b/ap09-bericht.md` in deinem Zweig |
| Runde | 0 (erster Auftrag) |

Entwurf der leitenden Sitzung vom 02.01.2027, geschrieben, während AP6a baut. Die Leitung gleicht ihn mit dem ab, was die Pakete davor gebaut haben, bevor sie dich startet; bei Widerspruch gilt die Startnachricht.

## 1. Ziel

Die Stufe ist nachweislich fertig: Der Test der ganzen Anwendung zeigt das Kriterium der Stufe auf Linux, macOS und Windows, die Zeitgrenzen sind gemessen, der Nutzer bekommt eine Prüfliste, und jede Abweichung zwischen Code und `docs/architecture/` ist benannt. Du baust keine neue Funktion.

**Das Kriterium der Stufe:** Eine verknüpfte CAD-Datei wird außerhalb der Anwendung umbenannt, und nach dem Neustart hängen alle Verknüpfungen noch daran.

## 2. Zuerst lesen

Pflicht, in dieser Reihenfolge:

1. `CLAUDE.md`
2. `docs/plan/v0.1b.md`: Abschnitt 1 („Ziel der Stufe“, „Fertig, wenn“), Abschnitt AP9
3. `docs/architecture/05-teststrategie.md`: Abschnitt 2 (T6, T8, T10), Abschnitt 5 (was der Abnahme-Test nachbaut), Abschnitt 6 (alle Zeitgrenzen, auch die Tabelle „Zeitgrenzen für Dateien“), Abschnitt 7 (Läufe bei GitHub)
4. `docs/architecture/06-speicher.md`, Abschnitt 8 ganz
5. `docs/handmodell/README.md`: das Beispielprojekt mit seinen zehn Dateien und Verweisen
6. `docs/testversionen.md`: wie der Nutzer eine Testversion bekommt und öffnet
7. Als Vorbild aus v0.1a: `docs/plan/v0.1a/pruefliste.md` und `docs/plan/v0.1a/zeitgrenzen.md`
8. Die Berichte der Pakete dieser Stufe, je „Nicht geprüft und bekannte Grenzen“ und „Für die Nachbarn“: `ap05a-bericht.md`, `ap06a-bericht.md`, `ap06b-bericht.md`, `ap07a-bericht.md`, `ap07b-bericht.md`, `ap08-bericht.md`
9. `docs/STATUS.md`, Abschnitt „Was offen bleibt“ (nur lesen)

## 3. Umfang

Enthalten:

1. **Der Abnahme-Test über die Oberfläche (T8)** an der gebauten Anwendung, mit dem echten Dienst und echten Dateien in einem eigenen, leeren Datenverzeichnis. Er ist mit AP7a, AP7b und AP8 mitgewachsen; hier kommt das Kriterium der Stufe dazu und was daran hängt, auf allen drei Systemen:
   - Eine verknüpfte CAD-Datei wird mit dem Umbenennen des Systems umbenannt, während die Anwendung geschlossen ist; nach dem Neustart trägt das Artefakt den neuen Pfad, und alle Verknüpfungen hängen noch daran.
   - Dasselbe, während die Anwendung läuft: Der neue Pfad steht innerhalb der Grenze aus `05-teststrategie.md`, Abschnitt 6, im Fenster.
   - In einen anderen Ordner verschoben; außerhalb geändert und gespeichert; durch eine neue Fassung ersetzt: Das Artefakt bleibt dasselbe, mit Kürzel und Verknüpfungen.
   - Zwei Kandidatinnen für eine fehlende Datei: Die Anwendung fragt; nach der Wahl hängt alles an der gewählten Datei. „None of these“: Das Artefakt fehlt, und die Datei wird ihm auch nach erneutem Umbenennen nicht wieder angeboten.
   - Löschen legt die Datei in den Papierkorb (im Test ein Ersatz); Undo bringt das Artefakt zurück, die Datei nicht.
   - Der Vergleich mit dem Beispielprojekt lässt am Ende nichts mehr aus.
2. **Derselbe Ablauf ohne Fenster über das Protokoll (T6)**, mit dem echten Adapter auf echter Platte: Prüfe, dass er das Kriterium der Stufe enthält; ergänze, was fehlt.
3. **Zeitgrenzen (T10)** auf Linux, Mac und Windows: alle Zeilen beider Tabellen in `05-teststrategie.md`, Abschnitt 6. Die Datei `docs/plan/v0.1b/zeitgrenzen.md` nennt je Zeile die Grenze, den Wert je System, den Lauf und, wo ein Wert die Grenze reißt oder weniger als das Doppelte Luft hat, die Ursache und einen Vorschlag. Du änderst keine Grenze selbst. Eigens auszuwerten, aus allen Läufen dieser Stufe bei GitHub (die Leitung nennt dir, wo die Protokolle liegen):
   - die zwei Zeilen des Abgleichs mit vielen Rückfragen gegen ihre Regel (L-91: mindestens das Doppelte des langsamsten Medians, aufgerundet auf volle hundert Millisekunden);
   - „500 Kästen folgen dem Zeiger“ am Mac: alle Werte der Stufe, und wie oft der Rechner dort mehr als doppelt so langsam war wie üblich (zweimal rot ohne Änderung am Graph, `docs/STATUS.md`, „Was offen bleibt“);
   - die Dauer der Stilprüfung am Mac über die Stufe (seit AP1c läuft sie in Teilen).
4. **Die Prüfliste für den Nutzer** als Datei `docs/plan/v0.1b/pruefliste.md`: deutsch, einfache Sprache, ohne Fachjargon, Schritt für Schritt, je Schritt was er tut und was er sehen soll. Zuerst am Mac, dann am PC, am Beispielprojekt. Sie prüft das Kriterium der Stufe und alle wichtigen Funktionen: Testversion öffnen; Dateien und einen Ordner hineinbringen (Schaltfläche und Ziehen); gleicher Name; die drei Zustände; im Finder umbenennen, bei laufender und bei geschlossener Anwendung; verschieben; löschen und im Papierkorb wiederfinden; die Rückfrage; Vorschau für Bild, PDF und Text; eine Datei an ein Element hängen, mit Rolle; die Ebene „Files“ im Systemgraph; eine Datei über die Suche finden; den Ordner der Projekte verlegen. Dazu eigene Abschnitte:
   - **Deine Programme:** Öffnen und speichern seine CAD- und anderen Programme eine Datei aus dem Projektordner, und bemerkt die Anwendung das Speichern (Abnahmepunkt 3 der Stufe)? Mit einer kleinen Tabelle zum Ausfüllen: Programm, geöffnet, gespeichert, bemerkt.
   - **Bitte ansehen und entscheiden:** die Linien, die sich im Systemgraph eine enge Gasse teilen (Entscheidung Nr. 97), mit einem Bild der echten Anwendung und den drei Möglichkeiten (nebeneinander legen in einem eigenen Paket; so lassen; zurück zum alten Verhalten).
   - **Was wir nicht prüfen konnten:** ein Projekt auf einem Netzlaufwerk, auf einem USB-Stick, in einem Ordner, den iCloud, OneDrive oder Dropbox abgleicht; je ein Satz, was er versuchen kann und was er melden soll.
   - **Bekannte Einschränkungen**, so wie sie am Ende der Stufe gelten (die Leitung nennt sie in der Startnachricht; darunter der Vermerk „aus dem Internet geladen“ am Mac, falls er offen bleibt).
5. **Abweichungen zwischen Code und `docs/architecture/`:** im Bericht eine Liste, je Abweichung Datei und Stelle im Dokument, was im Code gilt, und ob das Dokument oder der Code geändert werden sollte. Du änderst `docs/architecture/` nicht; das trägt die Leitung nach.
6. **Kleine Reste** (Stand 02.01.2027; die Startnachricht nennt, was noch dazukommt):
   - (a) Auf dem Rechner einer Sitzung beendet nichts einen hängenden Prüflauf: Der Test der Prüfregeln (`tools/checks/check.test.ts`) blockiert seinen Prozess, und seine eigene Frist greift erst nach dem Ende. Der Aufruf bekommt dieselbe Frist, so dass ein hängender Lauf endet und als gescheitert gilt. Im Kommentar zur Frist dort steht „growing with the repository“ (nicht gemessen; richtig: „expected to grow“) und eine Zahl von Läufen, die nicht mehr stimmt. Die Datei ist geschützt; die Leitung setzt am Pull Request das Etikett `regeln`.
   - (b) Jede Stelle in `apps/desktop/e2e/`, die ohne Zeitangabe oder mit einer festen Pause wartet und in dieser Stufe dazugekommen ist: auf das Erwartete warten, ohne eine Erwartung zu ändern.
7. **Bilder** der echten Anwendung für die Übergabe, hell und dunkel: der Bereich „Files“ mit dem Beispielprojekt, eine Rückfrage, die Vorschau, die Ebene „Files“ im Systemgraph, die enge Gasse mit mehreren Linien.

Nicht enthalten: neue Funktionen; Änderungen an Grenzen oder am Design; die Testversion (baut die Leitung über den Zweig `testversion`); Messwerte und Auswertung der Arbeitsweise; die Übergabe.

## 4. Dateien

| Du darfst anlegen und ändern | Du darfst nur lesen | Gemeinsame Dateien |
| --- | --- | --- |
| `apps/desktop/e2e/**` | alles unter `packages/**` außer den Hilfen rechts; `apps/desktop/src/**` | `packages/testing/**`: nur Hilfen für T6 und T8; nichts an bestehenden Erwartungen |
| `docs/plan/v0.1b/pruefliste.md`, `zeitgrenzen.md`, `ap09-bericht.md`, `ap09-messwerte.md`, Bilder daneben | `docs/architecture/**`, `docs/design.md`, `.github/**` | `tools/checks/check.test.ts` und die Stelle des Aufrufs aus Punkt 6 (a): nur diese Änderung; geschützt |

Findest du beim Testen einen Fehler im Code der Anwendung, behebst du ihn nicht still: Du schreibst den Test, der ihn zeigt, und meldest ihn. Die Leitung entscheidet, ob du ihn in diesem Paket behebst oder ein eigenes Paket daraus wird.

## 5. Was schon da ist

| Wo | Was | Seit |
| --- | --- | --- |
| `apps/desktop/e2e/` | Die Tests an der gebauten Anwendung; der Abnahme-Test mit dem Beispielprojekt, gewachsen mit jedem Paket mit Oberfläche; die Messtests mit Eichung (`time-limits.ts`, `computer-speed.ts`) | v0.1a bis AP8 |
| `packages/testing/` | Der Ablauf über das Protokoll (T6), der Ersatz-Dienst, die Testreihe des Ports, Hilfen für echte Ordner (`files-on-disk.ts`, `temporary-folder.ts`) | v0.1a bis AP6a |
| `docs/handmodell/` | Das Beispielprojekt mit zehn Dateien und Verweisen | Stufe 0, AP6a |
| `docs/plan/v0.1a/pruefliste.md`, `zeitgrenzen.md` | Die Form von Prüfliste und Zeitgrenzen | v0.1a |

Tests mit Zeitgrenzen halten bei GitHub die festen Grenzen und eichen sich auf jedem anderen Rechner (`05-teststrategie.md`, Abschnitt 6): `limitHere`, `speedOf`, `startComparison()`, `compareDrawing(app)`. Maßgeblich für die Datei der Zeitgrenzen sind die Läufe bei GitHub.

Aus den Paketen davor (Stand 02.01.2027):

- **Drei Systeme.** Melde der Leitung deinen ersten hochgeladenen Zwischenstand; sie legt den Pull Request an (Etiketten `voll` und `regeln`), und jeder weitere Upload läuft auf allen drei Systemen (rund 35 Minuten). Vor jedem Upload `pnpm check`. Läuft bei GitHub gerade ein Lauf, dessen Ergebnis du brauchst, wartest du sein Ende ab: Ein neuer Upload bricht ihn ab.
- **Windows verhält sich anders:** Ein Ordner lässt sich nicht auf die Platte zwingen, eine offene Datei nicht umbenennen, die Dateiüberwachung ist beim Start einen Moment später scharf, Verknüpfungen brauchen ein Sonderrecht. Ein Test, der auf Linux besteht, zeigt für Windows nichts.
- **Tests warten auf das Erwartete,** nie eine feste Zeit. Ein Test, der davon abhängt, wer zuerst kommt, ist falsch gebaut.
- **Ein roter Test, der vorher grün war, wird nicht wiederholt, bis er grün ist:** Du suchst die Ursache oder meldest ihn mit dem Protokoll.
- **Echte Dateien im Test** liegen in einem Ordner, den der Test selbst anlegt und wieder entfernt, nie im Repository und nie im Ordner des Nutzers.
- Volle Läufe im Hintergrund und mit genug Zeit; `pnpm test:app` am Ende zweimal ganz. Bei langen eigenen Läufen höchstens zwei Prozesse zugleich. Du beendest nur Prozesse, die du selbst gestartet hast, über ihre Nummer, nie über einen Namen.
- Eigene Ablage nur in `/tmp/claude-0/s/217207265439/scratchpad/ap09/`. Alles, worauf sich eine Zahl stützt, liegt am Ende als Datei im Zweig. Jede Uhrzeit aus `date -u`.

## 6. Abnahmepunkte

Aus `docs/plan/v0.1b.md`, AP9; die Punkte 3, 5 und 6 dort sind Schritte der Leitung. Dazu gilt für jedes Arbeitspaket: `pnpm check` und `pnpm test` sind sauber.

1. Der Abnahme-Test mit dem Kriterium der Stufe besteht auf Linux, macOS und Windows, über die Oberfläche und über das Protokoll.
2. Die Zeitgrenzen sind auf allen drei Systemen gemessen; jede Überschreitung und jede knappe Stelle ist begründet und gemeldet (`zeitgrenzen.md`).
3. Die Prüfliste liegt vor, mit dem Prüfpunkt zu den Programmen des Nutzers und dem Punkt zu den Linien.
4. Der Bericht nennt jede Abweichung zwischen Code und `docs/architecture/`.

Am Ende fährst du `pnpm check`, `pnpm test`, `pnpm app:build`, `pnpm app:self-test` und `pnpm test:app` und nennst die Dauern im Bericht.

## 7. Festlegungen seit dem Plan

- Entscheidungen des Nutzers in dieser Stufe: Nr. 93 bis 99 im Konzept-Dokument (`docs/STATUS.md`, „Offene Fragen an den Nutzer“, nennt sie im Wortlaut). Für die Prüfliste wichtig: Nr. 97 (über die Linien in einer Gasse entscheidet er, wenn er die Testversion gesehen hat) und Nr. 98 (ein seltener Sonderfall beim Umbenennen wird hingenommen; er gehört nicht in die Prüfliste als Fehler, aber in die bekannten Einschränkungen).
- Electron: Ob die Anwendung vor der Testversion auf eine neuere Fassung gehoben wird, entscheidet die Leitung und sagt es dir in der Startnachricht (L-58). Du hebst nichts an.

## 8. Erlaubte neue Abhängigkeiten

Keine.

## 9. Wann du anhältst und meldest

- Das Kriterium der Stufe besteht auf einem der drei Systeme nicht.
- Du findest einen Fehler im Code der Anwendung (Abschnitt 4).
- Eine Zeitgrenze wird gerissen, und die Ursache liegt im Code, nicht im Rechner.
- Du brauchst eine Datei außerhalb von Abschnitt 4 oder eine andere geschützte Datei.

## 10. Fertig

Wie in deiner Agenten-Datei beschrieben. Deine Abschlussmeldung: höchstens 15 Zeilen.
