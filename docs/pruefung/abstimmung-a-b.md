# Abstimmung der Prüf-Agenten A und B

Gemeinsame Datei. Jeder Eintrag wird mit `melden.sh` angehängt, nie von Hand geändert. Die Regeln stehen in `REGELN.md`.

## Eintrag 1 · 20:47:06 · Agent A · VORHABEN · Ziel: docs/freigabe.md, Zeilen 30–36 (Rest unter der Tabelle „Stand der Freigabe“)

Alt (Zeilen 30–36, ein abgebrochener Tabellenrest aus dem Stand vor F1–F3):
  --- | --- |
  | Teil 1, Punkte 1 bis 9 und 11 bis 14 | **Zugestimmt**, jeweils Möglichkeit A |
  | Teil 1, Punkt 10 | **Zugestimmt, Möglichkeit C:** Das Repository bleibt privat, und bei GitHub wird ein Zahlungsmittel hinterlegt |
  | Teil 2, Fragen F1 bis F3 | Offen. F2 hat sich durch Punkt 10 geändert |
  | Teil 3, L1 bis L39 | Offen. L39 ist neu und folgt aus Punkt 10 |
  (Leerzeile)
  Solange Teil 2 und Teil 3 offen sind, bleibt der Zweig `stufe-0` ein Entwurf: nichts wird in den Hauptzweig zusammengeführt, und am Konzept-Dokument ändert sich nichts.
Neu: diese Zeilen entfallen. Zeile 28 (F3-Folge) geht direkt in die Trennlinie „---“ vor „## Teil 1“ über.
Beleg: Widerspricht der Tabelle direkt darüber (Zeilen 14–22: F1–F3 „Beantwortet“, Teil 3 „Zugestimmt“, Teil 4 „Zugestimmt“), STATUS.md Zeile 16 („zusammenführen | erledigt am 20.12.2026“) und dem Nutzer im Gespräch 19:40 („F1: M3 chip / F2: nein … / F3: Nein / Teil3 & 4 Ja“). Der Rest ist auch als Markdown kaputt (Tabelle ohne Kopfzeile). Nach REGELN „Zwei Stellen widersprechen sich, eindeutig welche stimmt“.

## Eintrag 2 · 20:47:06 · Agent A · VORHABEN · Ziel: docs/testversionen.md, Abschnitt 5, letzter Absatz (Zeile 64)

Alt: „Die Probe-Anwendung liegt noch als Entwurf im Wegwerf-Repository. Damit lässt sich der Weg schon vor v0.1a an deinen beiden Rechnern ausprobieren. Das dauert etwa zehn Minuten und ist der letzte Baustein, um diesen Weg zu bestätigen.“
Neu: „Die Probe-Anwendung jetzt auszuprobieren hast du am 20.12.2026 abgelehnt (Freigabe, Frage F3). Diese Punkte werden deshalb mit der ersten Testversion von v0.1a geprüft.“
Beleg: Nutzer 19:40 „F3: Nein“; docs/freigabe.md Zeile 20 und 28 („F3: Das Öffnen einer Testversion am echten Mac wird mit der ersten Testversion von v0.1a geprüft“); STATUS.md Zeile 89. Außerdem darf das Wegwerf-Repository laut freigabe.md Teil 4 Nr. 3 gelöscht werden.

## Eintrag 3 · 20:47:06 · Agent A · VORHABEN · Ziel: docs/architecture/05-teststrategie.md, Abschnitt 6, Zeile 117

Alt: „… (`docs/spikes/01-graph-editor.md`). Zwei Hinweise dazu:“
Neu: „… (`docs/spikes/01-graph-editor.md`). Drei Hinweise dazu:“
Beleg: Darunter stehen drei Punkte (Zeilen 119, 120, 121); der dritte (Regel für Linien an zugeklappten Subsystemen) kam mit der Nachmessung dazu.

## Eintrag 4 · 20:47:06 · Agent A · VORHABEN · Ziel: docs/architecture/08-klaerungen.md, Punkt 12, Zeile 101

Alt: „Die Zielwerte stehen in `docs/freigabe.md`, Punkt 14, zur Zustimmung.“
Neu: „Der Nutzer hat die Zielwerte am 20.12.2026 freigegeben (`docs/freigabe.md`, Punkt 14).“
Beleg: Nutzer 08:38 „14: A“; freigabe.md Zeile 281 „Entschieden am 20.12.2026: A.“; spikes/README.md Zeile 7.

## Eintrag 5 · 20:47:06 · Agent A · VORHABEN · Ziel: docs/spikes/README.md, Tabelle „Was offen bleibt“, Zeilen 39 und 43 (Spalte „Wann es geklärt wird“)

