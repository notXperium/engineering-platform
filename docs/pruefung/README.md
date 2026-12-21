# Prüfung nach Stufe 0

Stand: 21.12.2026. Diese Datei wird fortgeschrieben, bis die Prüfung abgeschlossen ist.

Nach der Freigabe von Stufe 0 hat der Nutzer eine unabhängige Prüfung verlangt, bevor auf der Architektur gebaut wird. Sie läuft auf dem Zweig `pruefung`. In den Hauptzweig kommt das Ergebnis erst, wenn der Nutzer es gesehen hat.

## Ablauf

| Schritt | Wer | Frage | Stand |
| --- | --- | --- | --- |
| A | Agent, Opus 5.5, hohe Denkstufe | Steht alles Besprochene im Repository? | fertig |
| B | Agent, Opus 5.5, höchste Denkstufe | Sagen Konzept-Dokument und Repository dasselbe? | fertig |
| C | Agent, Opus 5.5, hohe Denkstufe | Klappt die Übergabe an die nächsten Sitzungen? | fertig |
| D | Agent, Fable 5.2, sehr hohe Denkstufe | Gibt es Logikfehler oder Lücken in Dokument und Repository? | fertig. 16 Befunde und 8 Fragen; mit dem Nutzer besprochen, Lösungen in Abschnitt 9 |
| E | Agent, Opus 5.5 | Sind die letzten Änderungen wirklich übernommen? | fertig. Ergebnis in Abschnitt 10 |

A und B liefen gleichzeitig. Jede geplante Änderung haben sie vorher in einer gemeinsamen Datei angemeldet, mit altem und neuem Wortlaut und Beleg: `abstimmung-a-b.md`. Uneinigkeiten gab es keine. Die Sitzung hat jede Änderung der Agenten am Unterschied der Dateien und am Konzept-Dokument nachgelesen.

Der Nutzer hat der Sitzung am 20.12.2026 erlaubt, Unstimmigkeiten aus der Prüfung selbst zu entscheiden und ihm danach zu melden. Ausgenommen sind die Ergebnisse der beiden Vorbereitungen (Entwicklung mit Agenten, Design-Runde) und die Meldung von D.

## Urteil von A und B

- **A:** Alle sieben Aufgaben und alle verlangten Dateien sind da. Jede Entscheidung und Antwort des Nutzers steht im Repository. Zahlen nachgerechnet gegen Dateien und Rohdaten: stimmen.
- **B:** Dokument und Repository sagen im Kern dasselbe. Alle 58 Entscheidungen werden im Repository eingehalten.

## 1. Von Agent A behoben (acht Reste aus der Zeit vor der Freigabe)

| Ort | Was jetzt stimmt |
| --- | --- |
| `docs/freigabe.md` | Ein stehen gebliebenes Stück der alten Tabelle „Stand der Freigabe“ ist entfernt |
| `docs/testversionen.md`, Abschnitt 5 | Die Probe-Testversion wird nicht jetzt, sondern mit v0.1a geprüft (Antwort auf F3) |
| `05-teststrategie.md`, Abschnitt 6 | „Drei Hinweise“ statt „Zwei Hinweise“ |
| `08-klaerungen.md`, Punkt 12 | Die Zielwerte sind freigegeben, nicht mehr „zur Zustimmung“ |
| `docs/spikes/README.md` | Intel-Mac entfällt (M3); Öffnen der Testversion mit v0.1a |
| `docs/plan/v0.1a.md`, Risiken | Verweis auf die getroffene Entscheidung (Punkt 10, Möglichkeit C) |
| `01-datenschema.md`, Abschnitt 8.2 | Mehr als zwei Enden sind entschieden, nicht mehr offen |
| `docs/design.md`, Frage 7 | Dass die zusammengefasste Linie eine Zahl trägt, ist entschieden (L36); offen ist nur das Aussehen |

## 2. Von Agent B behoben

Im Konzept-Dokument, 14 Stellen (Revision 388 → 401). Jede zeigte noch den Stand vor der Freigabe oder widersprach einer Entscheidung:

| Abschnitt im Dokument | Was jetzt dasteht | Grund |
| --- | --- | --- |
| Objekttypen, Interface | „Verbindung zwischen Elementen“ statt „zweier Elemente“ | Nr. 46 |
| Objekttypen, Variante | Modul „Kern, Bedienung über Configuration“ | L8, Nr. 58 |
| Objekttypen, Element | „Menge“ ergänzt | Nr. 56 |
| Beziehungstypen, „erfüllt“ | „Element oder Funktion geändert …“ | Nr. 55 |
| Prüfmarkierung, zweiter Absatz | Satz zur Funktion ergänzt | Nr. 55 |
| Anforderungen und Tests | Satz zur Funktion ergänzt | Nr. 55 |
| Systemgraph | Markierungen bleiben, „bis sie bestätigt sind oder die Änderung zurückgenommen ist“ | Nr. 48 |
| Große Binärdateien | Unbekannte Endungen, binär oder größer als 1 MB, ergänzt | Nr. 50 |
| Technology Stack, GitHub | „Anmeldung per Gerätecode über eine OAuth-App“ | Nr. 54 |
| Integrationen, Absatz | Die Anbindung je Programm ist bestimmt und bestätigt | L13, Nr. 58 |
| Integrationen, KI-Assistent | „Offen: …“ durch das Ergebnis ersetzt | Liste „Ungeprüft“ |
| KI-Anbindung | „Beide sind ungeprüft“ durch den Stand ersetzt | Liste „Ungeprüft“ |
| Roadmap, v0.1c | Zusammenführen ohne Überschneidung ergänzt | Nr. 47 |
| Roadmap, Absatz darunter | „die Variante nur im Datenmodell“ ergänzt | L8, L9 |

Im Repository, 3 Stellen:

| Ort | Was jetzt dasteht |
| --- | --- |
| `CLAUDE.md`, Abschnitt 2 | Bei einem Widerspruch gilt bei Funktionen das Konzept-Dokument, bei Technik `docs/architecture/` |
| `01-datenschema.md`, Abschnitt 11.2 | „Das Konzept sagte vor der Freigabe …“, mit Verweis auf Entscheidung 48 |
| `docs/testversionen.md`, Abschnitt 1 | „Das kostet kein Geld, solange der Freibetrag von GitHub reicht“ |

