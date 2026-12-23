# Klärungen: „Für die Architektur-Sitzung“ und „Ungeprüft“

Stand: Ergebnis der Architektur-Sitzung (Stufe 0), vom Nutzer freigegeben am 20.12.2026. Zu jedem Punkt der beiden Listen aus dem Konzept steht hier eine Antwort oder ein Vorschlag mit Begründung. Was die Zustimmung des Nutzers brauchte und wie er entschieden hat, steht in `docs/freigabe.md`.

Reihenfolge und Wortlaut der Punkte folgen dem Konzept.

## Teil 1: Liste „Für die Architektur-Sitzung“

### 1. Kürzel wie REQ-012 können doppelt entstehen

**Vorschlag:** Kürzel dienen nur der Anzeige. Je Präfix steht in `project.json` ein Zähler. Beim Zusammenführen zweier Rechner gilt das Maximum beider Zähler. Tragen danach zwei Objekte dasselbe Kürzel, behält das ältere seines, das jüngere bekommt die nächste freie Nummer. Die Anwendung nennt die Umnummerierung in der Zusammenfassung des Abgleichs.

**Begründung:** Alle Verweise zeigen auf die `id`, also bricht nichts. Die Alternativen wären ein Präfix je Rechner (hässlich) oder Kürzel erst beim Sichern (unpraktisch). Einzelheiten: `01-datenschema.md`, Abschnitt 4.

### 2. Verknüpfungen brauchen eine eigene Kennung

**Vorschlag:** Jede Verknüpfung bekommt eine eigene `id` und eine eigene Zeile in `links.jsonl`, statt als Liste im Ausgangsobjekt zu stehen.

**Begründung:** Zusammenführen, Varianten-Vermerk und Prüfmarkierung arbeiten dann auf einer Verknüpfung wie auf einem Objekt, ohne Sonderlogik. Einzelheiten und Nachteil: `01-datenschema.md`, Abschnitt 2. Schwer umkehrbar, steht in der Freigabe.

### 3. Löschen: Zeile verschwindet oder Lösch-Vermerk

**Vorschlag:** Die Zeile verschwindet. Es gibt keine Lösch-Vermerke.

**Begründung:** Der Fall „hier gelöscht, dort geändert“ ist auch ohne Vermerk erkennbar, weil die Anwendung beim Zusammenführen immer drei Stände vergleicht: den gemeinsamen Ausgangsstand aus dem Verlauf und beide Seiten. Fehlt die Zeile auf einer Seite und ist sie auf der anderen geändert, ist das ein Konflikt. Vermerke würden die Dateien dauerhaft mit Gelöschtem füllen und jede Abfrage belasten. Gelöschtes holt der Nutzer über den Verlauf zurück. Damit eine Nummer nach dem Löschen nicht neu vergeben wird, gibt es die Zähler aus Punkt 1.

Behandlung des Konflikts: In v0.1c hält die Anwendung an (Notausgang für das ganze Projekt, Entscheidung 29). Ab v0.4 fragt sie je Objekt: behalten oder löschen.

### 4. Wo Bestätigungen von Prüfmarkierungen und das Änderungsprotokoll gespeichert werden

**Vorschlag Bestätigungen:** An der Verknüpfung, im Feld `review`. Gespeichert wird, welchen Stand der beteiligten Objekte der Nutzer gesehen hat (ein kurzer Fingerabdruck), dazu Zeitpunkt, Art und Bemerkung, wahlweise getrennt je Variante. Die Markierung selbst wird nicht gespeichert, sondern aus dem Vergleich berechnet.

**Begründung:** Das ist beim Abgleich zweier Rechner von selbst richtig und braucht keine Nachberechnung. Frühere Bestätigungen stehen im Verlauf der Zeile. Einzelheiten: `01-datenschema.md`, Abschnitt 11.2.

**Vorschlag Änderungsprotokoll:** Es gibt keine eigene Protokolldatei. In der laufenden Sitzung hält der Kern die Änderungssätze für Undo. Über Sitzungen hinweg entsteht das Protokoll aus den Sicherungspunkten, durch Vergleich der Datendateien Zeile für Zeile.

**Begründung:** Eine Protokolldatei wäre eine zweite Wahrheit neben den Daten und würde bei Änderungen von außen (KI-Werkzeug, Abgleich) lückenhaft. Der Vergleich der Stände erfasst alles. Einzelheiten: `02-befehle.md`, Abschnitt 5.

### 5. Englische Bezeichner, Statuslisten, Datentypen, wirkungsrelevante Felder

**Antwort:** Festgelegt in `01-datenschema.md`: Typen und Beziehungen in Abschnitt 7, 8 und 11.1, Bezeichner auf einen Blick in Abschnitt 13, Datentypen in Abschnitt 12, wirkungsrelevante Felder in Abschnitt 11.2. Feldgenau für v0.1a, als Vorschlag für spätere Stufen.