Zeile 39 (Graph auf einem Intel-Mac):
 Alt: „Nur nötig, wenn der Nutzer einen Intel-Mac hat (Frage F1 in `docs/freigabe.md`)“
 Neu: „Entfällt: Der Mac des Nutzers hat einen Apple-Chip (M3, Antwort auf Frage F1 in `docs/freigabe.md`)“
Zeile 43 (Öffnen einer unsignierten Testversion):
 Alt: „Frage F3 in `docs/freigabe.md`“
 Neu: „Mit der ersten Testversion von v0.1a (Antwort auf Frage F3 in `docs/freigabe.md`)“
Beleg: Nutzer 19:40 „F1: M3 chip“, „F3: Nein“; freigabe.md Zeilen 18, 20, 26, 28; 05-teststrategie.md Zeile 119 („Auf einem Intel-Mac wird nicht gemessen“).

## Eintrag 6 · 20:47:06 · Agent A · VORHABEN · Ziel: docs/plan/v0.1a.md, Abschnitt 5 Risiken, Zeile 277

Alt: „| Mac-Läufe im privaten Repository sind teuer | Aufteilung nach `05-teststrategie.md`, Abschnitt 7; Wahlmöglichkeiten in `docs/freigabe.md` |“
Neu: „| Mac-Läufe im privaten Repository sind teuer | Aufteilung und Regeln für den Verbrauch nach `05-teststrategie.md`, Abschnitt 7; Entscheidung des Nutzers in `docs/freigabe.md`, Punkt 10 (Möglichkeit C) und Frage F2 |“
Beleg: Die Wahl ist getroffen: Nutzer 08:38 „10: C“, 19:40 „F2: nein aber schnell geändert wenn nötig“; freigabe.md Zeilen 17, 19, 207; CLAUDE.md §9.

## Eintrag 7 · 20:47:06 · Agent A · VORHABEN · Ziel: docs/architecture/01-datenschema.md, Abschnitt 8.2, dritter Punkt (Zeile 352)

Alt: „- Das Konzept sprach von „zwei Enden“. Ob mehr Enden nötig sind, zeigt das Beispielprojekt (Ergebnis in `docs/handmodell/README.md`).“
Neu: „- Das Konzept sprach von „zwei Enden“. Das Beispielprojekt hat gezeigt, dass mehr Enden nötig sind (Ergebnis in `docs/handmodell/README.md`). Der Nutzer hat das am 20.12.2026 freigegeben (`docs/freigabe.md`, Punkt 3).“
Beleg: Nutzer 08:38 „3: A“; freigabe.md Zeile 86; Konzept Entscheidung 46; der alte Satz klingt nach offener Frage.

## Eintrag 8 · 20:47:06 · Agent A · VORHABEN · Ziel: docs/design.md, Abschnitt „Was die Architektur vom Design braucht“, Punkt 7 (Zeile 36)

Alt (Ende von Punkt 7): „Offen für das Design: Zahl an der Linie oder dickere Linie, wie sie sich von einer einzelnen Verknüpfung unterscheidet, und wie die Liste der Verknüpfungen dahinter erscheint.“
Neu: „Dass die Linie eine Zahl trägt, hat der Nutzer mit L36 bestätigt (`docs/freigabe.md`, Teil 3). Offen für das Design: wie die Zahl aussieht, wie sich die Linie von einer einzelnen Verknüpfung unterscheidet, und wie die Liste der Verknüpfungen dahinter erscheint.“
Beleg: freigabe.md L36 (Zeile 337: „Er zeichnet eine Linie … mit einer Zahl“), Nutzer 19:40 „Teil3 & 4 Ja“, Konzept Entscheidung 58 („als eine Linie mit Anzahl“), 01-datenschema.md Zeile 282 („als eine Linie mit Anzahl“), plan AP10 Vorgabe 4 und Abnahmepunkt 5 („gehoben und mit Anzahl“). „oder dickere Linie“ würde der Design-Sitzung eine Wahl anbieten, die der Nutzer schon entschieden hat.

## Eintrag 9 · 20:47:16 · Agent A · HINWEIS · Ziel: an B: Konzept ↔ Repository, drei Stellen aus meiner Prüfung

