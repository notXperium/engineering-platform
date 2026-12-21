# Bericht AP1 Fundament

| | |
| --- | --- |
| Zweig | `ap/v0.1a/01-fundament` |
| Geprüfter Commit | noch offen |
| Basis | `stufe-v0.1a` bei `72231bb` |
| Runde | 0 |
| Modell | Claude Opus 5.6 (`claude-opus-5-6`); Denkstufe laut Auftrag `high`, aus eigenen Angaben nicht ablesbar |

## 1. Ergebnis

Im Bau. Noch nichts fertig.

## 2. Abnahmepunkte

| Nr. | Punkt, in Stichworten | Test (Datei und Name) | Stand |
| --- | --- | --- | --- |
| 1 | `install`, `check`, `test` auf Linux, macOS, Windows | Ablauf „Checks“ bei GitHub, je System ein Auftrag | offen |
| 2 | Verbotener Import lässt `pnpm check` scheitern | geplant: `tools/checks/imports.test.ts` | offen |
| 3 | Gebaute Anwendung startet auf macOS und Windows, zeigt `app.info` | geplant: Selbsttest im vollen Lauf, dazu `apps/desktop/e2e/app.test.ts` | offen |
| 4 | Release-Entwurf mit Dateien für Mac und Windows | Ablauf „Test build“; löst die Leitung aus | offen |
| 5 | Sicherheitseinstellungen des Fensters | geplant: `apps/desktop/e2e/app.test.ts` und Einzeltest der Fenstereinstellungen | offen |
| 6 | Wann Läufe starten; Zeitgrenze je Auftrag | geplant: `tools/checks/workflows.test.ts`; Probe durch die Leitung | offen |
| 7 | Verbote in `pnpm check` | geplant: `tools/checks/bans.test.ts` | offen |
| 8 | Schutzliste und Etikett `regeln` | geplant: `tools/dev/protected-files.test.ts`; Probe durch die Leitung | offen |
| 9 | `tools/dev/ci-cost` | geplant: `tools/dev/ci-cost.test.ts` | offen |
| 10 | Start auf dem Rechner der Sitzung, Bildschirmfoto | geplant: `apps/desktop/e2e/app.test.ts` | offen |

## 10. Stand

- 21:10 UTC: Zweig und Bericht angelegt. Als Nächstes: Workspace, Versionen, Probe mit TypeScript 7.