### 6. Schutz vor Datenverlust und Checkpoint vor einer Migration in v0.1a und v0.1b

**Vorschlag:** Bis v0.1c Sicherungskopien, kein lokales Git. Der Kern gibt eine Schnittstelle „Sicherungspunkt anlegen“ vor. In v0.1a und v0.1b erfüllt sie eine Kopie des Ordners `.platform/` in das Datenverzeichnis der Anwendung. Ab v0.1c erfüllt sie Git.

**Begründung:**
- Die verbindliche Regel 4 (Sicherungspunkt vor Migration) ist damit ab der ersten Stufe erfüllt.
- v0.1a bleibt beim Thema Datenmodell. Git samt Verpackung für drei Systeme käme sonst als zweites großes Thema dazu.
- Es gibt keine Git-Historie, die später umgeschrieben werden müsste (siehe Punkt 27).
- Das Risiko von Git auf Mac und Windows wird trotzdem jetzt geprüft, im Versuch 2.

Nachteil: Bis v0.1c gibt es keinen Verlauf. Der Nutzer arbeitet in dieser Zeit noch nicht ernsthaft mit der Anwendung. Einzelheiten: `06-speicher.md`. Steht in der Freigabe.

### 7. Automatisches Sichern und das LFS-Kontingent

**Vorschlag (v0.1c):**

| Anlass | Was geschieht |
| --- | --- |
| Sichern von Hand | Alles wird gesichert |
| Schließen des Projekts | Alles wird gesichert. Liegt neben einer geänderten Datei noch eine Sperrdatei, oder ist eine Datei gerade nicht lesbar, fragt die Anwendung: trotzdem sichern, warten, oder ohne Sichern schließen (Entscheidung 66) |
| Automatisch nach einer Pause | Alles wird gesichert. Ausnahme: Ist eine große Datei geändert (über Git LFS, größer als 5 MB), deren letzte gesicherte Fassung jünger als eine Stunde ist, wartet das automatische Sichern als Ganzes, bis die Stunde um ist |

Ein Sicherungspunkt ist immer vollständig. Würde nur die große Datei weggelassen, stünde im Modell schon ihr neuer Hash, im Sicherungspunkt aber noch ihr alter Inhalt; der Stand wäre in sich widersprüchlich.

Dazu: Eine Datei geht nur mit, wenn sie „fertig“ ist (`06-speicher.md`, Abschnitt 8). Eine Sperrdatei eines anderen Programms ist dabei nur ein Hinweis: Das automatische Sichern wartet nicht darauf, dass das Programm die Datei schließt, sondern nur auf 5 Sekunden Ruhe und Lesbarkeit. Wird so ein Zwischenstand gesichert, berichtigt das die nächste Sicherung. Solange das automatische Sichern auf eine Datei wartet, zeigt die Anwendung das deutlich an (Entscheidung 66). Die Anwendung zeigt vor dem Hochladen, wie viel Speicher die neue Fassung kostet, und warnt bei 70 % und 90 % des Kontingents.

**Begründung:** Bei GitHub zählt jede Fassung in voller Größe, und nichts lässt sich einzeln löschen (belegt, siehe Teil 2, Punkt E). Eine CAD-Datei mit 50 MB, zweihundertmal gesichert, füllt das ganze kostenlose Kontingent. Die Stundenregel begrenzt das, ohne dass beim Wechsel des Rechners etwas fehlt, denn Schließen sichert alles oder fragt nach, wenn eine Datei noch offen oder nicht lesbar ist. Solange das automatische Sichern wartet, liegt die jüngste Arbeit höchstens eine Stunde lang nur auf dem Rechner. Die Zahlen sind leicht änderbar.

### 8. Testversionen für Mac und Windows

**Antwort:** Eigenes Dokument `docs/testversionen.md`, mit einem wirklich ausgeführten Probelauf.

### 9. Anmeldung bei GitHub per Gerätecode

**Antwort:** Ja, sie setzt eine bei GitHub registrierte App voraus, bei der „Device Flow“ eingeschaltet ist. Nötig ist dann nur eine öffentliche Kennung, kein Geheimnis.

**Vorschlag:** Eine OAuth-App mit dem Recht `repo`. Der Nutzer registriert sie einmal in seinem eigenen GitHub-Konto, vor Beginn von v0.1c. Das sind etwa fünf Minuten, die leitende Sitzung führt ihn Schritt für Schritt. Neue OAuth-Apps müssen ab dem 05.01.2027 ablaufende Zugangsdaten verwenden (8 Stunden, Erneuerung bis 6 Monate); die Erneuerung wird von Anfang an eingebaut.