## 3. Von der Sitzung entschieden

Offene Befunde aus den Berichten von A und B, entschieden nach den Entscheidungen des Nutzers.

| Nr. | Befund | Entscheidung | Begründung |
| --- | --- | --- | --- |
| S1 | Der Grundsatz zur Prüfmarkierung sagte „Umbenennen löst nichts aus“. Die Tabelle darunter zählt den Titel bei Anforderung und Funktion aber mit. Auch dem Nutzer war es ungenau gesagt worden | Der Grundsatz ist berichtigt: Umbenennen eines **Elements** löst nichts aus. Bei Anforderungen und Funktionen zählt der Titel mit (`01-datenschema.md`, Abschnitt 11.2) | Bei einer Anforderung ist der Titel der Inhalt. Der Grundsatz des Nutzers heißt: prüfen, wenn es etwas zu prüfen gibt. Eine geänderte Anforderung ist so ein Fall |
| S2 | Notizen ließen sich nicht an Varianten und Ansichten hängen. Das Konzept sagt: Notizen an beliebigen Objekten | Notizen dürfen an jedes Objekt, auch an Variante und Ansicht (`01-datenschema.md`, Abschnitt 8; Prüfwerkzeug angepasst). Die anderen allgemeinen Beziehungen bleiben, wie sie sind | Das Konzept gilt bei Funktionen. Jetzt kostet die Änderung nichts; nach v0.1a bräuchte sie eine neue Formatversion |
| S3 | Unklar, ob Excel-Dateien (XLSX) in v0.5 kommen | Klargestellt: XLSX gehört zu v0.5, wie im Konzept. In v0.5 wird nur noch die Bibliothek gewählt (`03-module.md`, `07-pakete.md`) | Die Liste im Konzept hat der Nutzer bestätigt; L28 betrifft nur die Wahl der Bibliothek |
| S4 | Eine Regel erlaubte weiter Messungen in einem öffentlichen Wegwerf-Repository | Die Regel ist ersetzt: Öffentliche Repositorys werden nicht mehr genutzt (`05-teststrategie.md`, Abschnitt 7, Regel 6) | Der Nutzer will den Code nicht öffentlich (Punkt 10). Das Wegwerf-Repository soll gelöscht werden können |
| S5 | `CLAUDE.md`: „Für große Dateien bleibt es beim kostenlosen Rahmen“ las sich wie ein Widerspruch zu Entscheidung 28 | Klargestellt: gilt für die Arbeit der Sitzungen; für die Projekte des Nutzers gilt Entscheidung 28 | Beides war gemeint, stand aber nicht da |
| S6 | `04-code-aufbau.md` nannte für die Modul-Schnittstelle die Einstiege „core, ui, host“ | Berichtigt auf „model, engine, ui, host“ | So steht es in `03-module.md` und im Plan; die alte Angabe stammte aus der Zeit vor der Gegenprüfung |
| S7 | Der Plan legte den Namen „Projects“ schon fest, `docs/design.md` überlässt die Namen der Design-Sitzung | Im Plan steht jetzt: Die vier englischen Namen sind Arbeitsnamen bis zur Design-Sitzung | Die Namen der Oberfläche legt laut Konzept die Design-Sitzung fest |
| S8 | Kleine Unschärfen | `08-klaerungen.md`, Punkt 16: Bei den 82 bis 118 ms steht jetzt, dass 95 % der Läufe so lange oder kürzer dauern. `docs/spikes/README.md`: Der Bau-Code nützt AP1 und AP12. `01-datenschema.md`: „Formatversion“ heißt im Konzept „Schemaversion“. `docs/architecture/README.md`: Die Abweichungen sind freigegeben und im Konzept eingetragen | Nur genauer gesagt, inhaltlich nichts geändert |

## 4. Bewusst so gelassen

| Befund | Warum es bleibt |
| --- | --- |
| „Der Mac wird nicht sparsamer getestet“ ließe sich strenger lesen: Mac-Lauf bei jedem Hochladen | Ein Mac-Lauf bei jedem Hochladen würde den Freibetrag von 12 US-Dollar schnell aufbrauchen. Ohne Zahlungsmittel stünden dann alle Läufe bis zum Monatsende. Der Mac läuft bei jedem Zusammenführen und immer, wenn ein Arbeitspaket etwas Mac-Eigenes berührt |
| Roadmap, Stufe 0: „30 bis 40 Objekte“, geworden sind es 60 | Die Zeile beschreibt den Plan einer abgeschlossenen Stufe. Die 60 stehen in Entscheidung 52 |
| Fusion: Das Konzept nennt für den Schnappschuss „STEP oder F3D“, die Klärung „STEP und STL oder 3MF“ | Kein Widerspruch, die Formate bleiben einstellbar. Festgelegt wird mit v0.5 |
| Der GitHub-Kontoname des Nutzers steht in einigen Dateien der Versuche | Das Repository ist privat. Klarname und E-Mail stehen in keiner Datei |
| Die Prüfleiste zeigt schon in v0.1a Befunde, die volle Prüfliste kommt laut Konzept in v0.2 | Erlaubte Vorstufe: Das Fenster hat ohnehin vier feste Zonen |

## 5. Übergabe-Prüfung durch Agent C

C hat die Übergabe trocken durchgespielt: in einer frischen Kopie des Repositorys, mit dem Dokument über die Docs-Werkzeuge, Schritt für Schritt nach den Startanweisungen. Geändert hat C nichts.

**Urteil:** Die leitende Sitzung kann sauber loslegen. Sie erkennt, dass das Designkonzept noch fehlt, und hält dann richtig an. Elf von zwölf Arbeitspaketen waren auftragsreif, das zwölfte nach einer kleinen Berichtigung. Die Design-Sitzung kann mit der heutigen Startanweisung arbeiten, erfährt aber nichts aus dem Repository.

Von der Sitzung entschieden und eingetragen:

| Nr. | Befund von C | Entscheidung |
| --- | --- | --- |
| S9 | Jeder Agent hätte `docs/STATUS.md` auf seinem eigenen Zweig geändert; beim Zusammenführen gäbe es Konflikte | `CLAUDE.md`, Abschnitt 4: Nur die leitende Sitzung pflegt die Datei; Agenten melden ihren Stand. So sagt es auch die Startanweisung der leitenden Sitzung |
| S10 | Nirgends stand, dass der Zweig einer abgenommenen Stufe in den Hauptzweig kommt. Die nächste Stufe fände keinen Code | `CLAUDE.md`, Abschnitt 4: Nach der Abnahme durch den Nutzer führt die leitende Sitzung den Zweig der Stufe in den Hauptzweig zusammen. Der Zweig heißt `stufe-<Stufe>` |
| S11 | AP2 verlangte zwei Fälle, die zum Speicher gehören | Plan, AP2, Abnahmepunkt 2: Diese zwei Fälle prüft AP5 |
| S12 | Kein Arbeitspaket baute das Protokoll des Dienstes und die Diagnosedatei, AP7 braucht sie aber | Plan, AP6 Teil b, und neuer Aufruf `app.saveDiagnostics` in `02-befehle.md`, Abschnitt 8 |
| S13 | Für die englischen Texte gab es zwei Quellen | Plan, AP4: Die Bezeichnungen kommen aus `docs/design.md`; die Lesarten im Datenschema sind bis dahin Arbeitsfassungen |
| S14 | Name des Zweigs der Stufe, Node-Version und der Windows-Lauf vor dem Zusammenführen waren offen | Plan, AP1 |
| S15 | Scheitert das Öffnen der Testversion am echten Mac, fiele das erst am Ende der Stufe auf | Plan, AP1, Abnahmepunkt 4: Die erste Testversion wird dem Nutzer gleich nach AP1 angeboten |
| S16 | Zwei veraltete Angaben | `docs/STATUS.md`: Das Wegwerf-Repository wird nicht mehr genutzt. `docs/testversionen.md`: Der Mac-Runner baut nur noch die Fassung für den Apple-Chip |

Nicht von der Sitzung zu entscheiden, weil es die Startanweisungen und die Vorbereitungen betrifft (siehe Abschnitt 6):

- Vor dem Start der nächsten Sitzungen muss der Zweig `pruefung` im Hauptzweig liegen. Neue Sitzungen holen sich den Hauptzweig.
- Beim Zusammenführen ist in `docs/STATUS.md` die Überschrift „Prüfung nach Stufe 0 (läuft)“ auf „abgeschlossen“ zu setzen und der Ablauf oben auf „fertig“.
- Die heutige Startanweisung der Design-Sitzung nennt Muster, die nicht zu v0.1a passen (es fehlen etwa Strukturbaum, Prüfleiste, Befehlspalette, Dialoge; Karte und Zeitachse kommen erst in v0.3), und sie weiß nichts davon, dass aufwendige Kästen im Systemgraph Bildzeit kosten.
- Dem Nutzer fehlt eine Anleitung, welchen Text er wann einfügt, dass er das Repository anhängen muss und in welchem Modus er die leitende Sitzung startet.

Alle vier Punkte sind erledigt: Der Zweig liegt im Hauptzweig (Abschnitt 11), `docs/STATUS.md` und der Ablauf oben sind auf dem Stand, die Startanweisung der Design-Sitzung ist ersetzt (Abschnitt 7), und für beide nächsten Sitzungen gibt es eine Anleitung „So startest du“ (Abschnitte 7 und 8).

## 6. Was für den Nutzer offen war, und wie es geklärt ist

| Punkt | Was offen war | Geklärt |
| --- | --- | --- |
| Frage F2 | Die Antwort „nein, aber schnell geändert, wenn nötig“ ist als „kein Zahlungsmittel hinterlegt“ eingetragen. Der Betrag der Ausgabengrenze war damit nicht beantwortet | Am 21.12.2026: 25 US-Dollar im Monat, sobald ein Zahlungsmittel hinterlegt ist (Entscheidung Nr. 65, `docs/testversionen.md`, Abschnitt 6) |
| Startanweisung der Design-Sitzung | Sie nannte das Repository nicht. Die Design-Sitzung hätte weder die neun Fragen in `docs/design.md` noch die Festlegungen L36 bis L38 gesehen. In der Liste „Zustände, die sichtbar sein müssen“ fehlten vier Zustände aus v0.1a | Am 21.12.2026 mit der Vorbereitung der Design-Runde ersetzt und ergänzt (Abschnitt 7) |
| Startanweisung der leitenden Sitzung | „Fehlt docs/design.md …“ griff wörtlich nie, weil die Datei als Platzhalter existiert. „Die Abnahmepunkte stehen in docs/STATUS.md“ stimmte nicht; sie stehen in `docs/plan/v0.1a.md` | Am 21.12.2026 mit der Vorbereitung der Entwicklung ersetzt (Abschnitt 8) |

Die Startanweisungen im Konzept-Dokument sind Texte des Nutzers. Geändert wurden sie erst, nachdem er die neuen Fassungen gesehen und übernommen hatte.

## 7. Vorbereitung der Design-Runde

Auf Wunsch des Nutzers hat ein weiterer Agent (Fable 5.2, hohe Denkstufe) vorbereitet, was die Design-Runde festlegen muss, und eine Startnachricht fertig zum Einfügen geschrieben. Der Nutzer hat das Ergebnis am 21.12.2026 mit den vier Empfehlungen übernommen:

| Frage | Entscheidung des Nutzers |
| --- | --- |
| Schreibt die Design-Sitzung ihr Ergebnis auch ins Repository? | Ja, auf einem eigenen Zweig `design`; in den Hauptzweig nach seinem Ja |
| Was gilt, wenn sich beim Bau ein Design-Wert ändern muss? | Wie bei der Architektur: begründen, eintragen, melden; bei sichtbarem Unterschied vorher fragen (`CLAUDE.md`, Abschnitt 3) |
| Ersetzt die neue Startnachricht die alte im Konzept-Dokument? | Ja |
| Modell und Denkstufe der Design-Sitzung | Fable 5.2, hohe Denkstufe |

Eingetragen:

| Ort | Was |
| --- | --- |
| `docs/design/festlegungen.md`, `docs/design/form-des-ergebnisses.md` | Neu: was die Runde festlegen muss und was schon feststeht; die Form des Ergebnisses |
| `docs/design/start/` | Neu: die Anleitung „So startest du“ für den Nutzer und die vier Nachrichten zum Einfügen |
| `docs/design.md` | Die Design-Sitzung schreibt ihr Ergebnis selbst hierher; Verweise auf den Ordner `docs/design/` |
| `CLAUDE.md` | Abschnitt 1: der Ordner `docs/design/` gehört zum Lesestoff. Abschnitt 3: Regel für Änderungen am Design. Abschnitt 4: Zwischen zwei Stufen bringt die arbeitende Sitzung ihre Stellen in `docs/STATUS.md` auf den Stand |
| `docs/architecture/README.md` | Verweis auf den Ordner `docs/design/` |
| Konzept-Dokument (danach Revision 404) | Startanweisung der Design-Sitzung ersetzt, zweiter Kasten zum Fortsetzen; beide Kästen Zeichen für Zeichen gegen die Dateien in `docs/design/start/` geprüft; „Zustände, die sichtbar sein müssen“ um die Zustände der ersten Baustufe ergänzt; „Systemgraph“ um L37 und L38 ergänzt; Entscheidungen Nr. 59 und 60 |

Die Vorschläge der Design-Vorbereitung zum Plan (Voraussetzungen der leitenden Sitzung, Ablage der Design-Werte für AP7, kleine Zoomstufe in AP10, Skizzen) und zur Startanweisung der leitenden Sitzung sind mit der Vorbereitung der Entwicklung eingetragen (Abschnitt 8).

## 8. Vorbereitung der Entwicklung: Arbeitsweise mit leitender Sitzung und Agenten

Auf Wunsch des Nutzers hat ein weiterer Agent (Fable 5.2, sehr hohe Denkstufe) geplant und recherchiert, wie die Entwicklung über eine leitende Sitzung und einzelne Agenten am besten läuft, und die Startnachrichten fertig zum Einfügen geschrieben. Der Agent wurde kurz vor seinem Abschlussbericht versehentlich gestoppt. Seine Dateien lagen vollständig vor; die Sitzung hat sie selbst geprüft (alle Dateien gelesen, Skripte und Hooks gelesen, Schutz-Tests ausgeführt: 52 bestanden).

Der Nutzer hat das Ergebnis am 21.12.2026 übernommen. Seine Antworten auf die acht Fragen:

| Frage | Entscheidung des Nutzers |
| --- | --- |
| 1. Die vorgeschlagene Arbeitsweise übernehmen? | Ja (Entscheidung Nr. 61) |
| 2. Bleibt der Modus „Ultracode“ aus? | Ja (Nr. 62) |
| 3. Wie viele Agenten arbeiten zugleich? | **Anders als empfohlen.** Empfohlen waren zwei Bau-Agenten. Der Nutzer will mehr: bis zu vier Bau-Agenten mit Opus 5.5 zugleich, so viele, wie die Abhängigkeiten im Plan erlauben; die leitende Sitzung fährt von selbst zurück. Dazu als Probe eine Manager-Ebene beim größten Arbeitspaket (AP10, Systemgraph). Nach v0.1a wird mit Zahlen entschieden, wie es weitergeht (Nr. 63) |
| 4. Denkstufe der leitenden Sitzung | Fable 5.2, sehr hohe Denkstufe („xhigh“) (Nr. 62) |
| 5. Welche Modelle bauen und prüfen? | Gebaut wird mit Opus 5.5, geprüft mit Fable 5.2 (Nr. 62) |
| 6. Ein Pull Request je Arbeitspaket? | Ja (Nr. 64) |
| 7. Die neue Startnachricht vorher einmal durchspielen? | Ja. Ergebnis in Abschnitt 10 |
| 8. Ausgabengrenze bei GitHub | 25 US-Dollar im Monat, sobald ein Zahlungsmittel hinterlegt ist (Nr. 65) |

Das Bild des Nutzers dazu: Er ist der Kunde. Die leitende Sitzung führt das Vorhaben und nimmt ab. Manager-Agenten leiten einzelne große Pakete, verteilen die Arbeit auf Bau-Agenten und prüfen deren Teile. So ist es als Probe bei AP10 eingerichtet.

**Wie nach v0.1a entschieden wird.** Der Nutzer hat gefragt, wie das geprüft wird und wer sicherstellt, dass es geschieht. Festgelegt in `docs/arbeitsweise/README.md`, Abschnitt 14: Die leitende Sitzung führt je Arbeitspaket Messwerte und schreibt vor der Abnahme eine Auswertung von höchstens zwei Seiten. Die Maßstäbe stehen vorher fest. Ein Agent ohne Vorwissen rechnet die Zahlen nach, bevor der Nutzer sie bekommt. Der Nutzer entscheidet. Damit es nicht vergessen wird, steht es an vier Stellen: als Abnahmepunkte 5 und 6 von AP12 im Plan, als Voraussetzung in den Startnachrichten der nächsten Stufe, als Zeile in `docs/STATUS.md`, und als Punkt zum Abhaken in der Anleitung für den Nutzer.

Eingetragen:

| Ort | Was |
| --- | --- |
| `docs/arbeitsweise/README.md`, `docs/arbeitsweise/vorlagen.md` | Neu: Ablauf einer Stufe und eines Arbeitspakets, Rollen, Gleichzeitigkeit, Qualität, Unterbrechungen, Messen und Auswerten; Vorlagen für Auftrag, Bericht, Prüfbericht, `docs/STATUS.md`, Messwerte und Auswertung |
| `docs/arbeitsweise/startnachrichten/` | Neu: die Anleitung „So startest du“ für den Nutzer und vier Nachrichten zum Einfügen |
| `.claude/agents/` | Neu: Regeln für Bau-, Prüf-, Mess-, Skizzen- und Manager-Agent |
| `.claude/settings.json`, `.claude/hooks/` | Neu: Ein einfaches Hochladen in den Hauptzweig wird abgewiesen; beim Start einer Sitzung wird der Stand angezeigt |
| `tools/dev/git-remote.sh`, `tools/dev/guards.test.sh` | Neu: ein Hochladevorgang zugleich, Wiederholung bei Fehler 429; 52 Tests für die Schutzregeln |
| `docs/recherche/arbeitsweise.md` | Neu: die Recherche mit Adressen und Datum |
| `docs/plan/v0.1a.md` | Voraussetzungen der leitenden Sitzung; AP1 (Läufe am Pull Request, Etiketten, Kostenrechnung, Schutzliste, Verbote in `pnpm check`); AP7 (Design-Werte); AP10 (Besetzung mit Manager-Agent, kleine Zoomstufe); AP12 (Messwerte und Auswertung); Wellen und Skizzen |
| `docs/architecture/05-teststrategie.md`, Abschnitt 7 | Läufe starten am Pull Request und im Zweig `testversion`, sonst nie; Mac und Windows vor dem Zusammenführen über das Etikett `voll`; Kostenrechnung nach jedem Zusammenführen |
| `docs/testversionen.md` | Ausgabengrenze 25 US-Dollar; Auslöser für den Bau ist das Hochladen in den Zweig `testversion` (ein Tag kann eine Sitzung nicht hochladen) |
| `CLAUDE.md` | Abschnitt 1: Lesestoff der leitenden Sitzung. Abschnitt 4: Unterzweige für die Teile eines Manager-Pakets. Abschnitt 5: Hochladen und Holen über `tools/dev/git-remote.sh` |
| Konzept-Dokument (danach Revision 410) | Startanweisung Nr. 4 ersetzt, dazu zwei weitere Kästen (Weitermachen nach einer Unterbrechung, neue Sitzung mitten in der Stufe); alle drei Kästen Zeichen für Zeichen gegen die Dateien in `docs/arbeitsweise/startnachrichten/` geprüft; „Geplanter Ablauf der Sitzungen“ angepasst; Entscheidungen Nr. 61 bis 65 |

Die Übernahme hat ein Agent (Opus 5.5) ausgeführt. Die Sitzung hat nachgeprüft: alle Unterschiede gelesen, Schutz-Tests und Prüfwerkzeug ausgeführt, Hooks, Skripte und Agenten-Regeln Byte für Byte mit der geprüften Vorlage verglichen (abweichend nur die Regeln des Bau-Agenten, ergänzt um den Manager), die vier Stellen zur Auswertung gesucht und gefunden.

## 9. Logik-Prüfung durch Agent D

Agent D (Fable 5.2, sehr hohe Denkstufe) hat Konzept-Dokument und Repository auf Logikfehler und Lücken durchgesehen, ohne etwas zu ändern. Geprüfter Stand: Konzept-Dokument Revision 401, Repository Commit d1f3808.

**Urteil:** Das Fundament trägt. Dateiformat, Befehle mit Undo, Speicher und Aufbau des Codes sind in sich stimmig. Nichts verlangt einen Bruch des Dateiformats oder einen anderen Aufbau. Die gewichtigen Fehler steckten in Regeln für spätere Stufen, die bisher nur als Grundriss dastanden. 16 Befunde und 8 Fragen.

Die Sitzung hat Stichproben nachgeprüft (Wortlaut der zitierten Regeln; der Fehler in der Reihenfolge der Schlüssel im Prüfwerkzeug ließ sich nachstellen). Der Nutzer hat den Bericht bekommen. Fünf Befunde brauchten seine Entscheidung; er hat am 21.12.2026 alle fünf wie empfohlen entschieden und die Sitzung beauftragt, die übrigen elf zu lösen und alles einzutragen.

### Vom Nutzer entschieden

| Befund | Entscheidung | Gilt ab | Nr. im Konzept-Dokument | Wo im Repository |
| --- | --- | --- | --- | --- |
| 1. Sichern, während ein anderes Programm eine Datei offen hat | Eine Sperrdatei ist nur ein Hinweis; es zählen 5 Sekunden Ruhe und Lesbarkeit. Beim Schließen des Projekts fragt die Anwendung: trotzdem sichern, warten oder ohne Sichern schließen. Wartet das Sichern, zeigt sie es deutlich an | v0.1c | 66 | `06-speicher.md`, `08-klaerungen.md` |
| 4. „Geprüft, keine Auswirkung“ und die Tests | Die Testergebnisse gelten weiter. Bei „angepasst“ gelten sie als veraltet; die Anwendung fragt dabei einmal, ob das auch für die Tests gilt. Veraltete Tests zeigen „zu prüfen“, nicht „nicht erfüllt“ | v0.2 | 67 | `01-datenschema.md` |
| 5. Löschen eines Elements | Schnittstellen, die danach weniger als zwei Enden hätten, werden mitgelöscht. Die Vorschau nennt ihre Zahl. Ein Undo-Schritt holt alles zurück | v0.1a | 68 | `02-befehle.md`, `01-datenschema.md`, Plan AP4 und AP10 |
| 10. Aufgeteilte Anforderung | Ohne eigene Tests gilt sie als erfüllt, wenn alle Teilanforderungen erfüllt sind | v0.2 | 69 | `01-datenschema.md` |
| 11. Änderung an einem verbundenen Teil | „Zu prüfen“ wird die Schnittstelle, nicht die Elemente an den anderen Enden; der Eintrag nennt die übrigen Enden | v0.2 | 70 | `01-datenschema.md` |

### Von der Sitzung gelöst