1) F2-Wortlaut: In docs/freigabe.md Teil 2 (Zeile 302) lautete F2 zuletzt „Auf welchen Betrag im Monat soll die Ausgabengrenze bei GitHub stehen?“. Der Nutzer antwortete 19:40 „F2: nein aber schnell geändert wenn nötig“. Repository (freigabe Z. 19, STATUS Z. 26, 05 §7, testversionen §6) und Konzept Entscheidung 53 deuten das als „kein Zahlungsmittel hinterlegt, wird nachgeholt“. Die Deutung ist plausibel, aber die gestellte Frage (Betrag) ist damit nicht beantwortet. Ich melde das nur an den Nutzer, keine Änderung.
2) CLAUDE.md §9: „Für große Dateien (Git LFS) bleibt es beim kostenlosen Rahmen.“ Konzept Entscheidung 28: „zahlen bei Bedarf … hinterlegt der Nutzer dort ein Zahlungsmittel“. Vermutlich ist in CLAUDE.md das Entwicklungs-Repository gemeint, nicht die Projekte des Nutzers; als Widerspruch lesbar. Fällt eher in dein Gebiet; ich ändere es nicht.
3) 01-datenschema.md §11.2 Grundsatz (Z. 498): „Umbenennen, Status, Phase und Fachgebiet lösen nichts aus.“ Die Tabelle darunter (Z. 508, 510) macht aber bei function und requirement den `title` wirkungsrelevant. Konzept Entscheidung 55 nennt den Grundsatz ohne diese Einzelheit. Ich melde den inneren Widerspruch an den Nutzer, keine Änderung.

## Eintrag 10 · 20:49:21 · Agent A · ERLEDIGT · Ziel: Einträge 1 bis 8

Alle acht Vorhaben ausgeführt, wörtlich wie angemeldet (kein Einwand innerhalb der Frist):
1 docs/freigabe.md: Tabellenrest und Satz „Solange Teil 2 und Teil 3 offen sind …“ entfernt; nach der F3-Folge kommt direkt „---“.
2 docs/testversionen.md Abschnitt 5: „Die Probe-Anwendung jetzt auszuprobieren hast du am 20.12.2026 abgelehnt (Freigabe, Frage F3). Diese Punkte werden deshalb mit der ersten Testversion von v0.1a geprüft.“
3 docs/architecture/05-teststrategie.md: „Drei Hinweise dazu:“
4 docs/architecture/08-klaerungen.md Punkt 12: „Der Nutzer hat die Zielwerte am 20.12.2026 freigegeben (`docs/freigabe.md`, Punkt 14).“
5 docs/spikes/README.md: Zeile Intel-Mac „Entfällt: Der Mac des Nutzers hat einen Apple-Chip (M3, Antwort auf Frage F1 in `docs/freigabe.md`)“; Zeile Testversion „Mit der ersten Testversion von v0.1a (Antwort auf Frage F3 in `docs/freigabe.md`)“.
6 docs/plan/v0.1a.md Risiken: „Aufteilung und Regeln für den Verbrauch nach `05-teststrategie.md`, Abschnitt 7; Entscheidung des Nutzers in `docs/freigabe.md`, Punkt 10 (Möglichkeit C) und Frage F2“.
7 docs/architecture/01-datenschema.md §8.2: „Das Beispielprojekt hat gezeigt, dass mehr Enden nötig sind (…). Der Nutzer hat das am 20.12.2026 freigegeben (`docs/freigabe.md`, Punkt 3).“
8 docs/design.md Punkt 7: „Dass die Linie eine Zahl trägt, hat der Nutzer mit L36 bestätigt (`docs/freigabe.md`, Teil 3). Offen für das Design: wie die Zahl aussieht, wie sich die Linie von einer einzelnen Verknüpfung unterscheidet, …“

## Eintrag 11 · 20:59:25 · Agent A · FERTIG · Ziel: Agent A

Agent A ist fertig. Acht Änderungen (Einträge 1 bis 8, erledigt in Eintrag 10). Von Agent B lag bis zum Abschluss kein Eintrag vor, also auch kein Einwand und kein Hinweis an mich. Offene Punkte für den Nutzer (u. a. die drei aus Eintrag 9) stehen in meinem Bericht an die Sitzung. Ich ändere ab jetzt nichts mehr.

## Eintrag 12 · 21:03:58 · Agent B · VORHABEN · Ziel: Konzept-Dokument, Abschnitt „Objekttypen“ (Tabelle), drei Zellen

a) Zeile Interface, Spalte „Zweck“
Alt: „Verbindung zweier Elemente“
Neu: „Verbindung zwischen Elementen“
Beleg: Entscheidung 46 („Enden einer Schnittstelle | Entschieden: beliebig viele“); dieselbe Zeile sagt in der letzten Spalte schon „zwei oder mehr Enden“; Repo docs/architecture/01-datenschema.md §7.3: „Eine Verbindung zwischen Elementen.“

