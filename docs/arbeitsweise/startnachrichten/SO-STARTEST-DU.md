# So startest du die leitende Sitzung für v0.1a

Für dich, Schritt für Schritt zum Abhaken. Du musst nichts schreiben außer deinen Antworten. Alle Nachrichten liegen fertig als Dateien bereit; du kopierst sie nur.

Die Nachrichten, die hier genannt sind (`PROMPT-….txt`), liegen im selben Ordner wie diese Anleitung: im Repository `engineering-platform` unter `docs/arbeitsweise/startnachrichten/`. So kommst du hin: bei GitHub das Repository öffnen, dann nacheinander auf `docs`, `arbeitsweise` und `startnachrichten` klicken, dann auf die Datei. Die Startnachricht für v0.1a steht außerdem im Konzept-Dokument, Abschnitt „Startanweisungen“, Nr. 4, zusammen mit den Nachrichten für eine Unterbrechung und für eine neue Sitzung mitten in der Stufe.

## Was du am 21.12.2026 entschieden hast

Die acht Fragen zur Arbeitsweise hast du am 21.12.2026 beantwortet. Die Startnachrichten sind danach geschrieben:

1. Die vorgeschlagene Arbeitsweise wird übernommen. Sie steht in `docs/arbeitsweise/README.md`.
2. Der Modus „Ultracode“ bleibt aus.
3. Bis zu vier Bau-Agenten arbeiten zugleich, mehr als empfohlen. Die Sitzung nimmt von selbst einen weg, wenn deine Nutzungsgrenze erreicht wird oder der Rechner zu langsam wird. Beim Systemgraph arbeitet als Probe ein Manager-Agent, der die Arbeit auf mehrere Bau-Agenten verteilt. Nach v0.1a wird mit Zahlen entschieden, wie es weitergeht.
4. Die leitende Sitzung läuft mit Fable 5.2 auf der Denkstufe „xhigh“.
5. Bau-Agenten laufen mit Opus 5.5, Prüf-Agenten mit Fable 5.2.
6. Jedes Arbeitspaket bekommt bei GitHub eine eigene Seite (Pull Request); die Tests laufen dort, bevor zusammengeführt wird.
7. Bevor du die Startnachricht verwendest, spielt ein frischer Agent sie einmal trocken durch.
8. Die Ausgabengrenze bei GitHub ist 25 US-Dollar im Monat, sobald du ein Zahlungsmittel hinterlegst.

## Was die leitende Sitzung ist

Eine Sitzung leitet den Bau der ersten Stufe der Anwendung. Sie schreibt selbst keinen Code. Sie startet Agenten, die bauen, bis zu vier zugleich, lässt jedes Ergebnis von einem zweiten Agenten prüfen und prüft selbst nach. Du siehst Skizzen, sagst Ja oder Nein, und prüfst am Ende die fertige Stufe an einer Testversion.

Das dauert Tage bis Wochen, nicht Stunden. Du musst in dieser Zeit nicht dabei sein. Die Sitzung arbeitet weiter, wenn du das Fenster schließt.

## Welche Nachricht wann

| Datei | Wann du sie einfügst | Wohin |
| --- | --- | --- |
| `PROMPT-leitende-sitzung-v0.1a.txt` | Einmal, ganz am Anfang. Sie startet die Stufe v0.1a | Als erste Nachricht in eine **neue** Sitzung |
| `PROMPT-weiter-nach-unterbrechung.txt` | Wenn die Sitzung stehen geblieben ist und nicht von selbst weitermacht, zum Beispiel nach dem Zurücksetzen deiner Nutzungsgrenze | In die **laufende** Sitzung |
| `PROMPT-neue-sitzung-mitten-in-v0.1a.txt` | Wenn die alte Sitzung gar nicht mehr antwortet, oder wenn die leitende Sitzung dir selbst sagt: „Bitte öffne eine neue Sitzung“ | Als erste Nachricht in eine **neue** Sitzung |
| `PROMPT-leitende-sitzung-v0.1b.txt` | Erst wenn v0.1a fertig und von dir abgenommen ist. Sie startet die nächste Stufe | Als erste Nachricht in eine **neue** Sitzung |