| Befund | Lösung | Gilt ab | Wo im Repository |
| --- | --- | --- | --- |
| 2. Varianten-Vermerke beim Zusammenführen | Mengen, bei denen „fehlt“ etwas anderes heißt als „leer“ (`variants`, Filter einer Ansicht), sind beim Zusammenführen ein unteilbares Feld. Verschieden geändert: Konflikt. So hatte es der Versuch 2 schon gebaut und getestet | v0.1c | `06-speicher.md`, `08-klaerungen.md` |
| 3. Rechenregel der Prüfmarkierung | „Zu prüfen“, wenn der bestätigte Stand weder zum letzten Sicherungspunkt noch zum Arbeitsstand passt. Eine Bestätigung speichert den Arbeitsstand | v0.2 | `01-datenschema.md`; Konzept-Dokument, „Prüfmarkierung“ |
| 6. Undo und fremde Änderungen | Undo nimmt nur die Felder zurück, die der Befehl geändert hat. Was die Anwendung selbst einträgt, kommt nie auf den Undo-Stapel | v0.1a | `02-befehle.md`, Plan AP3, `05-teststrategie.md` |
| 7. Beide Rechner verschieben denselben Kasten | Ansichten lösen nie einen Konflikt aus; der spätere Sicherungspunkt gewinnt | v0.1c | `06-speicher.md` |
| 8. Drei Regeln zu Varianten | Die Regel „höchstens eine Verknüpfung je Beziehungstyp“ gilt nur bei überschneidenden Varianten. Ein Element gilt für eine Variante nur, wenn sein übergeordnetes Element für sie gilt. Eine Variante, auf die noch etwas verweist, lässt sich nicht löschen | Format 1, v0.4, v0.1a | `01-datenschema.md`, `02-befehle.md`, `06-speicher.md`, Prüfwerkzeug |
| 9. Knotenpunkt einer Schnittstelle mit mehr als zwei Enden | Er gehört zum innersten Kasten, der alle Enden enthält; ist dieser zugeklappt, ist er unsichtbar | v0.1a | `01-datenschema.md`, Plan AP10, Beispieldaten |
| 12. Änderungen von außen bei ungespeicherten Schritten | Nicht die Befehle laufen erneut, sondern die gemerkten Änderungen werden je Feld auf den neuen Stand angewendet. Was nicht passt, wird ausgelassen und dem Nutzer genannt | v0.1a | `06-speicher.md`, Plan AP6 |
| 13. Acht Lücken im Plan | Ausblenden eines Moduls, Sicherungskopien samt Einspielen, Rahmen für Umrechnungen nach AP2, Schema für AP2, Sperre gegen doppeltes Öffnen, Projekt aus der Liste entfernen, zwei Eingaben im Inspector, eine Genauigkeit in AP3 | v0.1a | Plan, `02-befehle.md` |
| 14. Importregeln für Tests und gespeicherte Texte | Testdateien dürfen das Testwerkzeug und das Paket `testing` einbinden. Der Dienst erfindet keine Texte der Oberfläche; Vorgabetexte gibt die Oberfläche mit | v0.1a | `04-code-aufbau.md`, `02-befehle.md`, `CLAUDE.md` |
| 15. Heikle Fälle in den Probedaten | Das Beispielprojekt bekommt ein Zeichen außerhalb von ASCII und einen Zeilenumbruch, ohne dass sich Zahl und Aussage ändern. Ein zweites Probeprojekt „Grenzfälle“ baut AP2. Die Abnahme legt ein loses Element und eine unvollständige Schnittstelle an | v0.1a | Beispieldaten, `05-teststrategie.md`, Plan AP12 |
| 16. Neun kleine technische Punkte | Zähler gehen nie zurück; Schreibvormerkung mit Prüfsummen; Reihenfolge der Schlüssel (Fehler im Prüfwerkzeug behoben); zwei weitere kaputte Fälle; zwei Fälle beim Zusammenführen; große Dateien; abgeschaltetes Fachmodul; freiwilliges Feld `currency` | je nach Punkt | `01-datenschema.md`, `02-befehle.md`, `03-module.md`, `05-teststrategie.md`, `06-speicher.md`, Prüfwerkzeug |

Die acht Fragen des Prüfers betreffen spätere Stufen. Sie stehen mit Vorschlag als Vormerkungen in `docs/architecture/08-klaerungen.md`, Teil 3, damit die jeweilige Stufe sie klärt.

### Festlegungen beim Einarbeiten

Die Einarbeitung haben zwei Agenten (Opus 5.5) ausgeführt, einer für Architektur und Plan, einer für Prüfwerkzeug und Beispieldaten. Die Sitzung hat jeden Unterschied gelesen und das Prüfwerkzeug, seinen Selbsttest und die Schutz-Tests ausgeführt. Dabei festgelegt oder berichtigt:

| Punkt | Festlegung |
| --- | --- |
| Beschädigtes Wurzelelement (Befund 16, Punkt 5) | Die erste Fassung der Lösung („das Projekt öffnet nicht“) widersprach der verbindlichen Regel 5: Eine beschädigte Zeile blockiert nie das Projekt. Berichtigt beim Nachlesen: Die Zeile wird isoliert, das Projekt öffnet mit einem Ersatz für das Wurzelelement (gleiche Kennung, Titel des Projekts), der Aufbau bleibt erhalten; die Anwendung meldet es und bietet die letzte Sicherungskopie an (`01-datenschema.md`, Abschnitt 3) |
| Übergeordnetes Element und Varianten | Ein Element hat unabhängig von Varianten höchstens ein übergeordnetes Element. Die Lockerung aus Befund 8 gilt für `contains` nicht (`01-datenschema.md`, Abschnitt 6) |
| Filter einer Ansicht beim Zusammenführen | Für Ansichten gilt die Regel aus Befund 7 (der spätere Sicherungspunkt gewinnt), nicht der Konflikt aus Befund 2 (`06-speicher.md`, Abschnitt 9) |
| Währung | `currency` steht in `project.json` nach `phases`. Der Vorgabewert `EUR` wird nicht geschrieben. Die Einheit der Kenngröße `cost` ist die Währung des Projekts (`01-datenschema.md`, Abschnitte 7.8 und 9.1) |
| Vorgabetexte | `projects.create` verlangt den Titel der ersten Ansicht (`viewTitle`), `interface.connect` den Titel der Schnittstelle; beide gibt die Oberfläche mit (`02-befehle.md`, Abschnitte 7 und 8) |
| Neue Aufrufe | `projects.restoreBackup` und `projects.remove`; `projects.list` nennt je Projekt die Sicherungskopien. Aus der Liste entfernte Projekte merkt sich die Anwendung in den Einstellungen des Rechners (`02-befehle.md`, Abschnitt 8; `06-speicher.md`, Abschnitte 1 und 6). Die Zahl der Befehle bleibt 16; die neuen Einträge sind Aufrufe |
| Plan | AP3, Punkt 8, entfällt (der Rahmen für Umrechnungen gehört jetzt zu AP2); die Nummer bleibt frei, neu ist Punkt 9. Weitere neue Abnahmepunkte in AP2, AP4, AP5, AP6, AP7 und AP10. Das ausgefüllte Beispiel in `docs/arbeitsweise/vorlagen.md` ist nachgezogen |
| Beispieldaten | Genau drei Zeilen geändert: Maße in REQ-010 mit „×“, ein Zeilenumbruch in einer Notiz, die Lage des Knotenpunkts des I2C-Busses (er lag auf der Fläche der Hauptplatine). Weiter 60 Objekte und 110 Verknüpfungen, alle Kennungen unverändert |
| Prüfwerkzeug | Die Schreibfunktion setzt den Text selbst zusammen; der Probefall des Prüfers mit falscher Reihenfolge wird jetzt gemeldet. Neuer Selbsttest mit 24 Fällen (`pnpm test` in `tools/handmodell-check`). Neue Prüfung: Ein Knotenpunkt liegt nicht auf einem Unterkasten; für Kästen ohne gespeicherte Größe rechnet das Werkzeug mit den Maßen aus Versuch 1 |