**Begründung:** Die Alternativen sind eine GitHub-App (feinere Rechte, aber zusätzlich zu installieren und fehleranfälliger einzurichten) oder ein Zugangsschlüssel, den der Nutzer von Hand erzeugt und einfügt (rund 13 Klicks, Rechte müssen genau stimmen). Grundlage ist ein Vergleich der vier Wege anhand der Dokumentation von GitHub (Stand 19.12.2026). Steht in der Freigabe, weil der Nutzer selbst etwas tun muss.

### 10. Form der Befehle, ihre Körnung und das Protokoll

**Antwort:** `02-befehle.md`.

### 11. Teilung eines Moduls in eine Kern-Seite und eine Oberflächen-Seite

**Antwort:** `03-module.md`, Abschnitt 1 bis 3. Integrationen haben zusätzlich eine Dienst-Seite.

### 12. Messgröße und Zielwert der drei Versuche und wo gemessen wird

**Antwort:** Überblick in `docs/spikes/README.md`, Einzelheiten in den drei Berichten daneben. Gemessen wurde auf Linux in der Sitzung und auf macOS und Windows über automatische Läufe bei GitHub im öffentlichen Wegwerf-Repository.

| Versuch | Messgröße | Zielwert (Vorschlag) | Ergebnis |
| --- | --- | --- | --- |
| 1 Graph-Editor | Zeit je Bild beim Verschieben, Zoomen und Ziehen | 500 sichtbare Kästen: Median höchstens 33,4 ms. 150 sichtbare Kästen: höchstens 20 ms | Beide erreicht auf Linux, Windows und Mac mit Apple-Chip; der Intel-Mac von GitHub ist nicht aussagekräftig. Der Wert für 150 gilt im großen Projekt nur mit der Regel, Linien an zugeklappten Subsystemen auf die gemeinsame Ebene zu heben (nachgemessen: 17 ms statt bis zu 33 ms) |
| 2 Abgleich | Bestandene Abläufe, verlorene Inhalte, ungefragt geladene Dateien, Zeit für das Zusammenführen | 16 von 16, 0, 0, unter 200 ms | Erreicht auf allen drei Systemen |
| 3 Umbenannte Dateien | Falsche automatische Zuordnungen, Zeit beim Start | 0; höchstens 1 s bei 2.000 Dateien | Erreicht auf vier Systemen. Ein seltener Sonderfall ist offen und wird Abnahmepunkt von v0.1b |

Der Nutzer hat die Zielwerte am 20.12.2026 freigegeben (`docs/freigabe.md`, Punkt 14).

### 13. Was die Anbindung je Programm über die Vorschau hinaus leistet

**Vorschlag:** Tabelle in `03-module.md`, Abschnitt 6. Grundlage ist eine Recherche mit Quellen zu jedem Programm. Wichtige Einzelbefunde:

- KiCad: Der Projektname steht auch im Inhalt der Dateien, nicht nur im Dateinamen. Die Anwendung benennt ein KiCad-Projekt deshalb nie selbst um. Das Umbenennen geschieht in KiCad, die Anwendung erkennt es danach wieder.
- FreeCAD: Das Vorschaubild steckt in der Datei, aber nur, wenn die Einstellung dafür in FreeCAD an ist.
- Slicer: Druckzeit und Materialverbrauch stehen nicht in der Projektdatei, sondern erst im erzeugten Druckcode.
- PlatformIO: Für den Bau gibt es keine maschinenlesbare Ausgabe, für Tests schon.

### 14. Umfang von v0.1a im Einzelnen

**Antwort:** `docs/plan/v0.1a.md`, Abschnitt „Umfang“. Kurz: sieben Objekttypen, neun Beziehungstypen, fünf Tabellen, der Systemgraph ohne Zustandsfarben und ohne Varianten-Umschalter, vier Navigationsbereiche.

### 15. Lassen sich die großen Dateien später an einen anderen Speicherort umziehen?

**Antwort:** Ja, ohne den Verlauf zu verlieren und ohne ihn umzuschreiben. Im Verlauf stehen nur Zeiger mit dem Hash des Inhalts. Wo die Inhalte liegen, ist eine Einstellung. Man überträgt alle Inhalte an den neuen Ort und ändert die Einstellung. Ein Agent hat das lokal mit zwei Speicherorten ausprobiert: Alle alten Fassungen blieben abrufbar, die Kennungen aller Sicherungspunkte blieben gleich.

Der Versuch 2 hat das auf Linux, macOS und Windows wiederholt, auch mit GitHub als Quelle: neun Abrufe über drei Stände, alle Prüfsummen stimmen (`docs/spikes/02-synchronisation.md`).

Zwei Einschränkungen: Der Platz bei GitHub wird erst frei, wenn das Repository dort gelöscht wird. Und was einmal ohne LFS im normalen Verlauf liegt, lässt sich nur durch Umschreiben des Verlaufs herausnehmen. Deshalb muss von Anfang an stimmen, welche Dateien über LFS laufen (siehe `06-speicher.md`).

