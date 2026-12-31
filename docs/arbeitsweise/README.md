# Arbeitsweise: Entwicklung mit einer leitenden Sitzung und Agenten

Stand: 21.12.2026. Vom Nutzer freigegeben am 21.12.2026. Die leitende Sitzung darf diese Datei mit Begründung ändern und meldet es dem Nutzer. Geändert am 24.12.2026 nach der Auswertung von v0.1a: Zahl der Bau-Agenten (Abschnitte 7.1, 14.7, W6, „Kurz für den Nutzer“) und der neue Abschnitt 16 mit den Erfahrungen aus v0.1a. Was unter „Kurz für den Nutzer“ nach Zahlen von v0.1a klingt (zwölf Arbeitspakete, sechs Skizzen, die Schätzung für GitHub), beschreibt v0.1a.

Die leitende Sitzung jeder Stufe liest diese Datei ganz. Bau- und Prüf-Agenten lesen sie nicht; ihre Regeln stehen in `.claude/agents/`.

Woher die Angaben stammen, steht in `docs/recherche/arbeitsweise.md`. Kürzel im Text: **(R…)** = dort belegt mit Adresse und Datum, **(E…)** = in der Architektur-Sitzung beobachtet, **(A…)** = hier ausprobiert. „Geschätzt“ und „vermutet“ stehen ausgeschrieben dabei.

---

## Kurz für den Nutzer

**Was geschieht.** Eine Sitzung leitet die Stufe. Sie schreibt selbst keinen Code. Für jedes der zwölf Arbeitspakete startet sie einen Bau-Agenten. Das Arbeitspaket AP6 hat zwei Teile, die getrennt gebaut und gemessen werden; deshalb haben Tabellen 13 Zeilen. Ist ein Bau-Agent fertig, prüft ein zweiter Agent, der den Code nicht geschrieben hat. Danach prüft die leitende Sitzung selbst nach: Sie lässt die Tests noch einmal laufen und liest Stichproben im Code. Erst dann kommt das Paket zum Rest. Vor jedem Zusammenführen laufen die Tests auch auf Mac und Windows.

**Seit deiner Entscheidung vom 24.12.2026 (nach der Auswertung von v0.1a):** Es baut ein Bau-Agent zugleich. Einmal in der nächsten Stufe bauen zur Probe zwei zugleich, sobald eine Sperre dafür sorgt, dass immer nur ein voller Testlauf läuft. Einen Manager-Agenten gibt es nicht, solange er keine eigenen Agenten starten kann. In v0.1a galt noch: bis zu vier Bau-Agenten, und beim Systemgraph ein Manager-Agent als Probe; die Probe fand nicht statt, und der Rechner der Sitzung hat schon zwei und drei Bau-Agenten nicht ohne gescheiterte Testläufe getragen.

**Am Ende der Stufe bekommst du eine Auswertung.** Höchstens zwei Seiten: Wie viele Agenten haben deine Nutzungsgrenze und der Rechner getragen, hat der Manager-Agent etwas gebracht, und was die Sitzung für die nächste Stufe empfiehlt. Die Maßstäbe dafür stehen vorher fest (Abschnitt 14). Du entscheidest.

**Was du tust.** Geschätzt zwei bis drei Stunden, verteilt über die ganze Stufe:

| Wann | Was | Wie lange |
| --- | --- | --- |
| Am Anfang | Sitzung öffnen, eine Datei einfügen, die erste Antwort lesen | 10 Minuten |
| Kurz danach | Den Plan lesen (eine Zeile je Arbeitspaket) und Ja sagen | 5 Minuten |
| In den ersten Tagen | Sechs einfache Skizzen ansehen, eine pro Nachricht, jeweils Ja sagen oder sagen, was anders sein soll | je 2 bis 5 Minuten |
| Nach dem ersten Arbeitspaket | Die Sitzung bietet dir die erste, noch leere Testversion an. Du öffnest sie einmal auf dem Mac. So zeigt sich früh, ob das Öffnen klappt, und nicht erst am Ende | 10 Minuten |
| Wenn GitHub es verlangt | Zahlungsmittel bei GitHub hinterlegen. Die Sitzung sagt Bescheid, bevor es nötig wird | 5 Minuten |
| Vor der Abnahme | Die Auswertung lesen und entscheiden, wie viele Agenten und ob Manager-Agenten in der nächsten Stufe arbeiten | 10 bis 15 Minuten |
| Am Ende | Testversion auf Mac und PC öffnen und die Prüfliste Schritt für Schritt durchgehen | 1 bis 1,5 Stunden |

Dazwischen musst du nichts tun. Gefragt wirst du nur, wenn etwas Verbindliches betroffen oder schwer umkehrbar ist, wenn ein Arbeitspaket nach drei Korrekturrunden noch nicht stimmt, oder wenn es um Geld geht.

**Was du siehst.**

- Eine kurze Übersicht ganz oben in der Datei `docs/STATUS.md`: welches Arbeitspaket fertig ist, welches läuft, was als Nächstes kommt, ob etwas auf dich wartet.
- Eine kurze Nachricht, wenn ein Arbeitspaket fertig ist. Bei Arbeitspaketen mit Oberfläche ist ein Bild der echten Anwendung dabei.
- Bei GitHub eine Liste der Arbeitspakete mit grünem Haken oder rotem Kreuz der automatischen Tests.
- In der Sitzung selbst, welche Agenten gerade arbeiten.

**Wie lange es dauert.** Das lässt sich vorher nicht belegen. Es hängt vor allem an deiner Nutzungsgrenze. Vermutet: eher ein bis drei Wochen als ein Wochenende. Nach den ersten zwei Arbeitspaketen nennt dir die Sitzung eine Hochrechnung aus dem, was sie bis dahin gebraucht hat.

**Unterbrechungen sind eingeplant.** Wird deine Nutzungsgrenze erreicht, bleibt die Arbeit stehen. Verloren geht dabei höchstens, was ein Agent in den letzten 45 Minuten getan hat: Jeder Agent lädt seinen Stand spätestens alle 45 Minuten hoch, und der Stand der Stufe steht in `docs/STATUS.md`. Nach dem Zurücksetzen geht es meist von selbst weiter. Sonst fügst du eine kurze, fertige Nachricht ein.

**Geld.**

- Claude: Es bleibt bei deinem Abo. Die Sitzung nutzt kein Zusatz-Guthaben. Zeigt die Modell-Auswahl beim Modell Fable den Hinweis „Requires usage credits“, wählst du Opus 5.5 und sagst es der Sitzung.
- GitHub: Geschätzt kostet die Rechenzeit für die ganze Stufe 15 bis 30 US-Dollar. 12 US-Dollar je Monat sind frei. Läuft die Stufe über einen Monatswechsel, kann das reichen. Sonst hinterlegst du einmal das Zahlungsmittel, wie du es entschieden hast, und setzt die Ausgabengrenze auf 25 US-Dollar im Monat. Ohne Zahlungsmittel stehen die Tests auf Mac und Windows, bis der neue Monat beginnt.

---

# Für die Sitzungen

## 1. Grundsätze

1. **Die leitende Sitzung schreibt keinen Code.** Sie plant, beauftragt, prüft nach, führt zusammen und spricht mit dem Nutzer.
2. **Der Stand steht in Dateien, nicht im Gespräch.** Das Gespräch wird zusammengefasst, die Sitzung wird unterbrochen, der Rechner der Sitzung kann verschwinden. Was nicht in einer hochgeladenen Datei steht, gilt als nicht geschehen.
3. **Aufschreiben vor Handeln.** Bevor ein Agent startet, vor einem Zusammenführen und sobald eine Frage an den Nutzer offen ist, steht es in `docs/STATUS.md` und ist hochgeladen.
4. **Belege statt Aussagen.** Ein Bericht nennt Befehl, Ausgabe und Commit. Die leitende Sitzung rechnet die wichtigsten Aussagen selbst nach. „Alle Tests bestehen“ ohne Ausgabe zählt nicht (R14).
5. **Wer baut, prüft nicht.** Der Prüf-Agent ist ein anderer Agent mit einem anderen Modell und kennt das Gespräch des Bau-Agenten nicht (R14, R30).
6. **Was nie passieren darf, erzwingt ein Programm.** Importgrenzen, verbotene Abkürzungen, das Hochladen in den Hauptzweig: Dafür gibt es Prüfungen, die scheitern, nicht nur Sätze in einer Anweisung (R14).
7. **Sparsam mit der Nutzungsgrenze.** Nicht mehr Bau-Agenten zugleich, als die Abhängigkeiten erlauben und die Nutzungsgrenze trägt (Abschnitt 7.1), das günstigere Modell, wo es reicht, kurze Antworten der Agenten, keine Warteschleifen.

## 2. Rollen und Besetzung

| Rolle | Wer | Modell | Denkstufe | Was sie tut |
| --- | --- | --- | --- | --- |
| Leitung | die Sitzung selbst | Fable 5.2 | sehr hoch (`xhigh`) | Plan, Aufträge, Nachprüfen, Zusammenführen, Stand, Gespräch mit dem Nutzer |
| Bauen | Agent `builder` | Opus 5.5 | hoch (`high`); `xhigh` für AP3, AP5, AP10 | Ein Arbeitspaket, eigener Zweig, eigenes Arbeitsverzeichnis |
| Managen (Probe bei AP10) | Agent `manager` | Fable 5.2 | hoch (`high`) | Nur bei AP10 in v0.1a: zerlegt das Paket in zwei bis drei Teile, startet je Teil einen Bau-Agenten, prüft die Teile gegen ihren Auftrag und führt sie im Zweig des Pakets zusammen. Schreibt selbst keinen Code der Anwendung. Abschnitt 6, Sonderfall |
| Prüfen | Agent `reviewer` | Fable 5.2 | hoch (`high`) | Prüft gegen Auftrag, Abnahmepunkte und `docs/architecture/`. Ändert nichts |
| Messen | Agent `measurer` | Sonnet 5.5 | mittel (`medium`) | Führt vorhandene Messungen aus, sammelt Rohdaten, vergleicht per Programm mit den Grenzen |
| Skizzieren | Agent `sketcher` | Opus 5.5 | mittel (`medium`) | Einfache Skizze eines Bildschirms nach `docs/design.md` |
| Suchen und Nachschlagen | eingebauter Agent „Explore“ oder ein Agent mit Haiku 5.5 | Haiku 5.5 | – | Wo steht was, welche Dateien nutzen etwas |
| Zusammenführen | die Leitung; Konflikte löst der Bau-Agent des später kommenden Pakets | – | – | Abschnitt 7.5 |

Die Agenten sind als Dateien in `.claude/agents/` festgelegt. Dort stehen Modell und Denkstufe. Die leitende Sitzung kann beides je Aufruf überschreiben (R3). Das ist nötig, weil ein Agent auf einem anderen Modell als die Sitzung die Denkstufe der Sitzung **nicht** erbt, sondern auf „mittel“ liefe (R3, R4).

### Warum so

- **Leitung auf Fable 5.2, `xhigh` statt `max`.** Die Leitung trifft die Entscheidungen, die am teuersten sind, wenn sie falsch sind: Zuschnitt, Urteil über Berichte, Architekturfragen. Dafür lohnt das stärkste Modell. Die Stufe `max` nennt die Dokumentation „prone to overthinking“ und empfiehlt, sie vor breitem Einsatz zu testen; für gewöhnliche Aufgaben koste sie mehr, ohne besser zu sein (R4, R14). Die Leitung macht viele kleine Schritte (Stand schreiben, Läufe abfragen). Dort wäre `max` verschwendet.
- **Bauen auf Opus 5.5.** Die Dokumentation nennt Opus den empfohlenen Ausgangspunkt für Programmierarbeit (R4). Nach Listenpreis kostet Fable 5.2 das Doppelte von Opus 5.5 (8 und 40 gegen 4 und 20 US-Dollar je Million Token, R22). Bauen ist der größte Posten. In der Architektur-Sitzung haben Agenten mit Opus 5.5 die drei Versuche gebaut und gemessen (E3). Die Stufe `high` nennt die Dokumentation für Arbeit, bei der Nachprüfen zählt und Randfälle wahrscheinlich sind (R4). Das trifft hier auf jedes Paket zu, weil der Nutzer Fehler lange nicht selbst bemerkt.
- **Prüfen auf Fable 5.2.** Ein zu Unrecht bestandenes Paket ist der teuerste Fehler im ganzen Ablauf. Prüfen liest viel und schreibt wenig; der Aufpreis für das stärkere Modell ist klein gegen die Kosten des Bauens (geschätzt). Ein anderes Modell als das des Autors macht andere Fehler. Ein eigener Prüfer lässt sich auf Misstrauen einstellen; ein Autor, der sich selbst prüft, lobt seine Arbeit (R30).
- **Messen auf Sonnet 5.5.** Der Vergleich mit den Grenzen steckt im Programm, nicht im Urteil des Agenten.
- **Manager auf Fable 5.2.** Der Nutzer stellt sich die Arbeit vor wie ein Unternehmen: Er ist der Kunde, die leitende Sitzung leitet, darunter verteilen Manager je Bereich die Aufgaben an Mitarbeiter; Manager prüfen, die Leitung nimmt ab. Ein Manager zerlegt, beurteilt Berichte und führt zusammen. Das sind Urteile wie die der Leitung, deshalb dasselbe Modell, eine Denkstufe tiefer. In v0.1a wird die Manager-Ebene an genau einer Stelle erprobt, beim größten Paket, und nach Abschnitt 14 ausgewertet.
- **Wie der Verbrauch im Abo gezählt wird, ist nicht veröffentlicht.** Vermutet: grob nach den Listenpreisen. Belegt ist nur: Jeder Agent stellt eigene Anfragen, die auf dieselbe Grenze zählen (R3, R5).

### Wenn Fable Zusatz-Guthaben verlangt

Je nach Abo kann Fable über Zusatz-Guthaben („usage credits“) abgerechnet werden statt über das Abo. Die Modell-Auswahl zeigt dann „Requires usage credits“ (R4). In der Architektur-Sitzung lief Fable 5.2 und stieß an die Grenze des Abos (E1, E2); vermutet, dass es beim Nutzer im Abo enthalten ist. Gilt das nicht mehr: Leitung und Prüfen laufen mit Opus 5.5 auf `xhigh`, und die Sitzung meldet es dem Nutzer. Kein Agent läuft mit einem Modell, das Geld kostet, ohne dass der Nutzer es freigegeben hat.

### Wenn ein Bau-Agent nicht weiterkommt