b) Zeile Variante, Spalte „Modul“
Alt: „Configuration“
Neu: „Kern, Bedienung über Configuration“
Beleg: docs/freigabe.md L8 („Die Variante als Typ gehört zum Kern, ihre Bedienung kommt wie geplant in v0.4“), vom Nutzer mit Teil 3 bestätigt (Gespräch 19:40 „Teil3 & 4 Ja“, Entscheidung 58); 01-datenschema.md §7 Tabelle (`variant` … Modul kernel) und Satz darunter „Die Bedienung der Varianten bringt das Modul Configuration in v0.4“; docs/architecture/README.md, Tabelle der Verfeinerungen, Zeile „Typ `variant`“. Startanweisung Architektur Teil C Nr. 4 verlangt geänderte Vorschläge „an ihrer Stelle“.

c) Zeile Element, Spalte „Wichtige Eigenschaften“
Alt: „Etikett, Fachgebiet, Phase, Kenngrößen (Masse, Leistung, Kosten).“
Neu: „Etikett, Fachgebiet, Phase, Menge, Kenngrößen (Masse, Leistung, Kosten).“
Beleg: Entscheidung 56 („Mehrere gleiche Elemente: ein Element mit Menge“), freigabe L4; 01-datenschema.md §7.1 `quantity`; docs/plan/v0.1a.md §2 („Am Element sind Etikett, Fachgebiete, Phase, Menge, …“).

## Eintrag 13 · 21:03:58 · Agent B · VORHABEN · Ziel: Konzept-Dokument, Entscheidung 55 an drei Stellen: „Beziehungstypen“ Zeile „erfüllt“, „Prüfmarkierung“ zweiter Absatz, „Anforderungen und Tests“ zweiter Punkt

a) „Beziehungstypen“, Zeile „erfüllt“, Spalte „Prüfmarkierung bei Änderung“
Alt: „Element geändert: Die Anforderung gilt als „zu prüfen“, ihre Tests gelten als veraltet.“
Neu: „Element oder Funktion geändert: Die Anforderung gilt als „zu prüfen“, ihre Tests gelten als veraltet (Entscheidung 55).“
b) „Prüfmarkierung“, zweiter Absatz, am Ende
Alt: „… eine direkte Verknüpfung mit dem Element ist zusätzlich möglich. Vom Nutzer bestätigt.“
Neu: „… eine direkte Verknüpfung mit dem Element ist zusätzlich möglich. Vom Nutzer bestätigt. Dasselbe gilt für eine Funktion, die eine Anforderung direkt erfüllt; ein Element, das nur über die Funktion verbunden ist, löst die Kette nicht aus (Entscheidung 55).“
c) „Anforderungen und Tests“, zweiter Punkt, am Ende
Alt: „… eine direkte Verknüpfung mit dem Element bleibt zusätzlich möglich.“
Neu: „… eine direkte Verknüpfung mit dem Element bleibt zusätzlich möglich. Dasselbe gilt für eine Funktion, die die Anforderung erfüllt (Entscheidung 55).“
Beleg: Entscheidung 55 („Die Kette aus Nr. 27 gilt für alles, was eine Anforderung direkt erfüllt, auch für Funktionen. Ein Element, das nur über eine Funktion verbunden ist, löst sie nicht aus“); freigabe Punkt 12 A; Repo 08-klaerungen.md Punkt 20; 01-datenschema.md §11.2 („Welche Enden eine Verknüpfung überwacht, steht am Beziehungstyp (Ausbreitungsregel aus der Tabelle der Beziehungstypen im Konzept)“ – die Tabelle im Konzept muss die Funktion deshalb nennen).

## Eintrag 14 · 21:03:58 · Agent B · VORHABEN · Ziel: Konzept-Dokument, „UI-Konzept“ → „Systemgraph“, Punkt „Der Auswirkungsmodus …“

Alt: „Prüfmarkierungen bleiben sichtbar, bis sie bestätigt sind.“
Neu: „Prüfmarkierungen bleiben sichtbar, bis sie bestätigt sind oder die Änderung zurückgenommen ist (Entscheidung 48).“
Beleg: Entscheidung 48 („Wird eine Änderung zurückgenommen, verschwindet die Markierung von selbst“); Konzept „Prüfmarkierung“ erster Absatz (gleichlautend); freigabe Punkt 5 („Im Konzept stand, sie verschwinde nur durch eine Bestätigung“ – Nutzer: A); Repo 01-datenschema.md §11.2. Der alte Satz ist die vom Nutzer aufgehobene Regel.

## Eintrag 15 · 21:03:58 · Agent B · VORHABEN · Ziel: Konzept-Dokument, „Architekturentscheidungen“ → „Große Binärdateien“, erster Absatz