## 10. Schlussprüfung durch Agent E und Probelauf der Startnachricht

### Agent E: Sind die letzten Änderungen wirklich übernommen?

Agent E (Opus 5.5) hat ohne Vorwissen geprüft, ob die drei letzten Pakete (Abschnitte 7, 8 und 9) vollständig im Repository und im Konzept-Dokument stehen. Geprüfter Stand: Commit 87883fe, Konzept-Dokument Revision 419.

**Urteil:** Alle drei Pakete stehen inhaltlich vollständig und richtig da. Jede Lösung zu den Befunden 1 bis 16, die acht Fragen und die Entscheidungen Nr. 59 bis 71 hat er an den genannten Stellen gefunden. Nirgends steht noch eine alte, widersprechende Regel. Die Kästen der Startanweisungen sind Zeichen für Zeichen gleich mit den Dateien. 172 Verweise der Form „Datei, Abschnitt n“ zeigen auf etwas, das es gibt. Prüfwerkzeug, Selbsttest und Schutz-Tests laufen; seine eigenen Proben bestätigen das Prüfwerkzeug. Nicht neu beurteilt hat er, ob die Lösungen fachlich richtig sind.

Sechs kleine Befunde, alle behoben:

| Ort | Was jetzt stimmt |
| --- | --- |
| Diese Datei, Tabelle „Ablauf“ | D und E stehen als fertig da |
| Diese Datei, Abschnitt 8 | Der Verweis auf Abschnitt 10 hat jetzt ein Ziel |
| Diese Datei, Abschnitt 9, Zeile „Plan“ | Die Aufzählung der Arbeitspakete mit neuen Abnahmepunkten stimmt |
| `docs/STATUS.md` | Stand der Prüfung und Revision des Konzept-Dokuments |
| `docs/design/festlegungen.md`, V14 und V15 | Beide stehen seit der Vorbereitung der Design-Runde auch im Konzept-Dokument; der Vermerk „nur im Repository“ ist weg |
| `01-datenschema.md`, Abschnitt 3 | Beim Ersatz für das Wurzelelement ist klar, dass die Herkunft des Änderungssatzes gemeint ist, nicht das Feld `origin` am Objekt |

Dazu ein Hinweis von E, der übernommen ist: Die Lösungen aus Abschnitt 9 bringen in v0.1a neue Fälle, die man am Bildschirm sieht (Rückfrage beim Entfernen eines Projekts, Einspielen einer Sicherungskopie, abgelehntes Undo mit Grund, „Schritt nicht übernommen“, ersetztes Wurzelelement, Schnittstellen in der Vorschau beim Löschen). Sie stehen jetzt in `docs/design/festlegungen.md` (V27, G12, N3), damit die Design-Runde sie mitgestaltet.

### Probelauf der Startnachricht der leitenden Sitzung

Ein frischer Agent (Opus 5.5) hat die neue Startnachricht für v0.1a trocken durchgespielt, mit einer frischen Kopie des Repositorys und dem Export des Konzept-Dokuments. Er hat nichts gebaut und keine Agenten gestartet.

**Urteil:** Die echte Sitzung kann mit dieser Startnachricht starten. Heute bleibt sie richtig stehen, weil das Designkonzept fehlt; die Zeichen dafür sind eindeutig, und sie sagt dem Nutzer, was als Nächstes kommt. Nach der Design-Runde kommt sie durch den Anfang der Stufe und das erste Arbeitspaket. Der Agent hat dafür einen vollständigen Auftrag für AP1 nur aus dem Repository geschrieben. Dabei fand er 30 Stellen, an denen die Sitzung hätte raten müssen: eine, die aufhält, 16, die Zeit kosten oder in die Irre führen, 13 kleine.

Die Sitzung hat zu jedem Befund eine Lösung festgelegt; ein Agent (Opus 5.5) hat sie eingearbeitet, die Sitzung hat nachgelesen. Die wichtigsten:

| Befund | Lösung | Wo |
| --- | --- | --- |
| Die Design-Sitzung soll ihr Ergebnis in den Hauptzweig zusammenführen, die Regeln erlaubten das Hochladen dorthin aber nur der leitenden Sitzung | In den Hauptzweig laden zwei Sitzungen hoch, jede erst nach dem Ja des Nutzers: die leitende Sitzung nach der Abnahme einer Stufe, die Design-Sitzung nach der Freigabe des Designs. Der Befehl steht in `CLAUDE.md` | `CLAUDE.md`, Abschnitte 4 und 5; Schutzvorrichtung und Skript (nur die Meldungen); `docs/arbeitsweise/README.md`; `docs/design/form-des-ergebnisses.md`; Anleitung für den Nutzer |
| Der Kopf der Regeln für den Manager-Agenten war kein gültiges YAML; der Agent wäre vielleicht nicht geladen worden, und die Manager-Probe wäre verfälscht | Berichtigt; alle fünf Köpfe laden | `.claude/agents/manager.md` |
| AP7 hatte Abnahmepunkte, die den echten Dienst brauchen; den baut erst AP6 Teil b | AP7 wird gegen den Ersatz-Dienst gebaut und zusammengeführt; diese Punkte werden geschlossen, sobald AP6 Teil b da ist, wie bei AP8 bis AP10 | Plan AP7; `docs/arbeitsweise/README.md`, Abschnitt 6 |
| AP12 vermischte Arbeit eines Bau-Agenten mit Schritten der leitenden Sitzung und war in sich ein Kreis | Getrennt: Abnahme-Test, Messung und Prüfliste baut ein Agent; Testversion, Auswertung, Abnahme durch den Nutzer und Übergabe sind Schritte der Leitung am Ende der Stufe | Plan AP12; `docs/arbeitsweise/README.md`, Abschnitt 5 |
| Die Proben am Anfang der Stufe passten nicht zueinander (zwei Wege für dieselbe Datei; eine Probe, die der Manager nach seinen eigenen Regeln verweigert hätte) | Ein Weg je Datei; die Proben K3, K4 und K7 neu gefasst; Fähigkeiten nennt die erste Antwort nach Augenschein, belegt werden sie danach | `docs/arbeitsweise/README.md`, Abschnitt 5 |
| Wer bei GitHub Pull Requests, Etiketten und den Bau einer Testversion auslöst, stand nirgends | Das tut nur die Leitung; der Bau-Agent meldet, wann es fällig ist. Einträge in `CLAUDE.md` und `docs/architecture/` macht ebenfalls die Leitung | `docs/arbeitsweise/README.md`; Plan AP1 |
| Werkzeuge, die AP1 braucht, waren nicht geprüft | ESLint, typescript-eslint, Prettier und das React-Plugin für Vite sind mit Version und Lizenz eingetragen. Dabei gefunden: typescript-eslint nennt TypeScript 7 noch nicht als verträglich; AP1 probiert es aus und bleibt sonst bei der letzten verträglichen Version | `docs/architecture/07-pakete.md` |
| AP6 besteht aus zwei Teilen, hatte aber nur einen Satz Abnahmepunkte | Zwei Aufträge mit eigenen Zweigen, Dateien und Abnahmepunkten | Plan AP6 |
| Für Skizzen gab es keinen erlaubten Zweig, und offen war, wie der Nutzer das Bild sieht | Ein Zweig für die Skizzen der Stufe; das Bild schickt die Leitung in der Sitzung | `docs/arbeitsweise/README.md`; `.claude/agents/sketcher.md` |
| Die Design-Werte sollten nach `packages/ui` umziehen; das hätte die Musterseiten zerbrochen | `docs/design/tokens/` bleibt die Quelle; AP7 erzeugt daraus die Dateien für die Anwendung, ein Test prüft den Gleichstand | Plan AP7 |
| Neue Sitzung mitten in der Stufe: Ein Paket in Prüfung hätte einen Bau-Agenten bekommen | Je nach Stand ein neuer Bau-Agent, Manager oder Prüf-Agent; Benachrichtigungen wieder einschalten | Startnachricht „neue Sitzung mitten in v0.1a“ (Datei und Kasten im Konzept-Dokument) |
| Vorlage für spätere Stufen: Das Konzept-Dokument verwies auf den Kasten für v0.1a, der die Manager-Probe nennt | Vorlage ist die Datei für v0.1b | Konzept-Dokument, Startanweisung Nr. 4 |

Die übrigen Befunde waren klein (Zählungen in Beispielen, Listen angleichen, ein überholter Vorschlag als solcher gekennzeichnet, eine fehlende Abhängigkeit bei AP11). Die Liste aller Lösungen in der Reihenfolge der Befunde liegt bei den Belegen (unten).

**Bewusst so gelassen:** Die Startnachricht nennt einen Ausweg für den Fall, dass `docs/design.md` leer ist, obwohl das Designkonzept im Dokument steht. Diesen Fall hält schon die Prüfung der Voraussetzungen an; der Ausweg greift nie und schadet nicht.

**Nicht prüfbar im Probelauf:** alles, was erst in der echten Sitzung sichtbar wird: ob die Schutzvorrichtungen und die Agenten-Regeln geladen werden, ob ein Manager-Agent selbst Agenten starten kann, und alles bei GitHub (Pull Requests, Etiketten, Läufe). Dafür gibt es die Proben K1 bis K7 am Anfang der Stufe, jede mit einem Ausweichweg.

### Belege

Die Berichte der Prüfer und die Listen der Lösungen liegen unverändert in `docs/pruefung/belege/`. Sie sind Belege, keine Vorgaben: Maßgeblich ist, was in `docs/architecture/`, im Plan und in `docs/arbeitsweise/` steht. Pfade, die mit `/home/user/work/` beginnen, zeigen auf den Rechner der Prüf-Sitzung und existieren nicht mehr; Zeilenangaben beziehen sich auf den jeweils geprüften Stand.

| Datei | Inhalt |
| --- | --- |
| `bericht-logik-pruefung.md` | Bericht von Agent D: 16 Befunde, 8 Fragen (Abschnitt 9) |
| `loesungen-logik-pruefung.md` | Die Lösungen dazu, mit der Berichtigung zum Wurzelelement |
| `bericht-schlusspruefung.md` | Bericht von Agent E (Abschnitt 10) |
| `bericht-probelauf.md` | Bericht des Probelaufs der Startnachricht: 30 Befunde, die Antwort an den Nutzer aus dem ersten Durchgang, ein vollständiger Auftrag für AP1 |
| `loesungen-probelauf.md` | Die Lösungen dazu |
| `../abstimmung-a-b.md` | Die Abstimmung von A und B (Abschnitt „Ablauf“) |

## 11. Abschluss

Die Prüfung ist am 21.12.2026 abgeschlossen. Der Nutzer hat am 21.12.2026 die fünf Entscheidungen zur Logik-Prüfung getroffen und die Sitzung beauftragt, alles Übrige zu lösen, einzutragen und die Sitzung damit abzuschließen. Der Zweig `pruefung` ist in den Hauptzweig zusammengeführt. Das Konzept-Dokument trägt in der Tabelle „Stand“ die Zeile „Prüfung nach Stufe 0“.

Als Nächstes kommt die Design-Runde (`docs/design/start/SO-STARTEST-DU.md`), danach die leitende Sitzung für v0.1a (`docs/arbeitsweise/startnachrichten/SO-STARTEST-DU.md`).

**Nachtrag vom 21.12.2026, nach dem Abschluss:** Der Nutzer hat entschieden, dass das Repository öffentlich sein darf, solange das Vorhaben für Fremde nicht interessant ist (Entscheidung Nr. 72). Dann kosten die Läufe bei GitHub nichts. Vorher geprüft: Im Verlauf des Repositorys steht keine private Adresse und kein Zugang. Eingetragen in `05-teststrategie.md`, Abschnitt 7, Regel 6, `docs/testversionen.md`, Abschnitt 6, und `CLAUDE.md`, Abschnitt 9. Die Sichtbarkeit stellt der Nutzer selbst bei GitHub um.