| Runde | Was geschieht |
| --- | --- |
| 1 | Derselbe Bau-Agent wird fortgesetzt, mit den Befunden als Liste |
| 2 | Derselbe Bau-Agent, mit dem Beleg des Prüfers (Test, der den Fehler zeigt). Ist das Problem grundsätzlich: stattdessen ein neuer Bau-Agent mit Fable 5.2, `high`, der Auftrag, Bericht und Befunde liest |
| 3 | Wie 2. Bleibt es danach offen: Frage an den Nutzer in einfacher Sprache mit Möglichkeiten und Empfehlung (mehr Zeit und anderer Weg, Umfang des Pakets verkleinern, bekannte Lücke annehmen und vermerken) |

Eine **Runde** ist jede Rückgabe an den Bau-Agenten nach einer nicht bestandenen Schranke: Eingangskontrolle, Prüfung oder Lauf bei GitHub.

## 3. Was die leitende Sitzung selbst tut

Sie darf ändern: `docs/**`, `CLAUDE.md`. Sie ändert nie selbst: `packages/**`, `apps/**`, `tools/**`, `.github/**`. Das ist Sache der Agenten. `.claude/**` ändert sie nur nach Rückfrage beim Nutzer.

Sie führt Befehle aus: Tests und Prüfungen laufen lassen, Zweige holen und zusammenführen, Läufe bei GitHub abfragen. Sie löst keine Konflikte im Code.

Sie hält ihr Gespräch schlank: Von einem Bericht liest sie zuerst Ergebnis, Tabelle der Abnahmepunkte und „Nicht geprüft“. Lange Ausgaben lässt sie in Dateien. Sie wartet nicht in Schleifen: Nach dem Start von Agenten bereitet sie den nächsten Auftrag vor und beendet ihren Zug. Die Meldung eines fertigen Agenten weckt sie von selbst (R3).

## 4. Wo der Stand steht

| Was | Wo | Wer schreibt |
| --- | --- | --- |
| Code, Tests | Zweige bei GitHub | Bau-Agenten |
| Auftrag je Arbeitspaket | `docs/plan/<stufe>/apNN-auftrag.md` im Zweig der Stufe | Leitung |
| Bericht je Arbeitspaket, mit laufendem Stand | `docs/plan/<stufe>/apNN-bericht.md` im Zweig des Arbeitspakets | Bau-Agent |
| Prüfbericht | `docs/plan/<stufe>/apNN-pruefung.md` im Zweig der Stufe | Leitung legt die Antwort des Prüf-Agenten ab |
| Stand der Stufe | `docs/STATUS.md` im Zweig der Stufe | nur die Leitung |
| Verlauf: eine Zeile je Ereignis | `docs/plan/<stufe>/verlauf.md` im Zweig der Stufe | nur die Leitung |
| Teilaufträge und Teilberichte bei einem Manager-Agenten | `docs/plan/<stufe>/apNN-teil-<n>-auftrag.md` und `apNN-teil-<n>-bericht.md`, neben dem Auftrag des Pakets, im Zweig des Arbeitspakets | Manager; Teilbericht: Bau-Agent des Teils |
| Messwerte: eine Zeile je Arbeitspaket | `docs/plan/<stufe>/messwerte.md` im Zweig der Stufe | nur die Leitung |
| Auswertung am Ende der Stufe | `docs/plan/<stufe>/auswertung.md` im Zweig der Stufe | nur die Leitung |
| Regeln für alle | `CLAUDE.md` | Leitung, mit Meldung an den Nutzer |
| Entscheidungen des Nutzers, Stand der Stufen | Konzept-Dokument | Leitung, nur wo die Startanweisung es vorsieht |

Regeln:

- `docs/STATUS.md` beschreibt den Zustand, nicht die Geschichte. Sie bleibt kurz (höchstens rund 150 Zeilen). Der obere Teil bis zur Zeile `<!-- ENDE KURZTEIL -->` ist für den Nutzer geschrieben und wird der Sitzung nach jeder Zusammenfassung des Gesprächs automatisch eingeblendet (Abschnitt 10). Die Form steht in `vorlagen.md`.
- Die Abnahmepunkte stehen in `docs/plan/<stufe>.md` und nur dort. In `docs/STATUS.md` steht ihr Stand je Arbeitspaket als Zahl (erfüllt von gesamt), nicht ihr Wortlaut.
- Zu jedem laufenden Agenten steht in `docs/STATUS.md` seine Kennung. Nach einer Zusammenfassung des Gesprächs lässt sich ein Agent sicher nur noch über die Kennung ansprechen (R3).
- Nur die Leitung lädt in den Zweig der Stufe hoch.

## 5. Ablauf einer Stufe

### Schritt 0: Anfang (mit dem Nutzer, rund 15 Minuten)

1. Konzept-Dokument und Repository lesen, erste Antwort geben, wie die Startanweisung sie verlangt. Was die Sitzung kann (Agenten starten, ins Repository schreiben, Zweige hochladen und zusammenführen), nennt die erste Antwort nach Augenschein, also danach, welche Werkzeuge die Sitzung hat. Belegt wird es mit den Proben in Punkt 5. Weicht eine Probe ab, sagt die Leitung es dem Nutzer gleich.
2. Zweig der Stufe anlegen: `stufe-<stufe>` vom Hauptzweig, hochladen. Die Sitzung arbeitet ab jetzt in diesem Zweig. Sie legt keine eigenen `claude/…`-Zweige an.
3. `docs/STATUS.md` nach der Vorlage neu fassen, `docs/plan/<stufe>/messwerte.md` (Abschnitt 14) und `docs/plan/<stufe>/verlauf.md` nach der Vorlage anlegen. Alle drei direkt in `stufe-<stufe>` hochladen, ohne Pull Request.
4. Designvorgaben prüfen. In `docs/design/STAND.md` muss „abgeschlossen, vom Nutzer freigegeben“ stehen; sonst nicht beginnen und es dem Nutzer sagen. Ist `docs/design.md` leer oder steht dort noch „Noch leer“, obwohl das Konzept-Dokument den Abschnitt „Designkonzept“ hat: das Designkonzept von einem Agenten (Sonnet 5.5, `medium`) dorthin übertragen lassen. In beiden Fällen zehn Werte selbst gegen das Dokument vergleichen. Die benannten Werte liegen, wenn die Design-Sitzung ins Repository geschrieben hat, in `docs/design/tokens/`, die Musterseiten in `docs/design/muster/`.
5. **Fähigkeiten prüfen.** Ergebnis in `docs/STATUS.md`. Für jede Zeile gibt es einen Ausweichweg; keine hält die Arbeit auf.

| Nr. | Frage | Probe | Wenn nein |
| --- | --- | --- | --- |
| K1 | Sind die fünf Agenten aus `.claude/agents/` da? | Einen `measurer` mit der Aufgabe starten, `git status` auszugeben. Dazu an den Angaben der Sitzung zum Agenten ablesen, mit welchem Modell und welcher Denkstufe er lief, soweit die Sitzung es zeigt | Modell und Denkstufe bei jedem Aufruf ausdrücklich mitgeben |
| K2 | Startet ein Agent mit eigenem Arbeitsverzeichnis auf dem Stand des Stufen-Zweigs? | Derselbe Agent gibt `git log -1 --oneline` und den Pfad aus. Der Commit muss der des Stufen-Zweigs sein | Das Arbeitsverzeichnis selbst anlegen (Abschnitt 7.4, Ausweichweg) |
| K3 | Lässt sich ein Pull Request anlegen und durch Hochladen zusammenführen? | Eine kleine eigene Änderung (die erste Zeile in `docs/plan/<stufe>/verlauf.md`) läuft als Pull Request `ap/<stufe>/00-start` in den Stufen-Zweig | Ohne Pull Requests arbeiten (Abschnitt 12, W3, Weg B) |
| K4 | Kommen Ergebnisse der Läufe als Ereignis in die Sitzung? | Am Pull Request von AP1 die Benachrichtigung einschalten, sobald dessen Abläufe stehen. Vorher gibt es keine Läufe; bis dahin steht K4 in `docs/STATUS.md` als offen | Läufe mit einem wartenden Befehl im Hintergrund abfragen (Abschnitt 7.6) |
| K5 | Greifen die zwei Schutzvorrichtungen in `.claude/settings.json`? | `git push --dry-run origin main` ausführen: muss blockiert werden. Nach der nächsten Zusammenfassung des Gesprächs muss der Stand eingeblendet erscheinen | Dem Nutzer melden; die Regel gilt dann nur als Anweisung |
| K6 | Ist das Repository vollständig geholt? | `git rev-parse --is-shallow-repository` | `git fetch --unshallow origin` |
| K7 | Kann ein Agent vom Typ `manager` selbst einen Agenten starten? Nötig erst für AP10; die Probe darf bis kurz vor AP10 warten | Einen `manager` mit der Aufgabe starten, einen `builder` zu starten, der nur `git log -1 --oneline` ausgibt und nichts baut, und dessen Antwort samt Kennung zurückzumelden. (Der Manager startet nach seinen Regeln nur Agenten vom Typ `builder`.) | AP10 ohne Manager: Ausweichweg in Abschnitt 6, Sonderfall |

6. Dem Nutzer den Plan zeigen: eine Zeile je Arbeitspaket in einfacher Sprache, dazu was er wann sehen wird. Auf sein Ja warten. Währenddessen den Auftrag für das erste Arbeitspaket schreiben.
7. Die Etiketten `voll` und `regeln` bei GitHub anlegen (Abschnitt 6, „Was bei GitHub nur die Leitung tut“). Geht das mit dem Zugang der Sitzung nicht, bittet die Leitung den Nutzer darum und nennt ihm die Klicks.
8. Bausteine nachlesen: ob Electron nachgezogen wird (`docs/architecture/07-pakete.md`, Hinweis 2), und ob sich an den Werkzeugen von Claude Code etwas geändert hat (Abschnitt 11). Ergebnis in `docs/STATUS.md`.

### Wellen

**Ab v0.1b:** Es baut ein Bau-Agent zugleich; die Pakete laufen nacheinander in der Reihenfolge des Plans der Stufe, dazu einmal die Probe mit zweien (Abschnitt 7.1; `docs/plan/v0.1b.md`, Abschnitt 4). Die Tabelle unten beschreibt die Wellen von v0.1a.

In v0.1a galt: bis zu vier Bau-Agenten zugleich, so viele, wie die Abhängigkeiten erlauben: Welle 1 und 2 je einer, Welle 3 und 4 zwei, Welle 5 vier. Dazu Prüf-, Mess- und Skizzen-Agenten nach Bedarf. Wann die Leitung von selbst zurückfuhr, und die Begründung: Abschnitt 7.1.

| Welle | Bauen | Nebenher | Nutzer |
| --- | --- | --- | --- |
| 1 | AP1 | Skizzen 1 bis 3 anfertigen | Skizzen 1 bis 3. Nach AP1: erste Testversion anbieten (Plan, AP1, Abnahmepunkt 4) |
| 2 | AP2 | Skizzen 4 bis 6; Aufträge für AP3 und AP5 | Skizzen 4 bis 6. Hochrechnung der Dauer |
| 3 | AP3 und AP5 | – | – |
| 4 | AP4 und AP6a, danach AP7, sobald AP6a zusammengeführt und Skizze 1 und 2 bestätigt sind | – | Bild des Fensters nach AP7 |
| 5 | AP6b und AP10 zuerst, AP10 mit Manager-Agent; AP9 und AP8 auf die übrigen Plätze, sobald einer frei ist | – | Bild nach jedem Paket |
| 6 | AP11 | Prüfliste für den Nutzer vorbereiten | – |
| 7 | AP12 | Messungen auf drei Systemen; Abgleich Architektur gegen Code | Testversion und Prüfliste |

Die sechs Skizzen: (1) Fenster mit seinen festen Zonen, (2) Projektliste, Dialog „Projekt anlegen“, Projekteinstellungen, (3) Inspector, (4) Tabelle und Strukturbaum, (5) Systemgraph mit gehobener Linie, Kopfzeile und Knotenpunkt, (6) Suche, Befehlspalette, Kontextmenü. Der Plan verlangt Skizzen ausdrücklich für AP7, AP9 und AP10. Die Skizzen 3 und 6 sind klein und kommen dazu, weil auch Inspector und Befehlspalette neue Flächen sind, die der Nutzer sonst erst am Ende sähe.

**Geändert am 21.12.2026 (Entscheidung Nr. 87 des Nutzers).** Die Design-Runde hat mehr geliefert als erwartet: freigegebene Muster für fast jeden Bildschirm der Stufe. Der Nutzer will Bekanntes nicht doppelt ansehen. Seitdem gilt: Die Leitung zeigt dem Nutzer eine Skizze nur noch, wenn ein Bildschirm etwas enthält, das über die freigegebenen Muster und Regeln in `docs/design.md` hinausgeht, und sagt dazu, was neu ist. Alles andere wird direkt nach den Mustern gebaut. Kleinigkeiten, die das Design offen lässt, entscheidet die Leitung, hält sie in `docs/STATUS.md` fest und meldet sie kurz. Eine Skizze als Vorlage für den Bau darf die Leitung weiter anfertigen lassen, wo sie dem Bau-Agenten hilft; der Nutzer muss sie dann nicht freigeben. Wo dieses Dokument oder ein Plan „Skizze bestätigt“ oder „freigegebene Skizze“ sagt, heißt das seitdem: von der Leitung gegen `docs/design.md` geprüft, und alles Neue darin vom Nutzer bestätigt.

In Welle 5 startet AP10 früh, weil es das größte Paket ist. AP6b zuerst zusammenführen: Daran hängen die Abnahmepunkte von AP8 bis AP10, die einen Neustart verlangen, und die offenen Punkte von AP7, die den echten Dienst brauchen. Die Bau-Agenten des Managers von AP10 zählen auf die vier Plätze. Die Leitung nennt dem Manager, wie viele er zugleich haben darf: anfangs zwei, wenn AP6b läuft; so bleibt ein Platz für AP9 oder AP8.

### Ende der Stufe

