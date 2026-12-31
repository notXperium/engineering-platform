# AP2 Nacharbeit an der Oberfläche: Aufzeichnungen der Leitung

Auftrag `ap02-auftrag.md`, Bericht `ap02-bericht.md` (im Zweig `ap/v0.1b/02-nacharbeit`), Prüfbericht `ap02-pruefung.md` (folgt). Pull Request Nr. 22.

## Ablauf

| Wann (UTC) | Was |
| --- | --- |
| 31.12., 16:40 | Bau-Agent gestartet (`a4b44ab4be537e3da`, Opus 5.6, `high`), allein auf dem Rechner, Basis `0126bb6` |
| bis 16:47 | Zwei Rückfragen des Bau-Agenten mit Bildern der echten Anwendung beantwortet (L-73): Die Spalte für Zahlen ist 100 statt 84 px breit, weil „150 g“ mit dem Etikett „Total“ links angeschnitten war; die Einheit nimmt beim Bearbeiten in der Zelle nur ihre eigene Breite; den erzeugten Block in `docs/design.md` erzeugt der Bau-Agent mit `build-doc.mjs`. `docs/design.md` (10.1, 11.4) und das Konzept-Dokument nachgezogen (`0212a0a`) |
| danach | Dritte Rückfrage: Mit 100 passt „Elements“ genau (912), aber die Greiffläche der letzten Spalte ragt 2,5 px hinaus und erzeugt 3 px Querrollen. Antwort: Die Greiffläche liegt an der letzten Spalte innen, mit Tests; der Wert bleibt 100 |
| 17:45 bis 18:11 | Erster ganzer Lauf des Bau-Agenten: `pnpm test` sauber (177 s); `pnpm test:app` mit zwei Fehlern (1.009 s): eine feste Breite in einem bestehenden Test und ein echter Fehler des neuen Standes (ein Menü, das noch ausblendet, schloss beim erneuten Öffnen sofort wieder). Beide behoben (`2498362`) |
| 18:24 bis 18:45 | Zweiter ganzer Lauf des Bau-Agenten: `pnpm test` 170 s, `pnpm test:app` 1.039 s, beide sauber |
| 18:45 | fertig gemeldet: `3a2db04`, Code zuletzt geändert in `2498362`; nur auf Linux ausgeführt. Zählerstand des Agenten: 711.749 Tokens, 180 Werkzeugaufrufe, 2 h 6 min |
| 18:50 | Eingangskontrolle bestanden (siehe unten) |
| 18:50 | Pull Request Nr. 22 angelegt, Etikett `voll` (keine geschützte Datei geändert, deshalb ohne `regeln`; der Lauf „Protected files“ ist grün). Benachrichtigung eingeschaltet. Lauf 53020220043 |
| 18:51 | Prüf-Agent gestartet (`a47397641b05b9fc2`, Fable 5.2, `high`), mit neun Fragen der Leitung (unter anderem zum Einstieg `radix-ui/internal`, zu den geänderten bestehenden Tests und zu den Tasten in kurzer Folge) |
| 18:55 | Der Mac-Auftrag des Laufs 53020220043 bekommt einen Rechner |
| 19:07 | `pnpm app:build`, `pnpm app:self-test`, `pnpm test:app` der Leitung auf `3a2db04` sauber (30 Dateien, 411 Tests, 1.015 s), während der Prüf-Agent daneben arbeitete; Faktoren der Vergleichsarbeit 0,87 bis 1,09 |
| 19:26 | **Lauf 53020220043 auf `3a2db04` grün auf Linux (19:11), Windows (19:17) und Mac (19:26), im ersten Versuch.** Tests: Linux 5.216 und 411, Windows 5.185 und 411, Mac 5.203 und 417. Mac, 500 Kästen, 95 % der Bilder: Schieben 19,2, Zoomen 35,4, Kasten ziehen 33,1, Subsystem ziehen 19,0 ms (Grenze 50,5). Der Erfolg kam als Ereignis an |
| 19:40 | Prüfbericht: **bestanden mit Auflagen**, 0 „muss“, 6 „sollte“ (ein `Esc` beim Zusammensetzen eines Zeichens schließt Dialog und Popover; das Menü des Systems auf dem Mac richtet sich nicht nach dem Ort des Fokus; feste Zeitfenster in neuen Tests; Zahlen ohne Rohdaten; `radix-ui/internal` nirgends festgehalten; das Halten der Tasten endet nicht immer). 20 Gegenproben, alle bemerkt. Zählerstand des Prüf-Agenten: 349.608 Tokens, 113 Werkzeugaufrufe, 49 min |
| 19:43 | Die Leitung hat die Befunde 1, 2 und 6 am Code nachgelesen (stimmen) und entschieden, alle sechs beheben zu lassen (L-74); Korrekturauftrag in `ap02-auftrag.md`, „Korrektur, Runde 1“ (K1 bis K6); Bau-Agent fortgesetzt |
| bis 19:47 | Leitung: `docs/design.md` (10.8, 10.2, 16) und das Konzept-Dokument (Revision 501) um die drei Vorschläge des Bau-Agenten ergänzt; `07-pakete.md`, Hinweis 17 zu `radix-ui/internal`; `pnpm check` im Zweig der Stufe sauber |
| 20:29 | Der Bau-Agent lädt nach 45 Minuten den Zwischenstand `1ebdf08` hoch. Lauf 53033555759 darauf: Linux (20:51) und Windows (20:58) grün; den Mac-Auftrag bricht GitHub um 20:44 ab, ohne dass er lief (kein Mac frei). Nicht neu gestartet, der Stand ist überholt |
| 20:59 | Runde 1 fertig gemeldet: `5193d26`, Code zuletzt geändert in `c39414d`. K1 bis K6 erledigt; dazu ein bestehender Test berichtigt, der seit Runde 0 vom Zeitpunkt abhing (sein eigener ganzer Lauf auf `1ebdf08` war daran rot: `pnpm test:app`, 1.206 s, Ausgang 1). Zählerstand des Agenten: 808.823 Tokens (enthält Runde 0), 30 Werkzeugaufrufe, 1 h 16 min. Lauf 53037357708 beginnt |
| 21:00 | Die Leitung liest den Unterschied am Code ganz (acht Dateien ohne die Tests, dazu die geänderten Zeitfenster in `components.test.ts` und `closing-dialog.test.ts`); Prüf-Agent für die kurze Nachprüfung fortgesetzt |
| 21:05 | Eingangskontrolle auf `5193d26`: `pnpm check` sauber, `pnpm test` sauber (158 Dateien, 5.223 Tests, 278 s neben dem Prüf-Agenten, Schutzvorrichtungen 52 von 52), `pnpm app:build`, `pnpm app:self-test` sauber |
| 21:18 | Nachprüfung: **bestanden**, 0 „muss“, 3 „sollte“ (zwei klein, einer nicht aus diesem Paket); 9 Gegenproben, alle bemerkt. Zählerstand des Prüf-Agenten: 440.255 Tokens (enthält die erste Prüfung), 28 Werkzeugaufrufe, 17 min. Entscheidung der Leitung: keine zweite Runde (L-75) |
| 21:27 | **`pnpm test:app` der Leitung auf `5193d26` rot:** 412 von 413 Tests; `projects-service.test.ts`, „asks before changes are lost that cannot be written (P12)“: Der Klick auf „Try again“ findet die Schaltfläche nicht mehr (1.100 s) |
| 21:33 | Lauf 53037357708 auf `5193d26` grün auf Linux (21:21), Windows (21:26) und Mac (21:33). Der Test der Leitung allein scheitert wieder |
| 21:37 | Der Test allein, zehnmal auf `5193d26`: 3 grün (2,8 bis 3,0 s), 7 rot |
| 21:39 | Derselbe Test allein, zehnmal auf dem Zweig der Stufe (Code wie vor dem Paket, eigens gebaut): 10 grün (1,9 bis 2,0 s). Also liegt es am Paket: Der Weg des Tests ist rund 0,9 s länger, weil beantwortete Dialoge und Menüs jetzt ausblenden, und trifft den eigenen neuen Versuch des Dienstes nach 1 s (`RETRY_AFTER_MS`) |
| 21:42 | Korrekturauftrag Runde 2 (`ap02-auftrag.md`): K7 der Test, dazu K8 und K9 (die zwei kleinen Punkte der Nachprüfung, L-75 geändert); Bau-Agent fortgesetzt |
| 22:27 | Der Bau-Agent lädt nach 45 Minuten den Zwischenstand `59d5555` hoch (Lauf 53048474670, beim nächsten Hochladen von selbst abgebrochen) |
| 22:38 | Runde 2 fertig gemeldet: `a665d78`, Code zuletzt geändert in `59d5555`. K7: Der Test drückt „Try again“ erst fünfmal an der beschädigten Datei, wartet einen eigenen Versuch des Dienstes ab und prüft am Protokoll des Dienstes, dass die Anfrage des Fensters geschrieben hat; laut Bericht 26 von 26 grün. K8, K9 behoben. `pnpm test:app` des Bau-Agenten zweimal ganz sauber (im Protokoll der Sperre nachgesehen). Zählerstand: 874.785 Tokens (alle Runden), 25 Werkzeugaufrufe, 55 min. Lauf 53049738689 beginnt |
| 22:39 | Die Leitung liest den Unterschied (drei Dateien ohne die neuen Tests); Prüf-Agent für die zweite kurze Nachprüfung fortgesetzt; Eingangskontrolle beginnt |
| 22:43 | `pnpm test` der Leitung: **ein Fehler aus Überlast** (5.231 von 5.232): der erste Test von `object-table.test.tsx` lief in die allgemeine Grenze von 5 s (5,3 s statt 0,5 bis 0,8 s), während der Prüf-Agent daneben `pnpm check` und einen Bau fuhr |
| 22:50 | Der Test P12 allein im Prüfstand: **25 von 25 grün** (13,0 bis 14,0 s) |
| 22:52 | Zweite Nachprüfung: **bestanden**, 0 „muss“, 1 „sollte“ (der Test trägt zwei Annahmen über `RETRY_AFTER_MS` als eigene Zahlen; kommt in den Auftrag von AP6a). Zählerstand des Prüf-Agenten: 501.646 Tokens (alle Runden), 27 Werkzeugaufrufe, 13 min |
| 23:03 | **Linux bei GitHub rot** an einer Messzeile des Dienstes (Schreiben im Median 103,9 ms bei Grenze 100; die Platte des Rechners war langsam: Vergleichsarbeit 1,41- und 2,38-fach). Das Paket fasst diesen Weg nicht an. Ein Kommentar am Pull Request erklärt es |
| 23:09 | `pnpm test:app` der Leitung auf `a665d78` sauber (30 Dateien, 413 Tests, 1.136 s) |
| 23:12 | `pnpm test` der Leitung allein wiederholt: sauber (159 Dateien, 5.232 Tests, 188 s). Windows (23:06) und Mac (23:11) bei GitHub grün; Mac, 500 Kästen: 19,4; 33,9; 50,3; 19,1 ms (Kasten ziehen knapp unter der Grenze 50,5; in den zwei Läufen davor 33,1 und 33,4) |
| 23:13 | Den gescheiterten Linux-Auftrag einmal neu gestartet (zweiter Versuch des Laufs 53049738689) |
| 23:38 | **Linux grün im zweiten Versuch** (5.232 und 413 Tests; dieselbe Zeile im Median 59,8 ms, Vergleichsarbeit 1,09-fach). Der Lauf 53049738689 auf `a665d78` ist damit auf Linux, Windows und Mac grün. Das Ereignis hat die angehaltene Sitzung geweckt |
| 23:39 | Zusammengeführt (`103454a`, ohne Konflikte). Im Zweig der Stufe: `pnpm check` sauber, `pnpm test` sauber (5.232 Tests, 184 s) |
| 23:43 | Hochgeladen; Pull Request Nr. 22 zusammengeführt. Verbrauch: 385 Läufe im Dezember, 12 davon für AP2 (Linux 134, Windows 151, macOS 154 Minuten; zu Privatpreisen 11,86 US-Dollar, berechnet nichts) |