Antwortet die Sitzung normal, brauchst du keine Datei. Du schreibst einfach weiter.

## Schritt 1: Prüfen, ob alles bereit ist

Die leitende Sitzung beginnt nicht, wenn etwas fehlt. Du sparst Zeit, wenn du vorher nachsiehst.

- [ ] **Die Design-Runde ist fertig.** Woran du es siehst: Im Konzept-Dokument steht in der Tabelle „Stand“ ganz am Anfang bei „Design-Sitzung“ nicht mehr „Offen“, und es gibt einen Abschnitt „Designkonzept“.
- [ ] **Das Design liegt im Hauptzweig des Repositorys.** Woran du es siehst: Öffne bei GitHub dein Repository `engineering-platform`. Die Seite zeigt von selbst den Hauptzweig. Klick auf den Ordner `docs`, dann auf den Ordner `design`. Dort gibt es die Datei `STAND.md`. Fehlt sie, ist das Design noch nicht im Hauptzweig. Dann frag zuerst die Design-Sitzung, ob sie ihren Zweig schon in den Hauptzweig übernommen hat.
- [ ] **Das Ergebnis der Prüfung liegt im Hauptzweig des Repositorys.** Das erledigt die Sitzung, die die Prüfung leitet, nach deinem Ja. Woran du es siehst: Öffne bei GitHub dein Repository `engineering-platform`. Die Seite zeigt von selbst den Hauptzweig. Klick auf den Ordner `docs`. Gibt es dort einen Ordner `pruefung`, ist es erledigt.
- [ ] **Die Dateien für die Arbeitsweise liegen im Hauptzweig.** Auch das erledigt die Sitzung, die die Prüfung leitet; du hast dem Vorschlag zugestimmt. Woran du es siehst, an derselben Stelle bei GitHub:
  - Im Ordner `docs` gibt es einen Ordner `arbeitsweise` mit den Dateien `README.md` und `vorlagen.md`.
  - Ganz oben in der Liste gibt es einen Ordner `.claude`, darin einen Ordner `agents` mit fünf Dateien.
- [ ] **Der Probelauf der Startnachricht ist gemacht.** Das erledigt die Sitzung, die die Prüfung leitet, und sagt dir das Ergebnis.

Fehlt einer der Punkte, starte noch nicht.

## Schritt 2: Die Sitzung öffnen und einstellen

Du öffnest eine neue Sitzung an derselben Stelle wie die Architektur-Sitzung: im Bereich „Code“ der Claude-App oder im Browser unter claude.ai/code. Stell fünf Dinge ein, **bevor** du die Startnachricht abschickst.

- [ ] **Genau ein Repository anhängen: `engineering-platform`.** Unter dem Eingabefeld gibt es eine Auswahl für das Repository. Steht das Eingabefeld in der Mitte des Fensters, öffne das Ordner-Menü darunter und dort den Punkt „Repositories“. Häng **nur** dieses eine an, nicht auch das Wegwerf-Repository. Mit zwei Repositorys liest die Sitzung ihre Einstellungen nicht.
- [ ] **Den Zweig nicht ändern.** Neben der Auswahl des Repositorys steht der Zweig. Lass ihn, wie er ist (`main`). Die Sitzung legt ihren Zweig selbst an.
- [ ] **Modell: Fable 5.2.** Wähle es an derselben Stelle wie bei deinen bisherigen Sitzungen. Steht bei Fable der Hinweis **„Requires usage credits“**, kostet es dich Zusatz-Guthaben. Wähle dann **Opus 5.5** und sag es der Sitzung nach ihrer ersten Antwort mit diesem Satz: „Du läufst mit Opus 5.5, weil Fable Zusatz-Guthaben kosten würde. Nimm für den Prüf-Agenten Opus 5.5 mit der Denkstufe xhigh.“
- [ ] **Denkstufe: „xhigh“** (sehr hoch; bei dir heißt sie vielleicht „extra high“). Nicht „max“. Findest du die Auswahl für Modell oder Denkstufe nicht, schick diese zwei Befehle ab, jeden als eigene Nachricht, noch vor der Startnachricht: `/model fable` und `/effort xhigh`.
- [ ] **Freigabe-Modus: „Auto“.** Im Browser: Klick im Eingabefeld auf das **+**, dann auf „Permission mode“, dann auf **„Auto“**. In der App gibt es dafür eine Auswahl neben dem Eingabefeld. Ohne diesen Modus wartet die Sitzung nachts bei jedem Schritt auf deine Bestätigung. Ist „Auto“ grau, wähle zuerst das Modell.

