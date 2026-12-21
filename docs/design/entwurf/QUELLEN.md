# Quellen der Entwürfe

Stand: 21.12.2026. Dieser Ordner enthält Entwürfe der Design-Runde, die der Nutzer noch nicht freigegeben hat. Er wird am Ende der Runde gelöscht; freigegebene Musterseiten ziehen nach `docs/design/muster/` um.

## Seite „drei Richtungen“ (`richtungen/`)

| Datei | Inhalt |
| --- | --- |
| `seite.html` | Vorlage der Seite: Rahmen zum Ansehen, Aufbau des Fensters, Regeln je Richtung |
| `build.cjs` | Setzt die benannten Werte der drei Richtungen und die Symbole in die Vorlage ein, schreibt `index.html` und misst die Kontraste |
| `index.html` | Die erzeugte Seite, so wie der Nutzer sie sieht |

Bauen: `node build.cjs <Ordner node_modules mit den Symbol-Paketen>`.

### Schriften

Die Seite lädt die Schriften beim Ansehen aus dem Netz (jsDelivr, Pakete von Fontsource). Im Repository liegt keine Schriftdatei. Das ist für Seiten zum Ansehen erlaubt (`docs/design/form-des-ergebnisses.md`, Abschnitt 5); die Anwendung selbst liefert ihre Schrift mit.

| Richtung | Schrift | Paket und Version | Lizenz laut Paket |
| --- | --- | --- | --- |
| A | IBM Plex Sans, IBM Plex Mono | `@fontsource/ibm-plex-sans` 5.3.1, `@fontsource/ibm-plex-mono` 5.3.2 | OFL-1.1 |
| B | Source Sans 3, Source Code Pro | `@fontsource/source-sans-3` 5.3.2, `@fontsource/source-code-pro` 5.3.2 | OFL-1.1 |
| C | Barlow Semi Condensed, JetBrains Mono | `@fontsource/barlow-semi-condensed` 5.3.1, `@fontsource/jetbrains-mono` 5.3.1 | OFL-1.1 |

### Symbole

Die Zeichnungen der Symbole stehen als SVG in `index.html`. Sie stammen unverändert aus diesen Paketen:

| Richtung | Symbolsatz | Paket und Version | Lizenz laut Paket | Herkunft |
| --- | --- | --- | --- | --- |
| A | Carbon Icons (IBM) | `@carbon/icons` 11.94.0 | Apache-2.0 | https://github.com/carbon-design-system/carbon |
| B | Phosphor Icons | `@phosphor-icons/core` 2.1.1 | MIT | https://github.com/phosphor-icons/core |
| C | Tabler Icons | `@tabler/icons` 3.60.0 | MIT | https://github.com/tabler/tabler-icons |

Die Lizenz ist hier nur aus den Angaben der Pakete übernommen. Für die gewählte Richtung prüft die Runde Lizenz und Pflege an der Quelle und trägt das Ergebnis in `docs/architecture/07-pakete.md` ein. Die zwei nicht gewählten Sätze verschwinden mit diesem Ordner.