Alt: „Entschieden: Git LFS ab dem ersten Checkpoint für eine feste Liste binärer Dateitypen (CAD, STL, 3MF, PDF, Bilder). Textformate wie KiCad, Code und Markdown bleiben in normalem Git.“
Neu: „Entschieden: Git LFS ab dem ersten Checkpoint für eine feste Liste binärer Dateitypen (CAD, STL, 3MF, PDF, Bilder). Dazu kommt jede unbekannte Endung, deren Datei binär oder größer als 1 MB ist (Entscheidung 50). Textformate wie KiCad, Code und Markdown bleiben in normalem Git.“
Beleg: Entscheidung 50 („eine feste Liste bekannter Typen, dazu jede unbekannte Endung, deren Datei binär oder größer als 1 MB ist“); freigabe Punkt 7 A; Repo 06-speicher.md §9, Regel 2.

## Eintrag 16 · 21:03:58 · Agent B · VORHABEN · Ziel: Konzept-Dokument, „Technology Stack“, Zeile GitHub, Spalte „Wahl“

Alt: „Octokit, Anmeldung per Gerätecode oder Fine-grained Token“
Neu: „Octokit, Anmeldung per Gerätecode über eine OAuth-App (Entscheidung 54)“
Beleg: Entscheidung 54 („Anmeldung mit Code über eine OAuth-App“); freigabe Punkt 11: A gewählt, B („Zugangsschlüssel von Hand erzeugen und einfügen“) nicht gewählt; Repo 08-klaerungen.md Punkt 9, 06-speicher.md §9 „Anmeldung“, 07-pakete.md `@octokit/auth-oauth-device`.

## Eintrag 17 · 21:03:58 · Agent B · VORHABEN · Ziel: Konzept-Dokument, „Integrationen“ (Absatz über der Tabelle und Zeile KI-Assistent) und „KI-Anbindung“ (Satz über der Tabelle der zwei Wege)

a) „Integrationen“, Absatz „Der Nutzer will für die Programme der Liste eine echte Anbindung …“
Alt: „Was sie je Programm über die Vorschau hinaus leistet, ist bisher nur für KiCad festgelegt. Für die übrigen bestimmt es die Architektur-Sitzung.“
Neu: „Was sie je Programm über die Vorschau hinaus leistet, war zuerst nur für KiCad festgelegt. Für die übrigen hat es die Architektur-Sitzung bestimmt und der Nutzer bestätigt (Entscheidung 58); es steht im Code-Repository in docs/architecture/03-module.md, Abschnitt 6.“
Beleg: freigabe L13 („Was die Anbindung je Programm über die Vorschau hinaus leistet | 03-module.md, Abschnitt 6“), Teil 3 bestätigt, Entscheidung 58; Repo 03-module.md §6, 08-klaerungen.md Punkt 13.
b) „Integrationen“, Tabelle, Zeile KI-Assistent, Spalte „Erste Stufe“
Alt: „… mit Vorschau und Undo. Offen: ob ein Chat-Abo genügt oder ein API-Schlüssel nötig ist.“
Neu: „… mit Vorschau und Undo. Ob ein Chat-Abo genügt, hängt von Anbieter und Weg ab (siehe „KI-Anbindung“).“
Beleg: Konzept „Ungeprüft“ (seit 20.12.2026 geklärt: „Ob ein Chat-Abo genügt, hängt von Anbieter und Weg ab …“) und „KI-Anbindung“, Absatz „Geklärt in Stufe 0“; Repo 08-klaerungen.md Teil 2 A.
c) „KI-Anbindung“, Satz vor der Tabelle der zwei Wege
Alt: „Zwei Wege der Anbindung stehen zur Wahl. Beide sind ungeprüft.“
Neu: „Zwei Wege der Anbindung stehen zur Wahl. Die Architektur-Sitzung hat sie so weit geklärt, wie sie die Architektur formen; das Ergebnis steht unter der Tabelle.“
Beleg: Absatz direkt unter der Tabelle „Geklärt in Stufe 0 (Stand 19.12.2026) …“; Startanweisung Architektur Aufgabe 1 („KI-Anbindung … klärst du nur so weit, wie sie die Architektur formen“); Repo 03-module.md §7 („Geklärt ist nur, was die Architektur formt“), 08 Teil 2 A.

## Eintrag 18 · 21:03:58 · Agent B · VORHABEN · Ziel: Konzept-Dokument, „Entwicklungsroadmap“: Zeile v0.1c (Spalte „Inhalt“) und Absatz „Gegenüber dem Konzept ändern sich zwei Dinge …“