### 16. Führt die Anwendung in v0.1c nicht überlappende Änderungen schon selbst zusammen?

**Vorschlag:** Ja. Ändern beide Rechner verschiedene Objekte, verschiedene Felder desselben Objekts oder verschiedene Dateien, führt die Anwendung in v0.1c von selbst zusammen. Nur echte Überschneidungen halten an und führen zum Notausgang aus Entscheidung 29.

**Begründung:** Die Funktion zum Zusammenführen ist eine reine Funktion des Fachkerns und wird für v0.4 ohnehin gebraucht. In v0.4 kommt nur die Bedienung für die Auflösung je Feld dazu. Ohne das würde schon ein Rechner, der einmal offline war, bei jeder Kleinigkeit zum Notausgang führen. Der Versuch 2 hat die Funktion gebaut und gemessen: Für 5.000 Objekte und 15.000 Verknüpfungen braucht sie 82 bis 118 ms (so lange oder kürzer dauern 95 % der Läufe; der mittlere Lauf dauert 67 bis 78 ms), auf allen drei Systemen, und 31 Tests samt Eigenschaftstests bestehen. Diese Tests belegen die Fassung, in der jede Menge, auch `variants`, beim Zusammenführen ein unteilbares Feld ist; so steht die Regel seit der Logik-Prüfung in `06-speicher.md`, Abschnitt 9. Steht in der Freigabe.

### 17. Sichern in Software-Repositorys

**Vorschlag (v0.4):**

- „Sichern“ in einem Software-Repository heißt: alle Änderungen auf dem Zweig festhalten, auf dem die Arbeitskopie gerade steht, und diesen Zweig hochladen. Die Anwendung wechselt nie den Zweig, schreibt den Verlauf nie um und löscht nichts.
- Hat ein anderes Werkzeug (etwa Claude Code) schon selbst gesichert, gibt es nichts festzuhalten. Die Anwendung lädt dann nur hoch.
- Ist die Gegenseite weiter, holt die Anwendung die Änderungen und lässt Git zusammenführen. Für Code ist das zeilenweise Zusammenführen von Git das richtige Mittel.
- Bei einem Konflikt im Code bricht die Anwendung das Zusammenführen ab, lässt die Arbeitskopie unverändert und sagt: „Im Code gibt es einen Konflikt.“ Sie bietet an: im Editor öffnen, oder für dieses Repository den Stand dieses oder des anderen Rechners nehmen. Der jeweils andere Stand bleibt im Verlauf.
- Die Baseline hält je Repository den genauen Stand fest, gleich auf welchem Zweig.

**Begründung:** Die Anwendung ist in einem Software-Repository Gast. Sie muss sich mit jedem Werkzeug vertragen, das dort arbeitet. Das geht nur, wenn sie nichts Eigenmächtiges tut.

### 18. Eigene Kenngrößen: addiert oder nicht

**Vorschlag:** Jede Kenngröße hat die Angabe „wird addiert“ (`sum`) oder „wird nicht addiert“ (`none`). Der Nutzer wählt das beim Anlegen einer eigenen Kenngröße. Gewicht, Kosten und Leistung werden addiert. Eine Obergrenze wird bei `sum` gegen die Summe am Geltungsbereich geprüft, bei `none` gegen den Wert am Geltungsbereich selbst.

Einzelheiten: `01-datenschema.md`, Abschnitt 11.4.

### 19. Testlauf: welche Variante geprüft wurde

**Vorschlag:** Der Testlauf nennt, für welche Varianten sein Ergebnis gilt. Vorgabe beim Erfassen ist die gerade gewählte Variante; der Nutzer kann „gilt für alle“ wählen. Ein Test an einer Variante zählt für eine andere nur, wenn der Nutzer das so angibt.

**Begründung:** Ob ein Ergebnis übertragbar ist, weiß nur der Nutzer. Die Anwendung rät nicht.

### 20. Gilt die Kette auch für Funktionen, die eine Anforderung erfüllen?

**Vorschlag:** Ja, in gleicher Weise. Ändert sich eine Funktion, die eine Anforderung erfüllt, springt die Anforderung auf „zu prüfen“ und ihre Tests gelten als veraltet. Die Kette beginnt aber immer bei dem, was die Anforderung direkt erfüllt. Ein Element, das nur über eine Funktion mit der Anforderung verbunden ist, löst die Kette nicht aus.

**Begründung:** „Erfüllt“ soll überall dasselbe bedeuten. Ein weiterer Schritt über „realisiert“ würde die Markierungen stark vermehren, und genau das soll die Ausbreitungsregel verhindern. Wer die Kette vom Element aus will, verknüpft das Element direkt mit der Anforderung. Steht in der Freigabe.