1. Der Bau-Teil von AP12 (Abnahmepunkte 1, 2 und 4) ist zusammengeführt, die Zeile von AP12 steht in `messwerte.md`, alle Läufe auf drei Systemen sind grün. Die Punkte 5, 6 und 3 von AP12 sind keine Abnahmepunkte eines Agenten, sondern die Schritte 2 bis 3 hier; die Leitung erfüllt sie in der Reihenfolge 5, 6, 3.
2. Testversion bauen: den Stand des Stufen-Zweigs in den Zweig `testversion` hochladen (Abschnitt 7.7).
3. Dem Nutzer zuerst die Auswertung vorlegen, in einer eigenen Nachricht, nachdem sie gegengeprüft ist (Abschnitt 14). Danach die Testversion und die Prüfliste geben, „Punkt x von y“. Geprüft wird am Beispielprojekt.
4. Nach seiner Abnahme, noch im Stufen-Zweig: In `docs/STATUS.md` die Übergabe schreiben. `docs/plan/<nächste Stufe>.md` anlegen. In `docs/arbeitsweise/README.md` eintragen, was sich an dieser Arbeitsweise bewährt hat und was nicht, und die Entscheidung des Nutzers zur Auswertung (Abschnitt 14.7); dieselbe Entscheidung auch in die Tabelle „Entscheidungen“ des Konzept-Dokuments. Die Startnachricht der nächsten Stufe bereitlegen: Sie liegt in `docs/arbeitsweise/startnachrichten/`. Fehlt die Datei für die nächste Stufe, die der letzten Stufe kopieren und darin nur den Namen der Stufe an allen Stellen ersetzen. Hochladen. Das alles muss vor Schritt 5 geschehen, weil die nächste Sitzung diese Dateien im Hauptzweig erwartet.
5. Die Leitung führt den Stufen-Zweig in den Hauptzweig zusammen (`CLAUDE.md`, Abschnitt 4): `git checkout main`, `git merge --no-ff stufe-<stufe>`, dann hochladen mit `PLATFORM_ALLOW_MAIN_PUSH=1 tools/dev/git-remote.sh push origin main`. Für die Leitung ist das die einzige Stelle, an der sie in den Hauptzweig hochlädt. Außer ihr lädt nur die Design-Sitzung nach der Freigabe des Designs dorthin hoch (`CLAUDE.md`, Abschnitt 4). Ohne die Angabe davor verweigert das Skript; ein gewöhnliches `git push` in den Hauptzweig sperrt die Schutzvorrichtung immer. Vor der Abnahme geschieht das nie.
6. Im Konzept-Dokument die Tabelle „Stand“ ergänzen. Dem Nutzer die Startnachricht der nächsten Stufe als Text zum Kopieren geben, zusammen mit dem Hinweis: neue Sitzung, dieselben Einstellungen wie beim Start dieser Stufe.

## 6. Ablauf eines Arbeitspakets

Zustände in `docs/STATUS.md`: **geplant → im Bau → Eingangskontrolle → in Prüfung → in Korrektur (Runde n) → voller Lauf → zusammengeführt.** Daneben: **wartet auf Nutzer**, **unterbrochen**.

| Nr. | Schritt | Wer | Ergebnis |
| --- | --- | --- | --- |
| 1 | Voraussetzungen prüfen: Vorgänger zusammengeführt, Skizze bestätigt, gemeinsame Schnittstellen stehen (Abschnitt 7.3) | Leitung | – |
| 2 | Auftrag schreiben nach `vorlagen.md`, in den Stufen-Zweig hochladen | Leitung | `apNN-auftrag.md` |
| 3 | `docs/STATUS.md`: „im Bau“, Zweig, Modell. Hochladen. Dann Agent starten und seine Kennung nachtragen | Leitung | – |
| 4 | Bauen. Tests zu den Abnahmepunkten zuerst. Kleine Commits. Hochladen spätestens alle 45 Minuten. Bericht mit laufendem Stand | Bau-Agent | Zweig, `apNN-bericht.md`, Abschlussmeldung (höchstens 15 Zeilen) |
| 5 | **Eingangskontrolle** (Abschnitt 8.2) | Leitung | bestanden, oder zurück an den Bau-Agenten |
| 6 | Pull Request in den Stufen-Zweig anlegen. Der Linux-Lauf startet von selbst | Leitung | Nummer in `docs/STATUS.md` |
| 7 | Prüf-Agent starten, mit Auftrag, Bericht, Zweig und Commit | Leitung, Prüf-Agent | Prüfbericht; die Leitung legt ihn als `apNN-pruefung.md` ab |
| 8 | **Eigene Stichprobe** (Abschnitt 8.3). Urteil: weiter oder Korrektur | Leitung | – |
| 9 | Korrektur: den Bau-Agenten fortsetzen (nicht neu starten). Danach wieder Schritt 5. Den Prüf-Agenten fortsetzen; er prüft nur die Befunde nach, außer die Korrektur war groß | Leitung, Agenten | Runde in `docs/STATUS.md` |
| 10 | **Voller Lauf**: Der Zweig des Pakets enthält den aktuellen Stufen-Zweig. Dann das Etikett `voll` an den Pull Request. Mac, Windows und Linux laufen auf genau dem Stand, der zusammengeführt würde | Leitung | grün, oder zurück an den Bau-Agenten |
| 11 | Zusammenführen: `git merge --no-ff` in den Stufen-Zweig, hochladen. Kurzer Lauf von `pnpm check` und `pnpm test` auf dem Stufen-Zweig | Leitung | Commit in `docs/STATUS.md` |
| 12 | Abschluss: `docs/STATUS.md`, `verlauf.md` und die Zeile des Pakets in `messwerte.md` (Abschnitt 14), kurze Nachricht an den Nutzer. Bei Oberfläche mit Bild | Leitung | – |

Zwischen Schritt 10 und 11 lädt die Leitung nur Dokumente in den Stufen-Zweig hoch, keinen Code. So ist das Geprüfte auch das Zusammengeführte. Pakete gehen einzeln durch die Schritte 10 und 11, nie zwei zugleich.

Was ein Arbeitspaket in `CLAUDE.md`, `docs/architecture/` oder `docs/design.md` nachzutragen hat, nennt der Bau-Agent im Bericht. Die Leitung trägt es ein, außer der Auftrag gibt dem Bau-Agenten die Datei ausdrücklich.

### Was bei GitHub nur die Leitung tut

- Pull Requests anlegen.
- Die Etiketten `voll` und `regeln` setzen.
- Den Bau einer Testversion auslösen, auch für ein einzelnes Arbeitspaket: `tools/dev/git-remote.sh push origin ap/<stufe>/<NN-name>:testversion`.
- Probe-Pull-Requests, die ein Abnahmepunkt verlangt (bei AP1 die Punkte 6 und 8).

Der Bau-Agent löst nichts davon aus. Er meldet, wann es fällig ist, und beschreibt im Bericht, was die Leitung dafür tun muss.

### Wann ein Arbeitspaket fertig ist

Alle sieben Punkte gelten:

1. Jeder Abnahmepunkt hat einen benannten Test. Der Test ist grün.
2. `pnpm check` und `pnpm test` sind auf dem Prüfstand der Leitung sauber, auf genau dem gemeldeten Commit.
3. Der volle Lauf bei GitHub ist auf Linux, Mac und Windows grün, auf dem Stand, der zusammengeführt wird.
4. Der Prüf-Agent hat keinen offenen Befund der Stufe „muss“.
5. Die Leitung hat ihre Stichprobe gemacht.
6. Neue Texte stehen in `packages/texts`.
7. Weicht etwas von `docs/architecture/` ab, ist es dort nachgetragen, begründet und dem Nutzer gemeldet.

**Abnahmepunkte, die erst später prüfbar sind.** Manche Abnahmepunkte brauchen ein Paket, das erst später zusammengeführt wird (etwa bei AP7 bis AP10 den echten Dienst aus AP6 Teil b). Solche Punkte nennt der Plan ausdrücklich. Das Paket wird ohne sie zusammengeführt, wenn alle übrigen Punkte oben gelten; die offenen Punkte stehen in `docs/STATUS.md` als offen. Sobald der Vorgänger zusammengeführt ist, prüft ein Prüf-Agent sie auf dem Zweig der Stufe, und die Leitung schließt sie. Für die Messwerte gilt ein Paket als fertig, wenn es zusammengeführt ist; die später geschlossenen Punkte werden in seiner Zeile in `messwerte.md` nachgetragen.

### Wenn ein Agent mittendrin abbricht

1. In `docs/STATUS.md` „unterbrochen“ eintragen, mit Uhrzeit und Grund.
2. Nachsehen, was da ist: letzter hochgeladener Commit des Zweigs, Abschnitt „Stand“ im Bericht.
3. Den Agenten über seine Kennung fortsetzen, mit dem Satz: weiter; lies zuerst deinen Bericht und `git status`. Ein fortgesetzter Agent behält seinen ganzen Verlauf (R3).
4. Geht das nicht (neue Sitzung, Rechner der Sitzung ersetzt): neuen Bau-Agenten starten. Sein Auftrag ist der alte Auftrag plus ein Absatz „Fortsetzung“: Zweig, letzter Commit, was laut Bericht fertig ist, was als Nächstes kam. Er fängt nie von vorn an, wenn es Commits gibt.
5. Was nicht hochgeladen war, ist nach dem Ersetzen des Rechners verloren (R6, R9). Deshalb die 45 Minuten.

### Sonderfall: ein Arbeitspaket mit Manager-Agent (Probe bei AP10)

In v0.1a läuft genau ein Arbeitspaket so: AP10 Systemgraph, das größte. Die Probe zeigt, ob eine Ebene zwischen Leitung und Bau-Agenten bei großen Paketen hilft. Ausgewertet wird nach Abschnitt 14. Ob und wo in späteren Stufen Manager-Agenten arbeiten, entscheidet der Nutzer nach der Auswertung; die Entscheidung steht dann hier.

**Was gleich bleibt.** Die Schritte 1 bis 3 und 5 bis 12 der Tabelle oben gelten für das ganze Paket wie für jedes andere. Die Leitung schreibt den Auftrag des Pakets (`ap10-auftrag.md`) und startet statt eines Bau-Agenten einen Agenten vom Typ `manager`. Sie nennt ihm: den Auftrag, den Zweig des Pakets (`ap/<stufe>/10-systemgraph`), wie viele Bau-Agenten er zugleich haben darf (Abschnitt 7.1 und Wellen in Abschnitt 5) und die Denkstufe der Bau-Agenten (`xhigh` für AP10, Abschnitt 2). Danach prüft ein unabhängiger Prüf-Agent, nie der Manager, das ganze Paket, und die Leitung prüft nach. Die Prüfung des Managers ersetzt nichts davon.

**Was der Manager tut.** Seine Regeln stehen in `.claude/agents/manager.md`.

1. Er zerlegt das Paket in zwei bis drei Teile mit klaren Grenzen: welche Ordner und Dateien jedem Teil gehören, welche Abnahmepunkte er belegt, welche Schnittstelle zwischen den Teilen zuerst feststeht (Abschnitt 7.3).
2. Er schreibt je Teil einen Auftrag in der Form aus `vorlagen.md` (`docs/plan/<stufe>/ap10-teil-<n>-auftrag.md`), legt ihn im Zweig des Pakets neben dem Auftrag des Pakets ab und lädt hoch.
3. Er startet je Teil einen Agenten vom Typ `builder`, jeden auf einem eigenen Unterzweig vom Zweig des Pakets: `ap/<stufe>/10-systemgraph-teil-<n>`. Nicht `ap/<stufe>/10-systemgraph/teil-<n>`: Neben einem Zweig kann Git keinen Zweig anlegen, der dessen Namen als Ordner benutzt. Die Bau-Agenten der Teile zählen auf die Obergrenze der Sitzung. Der Manager hat nie mehr zugleich, als die Leitung ihm genannt hat.
4. Er prüft jeden Teilbericht gegen den Teilauftrag und rechnet selbst nach: `pnpm check` und `pnpm test` auf dem gemeldeten Commit, die Tabelle der Abnahmepunkte, die Grenzen der Dateien. Korrekturen gehen zurück an den Bau-Agenten des Teils.
5. Er führt die Teile mit `git merge --no-ff` in den Zweig des Pakets zusammen, lässt `pnpm check` und `pnpm test` auf dem zusammengeführten Stand laufen und lädt hoch. Konflikte an einer Nahtstelle löst der Bau-Agent des später kommenden Teils in seinem Unterzweig.
6. Er schreibt den Bericht für das ganze Paket in der üblichen Form (`ap10-bericht.md`), dazu den Abschnitt „Aufteilung“ (`vorlagen.md`, Abschnitt 2.3): wie zerlegt, was an den Nahtstellen schiefging, Verbrauch und Dauer je Teil.
7. Er schreibt selbst keinen Code der Anwendung außer dem, was das Zusammenführen verlangt.

**Wenn der Manager abbricht.** Die Leitung setzt ihn über seine Kennung fort; er setzt seine Bau-Agenten über deren Kennungen fort. Geht das nicht, startet die Leitung einen neuen Manager mit dem Zusatz „Fortsetzung“. Er liest zuerst die Teilaufträge und die Teilberichte in den Unterzweigen und fängt keinen Teil von vorn an, zu dem es Commits gibt. Die Kennungen des Managers und seiner Bau-Agenten stehen in `docs/STATUS.md`; die Leitung trägt die Kennungen der Bau-Agenten nach, sobald der Manager sie meldet.

**Ausweichweg.** Kann der Manager in der Sitzung keine eigenen Agenten starten (Probe K7, oder er meldet es beim Start), zerlegt die Leitung AP10 selbst nach den Punkten 1 bis 6 und startet die Bau-Agenten der Teile selbst, oder sie lässt AP10 von einem einzelnen Bau-Agenten bauen. Zerlegt sie selbst, führt sie die Teile in den Zweig des Pakets zusammen; Konflikte löst der Bau-Agent des Teils. Den gewählten Weg hält sie in `docs/STATUS.md` fest und vermerkt ihn in der Auswertung.

## 7. Gleichzeitigkeit

### 7.1 Wie viele Agenten zugleich

**Ein Bau-Agent zugleich.** Entscheidung des Nutzers vom 24.12.2026 nach der Auswertung von v0.1a (Nr. 90 im Konzept-Dokument; Abschnitt 14.7). Bau-Agenten laufen mit dem Modell aus `.claude/agents/builder.md`. Dazu kommen Prüf-, Mess- und Skizzen-Agenten nach Bedarf: Ein Paket wartet nie auf Prüfung, weil kein Prüfer frei ist.