## Eingangskontrolle (31.12., 18:46 bis 18:50 UTC, Prüfstand `/home/user/pruefstand` auf `3a2db04`)

- `pnpm install --frozen-lockfile`: sauber, nichts geändert.
- `pnpm check`: sauber, 8 Schritte, 57 s.
- `pnpm test`: sauber, 157 Dateien, 5.216 Tests, Prüfwerkzeug „gueltig“, Schutzvorrichtungen 52 von 52; 164 s, nicht gewartet.
- 80 Dateien geändert (2.345 Zeilen dazu, 257 weg), alle im erlaubten Bereich des Auftrags: `packages/ui/**`, `packages/texts/src/tables.ts`, `packages/modules/architecture/src/ui/structure-view.tsx`, `apps/desktop/e2e/**`, der Bericht, dazu die gemeinsamen Dateien (`base.tokens.json`, die beiden `tokens.css`, `values.ts`, `docs/design.md`).
- `docs/design.md`: per Programm geprüft, dass alle geänderten Zeilen in erzeugten Blöcken liegen (`masse`, `verzeichnis`). `base.tokens.json`: nur die elf neuen Werte `size.table.column.*`; sie stimmen mit der Tabelle in 10.1 überein (Zahlen 100 nach L-73).
- Bericht vollständig: Test je Abnahmepunkt und je Punkt des Auftrags, Prüfbefehle mit Dauer, Entscheidungen, geänderte bestehende Tests mit Grund, Nicht geprüft, Für die Nachbarn.