### 21. Summen der Kenngrößen bei eigenem Wert am Subsystem und mehreren gleichen Elementen

**Vorschlag:**

- Ein Wert am Element ist in der Vorgabe ein **Eigenanteil**: Summe eines Exemplars = eigener Wert + Summen der enthaltenen Elemente + Kleinteile.
- Der Nutzer kann einen Wert als **Gesamtwert** kennzeichnen. Dann steht er für ein ganzes Exemplar samt Inhalt, die enthaltenen Elemente und Kleinteile werden für diese Kenngröße nicht addiert. Die Anwendung zeigt daneben, was sie zusammen ergäben.
- Mehrere gleiche Elemente: ein Element mit Menge. Summe des Elements = Summe eines Exemplars × Menge, in beiden Fällen.

**Begründung:** Beide Fälle kommen vor: früh eine Schätzung für das ganze Subsystem, später die Rechnung von unten. Eine ausdrückliche Kennzeichnung verhindert, dass doppelt gezählt wird. Einzelheiten: `01-datenschema.md`, Abschnitt 11.4. Steht in der Freigabe.

### 22. Interface mit mehr als zwei Enden

**Antwort:** Zwei Enden reichen nicht. Im Beispielprojekt haben fünf von 13 Schnittstellen mehr als zwei Enden. Ein Interface darf beliebig viele Enden haben. Zwei Enden zeichnet der Graph als Linie, mehr als zwei als Knotenpunkt. Einzelheiten: `docs/handmodell/README.md`, Befund 1. Steht in der Freigabe.

### 23. Zwei Rechner mit verschiedenen App-Versionen

**Vorschlag:** Hat das Projekt eine neuere Formatversion, als die Anwendung kennt, öffnet sie es nicht, schreibt nichts und sagt, dass eine neuere Version der Anwendung nötig ist.

**Begründung:** Eine ältere Anwendung könnte neue Angaben falsch deuten oder beim Schreiben beschädigen. Lesen ohne Schreiben wäre denkbar, aber auch dabei könnte sie Falsches anzeigen. Einzelheiten: `01-datenschema.md`, Abschnitt 9.2.

### 24. Hilfs- und Sperrdateien externer Programme, und ein Programm, das gerade schreibt

**Vorschlag:** Eine feste Ausnahmeliste, die die Anwendung in jedes Projekt legt und die Integrationen ergänzen. Sie nennt Dateien des Betriebssystems (`.DS_Store`, `Thumbs.db`, `desktop.ini`), Sperr- und Sicherungsdateien von Office, KiCad, FreeCAD und Editoren sowie Build-Ordner. Die vollständige Liste mit Beleg je Eintrag steht in `06-speicher.md`.

Regel für „Programm schreibt gerade“: Ein Ereignis der Dateiüberwachung ist nur ein Hinweis. Wann eine Datei als „fertig“ gilt, steht an genau einer Stelle, in `06-speicher.md`, Abschnitt 8. Kurz: Zum Erkennen muss die Datei kurz zur Ruhe gekommen sein. In einen Sicherungspunkt kommt sie erst, wenn sie 5 Sekunden unverändert ist, sie sich unter Windows zum Lesen öffnen lässt und, falls sie ein Archiv ist, vollständig lesbar ist. Eine Sperrdatei ihres Programms daneben ist nur ein Hinweis; das automatische Sichern wartet nicht darauf. Beim Schließen des Projekts fragt die Anwendung nach, wenn neben einer geänderten Datei noch eine Sperrdatei liegt (Entscheidung 66). Verwaiste Sperrdateien nach einem Absturz löscht die Anwendung nie.

### 25. Ein Artefakt aus mehreren Dateien

**Vorschlag:** Ein Artefakt der Art „Bündel“ mit einer Liste seiner Dateien (Pfad, Größe, Hash je Datei). Welche Dateien zusammengehören, sagt die Integration des Programms; für KiCad ist die Projektdatei der Anker. Wiedererkannt wird ein Bündel, wenn sein Ordner verschoben wurde (alle Hashes gleich) oder wenn die Mehrheit seiner Dateien mit gleichem Hash an einem neuen Ort auftaucht. Ergebnis und Grenzen: Versuch 3 in `docs/spikes/`.

### 26. Versteckter Ort der Arbeitskopie: Pfadlänge unter Windows und Zugriff externer Programme

**Vorschlag:**

