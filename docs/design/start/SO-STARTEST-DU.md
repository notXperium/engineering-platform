# So startest du die Design-Runde

Für dich, Schritt für Schritt zum Abhaken. Du musst nichts schreiben außer deinen Antworten. Alle Nachrichten liegen fertig als Dateien bereit; du kopierst sie nur.

Die vier Nachrichten (`PROMPT-…txt`) liegen im Code-Repository im selben Ordner wie diese Anleitung: `docs/design/start/`. Die Startnachricht und die Nachricht zum Fortsetzen stehen außerdem im Konzept-Dokument, Abschnitt „Startanweisungen“, Nr. 2. Die vier Fragen aus `offene-fragen.md` hast du am 21.12.2026 beantwortet: Es gelten die Empfehlungen.

## Was die Design-Runde ist

Du legst mit einer neuen Sitzung fest, wie die Anwendung aussieht. Die Sitzung zeigt dir Bilder, du sagst, was dir gefällt. Am Ende stehen feste Regeln, nach denen später gebaut wird. Es entsteht noch keine Anwendung.

## Welche Nachricht wann

Es gibt vier fertige Nachrichten. Du brauchst sicher nur die erste.

| Datei | Wann du sie einfügst | Wohin |
| --- | --- | --- |
| `PROMPT-design-sitzung.txt` | Einmal, ganz am Anfang. Sie startet die Design-Runde | Als erste Nachricht in eine **neue** Sitzung |
| `PROMPT-design-pause.txt` | Wenn du aufhören und später weitermachen willst | In die **laufende** Sitzung |
| `PROMPT-design-fortsetzen.txt` | Wenn du in einer **neuen** Sitzung weitermachen musst, zum Beispiel weil die alte nicht mehr antwortet oder deine Nutzungsgrenze erreicht war | Als erste Nachricht in eine neue Sitzung |
| `PROMPT-design-pruefung.txt` | Freiwillig, nach dem Ende der Runde | Als erste Nachricht in eine neue Sitzung |

Machst du in derselben Sitzung weiter, brauchst du keine Datei. Du schreibst einfach weiter.

**Warum die Prüfung freiwillig ist:** Die Design-Sitzung lässt am Ende schon selbst einen Agenten ohne Vorwissen prüfen, ob sich mit dem Ergebnis bauen ließe. Die zusätzliche Prüfung in einer eigenen Sitzung ist noch unabhängiger, weil sie von der Design-Sitzung gar nichts weiß. Sie kostet aber Zeit und etwas von deiner Nutzungsgrenze. Sie ändert nichts, sie berichtet nur.

## Schritt 1: Prüfen, ob alles bereit ist

Die ersten zwei Punkte erledigt die Sitzung, die die Prüfung leitet. Sie tut es erst nach deinem Ja.

- [ ] **Das Ergebnis der Prüfung liegt im Hauptzweig des Repositorys.** Bisher liegt es auf einem eigenen Zweig mit dem Namen `pruefung`. Eine neue Sitzung sieht nur den Hauptzweig.
- [ ] **Die zwei Listen für die Design-Sitzung liegen im Hauptzweig:** `docs/design/festlegungen.md` und `docs/design/form-des-ergebnisses.md`. Ohne sie bricht die Design-Sitzung gleich am Anfang ab.

**Woran du erkennst, dass beides erledigt ist:**

1. Die Sitzung, die die Prüfung leitet, sagt es dir ausdrücklich: „Die Prüfung ist im Hauptzweig, und die zwei Listen für die Design-Runde liegen dort.“
2. Du kannst es selbst nachsehen: Öffne bei GitHub dein Repository `engineering-platform`. Die Seite zeigt von selbst den Hauptzweig. Klick auf den Ordner `docs`.
   - Gibt es dort einen Ordner `pruefung`, liegt das Ergebnis der Prüfung im Hauptzweig.
   - Liegen im Ordner `design` die Dateien `festlegungen.md` und `form-des-ergebnisses.md`, sind die zwei Listen da.

Dazu von dir:

- [x] **Du hast die vier Fragen aus `offene-fragen.md` gesehen.** Erledigt am 21.12.2026: Es gelten die Empfehlungen.

Fehlt einer der drei Punkte, starte noch nicht.

## Schritt 2: Bereitlegen

- [ ] Drei bis fünf Programme, deren Aussehen dir gefällt. Dazu ein oder zwei, die dir nicht gefallen. Die Namen genügen. Bildschirmfotos helfen, sind aber nicht nötig.
- [ ] Die Größe deiner Bildschirme, am Mac und am Windows-PC. Am Mac: Apfel-Menü, Systemeinstellungen, Displays. Unter Windows: Einstellungen, System, Anzeige. Dort steht auch „Skalierung“ in Prozent; schreib die Zahl auf.
- [ ] Wenn es geht: beide Rechner in Reichweite. Du sollst dir mindestens ein Bild an beiden ansehen.
- [ ] Zeit. Geschätzt brauchst du zusammen rund drei Stunden Aufmerksamkeit. Du kannst jederzeit Pause machen und später weitermachen, auch an einem anderen Tag.

## Schritt 3: Die Sitzung öffnen und einstellen

Du öffnest eine neue Sitzung an derselben Stelle wie die Architektur-Sitzung: im Bereich „Code“ der Claude-App oder im Browser unter claude.ai/code. Stell vier Dinge ein, **bevor** du die Startnachricht abschickst.

- [ ] **Repository anhängen.** Unter dem Eingabefeld gibt es eine Auswahl für das Repository. Wähle dort **`engineering-platform`**. Steht das Eingabefeld in der Mitte des Fensters, öffne das Ordner-Menü darunter und dort den Punkt „Repositories“. Das Repository lässt sich nur beim Öffnen wählen, nicht nachträglich. Das Wegwerf-Repository brauchst du nicht.
- [ ] **Schreibrecht.** Dafür musst du nichts einstellen. Die Sitzung darf in das Repository schreiben, weil dein GitHub-Konto mit Claude verbunden ist und die Claude-App für GitHub auf dem Repository eingerichtet ist. So hat schon die Architektur-Sitzung hochgeladen. Ob es klappt, sagt dir die Design-Sitzung in ihrer ersten Antwort.
- [ ] **Modell und Denkstufe.** Wähle das Modell **Fable 5.2** und die Denkstufe **„high“** (hoch), an derselben Stelle wie bei deinen bisherigen Sitzungen. Findest du die Auswahl nicht, schick diese zwei Befehle ab, jeden als eigene Nachricht, noch vor der Startnachricht: `/model fable` und `/effort high`.
- [ ] **Freigabe-Modus „Auto“.** Im Browser: Klick im Eingabefeld auf das **+**, dann auf „Permission mode“, dann auf **„Auto“**. In der App gibt es dafür eine Auswahl neben dem Eingabefeld. In diesem Modus arbeitet die Sitzung, ohne bei jedem kleinen Schritt um Erlaubnis zu fragen. So lief auch die Architektur-Sitzung. Ist „Auto“ grau, wähle zuerst das Modell.

Was davon belegt ist, steht am Ende unter „Was ich nicht sicher weiß“.

## Schritt 4: Die Startnachricht einfügen

- [ ] Öffne die Datei **`PROMPT-design-sitzung.txt`**.
- [ ] Kopiere den ganzen Inhalt, von der ersten bis zur letzten Zeile.
- [ ] Füge ihn in die neue Sitzung ein und schick ihn ab. Schreib nichts davor und nichts dahinter.

Steht die neue Startnachricht schon im Konzept-Dokument (Abschnitt „Startanweisungen“, Nr. 2), kannst du auch den Kasten von dort kopieren. Es ist derselbe Text.

## Schritt 5: Warten

Die Sitzung liest jetzt das Konzept-Dokument und das Repository. Das dauert einige Minuten. Sie fragt dich in dieser Zeit nichts.

## Schritt 6: Die erste Antwort prüfen

Die erste Antwort muss vier Dinge enthalten:

1. Einen Satz, dass sie das Dokument bis zum Ende gelesen hat.
2. Dass sie im Repository lesen, auf einem eigenen Zweig schreiben und hochladen kann, und dass sie dir Seiten zeigen und sie sich selbst ansehen kann.
3. Zwei Sätze dazu, was schon feststeht und was ihr zusammen festlegt.
4. Die erste Frage an dich: nach Programmen, deren Aussehen dir gefällt, und nach deinen Bildschirmen.

- [ ] Alle vier sind da. Dann antworte auf die Frage. Es geht los.

Wenn die Antwort anders ausfällt:

| Die Sitzung sagt … | Dann tust du das |
| --- | --- |
| Sie kann das Dokument nicht öffnen oder nicht ganz lesen | Öffne das Konzept-Dokument, klick auf das Menü ⋯ neben dem Namen, exportiere es als Markdown und gib der Sitzung die Datei |
| Das Repository hängt nicht an der Sitzung | Schließ die Sitzung. Öffne eine neue und wähle beim Öffnen `engineering-platform` aus (Schritt 3). Dann wieder Schritt 4 |
| Die Datei `docs/design/festlegungen.md` fehlt | Starte noch nicht. Die zwei Listen liegen noch nicht im Hauptzweig (Schritt 1). Bitte die Sitzung, die die Prüfung leitet, das zu erledigen |
| Sie kann im Repository nicht schreiben oder nicht hochladen | Öffne im Browser claude.ai/connect-github und verbinde dein GitHub-Konto neu. Prüfe dort, ob die Claude-App für GitHub auf `engineering-platform` eingerichtet ist. Öffne danach eine neue Sitzung. Klappt es nicht, melde es der Sitzung, die die Prüfung leitet |
| Sie kann dir keine Seiten zeigen | Frag sie: „Auf welchem anderen Weg kann ich die Seiten ansehen?“ Ohne Bilder geht die Runde nicht. Gibt es keinen Weg, schließ die Sitzung und melde es |
| Sie kann sich die Seiten nicht selbst ansehen | Das ist kein Grund abzubrechen. Sag: „Dann achte ich selbst genauer auf die Bilder. Mach weiter.“ |
| Sie schreibt, die Runde habe schon begonnen | Dann gibt es schon einen angefangenen Stand. Das ist richtig, wenn du schon einmal gestartet hast. Sie macht dort weiter |
| Sie fängt sofort an, Bilder zu bauen, ohne dich zu fragen | Schreib: „Halt. Fang mit Schritt 1 an und frag mich zuerst.“ |
| Sie stellt viele Fragen auf einmal oder schreibt zu technisch | Schreib: „Bitte ein Thema pro Nachricht und in einfacher Sprache.“ |
| Sie will etwas neu entscheiden, das schon feststeht | Schreib: „Das steht schon fest. Sieh in `docs/design/festlegungen.md`, Teil 1.“ |

## Schritt 7: Die Runde

So läuft es ab. Du musst dir das nicht merken, die Sitzung führt dich.

| Abschnitt | Was du tust |
| --- | --- |
| 1 | Du nennst Programme und Bildschirme |
| 2 | Du siehst drei Richtungen am selben Bildschirm, hell und dunkel, und wählst eine. Du darfst auch mischen: „die zweite, aber mit den Farben der ersten“ |
| 3 | Du siehst die Bausteine in kleinen Gruppen, etwa Tabelle, Kästen und Linien, Eingabefelder. Zu jeder Gruppe sagst du, was dir gefällt und was nicht |
| 4 | Die Sitzung arbeitet allein und leitet die Regeln ab |
| 5 | Sie zeigt dir das Ergebnis in Teilen. Du gibst es frei |
| 6 | Sie trägt alles ein und fragt dich, ob sie es in den Hauptzweig des Repositorys übernehmen darf. Du sagst Ja |

Drei Hinweise:

- **Öffne die Bilder groß.** Im schmalen Seitenbereich ist ein ganzes App-Fenster klein. Jede Seite hat einen Knopf für die Originalgröße und einen Umschalter für Hell und Dunkel.
- **Zahlen musst du nicht prüfen.** Abstände, Größen und Farbwerte legt die Sitzung selbst fest. Du sagst nur, ob es dir am Bild gefällt.
- **Sieh dir mindestens eine Seite an beiden Rechnern an.** Dieselbe Schrift kann am Mac und unter Windows verschieden wirken.

## Wenn du Pause machen willst

- [ ] Kopiere den Inhalt von **`PROMPT-design-pause.txt`** in die laufende Sitzung.
- [ ] Warte, bis sie dir in wenigen Sätzen sagt, wo ihr steht. Dann kannst du gehen.

## Wenn du weitermachen willst

In derselben Sitzung: Schreib einfach weiter.

In einer neuen Sitzung:

- [ ] Öffne eine neue Sitzung wie in Schritt 3, wieder mit dem Repository `engineering-platform` und denselben Einstellungen.
- [ ] Kopiere den Inhalt von **`PROMPT-design-fortsetzen.txt`** als erste Nachricht hinein.
- [ ] Die erste Antwort muss sagen, wo die Runde steht und was als Nächstes kommt. Stimmt das mit deiner Erinnerung überein, mach weiter. Fehlt etwas, das du schon entschieden hattest, sag es ihr.

Es geht nichts verloren. Die Sitzung schreibt nach jedem Schritt im Repository auf, was du entschieden hast.

## Woran du erkennst, dass die Runde fertig ist

- [ ] Die Sitzung sagt dir in einfachen Worten, was jetzt wo steht.
- [ ] Im Konzept-Dokument gibt es einen neuen Abschnitt „Designkonzept“.
- [ ] In der Tabelle „Stand“ am Anfang des Dokuments steht bei „Design-Sitzung“ nicht mehr „Offen“.
- [ ] Du hast Ja zum Übernehmen in den Hauptzweig gesagt, und die Sitzung hat es bestätigt.

Danach kann die leitende Sitzung mit dem Bau der ersten Stufe beginnen.

## Freiwillig: das Ergebnis unabhängig prüfen lassen

- [ ] Öffne eine neue Sitzung wie in Schritt 3.
- [ ] Kopiere den Inhalt von **`PROMPT-design-pruefung.txt`** hinein.
- [ ] Du bekommst eine Liste von höchstens zehn Befunden. Die Sitzung ändert nichts.

Warum das freiwillig ist, steht oben unter „Welche Nachricht wann“.

## Was ich nicht sicher weiß

Belegt aus der Dokumentation von Claude Code (https://code.claude.com/docs/en/web-quickstart und https://code.claude.com/docs/en/claude-code-on-the-web, abgerufen am 20.12.2026):

- Das Repository wählst du in der Auswahl unter dem Eingabefeld, und nur beim Öffnen der Sitzung.
- Den Freigabe-Modus wählst du im Browser über das **+** im Eingabefeld und „Permission mode“. Für Sitzungen in der Cloud gibt es „Auto“, „Accept edits“ und „Plan“.
- Die Befehle `/model` und `/effort` gehen in einer solchen Sitzung, wenn du den Wert gleich dazuschreibst.
- Eine Sitzung kann in ein privates Repository nur schreiben, wenn die Claude-App für GitHub darauf eingerichtet ist.

Nicht belegt:

- **Wo genau in deiner App der Regler für Modell und Denkstufe sitzt.** Die Dokumentation beschreibt für Sitzungen in der Cloud nur die zwei Befehle. Du hast es bei den bisherigen Sitzungen schon eingestellt.
- **Wie die Auswahl in der Claude-App auf dem Rechner genau heißt.** Die Dokumentation beschreibt die Schritte für den Browser. In der App können die Knöpfe anders liegen.
- **Ob die neue Sitzung dir Seiten zeigen und in den Hauptzweig zusammenführen kann.** Die Architektur-Sitzung konnte es. Für die neue Sitzung zeigt es erst ihre erste Antwort; deshalb muss sie es dort sagen.
- **Die Zeitangabe.** Sie ist geschätzt.
