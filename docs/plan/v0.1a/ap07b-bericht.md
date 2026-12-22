# Bericht AP7b Projekte und Einstellungen

| | |
| --- | --- |
| Zweig | `ap/v0.1a/07b-projekte` |
| Geprüfter Commit | noch keiner |
| Basis | `stufe-v0.1a` bei `7de0494` |
| Runde | 0 |
| Modell | Claude Opus 5.6 (`claude-opus-5-6`); Denkstufe laut Auftrag hoch, von mir nicht nachprüfbar |

## 1. Ergebnis

In Arbeit.

## 2. Abnahmepunkte

| Nr. | Punkt, in Stichworten | Geplanter Test | Stand |
| --- | --- | --- | --- |
| 1 | Aufbau wie die Skizzen 2a bis 2c | `apps/desktop/e2e/projects.test.ts`: Bilder und Maße | offen |
| 2 | Projekt aus der Oberfläche anlegen und öffnen | `packages/ui/src/projects/projects.test.tsx`; `apps/desktop/e2e/projects-service.test.ts` | offen |
| 5 | Gegen den echten Dienst | `apps/desktop/e2e/projects-service.test.ts` | offen |
| 6 | Diagnosedatei ohne Inhalt, außer angekreuzt | `projects-service.test.ts`: das Archiv geöffnet und durchsucht | offen |
| 7 | Ausgeblendetes Modul fehlt überall und kommt wieder | `projects.test.tsx`, `apps/desktop/e2e/projects.test.ts` | offen |
| 8 | Sicherungskopie einspielen, Projekt entfernen | `projects.test.tsx`, `projects-service.test.ts` | offen |
| P9 | Bilder hell und dunkel, Maße der Einstellungen | `apps/desktop/e2e/projects.test.ts` | offen |
| P10 | Der ganze Weg an der gebauten Anwendung | `apps/desktop/e2e/projects-service.test.ts` | offen |
| P11 | Texte wörtlich nach 15.3 | `packages/texts/src/projects.test.ts` | offen |
| P12 | „Close without saving?“ beim Schließen und Beenden | `packages/ui/src/projects/leaving.test.tsx`; `apps/desktop/src/main/end-of-work.test.ts`; `projects-service.test.ts` | offen |
| P13 | Tastatur und Fokus | `apps/desktop/e2e/projects.test.ts` | offen |

## 10. Stand

- 11:30 Zweig angelegt, Bericht begonnen. Als Nächstes: Liste der Projekte.