Den Modus „Ultracode“ schaltest du **nicht** ein. Er ist von Haus aus aus. Schreib auch das Wort nicht in eine Nachricht an die Sitzung; es schaltet ihn für diese eine Nachricht ein.

## Schritt 3: Die Startnachricht einfügen

- [ ] Öffne die Datei **`PROMPT-leitende-sitzung-v0.1a.txt`**.
- [ ] Kopiere den ganzen Inhalt, von der ersten bis zur letzten Zeile.
- [ ] Füge ihn in die neue Sitzung ein und schick ihn ab. Schreib nichts davor und nichts dahinter.

Du kannst auch den Kasten aus dem Konzept-Dokument kopieren (Abschnitt „Startanweisungen“, Nr. 4). Es ist derselbe Text.

## Schritt 4: Warten

Die Sitzung liest jetzt das Konzept-Dokument und das Repository. Das ist viel Text und dauert geschätzt 10 bis 20 Minuten. Sie fragt dich in dieser Zeit nichts.

## Schritt 5: Die erste Antwort prüfen

Die erste Antwort muss vier Dinge enthalten und sonst nichts:

1. Einen Satz, dass sie das Dokument bis zum Ende gelesen hat.
2. Mit welchem Modell sie läuft. Dort muss das Modell stehen, das du gewählt hast.
3. Dass sie Agenten starten, ins Repository schreiben, Zweige hochladen und zusammenführen kann.
4. Dass alle Voraussetzungen erfüllt sind.

- [ ] Alle vier sind da. Dann musst du nichts antworten. Die Sitzung macht weiter und zeigt dir als Nächstes ihren Plan.

Wenn die Antwort anders ausfällt:

| Die Sitzung sagt … | Dann tust du das |
| --- | --- |
| Sie kann das Dokument nicht öffnen oder nicht ganz lesen | Öffne das Konzept-Dokument, klick auf das Menü ⋯ neben dem Namen, exportiere es als Markdown und gib der Sitzung die Datei |
| Das Repository hängt nicht an der Sitzung, oder es hängen zwei an | Schließ die Sitzung. Öffne eine neue und wähle nur `engineering-platform` (Schritt 2). Dann wieder Schritt 3 |
| Der Abschnitt „Designkonzept“ fehlt, oder die Design-Runde ist nicht abgeschlossen | Starte noch nicht. Bring zuerst die Design-Runde zu Ende |
| `docs/arbeitsweise/` oder `.claude/agents/` fehlt | Starte noch nicht. Die Dateien liegen noch nicht im Hauptzweig (Schritt 1). Bitte die Sitzung, die die Prüfung leitet, das zu erledigen |
| Sie läuft mit einem anderen Modell als gewählt | Schick `/model fable` als eigene Nachricht. Frag danach: „Mit welchem Modell läufst du jetzt?“ |
| Sie kann im Repository nicht schreiben oder nicht hochladen | Öffne im Browser claude.ai/customize/connectors und verbinde GitHub neu. Prüfe bei GitHub unter „Settings“, „Applications“, ob die Claude-App auf `engineering-platform` eingerichtet ist. Öffne danach eine neue Sitzung |
| Sie kann keine Agenten starten | Schließ die Sitzung und melde es der Sitzung, die die Prüfung leitet. Ohne Agenten geht es nicht |
| Sie fängt sofort an zu bauen, ohne dir den Plan zu zeigen | Schreib: „Halt. Zeig mir zuerst den Plan und warte auf mein Ja.“ |
| Sie stellt viele Fragen auf einmal oder schreibt zu technisch | Schreib: „Bitte ein Thema pro Nachricht und in einfacher Sprache.“ |
| Sie will etwas neu entscheiden, das schon feststeht | Schreib: „Das steht schon fest. Sieh in die Tabelle ‚Entscheidungen‘ im Konzept-Dokument.“ |

