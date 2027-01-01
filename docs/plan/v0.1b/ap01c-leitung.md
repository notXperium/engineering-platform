# AP1c Speicher der Stilprüfung: Aufzeichnungen der Leitung

Auftrag `ap01c-auftrag.md`, Bericht `ap01c-bericht.md`, Rohdaten `ap01c-messwerte.md` (vom Prüf-Agenten, von der Leitung abgelegt), Prüfbericht `ap01c-pruefung.md`. Pull Request Nr. 28. Neu in den Plan gekommen am 01.01.2027 (L-86), gebaut, während AP4b geprüft wurde.

## Ablauf

| Wann (UTC) | Was |
| --- | --- |
| 01.01., 14:07 | Anlass: Der Mac-Auftrag von AP4b scheitert nach vier Minuten in `pnpm check`; der Stilprüfung geht der Arbeitsspeicher aus (rund 2 GB erlaubt) |
| 14:14 | Die Leitung misst: die Stilprüfung braucht im Zweig der Stufe in der Spitze 3.118 MB, mit AP4b 3.164 MB; mit 2 GB scheitert sie. Der Zweig der Stufe selbst liegt an der Grenze |
| 14:16 | Auftrag geschrieben, Bau-Agent gestartet (`af0d8a75056a47720`, Opus 5.6, `high`), Basis `99a299e` |
| 14:57 | fertig gemeldet: `afaaae2`, Code `fef0359`. 164.253 Tokens, 24 Aufrufe, 42 min. Die Stilprüfung läuft in Teilen zu höchstens 1,2 MB Quelltext, je ein Prozess mit 2.048 MB |
| 14:58 | Pull Request Nr. 28 mit den Etiketten `regeln` und `voll`; Prüf-Agent gestartet (`a5e6f6cc01d712156`, Fable 5.2, `high`) |
| 15:03 | Eingangskontrolle bestanden (`pnpm check`, `pnpm test`: 5.706 Tests); nachgemessen: 1.794 MB je Prozess in der Spitze |
| 15:35 | Lauf 53155256164 auf `afaaae2` grün auf Linux (15:26), Windows (15:32) und Mac (15:35), im ersten Versuch; Stilprüfung am Mac 132 s |
| 15:37 | Prüfbericht: **bestanden mit Auflagen**, 0 „muss“, 4 „sollte“. 177.466 Tokens, 68 Aufrufe, 39 min. Keine Korrekturrunde (L-88) |
| 15:38 | Zusammengeführt (`36080c3`, ohne Konflikte), hochgeladen; dem Bau-Agenten von AP4b gemeldet |

## Was die Leitung selbst geprüft hat

- Den Speicherbedarf vorher und nachher selbst gemessen, mit einem eigenen kleinen Messwerkzeug (`peak.py` im Notizordner).
- Im Protokoll des Mac-Auftrags den Schritt „Check“ und die Dauer der Stilprüfung gelesen, und die Dauer des Tests der Prüfregeln auf allen drei Systemen (143, 159 und 126 s bei einer Frist von 600 s).
- Die geschützten Dateien mit der Liste des Repositorys bestimmt (vier unter `tools/checks/`).

## Für die Auswertung

- **Eine Grenze, die niemand gesetzt hatte:** Die Stilprüfung lief in einem Prozess, und ihr Speicherbedarf wuchs mit jedem Paket. Kein Test und keine Messung hielt das fest; gezeigt hat es erst der kleinste Rechner bei GitHub. Vorzeichen gab es: Die Stilprüfung am Mac brauchte 88, dann zweimal rund 140 s. Lehre: Dauern einzelner Schritte in den Läufen mitlesen, nicht nur grün und rot.
- **Ein roter Lauf ohne Fehler im Paket kostete AP4b rund anderthalb Stunden,** aber keine verlorene Arbeit: Prüfung und Korrekturrunde von AP4b liefen in der Zeit.
- **Klein und getrennt:** 42 Minuten Bau, keine Runde, 82 Minuten vom Anlass bis zum Zusammenführen. Die Änderung an einer geschützten Datei bekam ihr eigenes Paket und ihren eigenen Prüf-Agenten, wie AP1b.
- **Offen:** Die Dauer der Stilprüfung am Mac wächst jetzt mit der Zahl der Teile (`docs/STATUS.md`, „Was offen bleibt“).