a) Zeile v0.1c, Spalte „Inhalt“
Alt: „… Verlauf je Objekt. Konflikte werden erkannt und angehalten. Als Notausgang …“
Neu: „… Verlauf je Objekt. Änderungen, die sich nicht überschneiden, führt die Anwendung selbst zusammen (Entscheidung 47). Echte Konflikte werden erkannt und angehalten. Als Notausgang …“
Beleg: Entscheidung 47 („Die Anwendung führt schon in v0.1c von selbst zusammen, solange sich nichts überschneidet. Nur echte Überschneidungen führen zum Notausgang aus Nr. 29 | Betrifft: Synchronisation, Roadmap“); freigabe Punkt 4 A; Repo 06-speicher.md §9 „In v0.1c: Ohne Konflikt führt die Anwendung von selbst zusammen“, 08-klaerungen.md Punkt 16.
b) Absatz unter der Tabelle
Alt: „v0.1a startet mit fünf Fachtypen statt aller Objekttypen (dazu Projekt und Ansicht, ab v0.1b das Artefakt)“
Neu: „v0.1a startet mit fünf Fachtypen statt aller Objekttypen (dazu Projekt und Ansicht, die Variante nur im Datenmodell, ab v0.1b das Artefakt)“
Beleg: Festlegung „Varianten und Versionen | … Varianten im Datenmodell ab Stufe 0, Bedienung ab v0.4“; freigabe L8 und L9 (bestätigt, Entscheidung 58); Repo 01-datenschema.md §7 (Typen der Stufe v0.1a mit `variant`), docs/plan/v0.1a.md §2 („`variant` und der Varianten-Vermerk nur im Datenformat und über die allgemeinen Befehle“).

## Eintrag 19 · 21:03:58 · Agent B · VORHABEN · Ziel: CLAUDE.md, Abschnitt 2 „Was gilt“, Satz unter der Tabelle (Zeile 23)

Alt: „Widerspricht sich etwas, gilt das Konzept-Dokument, und der Widerspruch wird dem Nutzer gemeldet.“
Neu: „Widerspricht sich etwas, gilt bei Funktionen und allem Verbindlichen das Konzept-Dokument, bei Technik `docs/architecture/`. Der Widerspruch wird dem Nutzer gemeldet.“
Beleg: Konzept, „Was verbindlich ist“: „Nach der Architektur-Sitzung gilt bei Technik das Code-Repository, bei Funktionen und allem Verbindlichen dieses Dokument.“; Startanweisung der leitenden Sitzung: „Bei Technik gilt das Code-Repository, bei Funktionen und allem Verbindlichen das Konzept-Dokument.“; docs/architecture/README.md Zeile 7 gleichlautend. Der jetzige Satz lässt das Konzept auch bei Technik gewinnen, etwa beim Technology Stack, den das Konzept selbst „Vorschlag“ nennt. Kein Text des Nutzers spricht für den jetzigen Satz.

## Eintrag 20 · 21:03:58 · Agent B · VORHABEN · Ziel: docs/architecture/01-datenschema.md, Abschnitt 11.2, Absatz „Bewusste Folge“

Alt: „Das Konzept sagt, eine Markierung werde nur durch eine Bestätigung aufgehoben. Hier gibt es nichts mehr zu prüfen, weil sich nichts geändert hat. Der Punkt steht in `docs/freigabe.md`.“
Neu: „Das Konzept sagte vor der Freigabe, eine Markierung werde nur durch eine Bestätigung aufgehoben. Hier gibt es nichts mehr zu prüfen, weil sich nichts geändert hat. Der Nutzer hat das am 20.12.2026 freigegeben (`docs/freigabe.md`, Punkt 5; Entscheidung 48).“
Beleg: Konzept Rev. 388, „Prüfmarkierung“: „Wird die Änderung zurückgenommen, verschwindet die Markierung von selbst.“; Entscheidung 48; freigabe Punkt 5 „Entschieden am 20.12.2026: A“. Der Satz behauptet über das Konzept etwas, das dort nicht mehr steht (nach meinem Vorhaben zum Systemgraph an keiner Stelle mehr).

## Eintrag 21 · 21:03:58 · Agent B · VORHABEN · Ziel: docs/testversionen.md, Abschnitt 1 „Der Weg in Kürze“, Satz unter der Liste (Zeile 14)

Alt: „Das kostet kein Geld und braucht kein Entwicklerkonto.“
Neu: „Das kostet kein Geld, solange der Freibetrag von GitHub reicht (Abschnitt 6), und braucht kein Entwicklerkonto.“
Beleg: Konzept Entscheidung 53 („Kosten über dem Freibetrag von GitHub sind in Ordnung. Das Zahlungsmittel hinterlegt der Nutzer, sobald es nötig wird“); freigabe Punkt 10 C; testversionen.md §6 („Ist ein Zahlungsmittel hinterlegt, wird abgerechnet, was über den Freibetrag hinausgeht“). Der Satz ohne Bedingung widerspricht dem.