## Schritt 6: Den Plan lesen und Ja sagen

Kurz nach der ersten Antwort zeigt dir die Sitzung ihren Plan: eine Zeile je Arbeitspaket, in einfacher Sprache.

- [ ] Du hast den Plan gelesen und „Ja“ geschrieben. Oder du hast gesagt, was du anders willst.

Ab jetzt arbeitet die Sitzung allein.

## Was danach auf dich zukommt

| Wann | Was die Sitzung dir schickt | Was du tust |
| --- | --- | --- |
| In den ersten Tagen | Sechs Skizzen, eine pro Nachricht: „Skizze 1 von 6“ | Ja sagen, oder sagen, was woanders sitzen soll |
| Nach dem ersten Arbeitspaket | Das Angebot, die erste Testversion zu öffnen. Sie ist noch leer | Einmal auf dem Mac öffnen, nach `docs/testversionen.md`, Abschnitt 2. Klappt es nicht, der Sitzung sagen, was du siehst |
| Nach dem zweiten Arbeitspaket | Eine Hochrechnung, wie lange die Stufe dauern wird | nichts |
| Nach jedem Arbeitspaket | Drei bis sechs Zeilen: was fertig ist, was läuft. Letzter Satz: „Du musst nichts tun.“ oder eine Frage | meist nichts |
| Vor der Abnahme | Die Auswertung der Arbeitsweise, höchstens zwei Seiten | Lesen und entscheiden, siehe unten |
| Wenn 9 US-Dollar bei GitHub in einem Monat verbraucht sind | Der Hinweis, dass der Freibetrag bald aufgebraucht ist | Zahlungsmittel bei GitHub hinterlegen (`docs/testversionen.md`, Abschnitt 6), oder warten, bis der neue Monat beginnt |
| Selten | Eine Frage mit Möglichkeiten A, B, C und einer Empfehlung | wählen |
| Am Ende | Die Testversion für Mac und Windows und eine Prüfliste, „Punkt 1 von …“ | Die Prüfliste durchgehen, dann „Ja, abgenommen“ |
| Ganz am Schluss | Die Startnachricht für die nächste Stufe, fertig zum Kopieren | aufheben |

## Wo du nachsehen kannst, ohne zu fragen

- **Der Stand in Kurzform:** Öffne bei GitHub dein Repository `engineering-platform`. Oben links steht ein Knopf mit dem Namen des Zweigs, anfangs `main`. Klick darauf und wähle `stufe-v0.1a`. Dann `docs`, dann `STATUS.md`. Der obere Teil ist für dich geschrieben.
- **Die Arbeitspakete mit Haken oder Kreuz:** Im selben Repository oben auf „Pull requests“ klicken. Ein grüner Haken heißt: Die automatischen Tests bestehen. Ein rotes Kreuz heißt: Es wird noch daran gearbeitet.
- **Die Testversionen:** Im selben Repository rechts auf „Releases“ klicken.
- **Wer gerade arbeitet:** In der Sitzung selbst siehst du die laufenden Agenten.

## Sätze, die du jederzeit schreiben kannst

