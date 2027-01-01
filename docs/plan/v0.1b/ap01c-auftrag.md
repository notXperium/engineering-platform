# Auftrag AP1c Speicher der Stilprüfung

| | |
| --- | --- |
| Stufe | v0.1b |
| Zweig, den du anlegst | `ap/v0.1b/01c-stilpruefung` |
| Basis | Zweig `stufe-v0.1b`; den Commit nennt dir die leitende Sitzung in der Startnachricht |
| Rolle | Bau-Agent (`builder`), Opus, Denkstufe hoch (`high`) |
| Dein Bericht | `docs/plan/v0.1b/ap01c-bericht.md` in deinem Zweig |
| Runde | 0 (erster Auftrag) |

## 1. Ziel

`pnpm check` besteht wieder auf dem Mac-Rechner bei GitHub, und das bleibt so, wenn das Repository bis zum Ende der Stufe weiter wächst. Heute geht dort dem Schritt „lint“ der Arbeitsspeicher aus. An dem, was geprüft wird, ändert sich nichts: dieselben Dateien, dieselben Regeln.

## 2. Was gemessen ist

- Lauf 53148985798 (Pull Request Nr. 27, AP4b), Mac, 01.01.2027, 14:07 UTC: `pnpm check`, Schritt „lint“, endet nach 167,8 s mit „JavaScript heap out of memory“ bei rund 2 GB. Der Mac-Rechner bei GitHub hat 7 GB; Node erlaubt dort von sich aus rund 2 GB. Protokoll: `/tmp/claude-0/s/217207265439/scratchpad/ci/ap04b-mac.txt`.
- Derselbe Schritt am Mac in den Läufen davor: 88 s, dann zweimal rund 140 s (grün). Die Dauer stieg, weil die Speicherbereinigung gegen die Grenze arbeitete.
- Auf dem Rechner der Sitzung (16 GB, Node erlaubt rund 8 GB), gemessen von der Leitung mit `/tmp/claude-0/s/217207265439/scratchpad/peak.py`: `node tools/checks/lint.ts` braucht im Zweig der Stufe 80 s und in der Spitze 3.118 MB, im Zweig von AP4b (`ff472e6`) 83 s und 3.164 MB. Mit `node --max-old-space-size=2048 tools/checks/lint.ts` scheitert er im Zweig von AP4b nach 147 s.
- `tools/checks/lint.ts` prüft das ganze Repository in einem Prozess (`new ESLint().lintFiles(['.'])`, mit Typen).

Das Repository ist also an die Grenze des kleinsten Rechners gewachsen; AP4b hat sie nur als Erstes überschritten. Sechs Pakete mit Code kommen in dieser Stufe noch.

## 3. Umfang

Du wählst nach eigener Messung einen der zwei Wege oder beide zusammen, und begründest die Wahl mit Zahlen:

1. **In Teilen prüfen:** Die Stilprüfung läuft in mehreren Prozessen, jeder für einen Teil des Repositorys (etwa je Paket), nacheinander oder wenige zugleich. Dann bestimmt der größte Teil den Speicherbedarf, nicht das Ganze. Das ist der Weg, der mit dem Repository mitwächst; die Leitung bevorzugt ihn, wenn er einfach und die Dauer von `pnpm check` vertretbar bleibt.
2. **Ein fester Speicherwert** für den Prozess der Stilprüfung (`--max-old-space-size`), so gewählt, dass er auf dem Mac-Rechner bei GitHub neben den anderen Schritten von `pnpm check` Platz hat und für den Rest der Stufe reicht. Nenne dann, bei welcher Größe des Repositorys er wieder zu klein wird.

Bedingungen, gleich welcher Weg:

- **Nichts wird weniger geprüft.** Dieselben Dateien wie heute (ein Test hält fest, dass die Menge der geprüften Dateien dieselbe ist wie bei einem einzigen Lauf über `.`; kein Ordner fällt heraus, auch keine Datei außerhalb der Pakete), dieselben Regeln, dieselbe Ausgabe im Fehlerfall, und die zwei Zusatzregeln aus `lint.ts` (`eslint-disable` nur mit Grund; keine anderen Einstellungen für ESLint in einer Datei) gelten unverändert. Die bestehenden Tests in `tools/checks/` bestehen unverändert; dass ein eingebauter Verstoß in jedem Teil des Repositorys gefunden wird, zeigst du mit Gegenproben.
- **Belegt mit kleinem Speicher:** `pnpm check` besteht auf diesem Rechner, wenn jeder Prozess der Stilprüfung höchstens so viel Speicher bekommt wie auf dem Mac-Rechner bei GitHub (bei Weg 1: mit `--max-old-space-size=2048` für jeden Teil; bei Weg 2: mit dem gewählten Wert, und die Summe aller gleichzeitig laufenden Schritte bleibt unter 6 GB). Gemessen im Zweig der Stufe und mit dem Code von AP4b (`ff472e6`; hol ihn dir dafür in deinen Notizordner, nicht in deinen Zweig).
- **Dauer:** Nenne die Dauer von `pnpm check` vorher und nachher auf diesem Rechner. Sie darf sich höchstens verdoppeln; wird es mehr, meldest du es.
- Keine Grenze eines Tests, kein üblicher Wert und nichts an `.github/workflows/` wird geändert. Die eigene Frist des Tests der Prüfregeln (600 s, AP1b) bleibt; nenne, wie lange dieser Test danach braucht.

Nicht enthalten: alles andere an `pnpm check` und `pnpm test`; das Aufteilen der Läufe bei GitHub.

## 4. Dateien

| Du darfst anlegen und ändern | Du darfst nur lesen |
| --- | --- |
| `tools/checks/lint.ts`, `tools/checks/check.ts`, neue Dateien daneben für die Aufteilung und ihren Test | alles andere, auch `eslint.config.*`, `.github/**`, `package.json` |
| `docs/plan/v0.1b/ap01c-bericht.md` | |

`tools/checks/` ist geschützt; die Leitung setzt am Pull Request das Etikett `regeln`. Brauchst du eine weitere Datei, hältst du an und meldest es.

## 5. Abnahmepunkte

1. `pnpm check` besteht bei GitHub auf Linux, Windows und Mac, im Zweig der Stufe (dein Pull Request) und danach mit AP4b (das prüft die Leitung über den Pull Request Nr. 27).
2. Die Menge der geprüften Dateien und die Regeln sind dieselben wie vorher; ein Test hält es fest, Gegenproben zeigen es.
3. Der Bericht nennt Spitze des Speichers und Dauer vorher und nachher, mit Rohdaten, und die Begründung der Wahl.
4. `pnpm check` und `pnpm test` sind sauber.

## 6. Hinweise

- Eigene Ablage nur in `/tmp/claude-0/s/217207265439/scratchpad/ap01c/`. Jede Uhrzeit aus `date -u`.
- Daneben laufen die Eingangskontrolle und die Prüfung von AP4b; volle Läufe im Hintergrund und mit genug Zeit. Miss den Speicher, wenn möglich, während kein voller Lauf läuft, und nenne die Last dabei.
- Am Ende fährst du `pnpm check` und `pnpm test` einmal ganz. `pnpm test:app` ist nicht nötig: Du änderst nichts an der Anwendung.
- Abschlussmeldung: höchstens 10 Zeilen.