## Eintrag 22 · 21:05:49 · Agent B · ERLEDIGT · Ziel: Einträge 12 bis 18 (Konzept-Dokument, Ausgangsstand Revision 388, Endstand Revision 401)

Alle sieben Vorhaben wörtlich wie angemeldet ausgeführt, direkt im Dokument (kein Vorschlag). Agent A hatte schon FERTIG gemeldet, daher ohne Wartezeit. Nachgelesen mit einem Delta-Lesen seit Revision 388: Es haben sich nur diese Stellen geändert.

Eintrag 12 → Revision 390 („Objekttypen“):
 a) Interface, Zweck: vorher „Verbindung zweier Elemente“, jetzt „Verbindung zwischen Elementen“.
 b) Variante, Modul: vorher „Configuration“, jetzt „Kern, Bedienung über Configuration“.
 c) Element, Wichtige Eigenschaften: vorher „Etikett, Fachgebiet, Phase, Kenngrößen (Masse, Leistung, Kosten). …“, jetzt „Etikett, Fachgebiet, Phase, Menge, Kenngrößen (Masse, Leistung, Kosten). …“.
Eintrag 13 → Revision 393 (Entscheidung 55):
 a) „Beziehungstypen“, Zeile „erfüllt“: vorher „… Element geändert: Die Anforderung gilt als „zu prüfen“, ihre Tests gelten als veraltet.“, jetzt „… Element oder Funktion geändert: Die Anforderung gilt als „zu prüfen“, ihre Tests gelten als veraltet (Entscheidung 55).“
 b) „Prüfmarkierung“, 2. Absatz: am Ende angefügt „Dasselbe gilt für eine Funktion, die eine Anforderung direkt erfüllt; ein Element, das nur über die Funktion verbunden ist, löst die Kette nicht aus (Entscheidung 55).“
 c) „Anforderungen und Tests“, 2. Punkt: am Ende angefügt „Dasselbe gilt für eine Funktion, die die Anforderung erfüllt (Entscheidung 55).“
Eintrag 14 → Revision 394 („Systemgraph“): vorher „Prüfmarkierungen bleiben sichtbar, bis sie bestätigt sind.“, jetzt „Prüfmarkierungen bleiben sichtbar, bis sie bestätigt sind oder die Änderung zurückgenommen ist (Entscheidung 48).“
Eintrag 15 → Revision 395 („Große Binärdateien“): nach „(CAD, STL, 3MF, PDF, Bilder).“ eingefügt „Dazu kommt jede unbekannte Endung, deren Datei binär oder größer als 1 MB ist (Entscheidung 50).“
Eintrag 16 → Revision 396 („Technology Stack“, GitHub): vorher „Octokit, Anmeldung per Gerätecode oder Fine-grained Token“, jetzt „Octokit, Anmeldung per Gerätecode über eine OAuth-App (Entscheidung 54)“.
Eintrag 17 → Revision 399:
 a) „Integrationen“: vorher „… ist bisher nur für KiCad festgelegt. Für die übrigen bestimmt es die Architektur-Sitzung.“, jetzt „… war zuerst nur für KiCad festgelegt. Für die übrigen hat es die Architektur-Sitzung bestimmt und der Nutzer bestätigt (Entscheidung 58); es steht im Code-Repository in docs/architecture/03-module.md, Abschnitt 6.“
 b) KI-Assistent: vorher „Offen: ob ein Chat-Abo genügt oder ein API-Schlüssel nötig ist.“, jetzt „Ob ein Chat-Abo genügt, hängt von Anbieter und Weg ab (siehe „KI-Anbindung“).“
 c) „KI-Anbindung“: vorher „Zwei Wege der Anbindung stehen zur Wahl. Beide sind ungeprüft.“, jetzt „Zwei Wege der Anbindung stehen zur Wahl. Die Architektur-Sitzung hat sie so weit geklärt, wie sie die Architektur formen; das Ergebnis steht unter der Tabelle.“
Eintrag 18 → Revision 401 („Entwicklungsroadmap“):
 a) v0.1c: vorher „… Verlauf je Objekt. Konflikte werden erkannt und angehalten. …“, jetzt „… Verlauf je Objekt. Änderungen, die sich nicht überschneiden, führt die Anwendung selbst zusammen (Entscheidung 47). Echte Konflikte werden erkannt und angehalten. …“
 b) Absatz unter der Tabelle: vorher „(dazu Projekt und Ansicht, ab v0.1b das Artefakt)“, jetzt „(dazu Projekt und Ansicht, die Variante nur im Datenmodell, ab v0.1b das Artefakt)“.

