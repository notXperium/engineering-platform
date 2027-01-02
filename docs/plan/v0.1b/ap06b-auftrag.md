# Auftrag AP6b Schale für Dateien

| | |
| --- | --- |
| Stufe | v0.1b |
| Zweig, den du anlegst | `ap/v0.1b/06b-schale` |
| Basis | Zweig `stufe-v0.1b`; den Commit nennt dir die leitende Sitzung in der Startnachricht (AP6a ist dort zusammengeführt) |
| Rolle | Bau-Agent (`builder`), Opus, Denkstufe hoch (`high`) |
| Dein Bericht | `docs/plan/v0.1b/ap06b-bericht.md` in deinem Zweig |
| Runde | 0 (erster Auftrag) |

Entwurf der leitenden Sitzung vom 01.01.2027. Die Leitung gleicht ihn mit dem ab, was AP5a und AP6a tatsächlich gebaut haben, bevor sie dich startet; bei Widerspruch gilt die Startnachricht.

## 1. Ziel

Die Anwendung kann, was nur das System kann: Dateien öffnen, im Dateiverwalter zeigen, in den Papierkorb legen, wählen und gezogene Dateien annehmen. Dazu lädt der Dienst der gebauten Anwendung jetzt wirklich das Paket `artifacts`, samt Dateiüberwachung. Eine Oberfläche für Dateien gibt es noch nicht: Deine Tests an der gebauten Anwendung gehen über die Brücke und das Protokoll.

## 2. Zuerst lesen

Pflicht, in dieser Reihenfolge:

1. `CLAUDE.md`
2. `docs/plan/v0.1b.md`, Abschnitt 0 und Abschnitt AP6b
3. `docs/architecture/04-code-aufbau.md`: Abschnitt 3 (nur `apps/desktop` importiert Electron), Abschnitt 4 ganz, vor allem „Dateien und die Schale“
4. `docs/architecture/06-speicher.md`, Abschnitt 8: „Öffnen, zeigen, lesen“, „Aufnehmen“ (gezogene und gewählte Dateien), „Umbenennen, Verschieben und Löschen in der Anwendung“ (Papierkorb); Abschnitt 1 mit „Nachträge aus AP5b von v0.1b“ (der Ort der Projekte)
5. `docs/architecture/02-befehle.md`, Abschnitt 8, „Aufrufe für Dateien (v0.1b)“: was das Fenster aufrufen kann und was nie (kein Pfad des Rechners in einer Nachricht)
6. `docs/architecture/07-pakete.md`, Zeile „Dateiüberwachung“ und Hinweis 7 (die Binärdateien liegen außerhalb des Archivs der Anwendung)
7. `docs/testversionen.md` (wie die Anwendung gebaut und verpackt wird)
8. Die Berichte von AP5a und AP6a, je „Für die Nachbarn“: die Schnittstelle `Shell` des Dienstes mit ihren neuen Aufgaben, und wie `artifacts` gestartet wird

## 3. Umfang

Enthalten: der Inhalt von AP6b im Plan, mit diesen Festlegungen der leitenden Sitzung:

1. **Die neuen Aufgaben des Hauptprozesses** hinter der Schnittstelle `Shell` des Dienstes: eine Datei in den Papierkorb legen (nie endgültig löschen), eine Datei im zugehörigen Programm öffnen, im Dateiverwalter zeigen, eine Adresse öffnen, einen Pfad kopieren, Dateien und Ordner wählen.
2. **Ausführbare Dateien** öffnet die Anwendung nie; sie zeigt sie im Dateiverwalter. Die feste Liste steht in der Architektur; geprüft wird im Hauptprozess, nicht im Fenster. Dazu zählt eine Datei ohne Endung mit Ausführungsrecht.
3. **Kein Programm über eine Befehlszeile der Shell.** Eine Adresse wird nur geöffnet, wenn sie mit `https://` oder `http://` beginnt; auch das prüft der Hauptprozess.
4. **Gezogene Dateien.** Die Brücke tauscht sie gegen ein Token; die Pfade gehen vom Hauptprozess zum Dienst und nie durch das Fenster. Ein Token gilt einmal und fünf Minuten; ein im Fenster selbst gebautes `File` ergibt nichts.
5. **`artifacts` im Dienst der Anwendung,** mit dem Verpacken der Binärdateien der Dateiüberwachung außerhalb des Archivs, für Linux, macOS und Windows. Fehlt die Binärdatei in der gebauten Anwendung eines Systems, scheitert dort der Test.
6. **Der Ort der Projekte.** Der Hauptprozess liest `projectsFolder` nach derselben Regel wie der Speicher (`06-speicher.md`, „Nachträge aus AP5b“), nicht nach einer eigenen.
7. **Nur eine laufende Anwendung** (aus der Prüfung von AP5b, L-76): Zwei laufende Anwendungen können einander beim Schreiben von `settings.json` eine Angabe nehmen. Eine zweite gestartete Anwendung holt das Fenster der ersten nach vorn und beendet sich. Eine unlesbare `settings.json` fällt nicht still auf den üblichen Ort zurück: Nenne im Bericht, was der Nutzer dann sieht, und baue es nach `docs/design.md`, 15.3; fehlt dir dafür ein Text, meldest du es.
8. **Die Sicherheitseinstellungen des Fensters und die Inhaltsrichtlinie** bleiben unverändert; die Tests aus v0.1a bestehen unverändert.
9. **Der Vermerk „aus dem Netz geladen“ am Mac** (aus AP5a, L-93; `docs/plan/v0.1b/ap05a-bericht.md`, „K7: der Mac“): Unter Windows behält eine ins Projekt kopierte Datei ihn seit AP5a; am Mac geht er verloren, weil Node dort keinen Zugang zu den Zusatzangaben einer Datei hat. Die Stelle dafür gibt es im Adapter schon (`copyOrigin` in `packages/artifacts/src/disk.ts`, aufgerufen für jede Datei, solange die Kopie noch ihren Hilfsnamen trägt); `createWorkFiles` bekäme eine weitere Angabe, die `apps/desktop` beim Start mitgibt. Zwei Wege: (C) ein Programm des Systems mit festem Pfad und ohne Befehlszeile der Shell (`/usr/bin/xattr`: einmal lesen, einmal schreiben), das bräuchte eine ausdrückliche Ausnahme von L-76; (D) ein eigenes kleines Stück in der Sprache des Systems (zwei Aufrufe), das bräuchte einen Übersetzer im Bau für beide Mac-Fassungen und muss mit verpackt und signiert werden. **Du baust keinen der beiden, bevor die Leitung entschieden hat:** Miss zuerst am Mac bei GitHub, was Weg C kostet (Dauer je Datei; gibt es das Programm dort, und was tut es bei einer Datei ohne den Vermerk), und melde es mit deinem Vorschlag.
10. **Der echte Papierkorb und die Dateiüberwachung** (aus AP6a, L-104, und der Prüfung von AP6a): Gemessen ist am Mac nur, dass eine aus dem Projekt hinausbewegte Datei gemeldet wird; mit dem Papierkorb des Systems selbst ist es nicht gemessen. Du misst es, **nur bei GitHub** (dort ist der Papierkorb des Rechners ohne Belang; erkannt an `GITHUB_ACTIONS`), auf Linux, Mac und Windows: Die gebaute Anwendung nimmt eine Datei auf, dann legt ein zweiter Vorgang genau diese Datei mit dem Aufruf des Systems in den echten Papierkorb, und der Dienst zeigt sie als fehlend, ohne dass das Fenster nach vorn kommt. Zuerst als Messtest, der nichts behauptet und eine Zeile je System ins Protokoll schreibt; meldet es jedes System, wird daraus ein Test, der es verlangt (weiter nur bei GitHub; auf jedem anderen Rechner sagt er im Protokoll, dass er nicht lief). Meldet es ein System nicht, hältst du an und meldest es mit den Zeilen. Das ist die eine Ausnahme von „kein Test legt etwas in den echten Papierkorb“.

Nicht enthalten:

- **Die Oberfläche für Dateien:** AP7 und AP8.
- **Der Dienst selbst** (Aufrufe, Abgleich, Rückfragen): AP6a ist fertig; du änderst `packages/host` nur, wenn die Startnachricht es erlaubt.
- **Die Testversion für den Nutzer:** AP9.

## 4. Dateien