| Du willst … | Schreib |
| --- | --- |
| wissen, wo es steht | „Wo stehen wir?“ |
| eine Testversion zwischendurch | „Bau mir jetzt eine Testversion.“ |
| dass nichts Neues mehr beginnt | „Stopp. Starte keine neuen Agenten. Bring zu Ende, was läuft, und sag mir dann den Stand.“ |
| kürzere Meldungen | „Melde dich nur noch, wenn ein Arbeitspaket fertig ist oder du mich brauchst.“ |
| die Übersicht als eigene Seite | „Zeig mir die Übersicht als Seite.“ |
| die Auswertung der Arbeitsweise sehen | „Wo ist die Auswertung?“ |

## Wenn die Arbeit stehen bleibt

Das wird vorkommen, meist weil deine Nutzungsgrenze erreicht ist. Verloren geht dabei höchstens, was ein Agent in den letzten 45 Minuten getan hat: Jeder Agent lädt seinen Stand spätestens alle 45 Minuten hoch.

- [ ] **Warte, bis die Grenze zurückgesetzt ist.** Die Sitzung zeigt die Uhrzeit an. Zeigt die App dazu eine Karte mit dem Häkchen **„Auto-continue when limits reset“**, lass das Häkchen gesetzt und die App nach Möglichkeit offen. Dann versucht die App es nach dem Zurücksetzen von selbst noch einmal. In der Architektur-Sitzung ging es so eine Minute nach dem Zurücksetzen weiter.
- [ ] **Geht es danach nicht von selbst weiter:** Kopiere den Inhalt von `PROMPT-weiter-nach-unterbrechung.txt` in die laufende Sitzung. Ein einfaches „weiter“ genügt auch.
- [ ] **Antwortet die Sitzung gar nicht mehr:** Öffne eine neue Sitzung wie in Schritt 2, mit denselben Einstellungen, und füge `PROMPT-neue-sitzung-mitten-in-v0.1a.txt` ein. Ihre erste Antwort muss in höchstens sechs Zeilen sagen, wo die Stufe steht. Stimmt das mit dem überein, was du zuletzt gehört hast, ist alles gut.

Sagt dir die leitende Sitzung von sich aus „Bitte öffne eine neue Sitzung“, tu dasselbe wie im dritten Punkt. Sie sagt das nur an einer ruhigen Stelle, wenn kein Agent läuft.

Fragt dich die Sitzung nach einer Erlaubnis für einen einzelnen Schritt, lies, was sie tun will. Steht es in der Startnachricht unter „Was ich dir erlaube“, erlaube es. Sonst frag sie, wozu sie es braucht.

## Am Ende der Stufe bekommst du eine Auswertung

Bevor du die Stufe abnimmst, schickt dir die Sitzung eine Auswertung, höchstens zwei Seiten in einfacher Sprache. Sie beantwortet drei Fragen: Wie viele Bau-Agenten haben deine Nutzungsgrenze und der Rechner getragen? Hat der Manager-Agent beim Systemgraph etwas gebracht? Was empfiehlt die Sitzung für die nächste Stufe? Die Maßstäbe dafür stehen schon vorher fest (`docs/arbeitsweise/README.md`, Abschnitt 14), damit das Ergebnis nicht schöngeredet wird. Ein Agent, der die Sitzung nicht kennt, rechnet die Zahlen vorher nach. Die Auswertung liegt danach im Repository unter `docs/plan/v0.1a/auswertung.md`.

- [ ] Du hast die Auswertung bekommen (höchstens zwei Seiten) und entschieden, ob es bei vier Bau-Agenten bleibt und ob die Manager-Ebene ausgeweitet wird.

Ohne deine Entscheidung beginnt die nächste Stufe nicht. Kommt die Auswertung nicht, schreib: „Wo ist die Auswertung?“

## Die nächste Stufe

Wenn du v0.1a abgenommen hast, gibt dir die leitende Sitzung die Startnachricht für v0.1b fertig zum Kopieren. Sie ist derselbe Text wie `PROMPT-leitende-sitzung-v0.1b.txt`.

- [ ] Öffne eine **neue** Sitzung wie in Schritt 2.
- [ ] Füge `PROMPT-leitende-sitzung-v0.1b.txt` ein.

