# Prüfung von Schrift und Symbolsatz an der Quelle

Stand: 21.12.2026. Geprüft von einem Agenten ohne Vorwissen, die Sitzung hat Version und Lizenz gegen die npm-Registry nachgeprüft. Das Ergebnis wandert in Schritt 5 nach `docs/architecture/07-pakete.md`; diese Datei verschwindet dann mit dem Ordner `entwurf/`.

## Schrift: IBM Plex Sans und IBM Plex Mono

| Punkt | Ergebnis | Quelle |
| --- | --- | --- |
| Lizenz | SIL Open Font License 1.1. Erste Zeile: `Copyright © 2017 IBM Corp. with Reserved Font Name "Plex"` | https://raw.githubusercontent.com/IBM/plex/master/LICENSE.txt |
| Mitliefern in einer Anwendung | Erlaubt, auch in einer verkauften. Beiliegen müssen Urheberhinweis und Lizenztext. Die Schrift darf nicht einzeln verkauft werden | Lizenztext; https://openfontlicense.org/ofl-faq/ (Fragen 1.3, 1.20) |
| Verändern | Wer die Dateien zuschneidet oder umbaut, darf den Namen „Plex“ nicht mehr führen. Deshalb: die Dateien von IBM unverändert mitliefern | FAQ 2.2, 2.6, 5.3 |
| Pakete | `@ibm/plex-sans` 2.0.0 (veröffentlicht 18.11.2026), `@ibm/plex-mono` 2.5.0 (11.06.2026), beide OFL-1.1. Das alte Sammelpaket `@ibm/plex` nicht nehmen | npm-Registry |
| Pflege | Repository aktiv, letzter Commit 21.12.2026, Veröffentlichungen im Februar, Mai/Juni, Juli und November 2026 | git, Seite der Veröffentlichungen |
| Dateien | `fonts/complete/woff2/IBMPlexSans-Regular.woff2`, `-Italic`, `-Medium`, `-SemiBold` (je 65 bis 70 kB); `IBMPlexMono-Regular.woff2`, `-Medium` (je rund 50 kB) | Inhalt der Pakete |
| Ziffern | Alle Ziffern sind von Haus aus gleich breit. Ein Schalter dafür ist nicht nötig und nicht vorhanden | Tabellen der Schriftdateien |
| Sonderformen | Durchgestrichene Null: `ss03` (Sans und Mono). Gepunktete Null: `ss04` (nur Sans). Nur in den Dateien von IBM; die Pakete von Fontsource enthalten sie nicht | Tabellen der Schriftdateien |
| Hinweise für den Bau | Eigene `@font-face`-Regeln ohne `local()`, sonst gewinnt eine auf dem Rechner installierte Fassung. Die Pakete starten beim Installieren ein Messprogramm von IBM, laut IBM nur in automatischen Läufen; abschalten mit `IBM_TELEMETRY_DISABLED=true` | Inhalt der Pakete; README von `ibm-telemetry/telemetry-js` |

## Symbole: Carbon Icons

| Punkt | Ergebnis | Quelle |
| --- | --- | --- |
| Lizenz | Apache-2.0, „Copyright 2015 IBM Corp.“ Eine NOTICE-Datei gibt es nicht | https://raw.githubusercontent.com/carbon-design-system/carbon/main/LICENSE |
| Mitliefern | Erlaubt. Beiliegen muss der Lizenztext, dazu eine Zeile wie „Carbon Icons, Copyright IBM Corp., Apache-2.0“. Geänderte Symbole müssen als geändert gekennzeichnet sein | Lizenztext, Abschnitt 4 |
| Paket | `@carbon/icons` 11.94.0 (16.12.2026). Für React gibt es `@carbon/icons-react` in derselben Version | npm-Registry |
| Pflege | Repository aktiv, Veröffentlichung etwa alle zwei Wochen. Version 12 ist in Vorbereitung; Namen können sich dort ändern | Seite der Veröffentlichungen, npm |
| Umfang | 2.788 Symbole. Gezeichnet auf einem Raster von 32 Bildpunkten und verkleinert. 68 häufige Symbole haben eine eigene Zeichnung für 16 | Inhalt des Pakets; https://www.ibm.com/design/language/iconography/ui-icons/design/ |
| Größen | Strichstärke 2 bei 32, 1 bei 16. Bei 20 und 24 entstehen Bruchteile von Bildpunkten. Folge: Die Anwendung zeichnet Symbole nur in 16 und 32 | https://carbondesignsystem.com/elements/icons/usage/ |
| Marken | Für die gewöhnlichen Symbole fand sich keine Einschränkung. Nicht benutzen: alle Symbole mit den Namen `logo--…`, `ibm--…` und `watson…`; das sind Marken ihrer Inhaber | https://www.ibm.com/design/language/iconography/ui-icons/usage/; Lizenz, Abschnitt 6 |

## Nicht geprüft

Die Startseite des Repositorys IBM/plex bei GitHub ließ sich nicht öffnen (der Zugang der Sitzung sperrt fremde Repositorys). Gelesen wurden die Rohdateien, die Seite der Veröffentlichungen und die Pakete selbst.