**Volle Testläufe laufen auf dem Rechner der Sitzung nie zugleich.** Gemeint sind `pnpm test` und `pnpm test:app`. Seit dem ersten Arbeitspaket von v0.1b sorgt dafür eine Sperre (`tools/dev/full-run.ts`): Beide Befehle starten durch sie. Der zweite Lauf wartet bis zu 60 Minuten, sagt, auf wen, und scheitert danach mit „NOT RUN“ (Ausgang 75). Ein Lauf, der in einem vollen Lauf gestartet wird, gehört zu ihm und wartet nicht. Wird ein Lauf durch ein Signal beendet, etwa weil einem Agenten die Zeit ausgeht, endet alles, was er gestartet hat. Volle Läufe werden im Hintergrund und mit genug Zeit gestartet, weil das Warten mitzählt. `pnpm check` und einzelne Testdateien laufen ohne Sperre.

**Das Protokoll der vollen Läufe** liegt in `/tmp/platform-full-runs.jsonl`, eine Zeile JSON je Lauf: `start` (wann aufgerufen), `waitedSeconds`, `ranSeconds`, `name`, `command`, `folder`, `exit`, bei einem Lauf in einem Lauf auch `inside`. Das sind die Wartezeiten und Dauern für `messwerte.md` und für die Probe mit zweien. Die Datei überlebt einen Neustart des Rechners nicht sicher; die Leitung schreibt sie rechtzeitig ab.

**Die Leitung fährt ihre Kontrollen auch, während ein Agent arbeitet.** Die Sperre stellt die Läufe hintereinander, und die Messtests eichen sich außerhalb von GitHub an fester Vergleichsarbeit (`docs/architecture/05-teststrategie.md`, Abschnitt 6). In v0.1a gab es beides nicht; dort scheiterte jede Kontrolle, die die Leitung neben arbeitenden Agenten fuhr. Meldet ein Messtest „This computer is too busy to measure anything“, sagt das nichts über die Anwendung: Der Lauf wird wiederholt, wenn der Rechner ruhiger ist. Wer auf dem Rechner der Sitzung mit den festen Grenzen messen will, setzt `GITHUB_ACTIONS=true` erst hinter der Sperre (`node tools/dev/full-run.ts --shell "GITHUB_ACTIONS=true pnpm test:app"`); vor dem Befehl gesetzt, schaltet die Variable die Sperre ab.

**Die Probe mit zweien.** Einmal in v0.1b bauen zwei unabhängige Arbeitspakete zugleich, sobald die Sperre und die geeichten Messungen zusammengeführt sind. Die Regeln stehen in `docs/plan/v0.1b.md`, Abschnitt 4. Scheitert dabei ein Testlauf an einer Zeitgrenze, endet die Probe, und für den Rest der Stufe baut einer. Über mehr als einen Bau-Agenten entscheidet danach der Nutzer, mit der Auswertung von v0.1b. Die Leitung fährt nicht von selbst hoch.

**Zeichen, die die Leitung in jeder Besetzung notiert,** mit Uhrzeit, in `messwerte.md`. Während der Probe beendet jedes davon die Probe:

1. Die Nutzungsgrenze wurde in dieser Besetzung erreicht.
2. Testläufe dauern mit dieser Besetzung mehr als doppelt so lange wie allein, oder sie scheitern an Zeitgrenzen. „Allein“ heißt: derselbe Lauf auf demselben Commit, während kein Agent arbeitet. Die Leitung misst ihn bei der Eingangskontrolle, sobald ein Lauf auffällig lange dauert, und notiert beide Dauern in `messwerte.md`.
3. Mehr als zwei Pakete warten zugleich auf Prüfung oder Nachprüfung.

Jede Änderung der Besetzung steht mit Grund und Uhrzeit in `docs/STATUS.md`.

**Bis zum Ende von v0.1a galt:** bis zu vier Bau-Agenten zugleich, mit Zurückfahren um einen bei jedem dieser Zeichen und Hochfahren nach einem vollen Durchlauf ohne Zeichen (Entscheidung des Nutzers vom 21.12.2026, Nr. 63). Was daraus wurde, steht in `docs/plan/v0.1a/auswertung.md`: Vier liefen nie zugleich; mit drei und mit zwei scheiterten Testläufe an Zeitgrenzen; die Leitung hielt die Regel zum Zurück- und Hochfahren nicht immer ein. Eine feste Zahl ist leichter einzuhalten als eine Regel, die mitten in der Arbeit ein Urteil verlangt.

Was über die Grenzen bekannt ist, und warum die Regel so aussieht:

1. **Nutzungsgrenze.** In der Architektur-Sitzung liefen anfangs neun Agenten zugleich, danach drei bis vier. 52 Minuten nach Beginn der Sitzung war die Grenze des Fünf-Stunden-Fensters erreicht, und vier Agenten brachen ab (E1). Das Fenster hatte schon vor der Sitzung begonnen; wie viel davon verbraucht war, ist nicht bekannt. Die Zahl taugt deshalb als Warnung, nicht als Maß. Jeder Agent zählt auf dieselbe Grenze (R3, R5). Wie das Abo den Verbrauch je Modell zählt, ist nicht veröffentlicht; vermutet grob nach den Listenpreisen, nach denen Opus 5.5 die Hälfte von Fable 5.2 kostet (Abschnitt 2, R22). Die meisten gleichzeitigen Agenten bauen mit Opus 5.5. Deshalb vier statt zwei, aber mit Zurückfahren bei der ersten Berührung der Grenze (Zeichen 1) statt einer festen kleinen Zahl.
2. **Ein Rechner für alle.** Alle Agenten einer Sitzung teilen sich deren Rechner: rund 4 Prozessorkerne, 16 GB Arbeitsspeicher, 30 GB Platte (R7). Vermutet: Zwei Bau-Agenten, die zugleich Typen prüfen, Tests fahren und die Anwendung starten, lasten ihn aus. Bei vier können Tests langsam werden und an Zeitgrenzen scheitern; das sieht dann aus wie ein Fehler im Code. Deshalb Zeichen 2, und deshalb wird die Dauer der Testläufe je Besetzung gemessen (Abschnitt 14).
3. **Prüfen ist der Engpass.** Jedes Paket braucht Eingangskontrolle, Prüfung, Stichprobe der Leitung und einen eigenen Durchgang durch den vollen Lauf; Pakete gehen einzeln durch den vollen Lauf und das Zusammenführen (Abschnitt 6). Mehr Bau-Agenten erzeugen sonst eine Schlange ungeprüfter Arbeit und größere Konflikte. Deshalb Prüf-Agenten nach Bedarf, und Zeichen 3.
4. **Programmierarbeit lässt sich schlechter aufteilen als Recherche**, weil die Teile voneinander abhängen (R28). Deshalb nur so viele Bau-Agenten, wie die Abhängigkeiten im Plan erlauben, und die Manager-Ebene zuerst als Probe an einem Paket.

Ob vier richtig ist, sollte die Auswertung am Ende von v0.1a nach vorher festgelegten Maßstäben zeigen (Abschnitt 14). Sie hat es gezeigt: Der Rechner der Sitzung (gemessen 4 Kerne, 15 GB) war der Engpass, nicht die Nutzungsgrenze. Die Vermutung in Punkt 2 hat sich bestätigt, schon mit zwei und drei Bau-Agenten.

### 7.2 Was wirklich nebeneinander laufen kann

| Zugleich | Gemeinsam berührt | Regel |
| --- | --- | --- |
| AP3 und AP5 | `packages/testing` (legt AP2 an). Die Form einer Migration baut AP2; AP5 wartet dafür nicht auf AP3 (Befund B3, abgelöst) | In Welle 3 gehören `core/ports` und `packages/testing` AP5, `core/engine` gehört AP3; keiner fasst den Bereich des anderen an |
| AP4 und AP6a | `core` nur lesend | Keine Überschneidung |
| AP4 und AP7 | `packages/texts`, `extension-api` (verschiedene Einstiege) | Texte liegen in einer Datei je Bereich (legt AP1 so an). Jedes Paket fügt eigene Dateien hinzu |
| AP6b, AP8, AP9, AP10 | `packages/ui` (Einstieg), Anmeldung der Oberflächen-Seiten in `modules/*/src/ui`, die Anmelde-Datei in `apps/desktop`, `packages/texts` | Besitz nach Ordnern: `ui/src/inspector/**` AP8, `ui/src/table/**` und `ui/src/tree/**` AP9, `ui/src/graph/**` AP10, `host/**` und der Rest von `apps/desktop/**` AP6b. Die Datei in `apps/desktop`, in der die Oberflächen-Seiten der Module bei `ui` angemeldet werden (legt AP1 an), ist für AP7 bis AP10 eine gemeinsame Datei. In gemeinsamen Dateien fügt jedes Paket nur Zeilen hinzu und formatiert nichts um |

Die Ordnernamen in der letzten Zeile sind ein Vorschlag. Maßgeblich ist, was AP7 anlegt; die Leitung trägt die wirklichen Pfade in die Aufträge ein.

### 7.3 Vertrag zuerst

Teilen sich zwei gleichzeitige Pakete eine Schnittstelle, wird zuerst nur die Schnittstelle gebaut (Typen, keine Logik), geprüft und zusammengeführt. Erst dann starten beide. Der Plan tut das schon mit AP6a (Protokoll vor Oberfläche und Dienst). Dasselbe gilt für AP7: Wie Module ihre Oberflächen-Seiten anmelden, steht, bevor AP8 bis AP10 starten. Wo sich das nicht lohnt, wartet der eine Abnahmepunkt, der die fremde Schnittstelle braucht, auf das Zusammenführen des anderen Pakets (so bei AP5, Punkt 5).

### 7.4 Zweige und Arbeitsverzeichnisse

| Zweig | Zweck | Wer lädt hoch |
| --- | --- | --- |
| `main` | Abgenommene Stufen und das freigegebene Design | die Leitung, einmal je Stufe, nach der Abnahme durch den Nutzer (Abschnitt 5, Ende der Stufe); dazu einmal die Design-Sitzung nach der Freigabe des Designs (`CLAUDE.md`, Abschnitt 4) |
| `stufe-<stufe>`, etwa `stufe-v0.1a` | Sammelt die fertigen Arbeitspakete | nur die Leitung |
| `ap/<stufe>/NN-name`, etwa `ap/v0.1a/03-kern-befehle` | Ein Arbeitspaket | sein Bau-Agent |
| `ap/<stufe>/00-skizzen`, etwa `ap/v0.1a/00-skizzen` | Alle Skizzen einer Stufe. Die Leitung führt ihn in `stufe-<stufe>` zusammen, ohne Pull Request, weil er nur Dokumente enthält | der Skizzen-Agent |
| `testversion` | Löst den Bau einer Testversion aus | nur die Leitung |

- Jeder Bau-Agent arbeitet in einem eigenen Arbeitsverzeichnis (Git-Worktree). Die Agenten-Datei verlangt das (`isolation: worktree`). Die Sitzung blockiert dann Änderungen des Agenten am Hauptverzeichnis (R8).
- **Achtung:** Ohne weitere Einstellung zweigt ein solches Verzeichnis vom Hauptzweig des Repositorys ab, nicht vom Stand der Sitzung (R8). Der Bau-Agent stünde auf einem Stand ohne die bisherigen Arbeitspakete. Deshalb steht in `.claude/settings.json` `worktree.baseRef: "head"`. Die Leitung steht beim Start eines Agenten auf dem aktuellen, hochgeladenen Stufen-Zweig. Probe K2 prüft, dass es greift.
- **Ausweichweg**, wenn K2 scheitert: `git worktree add ../arbeit/apNN -b ap/<stufe>/NN-name origin/stufe-<stufe>`. Der Auftrag nennt dem Agenten den Pfad. Er stellt jedem Befehl `cd <Pfad> &&` voran und nutzt nur vollständige Pfade, weil ein Verzeichniswechsel zwischen zwei Befehlen eines Agenten nicht erhalten bleibt (R3).
- In jedem neuen Arbeitsverzeichnis läuft zuerst `pnpm install`. `.claude/worktrees/` steht in `.gitignore` (R8).
- Die Leitung hat einen eigenen **Prüfstand**: ein Arbeitsverzeichnis ohne Zweig (`git worktree add --detach ../pruefstand`), in dem sie gemeldete Commits auscheckt und prüft.

### 7.5 Zusammenführen und Konflikte

- Konflikte werden im Zweig des Arbeitspakets gelöst, nie im Stufen-Zweig. Der Bau-Agent des Pakets holt den Stufen-Zweig mit `git merge` in seinen Zweig, löst, lässt die Tests laufen, lädt hoch.
- Nie `rebase` auf hochgeladenen Zweigen, nie erzwungenes Hochladen. Das zweite blockiert auch der Auto-Modus von sich aus (R15).
- Ein Lauf bei GitHub startet nicht, solange der Pull Request einen Konflikt hat (R25). Erst lösen, dann Etikett.
- Zusammengeführt wird mit Merge-Commit, ohne Zusammenquetschen der Commits. So bleibt nachvollziehbar, was wann entstand.
- Die Sitzung kann Zweige bei GitHub nicht löschen (R7). Zusammengeführte Zweige bleiben stehen. Der Nutzer kann in den Einstellungen des Repositorys „Automatically delete head branches“ einschalten (R27); nötig ist es nicht.

### 7.6 Die Grenze von zwei Git-Vorgängen

Der Git-Zugang der Sitzung erlaubt je Repository zwei Vorgänge zugleich; ein dritter scheitert mit dem Fehler 429 (E4; in der öffentlichen Dokumentation nicht beschrieben). Lösung: Jeder Vorgang, der mit GitHub spricht, läuft über `tools/dev/git-remote.sh`. Das Skript lässt auf dem ganzen Rechner immer nur einen solchen Vorgang zu und wiederholt nach einem 429 bis zu dreimal mit wachsender Pause. Hier ausprobiert mit fünf gleichzeitigen Uploads und einem nachgestellten 429 (A2). Das Skript liegt von Anfang an im Repository; AP1 hängt nur seinen Test an `pnpm test`. Fehlt es doch, arbeitet bis dahin nur ein Bau-Agent; dann genügt: bei 429 fünf Sekunden warten, einmal wiederholen.

Auf Läufe bei GitHub wartet die Leitung nicht in einer Schleife. Entweder kommt das Ergebnis als Ereignis in die Sitzung (K4), oder ein Befehl im Hintergrund fragt alle 30 Sekunden ab und endet, wenn der Lauf fertig ist. Das Ende des Befehls weckt die Sitzung (R3).

### 7.7 Läufe bei GitHub im Rahmen des Geldes