| Du darfst anlegen und ändern | Du darfst nur lesen | Gemeinsame Dateien |
| --- | --- | --- |
| `apps/desktop/src/**` | `packages/**` | `apps/desktop/package.json`, `pnpm-lock.yaml`: nur, was das Einbinden von `artifacts` und das Verpacken verlangen; kein neues Paket von außen |
| `apps/desktop/e2e/**` (neue Tests für die Schale; bestehende nur, wo diese Liste es sagt) | `docs/architecture/**`, `docs/design.md`, `tools/**`, `.github/**` | Die Dateien, die das Verpacken steuern (`apps/desktop/scripts/**` und die Einstellungen des Baus): Sie sind geschützt (`tools/dev/protected-files.ts`); die Leitung setzt am Pull Request das Etikett `regeln`. Nenne vor der ersten Änderung dort, was du ändern willst |
| `docs/plan/v0.1b/ap06b-bericht.md`, `ap06b-messwerte.md` | | |

Verlangt etwas eine Änderung an `.github/**`, an `tools/checks/**` oder an `.dependency-cruiser.mjs`, hältst du an und meldest es, bevor du sie machst.

## 5. Was schon da ist

| Wo | Was | Seit |
| --- | --- | --- |
| `apps/desktop/src/main/` | Hauptprozess, Brücke, Sicherheitseinstellungen, Inhaltsrichtlinie; der Start des Dienstes mit dem Projektspeicher | v0.1a |
| `packages/host/` | Der Dateidienst und die Schnittstelle `Shell` mit den neuen Aufgaben, bisher nur mit Ersatz getestet. `createHost` nimmt `workFiles: createWorkFiles()` und `shell.files: FilesShell`; fehlt eines davon, lehnt der Dienst die Dateiaufrufe ab, und alles andere läuft. `open` antwortet `shown`, wenn die Datei ein Programm ist und nur gezeigt wurde. `takeDropped` gibt je Token einmal Pfade. Jede Aufgabe bekommt den Projektordner und den Pfad, wie die Platte ihn schreibt (am Mac auch in zerlegter Form). `host.checkForChanges()` gehört an „Fenster kommt nach vorn“: Es fängt auf, was die Dateiüberwachung verschweigt (`06-speicher.md`, Abschnitt 8, „Was die Überwachung am Mac nie meldet“) | AP6a (`ap06a-bericht.md`, Abschnitt 9) |
| `packages/artifacts/` | Der Adapter auf der Platte mit Dateiüberwachung. Seit AP6a bekommt eine Datei am Mac ihren Namen über eine leere Datei mit Markierung, nicht mehr über einen zweiten Namen (L-104); `copyOrigin` wird weiter aufgerufen, solange die Kopie ihren Hilfsnamen trägt (prüfe das am Code, bevor du Punkt 9 baust) | AP5a, AP6a |
| `apps/desktop/e2e/launch.ts`, `showcase/` | So starten Tests die gebaute Anwendung und die Schauseite | v0.1a |

Aus den Paketen davor (Stand 02.01.2027, nach AP6a):