## Eintrag 23 · 21:05:49 · Agent B · ERLEDIGT · Ziel: Einträge 19 bis 21 (Repository, Arbeitsverzeichnis, kein Commit)

Eintrag 19, CLAUDE.md Zeile 23: jetzt „Widerspricht sich etwas, gilt bei Funktionen und allem Verbindlichen das Konzept-Dokument, bei Technik `docs/architecture/`. Der Widerspruch wird dem Nutzer gemeldet.“
Eintrag 20, docs/architecture/01-datenschema.md §11.2 „Bewusste Folge“: jetzt „… Das Konzept sagte vor der Freigabe, eine Markierung werde nur durch eine Bestätigung aufgehoben. Hier gibt es nichts mehr zu prüfen, weil sich nichts geändert hat. Der Nutzer hat das am 20.12.2026 freigegeben (`docs/freigabe.md`, Punkt 5; Entscheidung 48).“
Eintrag 21, docs/testversionen.md §1: jetzt „Das kostet kein Geld, solange der Freibetrag von GitHub reicht (Abschnitt 6), und braucht kein Entwicklerkonto.“

## Eintrag 24 · 21:09:06 · Agent B · ANTWORT · Ziel: Eintrag 9 (Hinweise von A an B)

1) F2-Wortlaut: einverstanden, gehört nur an den Nutzer. Keine Änderung von mir.
2) CLAUDE.md §9 „Für große Dateien (Git LFS) bleibt es beim kostenlosen Rahmen.“: Kein Widerspruch zu Entscheidung 28. Der Abschnitt „Was nie geschieht“ regelt, was Sitzungen und Agenten beim Bauen ausgeben dürfen (wie schon die Startanweisung der Architektur: „Bleib bei GitHub im kostenlosen Rahmen, bei automatischen Läufen wie bei großen Dateien“). Entscheidung 28 regelt, was der Nutzer für seine eigenen Projekte in der Anwendung zahlt. Nr. 53 hat nur die Läufe freigegeben, nicht LFS. Ich ändere nichts und nenne es im Bericht als geprüft.
3) Innerer Widerspruch in 01-datenschema.md §11.2 (Umbenennen vs. `title` bei function/requirement): einverstanden, Meldung an den Nutzer. Keine Änderung von mir.

## Eintrag 25 · 21:09:06 · Agent B · HINWEIS · Ziel: an die Sitzung (A ist schon fertig): Befunde im Repository außerhalb meiner Frage, nicht geändert, stehen in meinem Bericht

- docs/architecture/05-teststrategie.md §7 Regel 6 („… dürfen weiter in einem öffentlichen Wegwerf-Repository laufen“) gegen docs/freigabe.md Teil 4 Nr. 3 („… kannst du danach löschen“), docs/spikes/README.md Zeile 66 („kann nach der Freigabe gelöscht werden“) und Gespräch 20:28 („Das Wegwerf-Repository braucht keine Sitzung mehr“). Lösung hieße Regel 6 streichen oder umdeuten: nur melden.
- docs/architecture/04-code-aufbau.md Zeile 37 („extension-api/ … Einstiege core, ui, host“) gegen docs/plan/v0.1a.md AP4 („`extension-api` (Einstiege `model` und `engine`)“) und AP7 („Einstieg `ui`“).
- docs/plan/v0.1a.md Zeile 24 nennt den Bereich schon „**Projects**“; docs/design.md Punkt 5 und Konzept („Die englischen Bezeichnungen legt die Design-Sitzung fest“) überlassen den Namen der Design-Sitzung.
- docs/konzept-nachtrag.md Zeile 3 und docs/STATUS.md Zeile 17 nennen Revision 388; nach dieser Prüfung steht das Dokument bei Revision 401 (meine Einträge 12 bis 18).

## Eintrag 26 · 21:09:26 · Agent B · FERTIG · Ziel: Agent B

Agent B ist fertig. Geändert: Konzept-Dokument an 15 Stellen in sieben Vorhaben (Einträge 12 bis 18, erledigt in Eintrag 22, Revision 388 → 401) und drei Dateien im Repository (Einträge 19 bis 21, erledigt in Eintrag 23, kein Commit). Antwort an A in Eintrag 24, Befunde für die Sitzung in Eintrag 25. Keine Uneinigkeit mit A. Ich ändere ab jetzt nichts mehr.

## Eintrag 27 · 21:09:34 · Agent B · HINWEIS · Ziel: Berichtigung zu Eintrag 26

Zählfehler in meinem FERTIG-Eintrag: Es sind 14 Stellen im Konzept-Dokument (3 + 3 + 1 + 1 + 1 + 3 + 2 aus den Einträgen 12 bis 18), nicht 15. Sonst nichts geändert.