Entscheidung 53 und `05-teststrategie.md`, Abschnitt 7, gelten. Dieser Vorschlag ändert, **wann** die Läufe starten, nicht wie gründlich auf dem Mac geprüft wird:

| Lauf | Startet | Systeme |
| --- | --- | --- |
| Prüflauf | bei jedem Hochladen in einen Zweig, der einen offenen Pull Request hat | Linux |
| Voller Lauf | wenn die Leitung das Etikett `voll` setzt, und danach bei jedem weiteren Hochladen, solange es gesetzt ist | Linux, Mac, Windows |
| Testversion | wenn die Leitung in den Zweig `testversion` hochlädt | Mac, Windows; davor die Zeitgrenzen (T10) auf allen drei |

- Hochladen ohne offenen Pull Request löst nichts aus. So kosten die Sicherungen alle 45 Minuten nichts.
- Jedes Zusammenführen hat genau einen vollen Lauf hinter sich, auf dem Stand, der zusammengeführt wird. Das erfüllt „Mac bei jedem Zusammenführen“ und spart den zweiten Lauf nach dem Zusammenführen.
- Jeder Auftrag hat eine Zeitgrenze. Ein neuer Lauf bricht den alten desselben Pull Requests ab.
- Draft-Pull-Requests gibt es in privaten Repositorys des kostenlosen Tarifs nicht (R24). Deshalb das Etikett statt „Entwurf“ und „bereit“.
- **Schätzung für v0.1a** (aus den Minutenpreisen in R32 und angenommenen Laufzeiten; gemessen wird ab AP1): Prüflauf rund 0,05 US-Dollar, voller Lauf rund 0,90, Testversion mit Zeitgrenzen rund 1,20. Bei 13 Paketen, im Schnitt 1,3 vollen Läufen und 3 Prüfläufen je Paket und 3 Testversionen: rund 20 US-Dollar, Spanne 15 bis 30.
- Nach jedem Zusammenführen rechnet die Leitung den Verbrauch des Monats aus den Laufzeiten nach (ein Skript aus AP1) und trägt ihn in `docs/STATUS.md` ein. Bei 9 US-Dollar im laufenden Monat meldet sie sich beim Nutzer.

## 8. Qualität

### 8.1 Drei Ebenen

| Ebene | Was | Wann |
| --- | --- | --- |
| **Automatisch** | `pnpm check`: Typen, Stil, Importgrenzen. Dazu verboten und damit ein Fehler: `any`, `@ts-ignore`, `eslint-disable` ohne Begründung, `.skip` und `.only` in Tests, ein Versprechen ohne `await` (fängt das vergessene `await fc.assert`). `pnpm test`: T1 bis T7, T9. Wächter-Tests: Ein absichtlich verbotener Import und eine absichtlich verletzte Eigenschaft müssen scheitern. Schutzliste: Ein Pull Request, der Prüfregeln, Abläufe bei GitHub (`.github/`), `.claude/`, `CLAUDE.md` oder `docs/architecture/` ändert, scheitert, außer er trägt das Etikett `regeln` der Leitung. Läufe auf drei Systemen | im Arbeitsverzeichnis, im Prüflauf, im vollen Lauf |
| **Prüf-Agent** | Architektur gegen `docs/architecture/`. Zu jedem Abnahmepunkt: Gibt es den Test, prüft er das Verlangte? Drei bis fünf Gegenproben. Fehler, die Tests nicht zeigen. Aussagen des Berichts am Code | einmal je Arbeitspaket, danach nur die Befunde |
| **Leitung** | Eingangskontrolle und eigene Stichprobe | je Arbeitspaket |
| **Nutzer** | Skizze vor dem Bau; Prüfliste am Ende | wie im Plan |

Die Verbote der ersten Zeile, die Schutzliste und das Skript für den Verbrauch baut AP1 (`docs/plan/v0.1a.md`, AP1).

### 8.2 Eingangskontrolle der Leitung

Rund fünf Minuten, ohne Urteil, nur Tatsachen. Besteht ein Punkt nicht, geht das Paket zurück.

1. Zweig holen, den gemeldeten Commit im Prüfstand auschecken.
2. `pnpm install --frozen-lockfile`, `pnpm check`, `pnpm test` selbst ausführen. Ergebnis mit dem Bericht vergleichen.
3. `git diff --stat` gegen den Stufen-Zweig: Liegt alles im erlaubten Bereich des Auftrags? Ist eine Datei der Schutzliste berührt?
4. Wurden bestehende Tests geändert oder gelöscht? (`git diff --diff-filter=MD --stat -- '*.test.ts'`). Wenn ja: Steht im Bericht, warum?
5. Ist der Bericht vollständig: Tabelle der Abnahmepunkte, Ausgaben, „Nicht geprüft“?

### 8.3 Eigene Stichprobe der Leitung

Rund 15 Minuten, nach dem Prüfbericht.

1. Jeden Befund der Stufe „muss“ an der genannten Stelle nachlesen. Auch Prüfer irren.
2. Zwei Abnahmepunkte auswählen, die der Prüf-Agent **nicht** mit einer Gegenprobe belegt hat. Deren Tests selbst lesen: Würden sie scheitern, wenn das Verhalten fehlte?
3. Die öffentlichen Einstiege der berührten Pakete gegen `docs/architecture/` lesen.
4. Eine Zahl aus dem Bericht in den Rohdaten nachschlagen.
5. Den Zustand der Läufe bei GitHub über die Schnittstelle abfragen, nicht aus dem Bericht übernehmen.

Befunde der Stufe „sollte“ entscheidet die Leitung. Sie lässt nicht jeden beheben: Ein Prüfer, der Fehler suchen soll, findet immer etwas; wer alles behebt, bekommt überflüssige Schichten und Tests für Fälle, die nicht vorkommen (R14).

### 8.4 Gegenproben: Bedeuten die Tests etwas?

Der Prüf-Agent baut für die drei bis fünf wichtigsten Abnahmepunkte absichtlich einen Fehler in den Code ein und lässt die Tests laufen. Bleiben sie grün, prüfen sie nichts. Das ist ein Befund der Stufe „muss“. Die Architektur-Sitzung hat ihr Prüfwerkzeug genauso belegt: neun absichtlich eingebaute Fehler, alle erkannt (E5).

Dazu kommen aus `05-teststrategie.md`: das Beispielprojekt als Maßstab, bytegleiches Lesen und Schreiben, und der Abnahme-Ablauf an der gebauten Anwendung. Agenten prüfen von sich aus eher mit Einzeltests als an der laufenden Anwendung, tun es aber zuverlässig, wenn man es verlangt (R29). Deshalb verlangt der Auftrag für jedes Paket mit Oberfläche den Start der gebauten Anwendung und Bildschirmfotos.

### 8.5 Wenn die Architektur nicht passt

`CLAUDE.md`, Abschnitt 3, gilt. Im Ablauf heißt das: Der Bau-Agent hält an und beschreibt, was nicht passt. Die Leitung entscheidet:

- Leicht umkehrbar und nichts Verbindliches betroffen: `docs/architecture/` im Stufen-Zweig ändern, in `docs/STATUS.md` festhalten, dem Nutzer kurz melden, Auftrag ergänzen, Agent fortsetzen.
- Verbindlich oder schwer umkehrbar (etwa Dateiformat, Importgrenzen, eine Entscheidung der Tabelle): vorher den Nutzer fragen, mit Möglichkeiten und Empfehlung. Das Paket wartet; andere laufen weiter.

## 9. Der Nutzer

`CLAUDE.md`, Abschnitt 8, gilt: Deutsch, einfache Sprache, ein Thema pro Nachricht, „Punkt x von y“ bei Listen.

| Anlass | Was der Nutzer bekommt | Was er tun muss |
| --- | --- | --- |
| Start | Erste Antwort mit vier Dingen: Dokument gelesen, Modell, Fähigkeiten, Voraussetzungen | lesen |
| Plan | Eine Zeile je Arbeitspaket, dazu wann er was sieht | Ja sagen |
| Skizze, nur wenn ein Bildschirm etwas Neues gegenüber den freigegebenen Mustern enthält (Entscheidung Nr. 87) | Ein Bild, zwei bis drei Sätze, was neu ist, höchstens drei Fragen. Das Bild schickt die Leitung in der Sitzung als Datei; geht das nicht, nennt sie die Adresse der Datei bei GitHub im Zweig der Stufe | Ja sagen oder sagen, was anders sein soll |
| Arbeitspaket fertig | Drei bis sechs Zeilen: was fertig ist, was läuft, was als Nächstes kommt. Letzter Satz immer: „Du musst nichts tun.“ oder die eine Frage | nichts |
| Unterbrechung | Höchstens fünf Zeilen, wenn es weitergeht: was unterbrochen war, ob etwas verloren ging, woran jetzt gearbeitet wird | nichts |
| Geld bei GitHub | Meldung bei 9 US-Dollar im Monat, mit den Schritten aus `docs/testversionen.md` | Zahlungsmittel hinterlegen oder warten |
| Frage | Ein Thema, Möglichkeiten A, B, C mit Folgen, Empfehlung | wählen |
| Vor der Abnahme | Die Auswertung der Arbeitsweise, höchstens zwei Seiten, gegengeprüft (Abschnitt 14) | lesen und entscheiden |
| Ende | Testversion, Prüfliste „Punkt x von y“ | prüfen, dann Ja |

Die Übersicht für den Nutzer ist der obere Teil von `docs/STATUS.md`. Die Leitung nennt ihm einmal die Adresse der Datei im Stufen-Zweig bei GitHub. Wünscht er eine eigene Seite, zeigt sie ihm denselben Inhalt als Seite.

Die Leitung fragt nur, wenn etwas Verbindliches betroffen oder etwas schwer umkehrbar ist, nach drei Korrekturrunden, und bevor Geld ausgegeben würde. Während eine Frage offen ist, arbeitet sie an allem weiter, was nicht davon abhängt. Hängt alles davon ab: Frage stellen, `docs/STATUS.md` hochladen, Zug beenden.

## 10. Unterbrechungen

| Was | Was geschieht von selbst | Was die Leitung tut |
| --- | --- | --- |
| **Nutzungsgrenze erreicht** | Laufende Agenten enden mit einem Fehler; die Sitzung erfährt ihre letzte Ausgabe (R3). In der Architektur-Sitzung ging es eine Minute nach dem Zurücksetzen mit einer Standardnachricht weiter (E2). Belegt ist das selbsttätige Fortsetzen für Sitzungen im Terminal, höchstens dreimal hintereinander, und für den Bereich „Code“ der Desktop-App: Dort zeigt eine Karte das Häkchen „Auto-continue when limits reset“; ist es gesetzt, wiederholt die App den unterbrochenen Zug nach dem Zurücksetzen (R11). Ob das auch für eine Cloud-Sitzung gilt und ob die App dafür offen bleiben muss, sagt die Dokumentation nicht ausdrücklich | `docs/STATUS.md` lesen. Für jedes Paket „im Bau“ oder „in Prüfung“: Abschnitt 6, „Wenn ein Agent mittendrin abbricht“. Danach mit einem Bau-Agenten weniger arbeiten, bis ein Paket ohne die Zeichen aus Abschnitt 7.1 durchgelaufen ist. Die Unterbrechung mit verlorener Zeit in `messwerte.md` eintragen |
| **Gespräch zusammengefasst** | `CLAUDE.md` wird neu von der Platte geladen. Laufende Agenten laufen weiter (R12). Eine Vorrichtung in `.claude/settings.json` blendet den oberen Teil von `docs/STATUS.md` ein (R19) | `docs/STATUS.md` ganz lesen. Im Abschnitt „Unterbrechungen“ einen Strich machen. Nach dem dritten Strich: am nächsten ruhigen Punkt einen Wechsel der Sitzung vorschlagen |
| **Rechner der Sitzung ersetzt** (nach längerer Ruhe) | Der Gesprächsverlauf bleibt. Das Repository wird neu geholt. Laufende Befehle und Agenten sind beendet. Nicht Hochgeladenes ist weg (R6) | `git fetch`, Zweig der Stufe auschecken, `docs/STATUS.md` lesen, Arbeitsverzeichnisse neu anlegen, Agenten neu beauftragen |
| **Neue Sitzung mitten in der Stufe** | Nichts. Die neue Sitzung kennt die Agenten der alten nicht | Nur an einem ruhigen Punkt wechseln: kein Agent läuft, alles Fertige ist zusammengeführt, `docs/STATUS.md` ist hochgeladen. Der Nutzer fügt die Startnachricht für eine neue Sitzung mitten in der Stufe ein. Die neue Sitzung wiederholt die Proben K1, K2, K5 und K6 und schaltet die Benachrichtigung für offene Pull Requests neu ein (K4) |

Die Sitzung arbeitet weiter, wenn der Nutzer das Fenster schließt (R21).

## 11. Werkzeuge von Claude Code

Stand der Dokumentation: 20.12.2026, einzelne Stellen am 21.12.2026 nachgelesen. Die Werkzeuge ändern sich schnell. Vor jeder Stufe einmal nachlesen.