- **Drei Systeme.** Abnahmepunkt 5 verlangt die gebaute Anwendung auf Linux, macOS und Windows. Melde der Leitung deinen ersten hochgeladenen Zwischenstand früh; sie legt den Pull Request dann an, und jeder weitere Upload läuft auf allen drei Systemen (rund 35 Minuten). Plane zwei bis drei Uploads ein.
- **Erst messen, dann beheben.** Verhält sich ein System bei GitHub anders als Linux, schreibst du zuerst einen kleinen Messtest, der nichts behauptet und nur ins Protokoll schreibt, was dort geschieht, und liest die Zeilen, bevor du etwas änderst. So hat AP6a in zwei Läufen einen Fehler am Mac gefunden, dessen erste Erklärung falsch war. Eine Ursache nennst du erst, wenn du sie nachgestellt hast; sonst schreibst du „vermutet“. Skript und Zeilen eines Messtests kommen am Ende als `.txt` in einen Ordner `docs/plan/v0.1b/ap06b-messwerte/` (`.gitignore` lässt `*.log` aus).
- **Spätestens alle 45 Minuten hochladen,** auch wenn der Bericht noch nicht fertig ist: dann den Code zuerst, den Bericht danach.
- **Der Papierkorb im Test ist ein Ersatz** (Ausnahme: Punkt 10, nur bei GitHub). Kein Test legt etwas in den echten Papierkorb eines Rechners oder öffnet ein echtes Programm; der Hauptprozess bekommt dafür im Test eine eigene Schale. Ein Test belegt trotzdem auf jedem System, dass der echte Aufruf des Systems gewählt wird, wenn kein Ersatz gesetzt ist, ohne ihn auszuführen.
- **Tests, die auf ein Ereignis warten,** warten nie eine feste Zeit, sondern mit großzügiger Obergrenze, bis das Erwartete da ist; sie hängen nicht davon ab, wer zuerst kommt.
- Neben dir arbeiten zeitweise ein Prüf-Agent und die Leitung am selben Rechner; volle Läufe im Hintergrund und mit genug Zeit; `pnpm test:app` am Ende zweimal ganz.
- Eigene Ablage nur in `/tmp/claude-0/s/217207265439/scratchpad/ap06b/`. Rohdaten zu jeder Zahl des Berichts als Datei im Zweig. Jede Uhrzeit aus `date -u`.
- Bei langen eigenen Läufen höchstens zwei Prozesse zugleich. Du beendest nur Prozesse, die du selbst gestartet hast, über ihre Nummer, nie über einen Namen.
- Der Bericht nennt jede geänderte bestehende Datei unter den Tests und ihren Hilfen und jede Datei außerhalb von Abschnitt 4. Rückfragen: kurz, mit Vorschlag; bau inzwischen weiter.

## 6. Abnahmepunkte

Maßgeblich ist der Wortlaut in `docs/plan/v0.1b.md`, AP6b, Punkte 1 bis 5. Dazu gilt für jedes Arbeitspaket: `pnpm check` und `pnpm test` sind sauber, neue Texte stehen in `packages/texts`, und jede Fehlerbehebung beginnt mit einem Test, der den Fehler zeigt.

Hinweise der leitenden Sitzung zu einzelnen Punkten:

- **Punkt 2 (gezogene Dateien):** je ein Test für „gilt einmal“, „gilt fünf Minuten“ (mit hineingegebener Uhr), „selbst gebautes `File`“ und „Token eines anderen Fensters“.
- **Punkt 3 (ausführbar):** jeder Eintrag der Liste hat einen Fall, in Groß- und Kleinschreibung; dazu die Datei ohne Endung mit Ausführungsrecht (auf Windows: was dort gilt, steht im Bericht).
- **Punkt 5 (gebaute Anwendung):** der Ablauf aufnehmen, außerhalb umbenennen, erkennen, löschen läuft auf allen drei Systemen bei GitHub an der gebauten Anwendung; nenne je System die Dauer und ob die Dateiüberwachung oder das nächste Lesen das Umbenennen gemeldet hat.
- **Am Ende** fährst du `pnpm check`, `pnpm test`, `pnpm app:build`, `pnpm app:self-test` und `pnpm test:app` und nennst die Dauern im Bericht.

## 7. Festlegungen seit dem Plan

- Das Fenster darf nicht mehr als in v0.1a (L-65): Pfade des Rechners gehen als Werte vom Hauptprozess zum Dienst, nie durch das Fenster.
- Electron bleibt bei der Version des Repositorys (L-58); ein Wechsel gehört nicht in dieses Paket.

## 8. Erlaubte neue Abhängigkeiten

Keine. `@parcel/watcher` ist seit AP5a im Repository.

## 9. Wann du anhältst und meldest

- Die Architektur passt nicht zu dem, was du bauen sollst, oder zwei Stellen der Dokumente widersprechen sich.
- Du brauchst eine Datei außerhalb von Abschnitt 4 oder eine geschützte Datei, die dort nicht genannt ist.
- Eine Sicherheitseinstellung des Fensters oder die Inhaltsrichtlinie müsste sich ändern.
- Die Binärdatei der Dateiüberwachung lässt sich für ein System nicht außerhalb des Archivs verpacken.
- Dir fehlt ein Text der Oberfläche, der weder in `docs/design.md` noch in diesem Auftrag steht.

## 10. Fertig

Wie in deiner Agenten-Datei beschrieben. Deine Abschlussmeldung: höchstens 15 Zeilen.