- Ort: das Datenverzeichnis der Anwendung, unter Windows der lokale Teil (`%LOCALAPPDATA%`), nicht der mitwandernde. Unter macOS `~/Library/Application Support`. Beide werden nicht von Cloud-Diensten des Systems abgeglichen; das ist wichtig, weil sich ein solcher Abgleich mit Git nicht verträgt.
- Kurze Ordnernamen: `projects/<Kurzname>-<6 Zeichen>`. Der feste Teil des Pfads bleibt unter Windows bei rund 80 Zeichen.
- Die Anwendung warnt, wenn der Pfad einer Datei innerhalb des Projekts länger als 150 Zeichen wird (ab v0.1b, mit den Dateien; in v0.1a noch nicht gebaut). Git wird für lange Pfade eingestellt. Der Versuch 2 hat gezeigt: Ohne diese Einstellung scheitert unter Windows schon das Laden eines Projekts mit einem Pfad über 260 Zeichen; mit ihr geht es.
- Externe Programme erreichen den Ort über den vollen Pfad. Die Anwendung öffnet Dateien selbst im Programm und bietet „Im Dateimanager zeigen“ und „Pfad kopieren“.

**Offen:** Ob jedes Programm des Nutzers aus einem versteckten Ordner klaglos öffnet und speichert, lässt sich nur an den echten Programmen zeigen. Das ist ein Prüfpunkt der Abnahme von v0.1b. Ausweg ohne Umbau: ein sichtbarer Ordner im Benutzerverzeichnis; der Ort ist eine Einstellung.

### 27. LFS-Regeln ab dem ersten lokalen Checkpoint

**Antwort:** Entfällt mit dem Vorschlag aus Punkt 6. Vor v0.1c gibt es kein Git. Wenn Git in v0.1c beginnt, stehen die LFS-Regeln im allerersten Sicherungspunkt.

### 28. Portfolio: Angaben nicht geladener Projekte

**Vorschlag:**

1. Die Anwendung erkennt ihre Projekte an einem Thema (Topic) am Repository und am Ordner `.platform`. Eigene Eigenschaften für Repositorys gibt es bei GitHub nur für Organisationen, nicht für persönliche Konten.
2. Für ein nicht geladenes Projekt holt sie einen „leichten Abzug“: nur den neuesten Stand, nur den Ordner `.platform`, keine großen Dateien. Im Versuch des Agenten waren das rund 90 KB für einen Ordner mit 38 Dateien.
3. Sie rechnet die Angaben mit demselben Fachkern aus wie bei einem geladenen Projekt und merkt sich das Ergebnis je Stand. Neu gerechnet wird nur, wenn sich der Stand bei GitHub geändert hat.

**Begründung:** Die Angaben sind berechnete Werte und dürfen nicht gespeichert werden (verbindliche Regel 3). Der leichte Abzug nutzt denselben Weg wie das Laden eines Projekts und denselben Code zum Rechnen; es gibt keinen zweiten Weg, der abweichen könnte. Die Schnittstelle von GitHub erlaubt 5.000 Anfragen je Stunde, das reicht für die Liste der Repositorys bei weitem.

### 29. Abhängigkeiten zwischen Modulen

**Antwort:** `03-module.md`, Abschnitt 5. Kurz: Harte Abhängigkeiten gibt es nur zu den Modulen, die immer da sind. Alles andere hängt am einzelnen Beitrag. Ist Requirements ausgeblendet, fehlt bei Verification nur die Traceability-Matrix.

### 30. Mehrere Projekte oder Fenster zugleich

**Vorschlag:** Die Architektur erlaubt es von Anfang an: Der Dienst führt je geöffnetem Projekt eine Sitzung, das Protokoll trägt deren Kennung. v0.1a baut ein Fenster mit einem Projekt. Mehrere Fenster folgen bei Bedarf, ohne Umbau.

### 31. Einen ganzen Ordner mit vielen Dateien auf einmal aufnehmen

**Vorschlag (v0.1b):** Der Nutzer zieht einen Ordner in die Anwendung. Die Anwendung liest ihn, lässt die Ausnahmeliste weg, lässt die Integrationen zusammengehörige Dateien als Bündel erkennen und schlägt je Datei einen Standardordner vor. Der Nutzer sieht das als Vorschau mit Gesamtgröße und dem Anteil, der über LFS liefe, und übernimmt alles in einem Schritt. Technisch ist es ein `batch` aus Befehlen und damit ein Undo-Schritt für das Modell.

### 32. Kleine offene Festlegungen