| Werkzeug | Was es ist | Hier | Grund |
| --- | --- | --- | --- |
| Agenten (Subagents) mit eigenen Dateien in `.claude/agents/` | Helfer in derselben Sitzung, eigener Verlauf, melden ein Ergebnis zurück. Modell, Denkstufe und Werkzeuge je Datei (R3) | **Ja, das Kernwerkzeug** | In der Architektur-Sitzung auf diesem Konto bewährt (E3). In Cloud-Sitzungen werden die Dateien aus dem Repository geladen (R6) |
| Verschachtelte Agenten | Ein Agent startet selbst Agenten. Die Dokumentation nennt Verschachtelung bis drei Ebenen (R3). Ob ein Agent im Hintergrund dafür das Werkzeug hat, ist nicht belegt: R3 zählt die Werkzeuge, die er behält, ohne das Werkzeug zum Starten von Agenten | **Probe** bei AP10 mit dem Manager-Agenten; vorher Probe K7 | Abschnitt 6, Sonderfall, mit Ausweichweg |
| Agenten im Hintergrund | Voreinstellung: Ein gestarteter Agent läuft, die Sitzung bleibt frei (R3) | **Ja** | Die Leitung bereitet währenddessen vor |
| Eigene Arbeitsverzeichnisse (Worktrees) | Eigene Kopie der Dateien je Agent, mit Schutz des Hauptverzeichnisses (R8) | **Ja**, mit `worktree.baseRef: "head"` | Abschnitt 7.4 |
| Dynamische Workflows | Ein Skript startet viele Agenten und prüft ihre Ergebnisse gegeneinander. Für Aufgaben über viele gleichartige Teile. Keine Rückfrage während des Laufs. Bis 16 Agenten zugleich (R2) | **Einmal**: in AP12 für den Abgleich „entspricht `docs/architecture/` dem Code“, Größe „small“. Sonst nein | Ein Arbeitspaket ist kein Lauf über viele gleiche Teile. Es braucht Rückfragen, lange Läufe und die Schranken aus Abschnitt 6. In einer Cloud-Sitzung pausiert ein Workflow an der Nutzungsgrenze nicht, seine Agenten scheitern (R2) |
| Ultracode | Einstellung der Sitzung: Claude plant für jede größere Aufgabe von sich aus einen Workflow. Verbraucht mehr, erreicht die Grenze früher. Die Warnung vor großen Läufen und die Obergrenze gleichzeitiger Agenten entfallen. Auch das bloße Wort in einer getippten Nachricht löst für diese Nachricht einen Workflow aus (R2) | **Nein** | Die Aufteilung steht hier als Plan mit Schranken fest. Ultracode legte eine zweite, ungesteuerte Aufteilung darüber, bei einem Konto, das die Grenze schon erreicht hat (E1). Die Startnachrichten enthalten das Wort deshalb nicht |
| Agent-Teams | Mehrere Sitzungen mit Leiter, Aufgabenliste und Nachrichten. Experimentell, abgeschaltet. Keine eigenen Arbeitsverzeichnisse. Rund siebenmal so viele Token im Planmodus (R5, R10) | **Nein** | Experimentell, teuer, bekannte Schwächen beim Fortsetzen |
| Projekte (Projects) | Ein Gespräch, in dem Claude für jede Aufgabe eine eigene Cloud-Sitzung („Thread“) startet. Übersicht, was auf den Nutzer wartet. Öffentliche Beta, wird schrittweise freigeschaltet (R9) | **Jetzt nicht**, für später prüfen | Abschnitt 12, W1 |
| Cloud-Sitzung | Sitzung auf einem Rechner von Anthropic, läuft ohne den Rechner des Nutzers weiter (R6) | **Ja**, die leitende Sitzung ist eine | Der Nutzer hat keine Entwicklungsumgebung |
| Pull Requests mit Ereignissen | Die Sitzung kann einen Pull Request beobachten; Ergebnisse der Läufe kommen als Ereignis (R6) | **Ja**, mit Ausweichweg | Abschnitt 12, W3 |
| `/code-review` | Eingebaute Prüfung auf Fehler in einer Änderung, zählt auf das Abo (R17) | **Freiwillig** als zweiter Blick bei AP3, AP5, AP10 | Sucht allgemein nach Fehlern, nicht gegen unsere Architektur. Ersetzt den Prüf-Agenten nicht |
| Ultrareview (`/code-review ultra`) | Tiefe Prüfung mit vielen Agenten in der Cloud. Drei Läufe einmalig frei, danach 5 bis 25 US-Dollar je Lauf über Zusatz-Guthaben (R17) | **Nur mit Ja des Nutzers** | Kostet nach den drei freien Läufen Geld |
| Geplante Aufgaben in der Cloud | Starten Sitzungen nach Zeitplan oder bei Ereignissen. Forschungsvorschau (R18) | **Nein** | Kein wiederkehrender Bedarf. Jeder Lauf ist eine volle Sitzung |
| Vorrichtungen (Hooks) | Befehle, die die Sitzung an festen Stellen selbst ausführt (R19) | **Zwei kleine** | Stand nach Zusammenfassung einblenden; Hochladen in den Hauptzweig sperren |
| Auto-Modus | Ein Prüfer entscheidet statt Rückfragen. Sperrt von sich aus unter anderem erzwungenes Hochladen, das Abschalten von Prüfungen und das Zusammenführen eines Pull Requests, den kein Mensch freigegeben hat (R15) | **Ja** | Sonst bliebe die Sitzung bei jeder Rückfrage stehen. Folge für das Zusammenführen: Abschnitt 12, W3 |
| Rechner des Nutzers anbinden | Eine Cloud-Sitzung kann über die Desktop-App Befehle auf dem Mac des Nutzers ausführen (R6) | **Jetzt nicht** | Abschnitt 12, W7 |

## 12. Wahlmöglichkeiten

Was der Nutzer davon entschieden hat, steht in der Tabelle „Entscheidungen“ des Konzept-Dokuments. Unter jeder Wahlmöglichkeit steht das Ergebnis.

### W1 Eine lange leitende Sitzung, je Welle eine neue, oder ein „Projekt“

| | Dafür | Dagegen |
| --- | --- | --- |
| **A: Eine Sitzung je Stufe**, Wechsel nur bei Bedarf an einem ruhigen Punkt | Kein Aufwand für den Nutzer. Laufende Agenten lassen sich fortsetzen. In der Architektur-Sitzung hat es mit mehreren Zusammenfassungen funktioniert, weil der Stand in einer Datei stand (E6) | Das Gespräch wird mehrmals zusammengefasst. Einzelheiten können dabei verloren gehen |
| B: Je Welle eine neue Sitzung | Jede Sitzung beginnt frisch und allein aus den Dateien. Die Übergabe wird sieben Mal geprobt | Der Nutzer muss sieben Mal eine Sitzung öffnen. Agenten lassen sich über den Wechsel nicht fortsetzen |
| C: Ein „Projekt“ mit Threads | Jeder Thread hat einen eigenen Rechner. Eine Übersicht zeigt, was auf den Nutzer wartet. Threads setzen nach dem Zurücksetzen der Nutzungsgrenze von selbst fort (R9) | Öffentliche Beta, nicht für jedes Konto freigeschaltet. Threads lesen die Einstellungen und Vorrichtungen des Repositorys nicht. „You reach your usage limits sooner with a project than with a single session“ (R9). Auf diesem Konto nicht erprobt |

**Empfehlung: A.** Zum Wechsel: Die Leitung schlägt ihn vor, wenn ihr Gespräch seit dem letzten Wechsel dreimal zusammengefasst wurde, und nur an einem ruhigen Punkt. C nach v0.1a neu ansehen.

**Entschieden am 21.12.2026:** A, mit der Arbeitsweise übernommen.

### W2 Workflows und Ultracode, oder einzeln gestartete Agenten

**Empfehlung: einzeln gestartete Agenten.** Begründung in Abschnitt 11. Ein Workflow hält den Ablauf als Skript fest und entlastet das Gespräch der Leitung. Dafür kann er während des Laufs nichts fragen, startet einen stockenden Agenten von vorn (R2) und bricht in einer Cloud-Sitzung an der Nutzungsgrenze ab. Für einen Bau-Agenten, der Stunden an einem Zweig arbeitet, ist das der falsche Rahmen.

**Entschieden am 21.12.2026:** einzeln gestartete Agenten. Der Modus Ultracode bleibt aus.

### W3 Direkt zusammenführen oder Pull Requests mit automatischer Prüfung

| | Dafür | Dagegen |
| --- | --- | --- |
| **A: Pull Request je Arbeitspaket**, Läufe am Pull Request, zusammengeführt durch die Leitung per `git merge` und Hochladen | Läufe starten erst, wenn ein Paket zur Prüfung ansteht; Sicherungen kosten nichts. Der Lauf prüft den Stand nach dem Zusammenführen (R25). Der Nutzer sieht bei GitHub je Paket Haken oder Kreuz. Ergebnisse können als Ereignis kommen | Auf diesem Konto nicht erprobt (K3). Kein erzwungener Schutz: Geschützte Zweige gibt es im kostenlosen Tarif für private Repositorys nicht (R23). Dass die Leitung nur bei grünem Lauf zusammenführt, ist Disziplin |
| B: Ohne Pull Requests, Läufe bei jedem Hochladen in `ap/**` | So steht es heute in `05-teststrategie.md`. Erprobter Weg | Jede Sicherung löst einen Lauf aus (geschätzt 0,05 US-Dollar), außer der Agent schreibt `[skip ci]` in die Commit-Nachricht (R26). Kein Überblick bei GitHub |

**Empfehlung: A**, mit B als Ausweichweg, falls K3 scheitert.

**Entschieden am 21.12.2026:** A, mit B als Ausweichweg.

Warum die Leitung per `git merge` und Hochladen zusammenführt und nicht über den Knopf des Pull Requests: Im Auto-Modus ist „Merging a pull request no human has approved“ von sich aus gesperrt, das Hochladen in einen Zweig des eigenen Repositorys dagegen erlaubt (R15). GitHub zeigt den Pull Request danach als zusammengeführt. Ob der Prüfer des Auto-Modus das Hochladen eines Merge-Commits anders bewertet, ist nicht belegt; K3 zeigt es.

### W4 Mac und Windows vor oder nach dem Zusammenführen

**Empfehlung: davor, einmal, auf dem Stand, der zusammengeführt wird** (Abschnitt 7.7). Heute steht in `05-teststrategie.md`: beim Zusammenführen, zusätzlich vorher bei allem, was sich auf dem Mac anders verhält. Das trifft ab AP5 fast jedes Paket und hieße zwei Läufe. Ein Lauf davor hält den Stufen-Zweig grün; die anderen Pakete bauen nie auf einem kaputten Stand auf.

**Entschieden am 21.12.2026:** davor, mit der Arbeitsweise übernommen.

### W5 Denkstufe der Leitung

**Empfehlung: `xhigh`.** Der Nutzer hatte „höchste Denkstufe“ geplant. Begründung in Abschnitt 2.

**Entschieden am 21.12.2026:** Fable 5.2 mit `xhigh`.

### W6 Zahl der gleichzeitigen Agenten

Empfehlung der Vorbereitung war: zwei Bau-Agenten und ein weiterer.

**Entschieden am 21.12.2026, anders als empfohlen:** bis zu vier Bau-Agenten mit Opus 5.5, so viele, wie die Abhängigkeiten erlauben, dazu Prüf-, Mess- und Skizzen-Agenten nach Bedarf; von selbst zurückfahren nach Abschnitt 7.1. Dazu die Manager-Ebene als Probe bei AP10 (Abschnitt 6, Sonderfall). Nach v0.1a wird mit Zahlen entschieden (Abschnitt 14).

**Entschieden am 24.12.2026, nach der Auswertung von v0.1a:** ein Bau-Agent zugleich, dazu eine Probe mit zweien; kein Manager-Agent, solange ein Manager keine Agenten starten kann (Abschnitte 7.1 und 14.7; Nr. 90 im Konzept-Dokument).

### W7 Mac-Tests bei GitHub oder auf dem Mac des Nutzers

Eine Cloud-Sitzung kann über die Desktop-App Befehle auf dem Mac des Nutzers ausführen (R6). Das spart die Minuten des Mac bei GitHub und misst auf echter Grafikhardware.

Dagegen: Claude führt dann Befehle auf dem persönlichen Rechner aus und erreicht Dateien außerhalb des freigegebenen Ordners; im Auto-Modus ohne Rückfrage (R6). Der Mac muss eingeschaltet sein. Entwicklerwerkzeuge müssten dort installiert werden. Die Rechner von GitHub sind jedes Mal frisch und für alle Läufe gleich.

**Empfehlung: bei GitHub bleiben.** Als Möglichkeit merken, falls der Freibetrag verbraucht ist und kein Zahlungsmittel hinterlegt werden soll, oder für eine einmalige Messung des Graphen auf dem echten Mac.

**Entschieden am 21.12.2026:** bei GitHub bleiben, mit der Arbeitsweise übernommen. Die andere Möglichkeit bleibt für später gemerkt.

### W8 Hauptzweig am Ende der Stufe

Seit der Übergabe-Prüfung steht in `CLAUDE.md`: Nach der Abnahme führt die leitende Sitzung den Stufen-Zweig in den Hauptzweig zusammen. So lief es auch am Ende von Stufe 0 (E9). **Empfehlung:** dabei bleiben, mit einer Sicherung gegen Versehen. Ein gewöhnliches `git push` in den Hauptzweig ist für alle gesperrt; nur das Skript `tools/dev/git-remote.sh` lädt dorthin hoch, und nur mit einer ausdrücklichen Angabe. Sie setzen nur die Leitung nach der Abnahme und die Design-Sitzung nach der Freigabe des Designs (`CLAUDE.md`, Abschnitt 4). Geschützte Zweige bei GitHub gibt es im kostenlosen Tarif für private Repositorys nicht (R23); deshalb sitzt die Sicherung in der Sitzung.

**Entschieden am 21.12.2026:** dabei bleiben, mit der Sicherung, mit der Arbeitsweise übernommen.

## 13. Risiken

