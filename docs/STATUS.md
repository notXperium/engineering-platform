# Stand der Stufe v0.1b

Zuletzt geändert: 28.12.2026, 18:10 UTC. Zweig: `stufe-v0.1b`.

Wer nach einer Unterbrechung fortsetzt, liest diese Datei ganz und macht bei „Nächster Schritt“ weiter. Wie gearbeitet wird, steht in `docs/arbeitsweise/README.md`. Der Stand am Ende von v0.1a steht unverändert in `docs/plan/v0.1a/status-am-ende.md` (dort auch die Entscheidungen L-1 bis L-54). Der Ablauf dieser Stufe steht in `docs/plan/v0.1b/verlauf.md`, je Paket später in `docs/plan/v0.1b/apNN-leitung.md`.

## Kurz

**Die Stufe v0.1b „Dateien“ hat begonnen. Gebaut wird noch nichts:** Die Sitzung richtet die Stufe ein und legt dir dann den Plan vor. Gebaut wird erst nach deinem Ja.

| Arbeitspaket | In einem Satz | Stand |
| --- | --- | --- |
| Schritt 0 der Sitzung | Genau festlegen, wie Dateien gespeichert und gezeigt werden; dir die neuen Bildschirme als Skizze zeigen | läuft |
| AP1 Werkzeuge | Testläufe stören einander nicht mehr; Messungen hängen nicht mehr am Tempo des Rechners | wartet auf dein Ja zum Plan |
| AP2 Nacharbeit | Was aus v0.1a an der Oberfläche offen ist, wird behoben | wartet |
| AP3 Linien | Linien im Systemgraph weichen Kästen aus | wartet |
| AP4 Kern: Dateien | Das Modell kennt Dateien; umbenannte Dateien werden sicher wiedererkannt | wartet |
| AP5 Speicher: Dateien | Dateien liegen sicher im Projekt; die Anwendung merkt, was sich außerhalb ändert | wartet |
| AP6 Protokoll | Fenster und Hintergrund sprechen über Dateien | wartet |
| AP7 Dateiansicht | Der neue Bereich „Files“ | wartet |
| AP8 Vorschau | Bilder, PDF und Text ansehen; Dateien an Objekte hängen | wartet |
| AP9 Abnahme | Test der ganzen Anwendung, Testversion, Prüfliste für dich | wartet |

**Wartet auf dich:** noch nichts. Als Nächstes kommen: der Plan (dein Ja), die Frage, ob du „Test version 4“ inzwischen geprüft hast, und danach einzeln die Skizzen der neuen Bildschirme.

**Vorbehalt aus v0.1a (deine Entscheidung Nr. 92):** Deine eigene Prüfung von „Test version 4“ steht noch aus. Was du dabei findest, wird in dieser Stufe behoben. Lässt sich die Testversion an deinem Mac nicht öffnen, geht das allem anderen vor.

**Geld bei GitHub im Dezember:** 0 US-Dollar. Das Repository ist öffentlich, die Läufe kosten nichts (Nr. 72). Zu den Preisen eines privaten Repositorys wären es bisher 137,43 US-Dollar (Stand 24.12.; wird nach dem ersten Zusammenführen neu gerechnet).

**Unterbrechungen:** keine.

**Auswertung der Arbeitsweise:** Messwerte laufen mit (0 von 9 Zeilen). Auswertung fällig vor der Abnahme. Es baut ein Bau-Agent zugleich; einmal bauen zur Probe zwei zugleich (geplant: AP3 und AP5; deine Entscheidung Nr. 90).

<!-- ENDE KURZTEIL -->

## Nächster Schritt

Schritt 0 nach `docs/arbeitsweise/README.md`, Abschnitt 5, und `docs/plan/v0.1b.md`, „Schritt 0 der Leitung“:

| Nr. | Schritt | Stand |
| --- | --- | --- |
| 1 | Konzept-Dokument (Revision 477) samt den drei Schaubildern und das Repository gelesen; erste Antwort gegeben; Voraussetzungen erfüllt | erledigt am 28.12., 18:08 UTC |
| 2 | Zweig `stufe-v0.1b` vom Hauptzweig (`30ddc26`) angelegt und hochgeladen | erledigt am 28.12., 18:08 UTC |
| 3 | Diese Datei neu gefasst; `messwerte.md` und `verlauf.md` angelegt; die alte Fassung liegt als `docs/plan/v0.1a/status-am-ende.md` | erledigt mit diesem Commit |
| 4 | Proben K1 bis K7 (Abschnitt „Fähigkeiten der Sitzung“) | K5 und K6 erledigt; K1, K2, K3, K7 als Nächstes; K4 am ersten Pull Request mit Lauf |
| 5 | `docs/design.md` und `docs/design/` lesen; zehn Werte selbst mit dem Konzept-Dokument vergleichen | offen |
| 6 | Bausteine nachlesen: Electron 46, TypeScript 7 mit `typescript-eslint`, Werkzeuge von Claude Code | offen |
| 7 | Den Plan `docs/plan/v0.1b.md` gegen `docs/architecture/` und das Konzept prüfen; dem Nutzer als kurze Liste zeigen; auf sein Ja warten. In eigener Nachricht fragen, ob er „Test version 4“ geprüft hat | offen |
| 8 | Schritt 0 des Plans: Architektur für Dateien genau fassen (`01`, `02`, `03`, `04`, `05`, `06`, `07`), Beispielprojekt um Dateien ergänzen, Design für „Files“ mit Skizzen, die Werte zu Nr. 91 in `docs/design.md`; danach liest ein Prüf-Agent die geänderten Dateien gegen das Konzept | offen. AP1 hängt nicht daran und kann nach dem Ja zum Plan starten |
| 9 | Auftrag für AP1 schreiben (`docs/plan/v0.1b/ap01-auftrag.md`) | offen |

Kein Agent läuft. Kein Pull Request ist offen.

## Arbeitspakete

| AP | Zustand | Zweig | Letzter Commit | Pull Request | Agent (Kennung) | Modell | Runde | Abnahmepunkte | Zusammengeführt |
| --- | --- | --- | --- | --- | --- | --- | --- | --- | --- |
| 1 bis 9 | geplant | – | – | – | – | – | – | – | – |

## Skizzen

Entscheidung Nr. 87: Der Nutzer sieht eine Skizze nur, wenn ein Bildschirm etwas enthält, das über die freigegebenen Muster hinausgeht. Neu sind in dieser Stufe nach `docs/design.md`, Abschnitt 20, und dem Plan: der Bereich „Files“ mit der Zeile einer Datei und der Vorschau, die Vorschau beim Aufnehmen eines Ordners, die Rückfrage bei unklarer Zuordnung. Zweig der Skizzen: `ap/v0.1b/00-skizzen`.

| Nr. | Bildschirm | Für | Zustand |
| --- | --- | --- | --- |
| – | noch keine beauftragt | – | – |

## Offene Fragen an den Nutzer

Keine gestellt. Vorgesehen: (1) Ja zum Plan; (2) ob er „Test version 4“ inzwischen geöffnet und geprüft hat, an welchen Rechnern, und was anders war (ohne Knopf, der wie ein Prüfergebnis aussieht; `docs/arbeitsweise/README.md`, Abschnitt 16, Nr. 12).

Antworten des Nutzers in dieser Stufe, im Wortlaut: noch keine.

## Entscheidungen der leitenden Sitzung in dieser Stufe

Die Entscheidungen L-1 bis L-54 aus v0.1a gelten weiter (`docs/plan/v0.1a/status-am-ende.md`). Für diese Stufe besonders: L-45 (Electron bleibt bei 45.8.2, bis Version 46 stabil ist; die Kennung der Anwendung bleibt ein Platzhalter), L-49 bis L-53 (Zeitgrenzen: ein Befehl 10 ms, an einer großen Ansicht 15 ms je 1.000 Lagen und mindestens 10 ms; Schreiben 100 ms, unter Windows 200 ms; die Zeilen des Dienstes scheitern bei GitHub an der Grenze, anderswo über dem Doppelten), L-51 (der Ort des Datenverzeichnisses wird in v0.1b einstellbar).

| Nr. | Datum | Entscheidung | Grund | Dem Nutzer gemeldet |
| --- | --- | --- | --- | --- |
| L-55 | 28.12. | Die Zweige dieser Stufe heißen `ap/v0.1b/NN-name`, die Skizzen liegen auf `ap/v0.1b/00-skizzen`. Die Entscheidungen der Leitung zählen weiter ab L-55 | `docs/arbeitsweise/README.md`, Abschnitt 7.4; eine Zählung über die Stufen hinweg vermeidet doppelte Nummern | mit dem Plan |

## Fähigkeiten der Sitzung (Schritt 0)

Diese Sitzung: Modell Fable 5.2 (`claude-fable-5-2`, eingestellt und zuletzt bedient laut Abfrage der Sitzung am 28.12., 18:07 UTC), Denkstufe `xhigh`, Modus „Auto“. Kein Zusatz-Guthaben in Gebrauch (`isUsingOverage: false`). An der Sitzung hängt nur das Repository `engineering-platform`; es ist öffentlich. Rechner der Sitzung: 4 Kerne, 15 GB, Node 22.24.0 (`.node-version` nennt 22.23.5; störte in v0.1a nicht).

