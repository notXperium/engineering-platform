# AP7b Projekte und Einstellungen: Aufzeichnungen der Leitung

Zusammengeführt am 22.12.2026, 15:31 UTC, Merge-Commit `79caebd`. Auftrag `ap07b-auftrag.md` (mit „Korrektur, Runde 1“ und „Runde 2“), Bericht `ap07b-bericht.md`, Prüfbericht mit Nachtrag `ap07b-pruefung.md`. Eine kleine Runde 2 für drei Punkte am Mac läuft danach auf demselben Zweig.

## Ablauf

| Wann (UTC) | Was |
| --- | --- |
| 11:24 | Bau-Agent gestartet (Opus 5.6, `high`), zugleich mit AP8 |
| 11:32 | Pull Request Nr. 15 mit `voll` |
| 13:02 | fertig gemeldet, `1a5c668`; der Mac-Auftrag bekam keinen Rechner |
| 13:09 | Eingangskontrolle bestanden; Bilder angesehen (Projektliste, Rückfrage „Close without saving?“) |
| 13:11 | Prüf-Agent gestartet |
| 13:35 | Prüfbericht: „bestanden mit Auflagen“ (2 „muss“ am Code, 1 am Dokument, 6 „sollte“) |
| 13:37 | Runde 1 beauftragt; L-40 (`data-refused-input`; Nachricht `end` mit Zeitgrenze); `04-code-aufbau.md` nachgetragen |
| 13:55 | AP10 zusammengeführt; AP7b holt den Stufen-Zweig |
| 14:42 | Runde 1 fertig gemeldet, `844dca4`; der Mac-Auftrag bekam wieder keinen Rechner |
| 14:54 | Eingangskontrolle bestanden |
| 15:13 | Nachprüfung: „bestanden mit einer Auflage“ (grüner Mac-Lauf) |
| 15:30 | Mac grün im dritten Versuch |
| 15:31 | zusammengeführt; Runde 2 (N1 bis N3, alle für den Mac) gestartet |

## Was die Leitung selbst geprüft hat

- `pnpm check`, `pnpm test`, `pnpm app:build`, `pnpm app:self-test`, `pnpm test:app` auf `1a5c668` (4.588 Tests, 94 an der gebauten Anwendung) und auf `844dca4` (4.744 Tests, 190): sauber, je im ersten Versuch.
- Bilder angesehen: `projects-light.png` (Liste mit Name, Last opened, Objects, „Can’t open“ mit Grund und „Restore backup“), `projects-unsaved-light.png` (die Rückfrage mit genau dem Wortlaut der Entscheidung Nr. 88).
- Die Läufe 51061070203 und 51081703607 bei GitHub abgefragt; den Mac-Auftrag insgesamt fünfmal neu gestartet, weil GitHub keinen Rechner hatte. Auf `844dca4` am Ende Linux, Mac, Windows und „Protected files“ grün.
- Die eine erlaubte Stelle in `apps/desktop/e2e/service.test.ts` gelesen (wartet vor dem Neuladen; keine Erwartung geändert). Keine geschützte Datei geändert.
- Eigene Gegenprobe (Runde 1): die neun Phasen in umgekehrter Reihenfolge mitgegeben; ein Test scheitert.

## Entscheidungen und was weitergeht

- Entscheidung Nr. 88 des Nutzers (die Rückfrage „Close without saving?“), gebaut wie freigegeben.
- L-40: Der Hauptprozess fragt das Fenster vor jedem Beenden (Nachricht `end`, höchstens 5 Sekunden Wartezeit); eine abgelehnte Eingabe erkennt der Rahmen an `data-refused-input`, nicht an `aria-invalid`.
- Hingenommen: Zweimal Beenden innerhalb von 10 Sekunden gibt einen abgelehnten Text auf; ein Fenster ohne Projekt öffnet von selbst ein Projekt, das der Dienst nicht schreiben kann.
- Runde 2: N1 (der rote Knopf am Mac bietet nie „Close without saving?“ an), N2 (das wieder geöffnete Fenster zeigt das offene Projekt), N3 (der Satz zu `damaged-lines` hat höchstens zwei Sätze).
- An AP8: die Regel `data-refused-input` für die Felder des Inspectors.
- An AP11: die Aktionen zu Projekten stehen jetzt unter „Commands“; der Test mit dem echten Dienst kann das Projekt über die Liste öffnen.
- Vorgemerkt: „Before the update to format version N“ nennt die neueste Version (fällt erst ab Formatversion 2 auf); Steuerzeichen in Projektnamen nimmt der Dienst an.
- Nicht geprüft: alles am echten Mac außer dem Lauf bei GitHub (roter Knopf, Fenster ohne Projekt, Dock); Papierkorb, Dateiverwalter und der Speichern-Dialog des Systems. Das prüft der Nutzer mit der Testversion.
- Für die Auswertung: Mac-Rechner bei GitHub waren am 22.12. ab etwa 09:30 UTC knapp; allein dieses Paket wartete dreimal rund 15 Minuten auf einen abgebrochenen Mac-Auftrag.