| Nr. | Risiko | Woran man es merkt | Was dagegen getan wird |
| --- | --- | --- | --- |
| 1 | Nutzungsgrenze wird mitten in der Arbeit erreicht | Agenten enden mit Fehler | Ein Bau-Agent zugleich (Abschnitt 7.1; in v0.1a: höchstens vier, von selbst zurückfahren). Hochladen alle 45 Minuten. Fortsetzen über die Kennung. Abschnitt 10 |
| 2 | Nicht Hochgeladenes geht verloren | Zweig bei GitHub älter als der Bericht behauptet | 45-Minuten-Regel im Auftrag. Eingangskontrolle arbeitet nur mit Hochgeladenem |
| 3 | Zusammenfassung des Gesprächs verliert Regeln oder Stand | Die Leitung fragt nach etwas, das in `docs/STATUS.md` steht | Stand in Dateien. `CLAUDE.md` wird neu geladen. Einblenden des Stands |
| 4 | Ein Agent berichtet Falsches | Bericht und Nachlauf stimmen nicht überein | Belege im Bericht. Eingangskontrolle. Prüf-Agent prüft Aussagen. Stichprobe der Leitung. In der Architektur-Sitzung fiel eine falsche Angabe und ein unwirksamer Vorschlag nur so auf (E7) |
| 5 | Prüfregeln werden gelockert, damit etwas grün wird | Änderung an einer Datei der Schutzliste | Schutzliste im Lauf. Verbote in `pnpm check`. Auto-Modus sperrt das Abschalten von Prüfungen (R15) |
| 6 | Tests prüfen nichts | Gegenprobe bleibt grün | Gegenproben. Wächter-Tests. `await` erzwungen |
| 7 | Konflikte in gemeinsamen Dateien | Pull Request meldet Konflikt | Besitz nach Ordnern. Vertrag zuerst. Texte in einer Datei je Bereich. Der Bau-Agent löst im eigenen Zweig |
| 8 | Freibetrag bei GitHub verbraucht, kein Zahlungsmittel | Läufe starten nicht mehr | Verbrauch je Zusammenführen nachrechnen. Meldung bei 9 US-Dollar. Bis zum Monatswechsel: weiterbauen, Pakete bis „in Prüfung“ bringen, volle Läufe sammeln |
| 9 | Git-Vorgänge scheitern mit 429 | Fehlermeldung beim Hochladen | `tools/dev/git-remote.sh` |
| 10 | Der Stufen-Zweig ist kaputt, alle bauen darauf | Tests auf dem Stufen-Zweig rot | Voller Lauf vor dem Zusammenführen. Einzeln zusammenführen. Kurzer Lauf danach |
| 11 | Tests schwanken, vor allem Zeitmessungen | Derselbe Commit ist einmal grün, einmal rot | Zeitgrenzen als eigener Lauf vor der Testversion, nicht in jedem Prüflauf. Ein schwankender Test wird behoben oder mit Begründung in `docs/STATUS.md` geführt, nie abgeschaltet |
| 12 | Der Prüf-Agent findet immer etwas; das Paket wird nie fertig | Dritte Runde mit lauter „sollte“ | Nur „muss“ hält auf. „Sollte“ entscheidet die Leitung. Stil bleibt draußen (R14) |
| 13 | Die Leitung baut selbst | Änderungen der Leitung unter `packages/` | Feste Liste der Pfade in Abschnitt 3 |
| 14 | Der Nutzer ist nicht da, ein Paket wartet auf eine Skizze | Zustand „wartet auf Nutzer“ | Skizzen in den Wellen 1 und 2, lange vor Bedarf. Alles ohne Oberfläche läuft weiter |
| 15 | Eine Annahme über die Werkzeuge stimmt nicht | Probe K1 bis K6 scheitert | Für jede Probe ein Ausweichweg |
| 16 | Fable kostet auf einmal Zusatz-Guthaben | Hinweis in der Modell-Auswahl; Rückfrage der Sitzung | Auf Opus 5.5 ausweichen, Nutzer fragen |
| 17 | `docs/design.md` ist unvollständig | Ein Bau-Agent erfindet Farben oder Abstände | Übertragung als erster Schritt mit Stichprobe. Test in AP7: keine fest eingetragene Farbe |
| 18 | Versuchscode wird kopiert statt neu gebaut | Große Ähnlichkeit mit `docs/spikes/code/` | Verbot in der Agenten-Datei. Der Prüf-Agent vergleicht bei AP10 |
| 19 | Eine neue Abhängigkeit kommt ungeprüft hinein | Änderung an `package.json` ohne Eintrag in `07-pakete.md` | Der Auftrag nennt die erlaubten Pakete. Eingangskontrolle sieht die Änderung |
| 20 | Zugangsdaten oder persönliche Angaben im Repository | – | `CLAUDE.md`, Abschnitt 9. Auto-Modus sperrt das Hochladen von Geheimnissen (R15) |
| 21 | Ein Zweig lebt lange und entfernt sich | Viele Konflikte beim Aktualisieren | Pakete so schneiden, wie der Plan es tut. Der Bau-Agent holt den Stufen-Zweig nach jedem Zusammenführen eines anderen Pakets |
| 22 | Die Anwendung lässt sich auf dem Rechner der Sitzung nicht starten | Der Abnahme-Ablauf läuft nur bei GitHub | In der Architektur-Sitzung lief Electron dort (E8). Sonst: Abnahme-Ablauf nur im Prüflauf, das kostet mehr Minuten |
| 23 | Der Auto-Modus sperrt etwas, und der Nutzer ist nicht da | Die Sitzung meldet eine Sperre | In `docs/STATUS.md` festhalten, an anderem weiterarbeiten, dem Nutzer die eine Handlung nennen, die er freigeben muss |
| 24 | Die Dokumentation von heute gilt morgen nicht mehr | Ein Werkzeug verhält sich anders als hier beschrieben | Vor jeder Stufe nachlesen. Proben K1 bis K7 |
| 25 | Die Teile unter einem Manager-Agenten passen nicht zusammen | Konflikte beim Zusammenführen der Teile, doppelt Gebautes, Befunde des Prüf-Agenten an einer Nahtstelle | Klare Grenzen je Teil, Vertrag zuerst (Abschnitt 7.3), Tests auf dem zusammengeführten Stand, unabhängiger Prüf-Agent für das ganze Paket. Die Probe wird ausgewertet (Abschnitt 14) |
| 26 | Die Leitung bewertet ihre eigene Arbeit zu gut, oder die Auswertung unterbleibt | Die Auswertung nennt Urteile statt Zahlen, oder sie fehlt vor der Abnahme | Maßstäbe vorher festgelegt, Messwerte während der Stufe, Gegenprüfung durch einen unabhängigen Agenten, Verankerung an vier Stellen (Abschnitt 14) |

## 14. Messen und Auswerten

Der Nutzer hat am 21.12.2026 entschieden: bis zu vier Bau-Agenten und die Manager-Ebene als Probe bei AP10, und nach v0.1a wird mit Zahlen entschieden, wie es weitergeht. Dieser Abschnitt legt fest, was gemessen wird, wie ausgewertet wird und nach welchen Maßstäben. Er gilt für jede Stufe, nicht nur für v0.1a; die Manager-Probe bei AP10 ist der Sonderfall der ersten Stufe. Die Maßstäbe stehen vorher fest, damit das Ergebnis nicht nachträglich schöngeredet wird.

### 14.1 Messen während der Stufe

Die Leitung führt `docs/plan/<stufe>/messwerte.md` (Form in `vorlagen.md`, Abschnitt 4.3), eine Zeile je Arbeitspaket. Sie trägt die Zeile ein, wenn das Paket zusammengeführt ist, und ergänzt sie, wenn später ein Fehler auf das Paket zurückgeht.

| Spalte | Was | Woher |
| --- | --- | --- |
| Besetzung | ein Bau-Agent, oder Manager mit n Bau-Agenten | `docs/STATUS.md` |
| Gleichzeitig | wie viele Bau-Agenten beim Start des Pakets zugleich liefen, auch die anderer Pakete | `docs/STATUS.md` |
| Arbeitszeit | vom Start bis zum Zusammenführen, ohne Wartezeiten auf den Nutzer und auf die Nutzungsgrenze | `verlauf.md` |
| Verbrauch | Tokens, getrennt nach Bauen, Prüfen und Manager | die Verbrauchsangaben, die die Sitzung zu jedem Agenten bekommt; bei einem Manager seine Angaben je Teil |
| Korrekturrunden | wie in Abschnitt 2 gezählt | `docs/STATUS.md` |
| Befunde des Prüf-Agenten | Zahl je Stufe („muss“, „sollte“), davon Verstöße gegen die Architektur | Prüfbericht |
| Später gefunden | Fehler, die erst nach dem Zusammenführen auffielen und auf dieses Paket zurückgehen | Berichte und Prüfberichte späterer Pakete |
| Konflikte | Konflikte beim Zusammenführen, bei einem Manager auch die zwischen seinen Teilen | Berichte |
| Nutzungsgrenze | Zahl der Unterbrechungen während des Pakets und die verlorene Zeit | Abschnitt „Unterbrechungen“ in `docs/STATUS.md` |
| Testlauf | Dauer eines vollen `pnpm test` auf dem Prüfstand bei dieser Besetzung | Eingangskontrolle |
| GitHub | Minuten und Kosten der Läufe dieses Pakets | `tools/dev/ci-cost` |

Was sich nicht messen lässt, steht als „nicht messbar“ mit Grund da, nicht als Schätzung ohne Kennzeichnung. Eine Schätzung steht nur mit dem Wort „geschätzt“ und ihrer Grundlage da.

### 14.2 Auswerten am Ende der Stufe, vor der Abnahme

Nachdem das letzte Arbeitspaket zusammengeführt ist und bevor der Nutzer die Testversion bekommt, schreibt die Leitung `docs/plan/<stufe>/auswertung.md`: einfache Sprache, höchstens zwei Seiten, mit drei Antworten.

1. **Wie viele Bau-Agenten haben Nutzungsgrenze und Rechner getragen?** Je Besetzung: wie oft die Grenze erreicht wurde, wie lange die Testläufe dauerten, ob einer an einer Zeitgrenze scheiterte, wie oft und warum die Leitung zurückgefahren ist.
2. **Hat die Manager-Ebene etwas gebracht?** In v0.1a: AP10 steht neben den anderen großen Paketen AP5, AP6 Teil b und AP9, mit Korrekturrunden, Befunden, Konflikten, Arbeitszeit und Verbrauch. In späteren Stufen ebenso: jedes Paket mit Manager neben den großen Paketen ohne. Gab es in der Stufe keinen Manager, entfällt die Frage. Dieser Satz gehört hinein, solange es nur eine Probe gibt: Eine einzelne Probe ist ein Hinweis, kein Beweis.
3. **Empfehlung für die nächste Stufe**, mit Möglichkeiten und den Folgen jeder Möglichkeit.

### 14.3 Maßstäbe, vorher festgelegt

- **Vier Bau-Agenten bleiben,** wenn in den Wellen mit drei oder vier Bau-Agenten die Nutzungsgrenze höchstens einmal erreicht wurde und dabei kein Testlauf an einer Zeitgrenze scheiterte. Sonst gilt die Zahl, bei der beides zuletzt gehalten hat.
- **Die Manager-Ebene wird für die nächste Stufe ausgeweitet,** wenn AP10 nicht mehr Korrekturrunden brauchte als der Durchschnitt der anderen großen Pakete (AP5, AP6 Teil b, AP9) **und** der Prüf-Agent keinen Befund hatte, der auf die Aufteilung zurückgeht: doppelt Gebautes, Teile, die nicht zusammenpassen, ein Architekturverstoß an einer Nahtstelle. Sonst bleibt es bei einem Bau-Agenten je Paket. In späteren Stufen gilt derselbe Maßstab für jedes Paket mit Manager.
- **Für v0.1b, festgelegt am 24.12.2026 vor Beginn der Stufe (Entscheidung Nr. 90):** Die Auswertung empfiehlt zwei Bau-Agenten zugleich nur, wenn während der Probe mit zweien kein Testlauf an einer Zeitgrenze scheiterte, weder ein voller Lauf der Leitung noch ein Lauf eines Bau-Agenten, und die Nutzungsgrenze nicht erreicht wurde. Sonst bleibt es bei einem. Fand die Probe nicht statt, sagt die Auswertung das zuerst, und es bleibt bei einem. Dieser Satz gehört hinein: Eine einzelne Probe ist ein Hinweis, kein Beweis. Die beiden Maßstäbe darüber waren die von v0.1a; der zur Manager-Ebene gilt wieder, sobald es ein Paket mit Manager gibt.
- Verbrauch und Dauer stehen daneben. Ihre Bewertung ist ein Urteil und wird in der Auswertung als Urteil bezeichnet, nicht als Ergebnis eines Maßstabs.
- Lief AP10 auf dem Ausweichweg (Abschnitt 6, Sonderfall), sagt die Auswertung das zuerst. Der zweite Maßstab gilt dann für die Aufteilung durch die Leitung, oder er entfällt, wenn ein einzelner Bau-Agent gebaut hat.

### 14.4 Unabhängig gegengeprüft

Bevor die Auswertung an den Nutzer geht, prüft ein Agent, der nicht die Leitung ist und das Gespräch nicht kennt, jede Zahl darin gegen `messwerte.md` und gegen den Verlauf bei GitHub (Zweige, Commits, Pull Requests, Läufe). Dafür eignet sich ein Agent vom Typ `reviewer` mit einem kurzen Auftrag. Grund: Die Leitung bewertet hier ihre eigene Arbeit. Weicht eine Zahl ab, berichtigt die Leitung sie, bevor der Nutzer die Auswertung sieht, und vermerkt die Berichtigung am Ende der Auswertung.

### 14.5 Der Nutzer entscheidet

Die Leitung legt dem Nutzer die Auswertung in einer eigenen Nachricht vor (Abschnitt 5, Ende der Stufe). Seine Entscheidung kommt in die Tabelle „Entscheidungen“ des Konzept-Dokuments und hierher, unter 14.7. Sie gilt für die nächste Stufe.

### 14.6 Wer das sicherstellt

Messen und Auswerten macht die leitende Sitzung der jeweiligen Stufe; nachrechnen lässt sie einen unabhängigen Agenten (14.4). Damit es nicht vergessen wird, steht es an vier voneinander unabhängigen Stellen:

1. **Im Plan der Stufe:** In `docs/plan/v0.1a.md` hat AP12 zwei Punkte dafür (5 und 6): vollständige Messwerte, und die gegengeprüfte Auswertung beim Nutzer vor der Abnahme. Es sind Schritte der Leitung am Ende der Stufe (Abschnitt 5), keine Abnahmepunkte eines Agenten. Die Leitung übernimmt sie in den Plan jeder weiteren Stufe.
2. **In den Startnachrichten:** Jede Startnachricht nennt Messwerte und Auswertung. Ab der zweiten Stufe ist die Auswertung der vorigen Stufe samt Entscheidung des Nutzers eine Voraussetzung: Fehlt sie, beginnt die neue Sitzung nicht und sagt es dem Nutzer.
3. **In `docs/STATUS.md`:** Im Kurzteil steht von Beginn der Stufe an die Zeile „Auswertung der Arbeitsweise“ (`vorlagen.md`, Abschnitt 4.1). Die Leitung hat sie nach jeder Unterbrechung wieder vor sich.
4. **Beim Nutzer:** `docs/arbeitsweise/startnachrichten/SO-STARTEST-DU.md` hat für das Ende der Stufe einen Punkt zum Abhaken und den Satz „Wo ist die Auswertung?“.

Erzwingen lässt es sich technisch nicht. Es steht an vier voneinander unabhängigen Stellen, und die nächste Stufe beginnt nicht ohne die Entscheidung des Nutzers.

### 14.7 Entscheidungen nach der Auswertung

**Nach v0.1a.** Entscheidung des Nutzers vom 24.12.2026 („Einer mit Probe“; Nr. 90 in der Tabelle „Entscheidungen“ des Konzept-Dokuments). Grundlage: `docs/plan/v0.1a/auswertung.md`, gegengeprüft in `docs/plan/v0.1a/auswertung-pruefung.md`. Sie gilt für v0.1b:

1. **Ein Bau-Agent zugleich.** Das ergibt der Maßstab aus 14.3: Der Rechner der Sitzung hat weder drei noch zwei Bau-Agenten getragen, ohne dass Testläufe an Zeitgrenzen scheiterten; die Nutzungsgrenze wurde nie erreicht. Die Obergrenze „bis zu vier“ aus Abschnitt 7.1 gilt damit nicht mehr.
2. **Dazu eine Probe mit zweien.** Das erste Arbeitspaket von v0.1b baut eine Sperre, die auf dem Rechner der Sitzung nur einen vollen Testlauf zugleich zulässt, und Messungen der Geschwindigkeit, die sich am Tempo des Rechners eichen. Danach bauen einmal zwei unabhängige Arbeitspakete zugleich. Scheitert dabei ein Testlauf an einer Zeitgrenze, bleibt es für den Rest der Stufe bei einem. Hält es, entscheidet der Nutzer nach der Auswertung von v0.1b neu. Für ihre Dauer weicht die Probe vom Maßstab ab; ihr Ergebnis ist ein einzelner Hinweis, kein Beweis, und steht in der Auswertung von v0.1b.
3. **Kein Manager-Agent,** solange ein Manager keine Agenten starten kann. Die leitende Sitzung von v0.1b wiederholt die Probe K7 am Anfang. Die Probe mit einem Manager am größten Paket wird nachgeholt, sobald ein Manager Agenten starten kann und zwei Bau-Agenten zugleich wieder erlaubt sind.
4. Messen und Auswerten nach diesem Abschnitt gilt weiter in jeder Stufe.

## 15. Befunde am bisherigen Stand

Stand der Befunde aus der Vorbereitung:

| Nr. | Befund | Beleg | Vorschlag | Stand |
| --- | --- | --- | --- | --- |
| B1 | Ein von Claude Code angelegtes Arbeitsverzeichnis zweigt vom Hauptzweig ab, nicht vom Zweig der Stufe. Bau-Agenten stünden ohne die bisherigen Pakete da | R8: „branches from your default branch rather than the parent session's HEAD“ | `worktree.baseRef: "head"`; Probe K2 | übernommen am 21.12.2026 (`.claude/settings.json`); ob es greift, zeigt Probe K2 |
| B2 | `docs/testversionen.md` nennt als Auslöser für den Bau einer Testversion ein Tag `v*` oder einen Start von Hand. Eine Cloud-Sitzung kann keine Tags hochladen. Ein Start von Hand verlangt, dass der Ablauf im Hauptzweig liegt; dorthin kommt er erst nach der Abnahme | R7: „the proxy rejects branch deletions and pushes of anything other than a branch, such as a tag“. R25: „only trigger a workflow run if the workflow file exists on the default branch“ | Auslöser: Hochladen in den Zweig `testversion`. So lief es auch im Probelauf (dort Zweig `spike-testbuild`). Dasselbe gilt für den Satz im Plan, AP1 stoße die Läufe auf Windows und macOS „einmal von Hand an“: Von Hand geht erst, wenn der Ablauf im Hauptzweig liegt. Mit dem Etikett `voll` am Pull Request von AP1 geht es sofort | übernommen am 21.12.2026 (`docs/testversionen.md`, „Ablauf bei GitHub“; `docs/plan/v0.1a.md`, AP1) |
| B3 | AP5 soll „neben AP3“ laufen, braucht aber die Form einer Migration, die AP3 baut (AP5, Abnahmepunkt 5; AP3, Inhalt) | `docs/plan/v0.1a.md` | Im Plan vermerken: Abnahmepunkt 5 von AP5 wird geschlossen, wenn AP3 zusammengeführt ist | abgelöst am 21.12.2026: Der Rahmen für Umrechnungen gehört jetzt zu AP2 (`docs/plan/v0.1a.md`) |
| B4 | Die Startanweisung sagt „Die Abnahmepunkte stehen in docs/STATUS.md“. Sie stehen in `docs/plan/v0.1a.md` | auch von der Prüfung gemeldet | In der neuen Startanweisung berichtigt | übernommen am 21.12.2026 (neue Startnachricht) |
| B5 | Die Startanweisung sagt „Fehlt docs/design.md …“. Die Datei gibt es als Platzhalter; die Regel greift wörtlich nie | auch von der Prüfung gemeldet | „Ist `docs/design.md` leer oder nur der Platzhalter …“ | übernommen am 21.12.2026 (neue Startnachricht) |
| B6 | Wer `docs/STATUS.md` schreibt, war offen | – | **Erledigt** seit Commit d1f3808: `CLAUDE.md`, Abschnitt 4, sagt jetzt, dass nur die leitende Sitzung die Datei pflegt | erledigt mit Commit d1f3808 |
| B7 | `05-teststrategie.md`: Linux-Lauf „bei jedem Hochladen in einen Arbeitszweig“. Zusammen mit häufigem Sichern kostet das Freibetrag, ohne etwas zu prüfen, das zur Prüfung ansteht | R32 | Läufe am Pull Request | übernommen am 21.12.2026 (`05-teststrategie.md`, Abschnitt 7) |
| B8 | Der Plan nennt „höchstens vier Agenten zugleich“, das Konzept „drei bis vier“. Rechner und Nutzungsgrenze sprechen dagegen | R7, E1 | Zwei Bau-Agenten und ein weiterer | übernommen am 21.12.2026, mit Änderung durch den Nutzer: bis zu vier Bau-Agenten (Abschnitt 7.1; `docs/plan/v0.1a.md`, Abschnitt 4) |
| B9 | Das Konzept empfiehlt den Modus Ultracode | R2 | Nicht einschalten | übernommen am 21.12.2026: Ultracode bleibt aus |
| B10 | Der private, kostenlose Tarif bei GitHub kennt weder geschützte Zweige noch Draft-Pull-Requests. Regeln für Zweige lassen sich bei GitHub nicht erzwingen | R23, R24 | Sperre in der Sitzung (Vorrichtung), Etikett statt Entwurf | übernommen am 21.12.2026 (`.claude/hooks/block-main-push.sh`, Etikett `voll`) |
| B11 | Hängen zwei Repositorys an einer Sitzung, liest sie Einstellungen und Vorrichtungen aus keinem der beiden | R13 | Nur `engineering-platform` anhängen | übernommen am 21.12.2026 (Startnachricht, Voraussetzungen) |
| B12 | Eine neue Sitzung holt den Hauptzweig. Dessen `docs/STATUS.md` zeigt während einer Stufe den alten Stand | – | Die Startnachricht für eine neue Sitzung mitten in der Stufe nennt den Zweig der Stufe | übernommen am 21.12.2026 (`startnachrichten/PROMPT-neue-sitzung-mitten-in-v0.1a.txt`) |
| B13 | Ein Agent auf einem anderen Modell als die Sitzung erbt deren Denkstufe nicht. Ohne Festlegung liefen Bau-Agenten auf „mittel“ | R3, R4 | Agenten-Dateien mit Modell und Denkstufe | übernommen am 21.12.2026 (`.claude/agents/`) |
| B14 | Der Plan sagt für AP7 „Design-Tokens … aus `docs/design.md`“. Die Vorbereitung der Design-Runde legt die benannten Werte voraussichtlich in `docs/design/tokens/` ab und den Stand der Runde in `docs/design/STAND.md` | Vorbereitung der Design-Runde; im Repository in `docs/plan/v0.1a.md` (Abschnitt 1, Zeile „Rahmen“, AP7) und `CLAUDE.md`, Abschnitt 1 | Die Startnachricht hier ist so geschrieben, dass sie mit beiden Ausgängen arbeitet. Die Änderungen am Plan schlägt die Vorbereitung der Design-Runde vor; hier wird nichts Abweichendes vorgeschlagen | übernommen am 21.12.2026, zusammen mit der Vorbereitung der Design-Runde |

## 16. Erfahrungen aus v0.1a

Eingetragen von der leitenden Sitzung am Ende von v0.1a (24.12.2026). Belege: `docs/plan/v0.1a/auswertung.md`, `auswertung-pruefung.md`, `messwerte.md`, die Dateien `apNN-leitung.md` („Für die Auswertung“) und `docs/STATUS.md` von v0.1a. Die leitende Sitzung jeder Stufe ergänzt diesen Abschnitt an ihrem Ende.

### Was sich bewährt hat

| Nr. | Was | Beleg |
| --- | --- | --- |
| 1 | Ein Prüf-Agent je Paket, dazu Eingangskontrolle und Stichprobe der Leitung | Rund 40 Befunde „muss“, sechs gegen die Architektur; kein Paket kam ohne Korrektur durch. Ein Bau-Bericht nannte zwei Verstöße gegen die Architektur „keine Abweichung“ |
| 2 | Der volle Lauf auf Linux, Mac und Windows auf genau dem Stand, der zusammengeführt wird | Zwei Fehler einer Korrekturrunde zeigte nur der Lauf bei GitHub (einer unter Windows, einer am Mac) |
| 3 | Auftrag und Bericht als Datei; für Korrekturen denselben Agenten fortsetzen | 23 Korrekturrunden ohne neuen Anlauf |
| 4 | `docs/STATUS.md` als einzige Quelle für den Zustand, eingeblendet nach jeder Zusammenfassung | Fünf Zusammenfassungen, zwei Neustarts des Rechners und ein Wechsel der Sitzung ohne verlorene Arbeit |
| 5 | Geplanter Wechsel der leitenden Sitzung, sobald das letzte Paket zusammengeführt ist | Die zweite Sitzung übernahm allein aus den Dateien; der Abgleich mit GitHub fand keine Abweichung |
| 6 | Vertrag zuerst: Protokoll vor Dienst und Oberfläche, mit einem Ersatz-Dienst | Oberfläche und Dienst wurden nebeneinander gebaut und passten zusammen |
| 7 | Skizze nur, wenn etwas neu ist (Entscheidung Nr. 87) | Kein Paket wartete auf ein Ja zu einer Skizze |
| 8 | Die Auswertung von einem Agenten ohne Vorwissen nachrechnen lassen, und die berichtigte Fassung noch einmal | Die erste Fassung war an mehreren Stellen zu günstig; die zweite Prüfung fand noch fünf Punkte |
| 9 | Das öffentliche Repository | 357 Läufe, berechnet 0; zu Privatpreisen 137,43 US-Dollar |

### Was sich nicht bewährt hat, und was stattdessen gilt

| Nr. | Was | Stattdessen |
| --- | --- | --- |
| 1 | Mehr als ein Bau-Agent auf dem einen Rechner der Sitzung: Mit drei scheiterten Testläufe mindestens sechsmal in rund 3 bis 4 Stunden, mit zweien mindestens fünfmal in rund 10 Stunden, jedes Mal nur wegen der Last | Ein Bau-Agent zugleich; eine Probe mit zweien hinter einer Sperre (Abschnitt 7.1) |
| 2 | Eine Regel zum Zurück- und Hochfahren, die mitten in der Arbeit ein Urteil verlangt: Die Leitung hielt sie nicht immer ein | Eine feste Zahl; über mehr entscheidet der Nutzer |
| 3 | Kontrollen der Leitung neben arbeitenden Agenten | Volle Läufe nie zugleich (Abschnitt 7.1) |
| 4 | Zeitgrenzen nach einem roten Lauf anheben: eine Grenze wurde an einem Tag dreimal gefasst, drei weitere stiegen nach einem roten Lauf | Eine Zeitgrenze ändert die Leitung erst, nachdem ein Prüf-Agent die neue Grenze gegen die Messwerte gelesen hat; die Begründung steht in `05-teststrategie.md` |
| 5 | Der Test der ganzen Anwendung entstand erst im letzten Paket: Drei Fehler früherer Pakete fielen erst dort auf, zwei davon nur am Mac | Er wächst mit jedem Paket mit Oberfläche mit und läuft früh am Mac |
| 6 | Abgebrochene Mac-Aufträge ungeprüft als „ohne Rechner“ zählen: Zwei Versuche waren in ihre Zeitgrenze gelaufen | Bei jedem abgebrochenen Auftrag den Grund bei GitHub nachsehen. Ohne Rechner: nur die gescheiterten Aufträge neu starten, nie einen alten Lauf, wenn der Zweig weitergerückt ist |
| 7 | Der Zähler der Tokens je Agent zählt nach einer Zusammenfassung beim Agenten oder einem Neustart neu | Den Zählerstand bei jeder Meldung eines Agenten in `messwerte.md` notieren; die Summe als „mindestens“ führen |
| 8 | `docs/STATUS.md` als Tagebuch: Die Datei wuchs auf rund 265.000 Zeichen und ließ sich nicht mehr in einem Stück lesen | Die Datei nennt nur den Zustand; der Ablauf steht je Paket in `apNN-leitung.md` und in `verlauf.md` (L-54) |
| 9 | Der Manager-Agent: Ein Manager kann in der Sitzung keine Agenten starten (Probe K7) | Keiner; die Probe K7 zu Beginn jeder Stufe wiederholen (Abschnitt 14.7) |
| 10 | Die Schätzung „15 bis 30 US-Dollar“ für die Läufe einer Stufe bei GitHub (Abschnitt 7.7): Es waren 137 US-Dollar zu Privatpreisen, vor allem wegen der Mac-Minuten und der vielen Neustarts | Das Repository bleibt öffentlich, bis die Läufe sparsamer sind; vor einem Wechsel auf privat neu rechnen |
| 11 | Uhrzeiten aus dem Gedächtnis: Die zweite Sitzung trug zuerst Zeiten ein, die der Uhr voraus waren | Jede Uhrzeit mit `date -u` holen |
| 12 | Ein Knopf als Antwort auf „Wie ist die Prüfung ausgegangen?“: Der Nutzer wählte „Alles wie beschrieben“, bevor er die Testversion geöffnet hatte | Bei der Abnahme zuerst fragen, an welchen Rechnern die Prüfliste durchgegangen wurde, und die Abnahme ausdrücklich und einzeln fragen. Kein Knopf, der wie ein Prüfergebnis aussieht |
| 13 | Die Abnahme hing allein an der Zeit des Nutzers: Die Testversion lag vier Tage, ohne dass er prüfen konnte | Die Leitung fragt mit der Testversion, wann er prüfen kann. Kann er nicht, bietet sie die Abnahme unter Vorbehalt an: gestützt auf die automatischen Tests, die Prüfung wird nachgeholt, Funde gehen in die nächste Stufe (so entschieden am 28.12.2026, Nr. 92). Der Vorbehalt steht in der Übergabe, in der Startnachricht und in der Tabelle „Stand“ |