| Punkt | Vorschlag |
| --- | --- |
| Länge der Pause vor dem automatischen Sichern | 5 Minuten ohne Änderung |
| Schwelle der Speicherwarnung | Hinweis bei 70 %, deutliche Warnung bei 90 % des kostenlosen Kontingents von 10 GiB. Die Anwendung rechnet aus den Fassungen aller ihrer Projekte; fremde Repositorys des Kontos kennt sie nicht und sagt das dazu |
| Inhalt eines Berichts (v0.4) | Deckblatt mit Name, Version und Datum; Aufbau als Baum; Anforderungen mit Stand; Traceability-Tabelle; offene Probleme und Risiken; Entscheidungen; Liste der Dateien mit Hash; Stände der Software-Repositorys. Als Markdown und PDF |
| Bedeutung von „archivieren“ | Zuerst wird alles hochgeladen, was noch nicht bei GitHub liegt. Gelingt das nicht, wird nicht archiviert. Dann wird das Repository bei GitHub archiviert: schreibgeschützt, umkehrbar. Im Portfolio steht es danach unter „Archiv“. Die Arbeitskopie wird vom Rechner entfernt |
| Wann ein Meilenstein als erreicht gilt | Wenn der Nutzer ihn auf „erreicht“ setzt. Sind alle Kriterien abgehakt, schlägt die Anwendung das vor, setzt es aber nie selbst |

## Teil 2: Liste „Ungeprüft“

### A. Genügt ein Chat-Abo für die KI-Anbindung, oder ist ein API-Schlüssel nötig?

**Antwort (Stand 19.12.2026):** Es kommt auf Anbieter und Weg an.

| Weg | Claude (Anthropic) | ChatGPT (OpenAI) |
| --- | --- | --- |
| Die Anwendung ruft die Schnittstelle selbst auf | API-Schlüssel mit eigener Abrechnung nötig. Das Abo gilt hier nicht | API-Schlüssel, **oder** die Anmeldung „Sign in with ChatGPT“: Damit nutzt eine lokal laufende, private oder quelloffene Anwendung das Plus- oder Pro-Abo |
| Die Anwendung bettet das Agenten-Werkzeug des Anbieters ein | Mit dem Abo ausdrücklich nicht erlaubt, nur mit API-Schlüssel | Für lokale, private Anwendungen nach dem Wortlaut zulässig; für verbreitete Produkte gilt eine Warteliste |
| Der Nutzer startet das Werkzeug des Anbieters selbst, und es greift auf die Anwendung zu | Erlaubt, mit dem Abo | Erlaubt, mit dem Abo |

**Folge für die Architektur:** Die Anwendung bietet ihre Befehle als Werkzeuge über einen offenen Standard an (MCP). Damit funktioniert der dritte Weg sofort und mit dem Abo, bei beiden Anbietern. Das eigene Chat-Fenster kommt als zweiter Schritt dazu. Welcher Weg gewählt wird, entscheidet der Nutzer vor v0.6; die Architektur lässt alle drei offen. Einzelheiten: `03-module.md`, Abschnitt 7.

Nicht geklärt: Ob eine nur selbst genutzte, nicht weitergegebene Anwendung für Anthropic als „Anwendung eines Dritten“ zählt. Die Regeln nennen diesen Fall nicht.

### B. Kann die angebundene KI im Netz suchen?

**Antwort:** Ja, auf jedem Weg. Über die Schnittstelle bieten beide Anbieter eine Suche als zubuchbares Werkzeug an, für rund 10 US-Dollar je 1.000 Suchen zuzüglich der gelesenen Inhalte; sie lässt sich auf bestimmte Adressen beschränken, etwa Herstellerseiten für Datenblätter. Die Agenten-Werkzeuge der Anbieter bringen eine Suche mit.

### C. Grenzen der Fusion-Lizenz für den Privatgebrauch

**Antwort (Stand 19.12.2026, Hilfeseiten von Autodesk):**

- Höchstens 10 Dokumente gleichzeitig bearbeitbar. Weitere bleiben gespeichert, sind aber schreibgeschützt.
- Lokal exportierbar: STEP, STL, 3MF, OBJ, F3D und einige weitere. Nicht: IGES, SAT, DXF aus 3D.
- Add-ins und Skripte bleiben nutzbar. Die Programmierschnittstelle in Fusion kann exportieren und meldet, wenn ein Dokument gespeichert wurde.
- Nur nicht kommerzielle Nutzung, Laufzeit ein Jahr mit Verlängerung.
- Ein Link, der ein bestimmtes Cloud-Dokument im Desktop-Programm öffnet, ist nicht belegt. Verlässlich ist nur der Link auf die Webseite des Dokuments.
- Zugriff auf die Cloud von außen: Ob ein privates Konto das darf, ist ungeklärt. Wird nicht eingeplant.

**Folge für die Architektur:** Der geplante Start (Verweis plus exportierter Schnappschuss als STEP und STL oder 3MF) ist mit dieser Lizenz sicher machbar. Ein späteres Add-in kann beim Speichern von selbst in den Projektordner exportieren; die Anwendung übernimmt die Dateien über ihre Dateiüberwachung. Die Exportformate bleiben einstellbar, weil Autodesk die Liste schon einmal geändert hat.

Nicht geprüft, weil die Seiten automatische Abrufe abwiesen: eine Umsatzgrenze, und ob die Programmierschnittstelle unter dieser Lizenz Formate sperrt.

