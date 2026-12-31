# Verlauf v0.1b

Eine Zeile je Ereignis, neueste unten. Nur anhängen. Uhrzeiten in UTC, jede mit `date -u` geholt.

- 28.12. 18:03 Sitzung begonnen. Konzept-Dokument (Revision 477) samt den drei Schaubildern und das Repository gelesen, Voraussetzungen erfüllt
- 28.12. 18:08 Stufe begonnen, Zweig `stufe-v0.1b` vom Hauptzweig (`30ddc26`) angelegt. Das Repository war nur teilweise geholt und ist jetzt vollständig (K6)
- 28.12. 18:10 Stand, Messwerte und Verlauf angelegt; der Stand am Ende von v0.1a liegt als `docs/plan/v0.1a/status-am-ende.md`
- 28.12. 18:10 Proben K1, K2 und K7 gestartet (Mess-Agent, Manager-Agent). Probe K3: Diese Zeile kommt als Pull Request `ap/v0.1b/00-start`
- 28.12. 18:15 Proben: K1, K2, K3 (Pull Request Nr. 20, `548341e`), K5 und K6 bestanden; K7 nein (ein Manager kann keine Agenten starten); K4 wartet auf den Lauf am Pull Request Nr. 20
- 28.12. 18:15 Design geprüft (17 Werte gleich), Bausteine nachgelesen (Electron 46 noch Beta). Plan dem Nutzer gezeigt und nach der Testversion gefragt; warte auf sein Ja
- 28.12. 18:29 Auftrag für AP1 und Auftrag für die Skizzen 1 bis 3 geschrieben; Skizzen-Agent gestartet
- 28.12. 18:40 Skizzen 1 bis 3 geliefert (`98d3703`), von der Leitung angesehen, eine Korrekturrunde an 2 und 3 (`a30cdfb`, L-60), in den Zweig der Stufe übernommen. K4 am Pull Request Nr. 20 ohne Ergebnis (Lauf grün, kein Ereignis); wird an AP1 wiederholt
- 28.12. 18:58 Architektur für Dateien genau gefasst (`docs/architecture/` 01 bis 07 und README, L-61 bis L-67), Plan um Abschnitt 0 ergänzt, Beispielprojekt beschrieben; `pnpm check` sauber. Als Nächstes: Prüf-Agent liest die Architektur
- 28.12. 19:04 Prüf-Agent für die Architektur gestartet (`aaa6ad88580cb16d9`). Die Regeln zu Nr. 91 in `docs/design.md` und im Konzept-Dokument (Revision 482) eingetragen
- 28.12. 19:30 Prüfbericht zur Architektur abgelegt (25 Befunde, 4 „muss“) und eingearbeitet: Abgleich neu gefasst, Gedächtnis im Index, Plan auf zwölf Pakete (L-68 bis L-70). Auftrag für AP2 vorab geschrieben. Skizze 1 liegt dem Nutzer vor
- 28.12. 19:43 Nachprüfung der Architektur: vier Pflichtpunkte behoben, zehn neue Befunde (einer „muss“) eingearbeitet (L-71). Kein Agent läuft. Offen beim Nutzer: Plan, Testversion, Skizze 1
- 28.12. 19:48 Aufträge für AP4a, AP3 und AP5b vorab geschrieben. Schritt 0 ist bis auf das Design für „Files“ (wartet auf das Ja zu den Skizzen) fertig. Gebaut wird nach dem Ja des Nutzers zum Plan
- 31.12. 07:30 Antwort des Nutzers: Ja zum Plan (zwölf Pakete), „Test version 4“ noch nicht geöffnet, Ja zur Skizze 1. AP1 wird gestartet; Skizze 2 geht an den Nutzer
- 31.12. 07:38 AP1 läuft seit 07:31 (`a681c63ad135f1e9f`). Skizze 2 bestätigt; bei gleichem Namen fragt die Anwendung (Entscheidung des Nutzers, Nr. 95). Skizze 3 geht an den Nutzer
- 31.12. 07:45 Skizze 3 bestätigt (Nr. 96). Design für „Files“ in `docs/design.md` (10.9) und im Konzept-Dokument (Revision 495) eingetragen. AP1 läuft
- 31.12. 11:05 AP1 fertig gemeldet (`32d96f0`), nur auf Linux ausgeführt. Gespräch der Leitung zum ersten Mal zusammengefasst; nichts verloren
- 31.12. 11:11 AP1 Eingangskontrolle bestanden (5.122 Tests, 197 s)
- 31.12. 11:13 Pull Request Nr. 21 für AP1, mit `regeln` und `voll`; Prüf-Agent wird gestartet
- 31.12. 11:46 AP1 erster voller Lauf: Linux und Windows grün, Mac rot an einer Messung (Kasten ziehen bei 500 Kästen); der Mac-Auftrag läuft ein zweites Mal
- 31.12. 11:57 AP1 Prüfung: nicht bestanden, 3 Befunde „muss“, 5 „sollte“ (Runde 1)
- 31.12. 12:00 AP1 Korrekturauftrag geschrieben, Bau-Agent fortgesetzt
- 31.12. 12:50 AP1: Mac auch im zweiten Lauf, der lief, rot am selben Test (ein Versuch dazwischen ohne Rechner abgebrochen); es liegt am Paket; Werte beim Bau-Agenten
- 31.12. 13:55 AP1 Runde 1: Bau-Agent hat hochgeladen (bis 38548e7); Lauf auf 1167f73: Linux und Windows grün, Mac von GitHub ohne Rechner abgebrochen; Lauf auf 38548e7 läuft
- 31.12. 14:20 AP1 Runde 1: voller Lauf auf 38548e7 grün auf Linux, Windows und Mac (Mac 500 Kästen wieder bei 31 bis 36 ms); der Erfolg kam als Ereignis an (K4)
- 31.12. 14:21 AP1 Runde 1 fertig gemeldet (95b720b); 14:25 Eingangskontrolle bestanden (5.160 Tests); 14:26 Prüf-Agent für die Nachprüfung fortgesetzt
- 31.12. 14:48 AP1: voller Lauf auf 95b720b grün auf Linux, Windows und Mac
- 31.12. 15:08 AP1 Nachprüfung: bestanden mit Auflagen (eine Auflage: Zeichnen zurück auf 29; fünf kleinere Punkte); 15:10 Korrekturauftrag Runde 2, Bau-Agent fortgesetzt (L-72)
- 31.12. 15:33 AP1 Runde 2 fertig gemeldet (5a13696); 15:37 Eingangskontrolle bestanden (5.164 Tests); 15:38 kurze Nachprüfung gestartet
- 31.12. 15:55 AP1 Nachprüfung Runde 2: bestanden, keine neuen Befunde; bei GitHub Linux grün, Mac ohne Rechner abgebrochen (wird neu gestartet)
- 31.12. 15:57 AP1: Windows grün auf 5a13696; Mac-Auftrag neu gestartet, läuft seit 16:07
- 31.12. 16:14 Rechner der Sitzung war angehalten und wurde fortgesetzt (zwischen 15:58 und 16:14); kein Agent lief, nichts verloren
- 31.12. 16:31 AP1: Mac grün auf 5a13696 (zweiter Versuch nach Abbruch ohne Rechner); damit alle drei Systeme grün; Zusammenführen beginnt
- 31.12. 16:37 AP1 zusammengeführt (1fc0da3), Pull Request Nr. 21 geschlossen; Zweig der Stufe: check und test sauber (5.164 Tests)
- 31.12. 16:39 Abnahmepunkt 4 nachgetragen (CLAUDE.md, arbeitsweise 7.1, 05-teststrategie 6); Verbrauch Dezember: 373 Läufe, 0 US-Dollar berechnet (privat wären es 152,06)
- 31.12. 16:40 AP2 gestartet (Bau-Agent, Basis 0126bb6)