## Was die Leitung selbst geprüft hat

- **Geänderte bestehende Erwartungen**, alle Stellen im Unterschied der Testdateien gelesen (18 Testdateien, 1.184 Zeilen dazu, 23 weg): das Abwarten im Abnahme-Test ist entfernt (Auftrag, Punkt 6); feste Breiten 168 und 184 sind jetzt aus den benannten Werten gerechnet; „Status“ ist 120 statt 160 breit; zwei Tooltip-Tests prüfen die Beschreibung statt des Titels, weil der Titel jetzt Platz hat; „5.000“ wird nicht mehr 5; der Vorschlag zu „12,345“ ist „12.3450“, weil „12.345“ selbst abgelehnt würde; zwei Löschungen bei offenem Graph laufen wie aus dem Inspector, weil der Graph Funktion und Notiz nicht zeigt. Kein Test gelöscht, keiner übersprungen, keine Wartezeit eingebaut.
- **Der Satz zu „5.000“** steht wörtlich so in `docs/design.md`, 17.1, Regel 10 („Enter 5000 or 5.0. “5.000” can be read both ways.“).
- **Ein Test, den sonst niemand rot sah** (Runde 1): Der ganze Lauf der Leitung an der gebauten Anwendung war rot, obwohl der ganze Lauf des Bau-Agenten auf demselben Code, die Nachprüfung und alle drei Systeme bei GitHub grün waren. Mit einem kleinen Skript (`p12-probe.sh` im Notizordner) den einen Test allein wiederholt: 3 von 10 grün auf dem neuen Stand, 10 von 10 auf dem alten. Rohdaten: `p12-new.txt`, `p12-base.txt` im Notizordner der Sitzung.
- **Bild für den Nutzer** („Elements“ bei 1440 × 900): kein Querrollen, „150 g“ mit „Total“ ganz zu sehen.
- **Bilder aus dem eigenen Lauf** (`apps/desktop/dist/pictures/` im Prüfstand): `tree-taking-out-first.png` (beim Ziehen erscheint „Not placed 0“ als markiertes Ziel unter dem Baum, das gezogene Element ist zurückgenommen); `table-cell-thousands.png` (der Satz hängt an der rechten Kante der Zelle und bleibt in der Tabelle); `palette-found-late-qwertzuiop.png` (der Titel beginnt mit „…with“, fünf Zeichen vor der Fundstelle, an einer Wortgrenze; das ist die Regel aus `docs/design.md`, 8.19: höchstens zwölf Zeichen davor).

