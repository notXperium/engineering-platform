# Prüfung nach Stufe 0

Stand: 20.12.2026, spät abends. Diese Datei wird fortgeschrieben, bis die Prüfung abgeschlossen ist.

Nach der Freigabe von Stufe 0 hat der Nutzer eine unabhängige Prüfung verlangt, bevor auf der Architektur gebaut wird. Sie läuft auf dem Zweig `pruefung`. In den Hauptzweig kommt das Ergebnis erst, wenn der Nutzer es gesehen hat.

## Ablauf

| Schritt | Wer | Frage | Stand |
| --- | --- | --- | --- |
| A | Agent, Opus 5.5, hohe Denkstufe | Steht alles Besprochene im Repository? | fertig |
| B | Agent, Opus 5.5, höchste Denkstufe | Sagen Konzept-Dokument und Repository dasselbe? | fertig |
| C | Agent, Opus 5.5, hohe Denkstufe | Klappt die Übergabe an die nächsten Sitzungen? | fertig |
| D | Agent, Fable 5.2, sehr hohe Denkstufe | Gibt es Logikfehler oder Lücken in Dokument und Repository? | steht aus. Seine Meldung bespricht der Nutzer mit der Sitzung, vorher wird nichts geändert |
| E | Agent, Opus 5.5 | Sind die letzten Änderungen wirklich übernommen? | steht aus |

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

## 6. Offen für den Nutzer

| Punkt | Was offen ist |
| --- | --- |
| Frage F2 | Die Antwort „nein, aber schnell geändert, wenn nötig“ ist als „kein Zahlungsmittel hinterlegt“ eingetragen. Der Betrag der Ausgabengrenze ist damit nicht beantwortet. Er wird erst wichtig, wenn ein Zahlungsmittel hinterlegt wird; der Vorschlag bleibt 15 US-Dollar |
| Startanweisung der Design-Sitzung | Sie nennt das Repository nicht. Die Design-Sitzung sähe weder die neun Fragen in `docs/design.md` noch die Festlegungen L36 bis L38. In der Liste „Zustände, die sichtbar sein müssen“ fehlen vier Zustände aus v0.1a: „noch nicht eingeordnet“, fehlerhaftes Feld, Schnittstelle mit weniger als zwei Enden, zusammengefasste Linie mit Zahl. Das gehört zur Vorbereitung der Design-Runde und wird dem Nutzer mit deren Ergebnis vorgelegt |
| Startanweisung der leitenden Sitzung | „Fehlt docs/design.md …“ greift wörtlich nie, weil die Datei als Platzhalter existiert. „Die Abnahmepunkte stehen in docs/STATUS.md“ stimmt nicht; sie stehen in `docs/plan/v0.1a.md`. Das gehört zur Vorbereitung der Entwicklung und wird dem Nutzer mit deren Ergebnis vorgelegt |

Die Startanweisungen im Konzept-Dokument sind Texte des Nutzers. Niemand hat sie geändert.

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

Noch nicht eingetragen, weil es auch die leitende Sitzung betrifft und mit der Vorbereitung der Entwicklung abgestimmt wird: die Vorschläge zum Plan (Voraussetzungen der leitenden Sitzung, Ablage der Design-Werte für AP7, kleine Zoomstufe in AP10) und zur Startanweisung der leitenden Sitzung.