Für eine noch spätere Stufe gibt dir die leitende Sitzung am Ende ihrer Stufe wieder den fertigen Text; nimm den. Er unterscheidet sich im Namen der Stufe und in dem Satz, wie viele Bau-Agenten zugleich bauen, denn der folgt deiner Entscheidung nach der Auswertung (seit dem 24.12.2026: einer, dazu eine Probe mit zweien). Musst du den Namen selbst ersetzen: In `PROMPT-leitende-sitzung-v0.1b.txt` steht **`v0.1b`** an elf Stellen. Ersetze es an allen elf durch den Namen der neuen Stufe, zum Beispiel `v0.1c`. Am einfachsten mit „Suchen und Ersetzen“ in einem Textprogramm.

Dasselbe gilt für eine neue Sitzung mitten in einer späteren Stufe: In `PROMPT-neue-sitzung-mitten-in-v0.1a.txt` steht **`v0.1a`** an 14 Stellen. Ersetze es an allen 14 durch den Namen der laufenden Stufe.

`PROMPT-weiter-nach-unterbrechung.txt` gilt für jede Stufe, so wie sie ist.

## Was ich nicht sicher weiß

Belegt aus der Dokumentation von Claude Code (https://code.claude.com/docs/en/web-quickstart, https://code.claude.com/docs/en/claude-code-on-the-web, https://code.claude.com/docs/en/model-config, https://code.claude.com/docs/en/settings, abgerufen am 20.12.2026):

- Das Repository wählst du in der Auswahl unter dem Eingabefeld. Den Zweig kannst du daneben ändern.
- Den Freigabe-Modus wählst du im Browser über das **+** im Eingabefeld und „Permission mode“. Für Sitzungen in der Cloud gibt es „Auto“, „Accept edits“ und „Plan“.
- Die Befehle `/model` und `/effort` gehen in einer solchen Sitzung, wenn du den Wert gleich dazuschreibst.
- Kostet Fable Zusatz-Guthaben, zeigt die Modell-Auswahl „Requires usage credits“.
- Hängen zwei Repositorys an einer Sitzung, liest sie die Einstellungen aus keinem der beiden.
- Die Sitzung arbeitet weiter, wenn du das Fenster schließt.

Nicht belegt:

- **Wo genau in deiner App der Regler für Modell und Denkstufe sitzt und wie die Stufe dort heißt.** Die Dokumentation beschreibt für Sitzungen in der Cloud nur die zwei Befehle. Du hast es bei den bisherigen Sitzungen schon eingestellt.
- **Ob es nach dem Zurücksetzen der Nutzungsgrenze immer von selbst weitergeht.** Belegt ist (https://code.claude.com/docs/en/errors, abgerufen am 21.12.2026): Im Bereich „Code“ der Desktop-App zeigt eine Karte das Häkchen „Auto-continue when limits reset“; ist es gesetzt, versucht die App den unterbrochenen Schritt nach dem Zurücksetzen noch einmal. In der Architektur-Sitzung kam eine Minute nach dem Zurücksetzen eine kurze Nachricht in deinem Namen; das passt dazu. Nicht belegt ist, ob das auch gilt, wenn du die Sitzung nur im Browser offen hast oder die App geschlossen ist. Deshalb gibt es die Datei zum Weitermachen.
- **Die Zeitangaben.** Sie sind geschätzt. Gemessen wird ab dem ersten Arbeitspaket.
- **Ob die Startnachricht bei einer frischen Sitzung genau so ankommt wie gedacht.** Deshalb spielt ein frischer Agent sie einmal trocken durch, bevor du sie verwendest; so hast du es am 21.12.2026 entschieden.
- **Ob ein Manager-Agent selbst Agenten starten kann.** Die Dokumentation sagt, dass Agenten bis drei Ebenen tief verschachtelt werden können, aber nicht sicher, ob das auch für einen Agenten im Hintergrund gilt. Die Sitzung probiert es aus. Geht es nicht, verteilt sie die Arbeit am Systemgraph selbst.