## Für die Auswertung

- **Zwei Korrekturrunden, sieben Stunden** (16:40 bis 23:43 UTC), davon rund zweieinhalb Stunden Bau der elf Punkte. Der erste Bau war inhaltlich richtig: Die Prüfung fand keinen Pflichtpunkt, 20 Gegenproben wurden alle bemerkt.
- **Den einzigen Pflichtpunkt fand der eigene Lauf der Leitung**, nicht der Bau-Agent (sein ganzer Lauf auf demselben Code war grün), nicht der Prüf-Agent (er fuhr in der Nachprüfung `pnpm test:app` nicht ganz, wie von der Leitung erlaubt) und nicht GitHub (alle drei Systeme grün): ein Test, der seit dem Paket vom Zeitpunkt abhing. Erst das Wiederholen des einen Tests (3 von 10 grün, vor dem Paket 10 von 10) hat es gezeigt. Lehre: Die Leitung fährt `pnpm test:app` bei jedem Stand selbst, und ein einzelner roter Lauf wird nachgemessen, nicht neu gestartet.
- **Eine Behebung hat anderswo einen Test verschoben:** Flächen blenden jetzt aus (richtig nach `docs/design.md`, 16); dadurch dauerte ein fremder Test 0,9 s länger und traf eine Zeitannahme. Der Bau-Agent hatte denselben Effekt in Runde 0 schon an zwei anderen Tests bemerkt und behoben.
- **Überlast ohne volle Läufe:** Die Sperre aus AP1 ordnet `pnpm test` und `pnpm test:app`. `pnpm check` und ein Bau laufen ohne Sperre; einmal ließ das einen Test der Bausteine in die allgemeine Grenze von 5 s laufen. Für die Probe mit zweien wichtig.
- **GitHub:** einmal Linux rot an einer festen Schreib-Grenze auf einem Rechner mit langsamer Platte (die Vergleichsarbeit zeigte es: 1,41- und 2,38-fach); einmal neu gestartet, grün. Die Eichung gilt bei GitHub absichtlich nicht; die Zeilen `[computer]` haben aber sofort gezeigt, dass es am Rechner lag. Einmal Mac ohne Rechner abgebrochen.
- **Zwischenstände kosten Läufe:** Die Regel „spätestens alle 45 Minuten hochladen“ hat bei beiden Korrekturrunden einen zusätzlichen vollen Lauf auf drei Systemen ausgelöst (rund 1 US-Dollar zu Privatpreisen je Lauf, berechnet nichts).
- **Schreibaufwand der Leitung:** `docs/STATUS.md` wurde in diesem Paket rund 20-mal geändert und hochgeladen; dreimal stand zuerst eine Uhrzeit aus dem Kopf darin und musste berichtigt werden.