| Nr. | Ergebnis |
| --- | --- |
| K1 Agenten-Dateien | offen |
| K2 Arbeitsverzeichnis auf Stand der Stufe | offen |
| K3 Pull Request | offen |
| K4 Ereignisse der Läufe | offen; am ersten Pull Request mit Lauf |
| K5 Schutzvorrichtungen | ja: Ein Befehl mit `git push --dry-run origin main` wurde von der Vorrichtung blockiert (28.12., 18:08 UTC). Beim Start der Sitzung wurde der Stand eingeblendet. Ob er nach einer Zusammenfassung wieder erscheint, zeigt sich bei der ersten |
| K6 Repository vollständig | zuerst nein (`git rev-parse --is-shallow-repository` ergab `true`); mit `tools/dev/git-remote.sh fetch --unshallow origin` behoben, danach `false`; alle Zweige geholt |
| K7 Manager startet Agenten | offen |

## Bausteine nachgelesen (Schritt 0, Punkt 8)

Offen.

## Verbrauch

| Was | Wert | Woher |
| --- | --- | --- |
| GitHub, Dezember | 0 US-Dollar berechnet (Repository öffentlich). Stand 24.12.: 357 Läufe, zu Privatpreisen 137,43 US-Dollar | `docs/plan/v0.1a/status-am-ende.md`; neu gerechnet wird nach dem ersten Zusammenführen dieser Stufe |
| Nutzungsgrenze | nicht erreicht. 28.12., 18:07 UTC: Fenster von fünf Stunden „allowed“, kein Zusatz-Guthaben | Abfrage der Sitzung (`get_session`) |

## Unterbrechungen und Zusammenfassungen

Keine. Gespräch zusammengefasst: 0-mal.

## Was offen bleibt

Was in dieser Stufe behoben wird, steht mit seinem Arbeitspaket in `docs/plan/v0.1b.md`, Abschnitt 2 („Aus v0.1a übernommen“). Hier steht nur, was darüber hinaus offen ist.

| Punkt | Warum | Wann es sich klärt |
| --- | --- | --- |
| Öffnen der unsignierten Testversion an Mac und PC (Windows 11 Home) des Nutzers; Geschwindigkeit des Graphen an seinem Mac; Lesbarkeit am PC; Teile A bis O der Prüfliste von v0.1a | Geht nur an den Rechnern des Nutzers (Vorbehalt, Nr. 92) | Sobald er „Test version 4“ prüft; Funde werden in dieser Stufe behoben |
| Ob die Programme des Nutzers aus dem versteckten Ordner klaglos öffnen und speichern | Lässt sich nur an den echten Programmen zeigen (`08-klaerungen.md`, Punkt 26) | Prüfpunkt der Abnahme dieser Stufe; Ausweg ist ein sichtbarer Ordner (L-51) |
| `project.setModules`: `enabled` nimmt jedes bekannte Modul an, auch ein Kernmodul | Der Kern kennt die Art eines Moduls nicht | Bevor es Fachmodule gibt (v0.5) |
| Trägt ein neues Objekt die Kennung eines gelöschten, hält Undo einen zurückkehrenden Verweis darauf für einen alten Fehler; kein Befehl repariert ein fehlendes oder doppeltes Kürzel | Der Kern führt keine Liste gelöschter Kennungen; Umnummerieren kommt mit dem Zusammenführen | v0.1c |
| Eine von außen geschriebene Ansicht mit der Bedingung „is“ auf einem Verweis zeigt die rohe Kennung | In v0.1a hat kein Typ ein Feld der Art Verweis | Mit der ersten Spalte, die auf Objekte verweist |
| Ein Befehl an einer Ansicht mit mehreren tausend gespeicherten Lagen prüft die ganze Zeile neu (L-49); die Zeile „1.000 Lagen“ hat nur rund ein Drittel Abstand zur Grenze | Greift in den Kern ein | Wenn ein echtes Projekt so groß wird; wird ein Lauf an dieser Zeile rot: neu starten und die Schwelle prüfen |
| Die Kennung der Anwendung (`appId`) ist der Platzhalter `com.example.platform` (L-45) | Hängt am endgültigen Namen | Sobald der Nutzer den Namen festlegt, spätestens vor dem automatischen Update |
| Zahlungsmittel und Ausgabengrenze bei GitHub | Nur nötig, wenn das Repository wieder privat wird (Nr. 72, Nr. 65) | Vor einem Wechsel auf privat neu rechnen |
