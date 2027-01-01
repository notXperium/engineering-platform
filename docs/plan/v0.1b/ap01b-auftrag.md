# Auftrag AP1b Fristen der Prüfläufe

| | |
| --- | --- |
| Stufe | v0.1b |
| Zweig, den du anlegst | `ap/v0.1b/01b-fristen` |
| Basis | Zweig `stufe-v0.1b`; den Commit nennt dir die leitende Sitzung in der Startnachricht |
| Rolle | Bau-Agent (`builder`), Opus, Denkstufe hoch (`high`) |
| Dein Bericht | `docs/plan/v0.1b/ap01b-bericht.md` in deinem Zweig |
| Runde | 0 (erster Auftrag) |

## 1. Ziel

Zwei Fristen der Prüfläufe sind zu knapp geworden. Beide sind keine Grenzen der Anwendung, sondern Schutz davor, dass ein Lauf hängt. Am Ende dieses kleinen Pakets haben beide so viel Luft, dass ein langsamer Rechner bei GitHub und das Wachsen des Repositorys in dieser Stufe sie nicht reißen. Sonst ändert sich nichts: keine Grenze aus `docs/architecture/05-teststrategie.md`, Abschnitt 6, kein üblicher Wert, kein Test.

Das Paket kam am 01.01.2027 dazu (Entscheidung L-77 der Leitung), nach einem roten Mac-Lauf am Pull Request Nr. 23.

## 2. Zuerst lesen

1. `CLAUDE.md`, Abschnitt 4 („Keine Prüfung wird gelockert …“) und Abschnitt 9
2. `docs/architecture/05-teststrategie.md`, Abschnitt 7 (Regeln für den Verbrauch bei GitHub; Punkt 2 nennt die Zeitgrenze je Auftrag) und Abschnitt 6, „Wo die Grenzen geprüft werden“
3. `tools/checks/check.test.ts` ganz
4. `.github/workflows/checks.yml` ganz

## 3. Umfang

**Frist 1: der Test der Prüfregeln.** `tools/checks/check.test.ts`, `describe('pnpm check', { timeout: 180_000 }, …)`. Beide Tests darin fahren `pnpm check` ganz auf einer Kopie des Repositorys. Gemessen bei GitHub (Sekunden):

| Lauf (Commit) | Mac: „passes on the repository …“ | Mac: „fails for every single broken rule“ | Mac: `pnpm test` ganz |
| --- | --- | --- | --- |
| 52991451355 (`5a13696`, 31.12.) | 88 | 75 | 256 |
| 53020220043 (`3a2db04`) | 138 | 95 | 381 |
| 53037357708 (`5193d26`) | 158 | 151 | 475 |
| 53049738689 (`a665d78`) | 161 | 104 | 431 |
| 53066165379 (`4f58e89`, 01.01.) | 154 | 131 | 435 |
| 53075046670 (`38551a4`) | 130 | 120 | 379 |
| 53076919605 (`f4ef229`), erster Versuch | **207, Frist gerissen** | 162 | 565 |
| 53076919605 (`f4ef229`), zweiter Versuch | 155 | (aus dem Protokoll lesen) | (aus dem Protokoll lesen) |

Zum Vergleich im Lauf 53076919605: Windows 99 s, Linux 81 s. Auf dem Rechner der Sitzung rund 64 s und 68 s. Die Protokolle liegen in `/tmp/claude-0/s/217207265439/scratchpad/ci/` (`mac-6.txt`, `ap02-mac.txt`, `ap02r1-mac.txt`, `ap02r2-mac.txt`, `ap05b-mac.txt`, `ap03-mac.txt`, `ap05br1-mac.txt`, `ap05br1-mac2.txt`, dazu `ap05br1-win.txt`, `ap05br1-linux.txt`); suche dort nach „passes on the repository“ und „fails for every single broken rule“.

**Frist 2: die Zeitgrenze eines Auftrags bei GitHub.** `.github/workflows/checks.yml`, `timeout-minutes: 40`. Dauer der Aufträge mit dem Etikett `voll` (Minuten): Mac 23,7 (31.12.), danach 30,2; 34,2; 32,2; 30,6; 30,2; 33,2. Windows 23,9; 26,4; 27,2; 27,8; 31,7; 33,1; 28,4. Linux 18,9 bis 24,9. In dieser Stufe kommen noch acht Pakete mit Tests dazu.

Verlangt:

1. Für beide Fristen ein neuer Wert, begründet aus diesen Messungen: mindestens das Doppelte des größten gemessenen Werts, und so, dass er auch am Ende der Stufe trägt (schätze das Wachsen aus den Zahlen oben und sag, wie). Nenne im Bericht je Frist: alter Wert, größter Messwert, neuer Wert, Luft.
2. Die Frist 1 steht an einer Stelle mit einem Kommentar, der sagt, was sie ist (Schutz vor einem hängenden Lauf, keine Grenze der Anwendung) und woran man sie misst.
3. Frist 2: nur die eine Zahl in `checks.yml`. Prüfe, ob andere Abläufe in `.github/workflows/` dieselbe Annahme tragen (etwa der Bau der Testversion), und nenne sie im Bericht; geändert wird dort nichts.
4. Kein Test wird übersprungen, geteilt oder umgebaut, und nichts an `pnpm check` selbst geändert. Siehst du einen einfachen Weg, den Test der Prüfregeln schneller zu machen, ohne dass er weniger prüft, beschreibe ihn im Bericht; gebaut wird er hier nicht.

## 4. Dateien

| Du darfst anlegen und ändern | Du darfst nur lesen |
| --- | --- |
| `tools/checks/check.test.ts`: nur die Frist und ihr Kommentar | alles andere |
| `.github/workflows/checks.yml`: nur `timeout-minutes` | |
| `docs/plan/v0.1b/ap01b-bericht.md` | |

Beide Dateien stehen auf der Schutzliste; die leitende Sitzung setzt am Pull Request das Etikett `regeln`. `docs/architecture/05-teststrategie.md`, Abschnitt 7, trägt die Leitung nach.

## 5. Abnahmepunkte

1. Beide Fristen haben den neuen Wert; der Bericht begründet ihn mit den Messungen.
2. `pnpm check` und `pnpm test` sind sauber.
3. Ein Prüf-Agent liest beide Werte gegen die Messwerte (Regel: keine Frist wird nach einem roten Lauf geändert, ohne dass ein Prüf-Agent den neuen Wert gegen Messwerte gelesen hat).
4. Der volle Lauf bei GitHub ist auf Linux, Mac und Windows grün.

## 6. Wann du anhältst und meldest

- Du brauchst eine andere Datei.
- Die Messwerte tragen deiner Ansicht nach keinen festen Wert (etwa weil die Dauer zu stark schwankt). Dann beschreibst du die Möglichkeiten.

## 7. Fertig

`pnpm check` und `pnpm test` einmal ganz (der volle Lauf im Hintergrund; das Warten an der Sperre zählt mit); `pnpm test:app` ist für dieses Paket nicht nötig. Bericht in der Form aus `docs/arbeitsweise/vorlagen.md`, kurz. Eigene Ablage im Notizordner nur unter `/tmp/claude-0/s/217207265439/scratchpad/ap01b/`. Abschlussmeldung: höchstens 8 Zeilen. Jede Uhrzeit aus `date -u`.