### D. Wartungsstand und Lizenz der vorgeschlagenen Pakete

**Antwort:** `07-pakete.md`. Alle brauchbar, zwei mit Ausweg, kein Tausch vor v0.1a nötig.

### E. Lassen sich große Dateien über Git LFS zuverlässig erst bei Bedarf laden?

**Antwort:** Ja. Der Versuch 2 hat es auf Linux, macOS und Windows gegen GitHub gemessen: Nach dem Laden ohne große Dateien liegt keine einzige auf dem Rechner; nach dem Öffnen einer Datei liegt genau diese eine da; nie wurde etwas Ungefragtes geladen (`docs/spikes/02-synchronisation.md`).

- Laden ohne große Dateien: Git wird so eingestellt, dass es beim Auschecken nur Zeiger schreibt.
- Eine Datei bei Bedarf: Zeigerdatei löschen und genau diesen Pfad auschecken. Der naheliegende Befehl von Git LFS mit einem Pfadmuster versagt stumm bei Dateinamen mit Komma oder eckigen Klammern.
- Wieder freigeben: Datei löschen und den Zeiger zurückholen. **Falle:** Wer stattdessen nur den Inhalt der Datei durch den Zeigertext ersetzt, bekommt eine falsche Änderungsmeldung.
- Alte Fassungen werden nie von selbst geladen.

Zahlen von GitHub (Stand 19.12.2026): 10 GiB Speicher und 10 GiB Herunterladen je Monat sind kostenlos, für das ganze Konto. Jede Fassung zählt voll. Einzelne Fassungen lassen sich nicht löschen. Ohne Zahlungsmittel nimmt GitHub bei vollem Speicher keine neuen großen Dateien an. Eine Datei darf höchstens 2 GB groß sein.

## Teil 3: Vormerkungen aus der Logik-Prüfung

Die Logik-Prüfung nach Stufe 0 (21.12.2026) hat acht Fragen gestellt, die sie nicht zu Ende belegen konnte. Sie betreffen spätere Stufen. Sie sind nicht entschieden. Hier steht je Frage ein Vorschlag; die genannte Stufe klärt sie.

| Nr. | Stufe | Frage | Vorschlag |
| --- | --- | --- | --- |
| 1 | v0.1c | Eine Datei ist auf einem Rechner umbenannt und auf dem anderen geändert. Das Modell führt Pfad und Prüfsumme zusammen, auf Dateiebene steht am alten Pfad „geändert gegen gelöscht“ und am neuen der alte Inhalt | Die Anwendung löst es über das Artefakt auf: neuer Pfad, neuer Inhalt. Der Ablauf kommt in die Tests von v0.1c |
| 2 | v0.4 | Abspalten eines Elements für eine Variante: Abgespalten wird nach der Änderung, der Befehl kopiert den jetzigen Stand. Woher kommt der alte Stand? | Abspalten geschieht vor der Änderung, oder der Befehl nimmt den alten Stand aus dem letzten Sicherungspunkt |
| 3 | v0.4 | Eine Version (Baseline) ist eine Zeile im Modell und eine Marke in Git. Nach dem Zurücksetzen hinter eine Version verschwindet die Zeile, die Marke bleibt. Welche Liste der Versionen gilt? | Maßgeblich ist die Marke in Git; die Zeile wird daraus wiederhergestellt |
| 4 | v0.2 | Löschen und neu Anlegen eines Elements umgeht die Prüfmarkierung, weil die Verknüpfungen mit dem Objekt verschwinden. Auch eine gelöschte Datei markiert ihr Objekt nicht | So gewollt; die Vorschau beim Löschen warnt. In v0.2 am Beispielprojekt prüfen |
| 5 | v0.2, v0.3 | Das Beispielprojekt hat Varianten, einen Umschalter gibt es erst in v0.4. Für welche Variante werden Erfüllung und Summen gerechnet? | Für alles, was für alle Varianten gilt, plus die erste Variante der Liste. In v0.2 festlegen |
| 6 | v0.3 | Zählt eine Baugruppe ohne eigenen Wert bei „Elemente ohne Gewicht“ als fehlend oder als null? | Null Eigenanteil; „ohne Gewicht“ zählt nur Elemente ohne Unterelemente |
| 7 | v0.2 | Ändert sich das Kriterium eines Testfalls, bleibt sein letztes Ergebnis gültig? | Nein. Das Kriterium des Testfalls gehört zu den Feldern, die ein Ergebnis veralten lassen |
| 8 | v0.1b | Eine in v0.1b gelöschte Arbeitsdatei wäre ohne Verlauf weg; die Sicherungskopien enthalten nur das Modell | Die Anwendung löscht Dateien über den Papierkorb des Betriebssystems. Steht als Regel ab v0.1b in `06-speicher.md`, Abschnitt 8 („Arbeitsdateien löschen“) |
