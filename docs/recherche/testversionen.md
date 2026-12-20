# Testversionen einer Electron-App auf Mac und Windows – ohne Geld, ohne Zertifikate

Stand: 19.12.2026. Alle URLs unten habe ich in dieser Sitzung geöffnet. Was ich nicht belegen konnte, ist als **„nicht geprüft“** markiert. Eigene Messungen stammen von einem Linux-Rechner (electron-builder 26.18.0, Electron 45.8.2).

## Empfohlener Weg (Kurzfassung)
1. Gebaut wird mit **electron-builder** in GitHub Actions: ein macOS-Job (arm64 + x64 als ZIP, ad-hoc signiert) und ein Windows-Job (NSIS-Installer x64), unsigniert.
2. Die Dateien landen per `gh release upload` als **Release-Entwurf im privaten Repository** (kein Actions-Artefakt, weil das 500-MB-Kontingent schnell voll wäre).
3. Der Nutzer lädt die Datei im Browser (bei GitHub angemeldet) und bestätigt einmalig die Warnung: Mac „Dennoch öffnen“, Windows „Weitere Informationen → Trotzdem ausführen“.
4. Kosten: etwa 0,5 USD pro Lauf (Schätzung) bei 12 USD Freikontingent, also rund 20 Läufe pro Monat, wenn nur am Stufenende gebaut wird.
5. Automatisches Update und Signieren/Notarisieren erst später.

---

## 1. Bauen

**Antwort:** electron-builder ist für unsignierte Builds die einfachere Wahl. Eine YAML-Datei genügt, und ich habe sie auf Linux erfolgreich ausgeführt. Mac-ZIP und Windows-Portable lassen sich auf Linux erzeugen. Mac-DMG (braucht `sips`) und Windows-NSIS-Installer (braucht `wine`) gehen auf Linux nicht, deshalb nimmt man macOS- und Windows-Runner.

**Eigener Versuch auf Linux** (Ordner `/home/user/work/research/testversionen-tmp/`):

| Ziel | Linux | Ergebnis |
|---|---|---|
| Linux AppImage, tar.gz | ja | AppImage 121 MB, 2:16 min inkl. Electron-Download |
| Mac ZIP arm64 + x64 | ja | 113 MB / 117 MB, ca. 54 s. Meldung: „skipped macOS application code signing – supported only on macOS“ |
| Mac DMG | **nein** | Fehler `spawn sips ENOENT` |
| Windows ZIP | ja | 147 MB |
| Windows portable (eine EXE) | ja | 110 MB |
| Windows NSIS-Installer | **nein** | Fehler `spawn wine ENOENT` |

Die arm64-Hauptdatei des Linux-Builds enthält zwar einen Signatur-Eintrag (`LC_CODE_SIGNATURE`), die x64-Datei nicht (eigene Prüfung per Python). Ob die arm64-Signatur nach dem Umbenennen der App noch gültig ist, **konnte ich auf Linux nicht prüfen**. Darum wird auf dem Mac-Runner ausdrücklich ad-hoc signiert und die Signatur mit `codesign --verify` geprüft.

**Ad-hoc-Signatur macht electron-builder nicht von selbst.** Die Beschreibung der Option `mac.identity` in der installierten `app-builder-lib/scheme.json` (Version 26.18.0): „If none is found, signing is skipped for all architectures — there is no automatic ad-hoc fallback. … `"-"`: opt in to ad-hoc signing explicitly … `hardenedRuntime: true` (the default) combined with ad-hoc signing requires the … `disable-library-validation` entitlement … otherwise set `hardenedRuntime: false`.“ Deshalb steht in der Konfiguration `identity: "-"` und `hardenedRuntime: false`. Echte Signierung geht nur auf einem Mac-Runner. Der Workflow-Schritt `codesign --verify` ist **nicht getestet**.

**Forge oder electron-builder:** Electron nennt Forge einen „all-in-one tool“ für Packaging und Verteilung mit Makers pro Plattform (https://www.electronjs.org/docs/latest/tutorial/tutorial-packaging). Zu Cross-Builds steht dort nichts. Forge habe ich nicht ausprobiert, einen Vergleich kann ich nicht belegen (nicht geprüft). Ich empfehle electron-builder, weil ich es getestet habe.

**Runner** (https://docs.github.com/en/actions/reference/runners/github-hosted-runners):
- `macos-15` / `macos-26` / `macos-latest`: arm64 (M1), 3 CPU / 7 GB. `macos-15-intel`: Intel.
- `windows-2025` / `windows-latest`: x64, in privaten Repositorys 2 CPU / 8 GB.
- Ein arm64-Mac-Runner baut beide Mac-Architekturen (arm64 und x64 sind getrennte Zielarchitekturen in electron-builder). Das ist auf dem Runner nicht getestet, spart aber einen Job. Alternative `universal` (eine größere Datei) habe ich nicht gebaut.

**Bauzeit:** Auf Linux dauerte ein Build 1–2 Minuten. Für macOS- und Windows-Runner habe ich nichts gemessen. Meine Annahme für die Rechnung unten: Mac-Job 6–8 min, Windows-Job 4–5 min (**Schätzung**, nicht geprüft). **Größe:** ZIP je Architektur 113–117 MB, Windows-Installer rund 100–110 MB (portable 110 MB gemessen). Eine echte App wird größer.

## 2. macOS: unsignierte App öffnen

**Antwort:** Apple verlangt standardmäßig Signatur und Notarisierung. Eine nicht notarisierte App wird beim ersten Start blockiert. Der Nutzer geht dann in **Systemeinstellungen → Datenschutz & Sicherheit** und klickt **„Dennoch öffnen“**, gibt sein Anmeldepasswort ein und bestätigt. Rechtsklick → Öffnen funktioniert seit macOS 15 Sequoia nicht mehr.

Belege:
- Apple, Schritte: „Open Anyway“ unter Privacy & Security, Login-Passwort, „available for about an hour after you try to open the app“ (https://support.apple.com/guide/mac-help/open-a-mac-app-from-an-unidentified-developer-mh40616/mac). Die Seite weist keine Versionsnummer aus, ihre Versionsauswahl nennt macOS 27. Ich schließe daraus, dass sie die neueste Version beschreibt. Ob das Verhalten unter 15 und 26 exakt gleich ist, stützt die Seite nicht direkt. Der Eclectic-Light-Test (unten) lief unter 26.6.1.
- Apple, Sequoia: „users can no longer Control-click to override Gatekeeper when opening software that isn't signed correctly or notarized. Instead, they must go to System Settings > Privacy & Security“ (https://developer.apple.com/news/?id=saqachfa).
- Apple, Grundregel: Downloads müssen standardmäßig von einem registrierten Entwickler signiert und notarisiert sein; Gatekeeper fragt beim ersten Öffnen nach (https://support.apple.com/guide/security/gatekeeper-and-runtime-protection-sec5599b66df/web). Diese Seite erwähnt weder das Quarantäne-Attribut noch Apple-Chips.
- Zu macOS 26 Tahoe habe ich **keine Apple-Seite** gefunden, die Änderungen beschreibt. Der Apple-Support-Artikel https://support.apple.com/en-us/102445 erwähnt Tahoe nicht (nicht geprüft für Tahoe-spezifische Änderungen).

**Muss eine arm64-App signiert sein?** Ja, mindestens ad hoc. Quelle ist nur ein Blog, kein Apple-Dokument: Eclectic Light (Test unter Tahoe 26.6.1): „Unsigned code is blocked on Apple silicon“, ad-hoc-Signatur genügt, eine **kaputte** Signatur wurde in allen Tests blockiert (https://eclecticlight.co/2026/08/11/how-can-you-run-code-that-hasnt-been-notarised/). Wichtig dazu: electron-builder signiert **nicht automatisch** ad hoc (siehe Frage 1), man muss `identity: "-"` setzen. Auf Intel-Macs verlangt dieselbe Quelle das nicht ausdrücklich; für x64 setze ich trotzdem ad hoc, weil es nicht schadet (nicht geprüft, ob Intel es braucht).

**„App ist beschädigt und kann nicht geöffnet werden“:** Dafür habe ich keine Apple-Seite gefunden (nicht geprüft). Aus dem Eclectic-Light-Artikel folgt nur: Eine App mit **ungültiger** Signatur wird blockiert, und eine ad-hoc-signierte App mit Quarantäne wird dort standardmäßig mit „In den Papierkorb“ angeboten, wenn man über die Entwicklerwerkzeuge gehen will. Meine Vermutung (nicht belegt): Die Meldung entsteht, wenn die Signatur nach dem Bauen nicht mehr stimmt oder fehlt (arm64) und die App aus dem Internet stammt. Gegenmaßnahme im Workflow: ad-hoc signieren und mit `codesign --verify` prüfen. Ob ZIP oder DMG weniger „beschädigt“-Meldungen auslöst, habe ich nicht geprüft.

**Notweg `xattr -dr com.apple.quarantine <App>`:** Keine Apple-Quelle, nicht geprüft. Der Autor des Eclectic-Light-Artikels rät ausdrücklich davon ab, das Quarantäne-Attribut zu entfernen, und empfiehlt für selbst gebaute Software die Liste „Entwicklerwerkzeuge“ bzw. für fremd gebaute die Einstellung „Anywhere“ (`sudo spctl --master-disable`, Status unter 26.x laut Artikel unklar). Für den Laien ist das nichts; nur als Rückfall mit Hilfe.

**Update auf neue Testversion:** Muss man erneut bestätigen? **Nicht geprüft.** Meine Erwartung: ja, weil jede ad-hoc-signierte Version eine andere Signatur hat und der neue Download wieder mit Quarantäne kommt. Das sollte beim ersten echten Test mit dem Nutzer geprüft werden.

## 3. Windows: unsignierte App öffnen

**Antwort:** Meist erscheint SmartScreen („Der Computer wurde durch Windows geschützt“). Dort **„Weitere Informationen“ → „Trotzdem ausführen“**. Schwieriger ist **Smart App Control** (Windows 11): Es blockiert unsignierte Programme komplett, ohne Ausnahme für einzelne Apps. Dann hilft nur, es auszuschalten.

Belege:
- SmartScreen prüft heruntergeladene Dateien gegen Listen bekannter Dateien; ist eine Datei nicht bekannt, zeigt es eine Warnung (https://learn.microsoft.com/en-us/windows/security/operating-system-security/virus-and-threat-protection/microsoft-defender-smartscreen/).
- „Weitere Informationen / Trotzdem ausführen“ (englisch „More info → Run anyway“) steht nur in Microsoft-Q&A-Antworten, nicht in einem offiziellen Support-Artikel, den ich öffnen konnte (Suchergebnis, Seiten nicht einzeln geöffnet; Beleg schwach). Zusätzlich dort genannt: Rechtsklick auf die Datei → Eigenschaften → „Zulassen“ (Unblock), falls vorhanden.
- Smart App Control: Blockt „unknown, unsigned code“; Status unter **Einstellungen → Windows-Sicherheit → App- & Browsersteuerung** (Ein / Evaluierung / Aus) (https://learn.microsoft.com/en-us/windows/apps/develop/smart-app-control/overview). Microsoft-FAQ: „no way to bypass Smart App Control for a single app“, Optionen sind ausschalten oder signieren; Wieder-Einschalten geht laut FAQ in neueren Windows-Versionen ohne Neuinstallation (https://support.microsoft.com/en-us/topic/smart-app-control-frequently-asked-questions-285ea03d-fa88-4d56-882e-6698afdb7003). Im Evaluierungsmodus schaltet Windows es bei „Entwickler-Nutzung“ ggf. von selbst ab (Overview-Seite).

**Installer, portable EXE, ZIP:** Nicht belegt, ob SmartScreen/SAC sie unterschiedlich behandeln (nicht geprüft). Eigene Einschätzung: Alle drei sind unsignierte Programme und treffen dieselbe Regel. Bei ZIP kommt ein Zwischenschritt (entpacken) dazu. Für den Laien am einfachsten: **NSIS-Installer mit `oneClick: true`, pro Benutzer** (keine Administratorrechte, Startmenü-Eintrag, später auch Auto-Update möglich). Die portable EXE ist die Alternative ohne Installation.

## 4. Ausliefern

**Antwort:** Am einfachsten und kostenlos: **Release (als Entwurf) im privaten Repository**. Der Nutzer ist dort angemeldet, lädt die Datei mit einem Klick und es zählt nicht gegen das Artefakt-Kontingent.

| Weg | Vorteile | Grenzen |
|---|---|---|
| (a) Release im privaten Repo | Eine Datei pro Plattform, klare Namen, kein Entpacken; Dateien <2 GiB; laut GitHub „no limit on the total size of a release, nor bandwidth usage“ (https://docs.github.com/en/repositories/releasing-projects-on-github/about-releases) | Nur Personen mit Lesezugriff sehen es. Ob Releases gegen ein Speicherkontingent zählen, sagt die Seite nicht (nicht geprüft). Entwurf: Sichtbarkeit für andere als Schreibberechtigte nicht belegt; für den Eigentümer unproblematisch. Die Seite https://docs.github.com/en/repositories/releasing-projects-on-github/managing-releases-in-a-repository bestätigt, dass Entwürfe im Release-Feed sichtbar sind. |
| (b) Actions-Artefakt | Kein Release nötig | Download braucht Lesezugriff; Aufbewahrung 90 Tage Standard, anpassbar (https://docs.github.com/en/actions/how-tos/manage-workflow-runs/download-workflow-artifacts). **Kontingent bei GitHub Free: 500 MB** (https://docs.github.com/en/actions/reference/limits), gemeinsam mit Packages (https://docs.github.com/en/billing/concepts/product-billing/github-actions); Überschreitung kostet 0,25 USD/GB/Monat (https://docs.github.com/en/billing/managing-billing-for-your-products/managing-billing-for-github-actions/about-billing-for-github-actions). Unsere Builds sind zusammen 340–450 MB, also ein bis zwei Läufe. ZIP-Verpackung bei Artefakten steht nicht auf der Seite (nicht geprüft). |
| (c) Release in öffentlichem Hilfs-Repo | Jeder mit Link kann laden, kein GitHub-Konto nötig | App ist **öffentlich** (dem Nutzer ist „zunächst privat“ wichtig). Der private Workflow bräuchte ein Zugriffstoken (PAT) für das fremde Repo. Alternativ den Build im öffentlichen Repo laufen lassen: dort sind Standard-Runner kostenlos, aber der Quellcode wäre öffentlich. |

## 5. Kosten der Läufe

**Antwort:** GitHub Free enthält seit der neuen Abrechnung **12 USD pro Monat** Rechenguthaben (kein fester Minutenwert). Mac-Minute 0,062 USD, Windows 0,010 USD, jeder Job wird auf volle Minuten aufgerundet. Ein Lauf kostet damit etwa 0,5 USD, also rund 20 Testversionen pro Monat.

Belege: 12 USD für GitHub Free, Rechenguthaben „expressed as a monetary amount, not a fixed number of minutes“ (https://docs.github.com/en/billing/concepts/product-billing/github-actions). Raten: Linux 2-Kern 0,006; Windows 2-Kern 0,010; macOS 3/4-Kern (M1 oder Intel) 0,062 USD/Min; Aufrundung auf ganze Minuten pro Job (https://docs.github.com/en/billing/reference/actions-runner-pricing). Ohne hinterlegte Zahlungsmethode wird nach Verbrauch geblockt, es entstehen also keine Überraschungskosten (https://docs.github.com/en/billing/managing-billing-for-your-products/managing-billing-for-github-actions/about-billing-for-github-actions). Standard-Runner in **öffentlichen** Repositorys sind kostenlos.

**Rechnung (meine Schätzung der Laufzeiten, nicht gemessen):**
- Mac-Job 8 min × 0,062 = 0,50 USD; Windows-Job 5 min × 0,010 = 0,05 USD; Entwurf-Job (Linux, 1 min) ≈ 0,006. Summe **≈ 0,56 USD**.
- 12 USD ÷ 0,56 ≈ **21 Läufe/Monat**. Bei 12 min Mac-Zeit (langsamer Lauf) ≈ 0,80 USD, also 15 Läufe.
- Folgerungen: nur am Stufenende bauen (Tag `v*` oder Handstart, nicht bei jedem Push), nur ein Mac-Job statt zwei, `npm`-Cache aktiv (im Workflow drin), keine DMGs. Der erste echte Lauf zeigt die echte Minutenzahl unter Actions → Abrechnung.

## 6. Automatisches Update (nur Einordnung)

**Antwort:** Später prüfen. Auf macOS ist es ohne richtige Signatur unzuverlässig; auf Windows (NSIS) technisch möglich; mit privatem Repo braucht der Client ein Token im Programm, was für Testversionen unschön ist.

- Electron: „an unsigned or ad-hoc signed app may behave inconsistently“ bei `autoUpdater` (https://www.electronjs.org/docs/latest/tutorial/code-signing). update.electronjs.org verlangt öffentliches Repo und auf macOS signierte Builds (https://www.electronjs.org/docs/latest/tutorial/updates).
- electron-updater 6.8.11 (Quellcode gelesen): macOS nutzt den nativen Squirrel.Mac-Updater von Electron (`MacUpdater.js`). Windows prüft die Signatur des Updates nur gegen `publisherName`, wenn dieser konfiguriert ist (`NsisUpdater.js`: `verifyUpdateCodeSignature`). Dass es mit unsigniertem NSIS **tatsächlich** funktioniert, habe ich nicht ausprobiert (nicht geprüft).
- Private GitHub-Repos: `scheme.json` der Optionen: „The access token to support auto-update from private github repositories. Never specify it in the configuration files“ und „Define `GH_TOKEN`“. Ein Token ins ausgelieferte Programm zu legen ist riskant; für Testversionen ist manuelles Laden einfacher.
- Portable-EXE kann nicht automatisch aktualisiert werden: nicht geprüft.

## 7. Ausblick: Signieren, falls veröffentlicht wird

- **Apple Developer Program:** 99 USD pro Jahr (https://developer.apple.com/programs/whats-included/). Dass Developer-ID-Zertifikat und Notarisierung enthalten sind, steht auf dieser Seite nicht ausdrücklich; die Vergleichsseite nennt „Mac software notarization“ als Teil der Mitgliedschaft (https://developer.apple.com/support/compare-memberships/). Aufwand: Konto, Zertifikat, in der Pipeline Geheimnisse hinterlegen, Notarisierung (electron-builder `notarize`); Electron beschreibt das als Standardweg (https://www.electronjs.org/docs/latest/tutorial/code-signing).
- **Windows:** Electron nennt Azure Artifact Signing (früher Trusted Signing) „the cheapest option“, aber Verfügbarkeit nur in bestimmten Ländern (https://www.electronjs.org/docs/latest/tutorial/code-signing). Microsoft: Öffentliche Zertifikate für **Organisationen** in USA, Kanada, EU, UK u. a.; **Einzelpersonen nur in den USA und Kanada** (https://learn.microsoft.com/en-us/azure/artifact-signing/quickstart, Stand 20.11.2026). **Für eine Einzelperson in Europa ist es daher nicht verfügbar**, nur für eine Organisation (Identitätsprüfung 1–30 Werktage). Preise: Die Preisseite zeigt keine Beträge (nur Basic: 5.000 Signaturen/Monat, Premium: 100.000) (https://azure.microsoft.com/en-us/pricing/details/artifact-signing/); **Preis nicht geprüft**. Alternative: klassische Zertifikate von Anbietern; Electron schreibt, dass nur noch Zertifikate auf Hardware/Cloud-HSM (EV-Anforderung) wirken, Preis je Anbieter.

---

# So lädst und öffnest du eine Testversion

(Die Schritte für „Dennoch öffnen“ und „Trotzdem ausführen“ stammen aus den Apple- und Microsoft-Seiten oben. Die genauen Bildschirmtexte können bei deiner Version leicht anders lauten. Ich habe sie nicht auf einem echten Mac oder Windows-PC nachgespielt.)

## Auf dem Mac
1. Öffne im Browser die Seite des Projekts bei GitHub und melde dich an. Klicke links auf **Releases** (rechts auf der Startseite des Projekts).
2. Lade eine der beiden Dateien. Mit Apple-Chip (Apfel-Menü → „Über diesen Mac“ zeigt „Chip: Apple M…“) nimmst du die Datei mit **arm64** im Namen. Steht dort „Intel“, nimmst du die Datei mit **x64**.
3. Öffne die geladene Datei (Doppelklick im Ordner „Downloads“). Es entsteht das Programm. Ziehe es in den Ordner **Programme**.
4. Doppelklicke das Programm. Es erscheint eine Meldung, dass es nicht geöffnet wurde. Klicke auf **Fertig** (oder „OK“).
5. Öffne den **Apfel → Systemeinstellungen → Datenschutz & Sicherheit**. Scrolle nach unten zum Abschnitt „Sicherheit“.
6. Dort steht der Name des Programms und der Knopf **„Dennoch öffnen“**. Klicke darauf, gib dein Mac-Passwort ein und bestätige mit **Öffnen**. Der Knopf steht nur etwa eine Stunde da, nachdem du es versucht hast. Wenn er fehlt, versuche Schritt 4 noch einmal.
7. Ab dann öffnet sich das Programm normal. Bei einer neuen Testversion kann es sein, dass du Schritt 4–6 wiederholen musst.
8. Kommt die Meldung „App ist beschädigt“: nicht weiter probieren, sondern Bescheid geben.

## Auf dem Windows-PC
1. Öffne im Browser die Seite des Projekts bei GitHub, melde dich an und klicke auf **Releases**.
2. Lade die Datei, die auf **win-x64.exe** endet.
3. Öffne die geladene Datei. Wenn eine blaue Meldung „Der Computer wurde durch Windows geschützt“ erscheint: klicke auf **Weitere Informationen** und dann auf **Trotzdem ausführen**.
4. Die Installation läuft in einem Schritt. Danach startest du das Programm aus dem Startmenü.
5. Wenn Windows das Programm gar nicht startet und es keinen Knopf zum Trotzdem-Ausführen gibt: Öffne **Einstellungen → Datenschutz & Sicherheit → Windows-Sicherheit → App- & Browsersteuerung**. Steht dort bei „Intelligente App-Kontrolle“ (Smart App Control) **Ein**, ist sie der Grund. Sie lässt sich dort ausschalten. Das ist eine Sicherheitsfunktion, überlege es dir also und frage im Zweifel nach. Laut Microsoft kann man sie später wieder einschalten.

---

# Dateien

- Workflow-Vorschlag: `/home/user/work/research/testversionen-tmp/build-testversion.yml` (nur YAML-Syntax geprüft, nicht ausgeführt)
- electron-builder-Konfiguration: `/home/user/work/research/testversionen-tmp/electron-builder.yml` (Kopie in `/home/user/work/research/testversionen-tmp/app/`; die Konfiguration mit `identity: "-"` wurde auf Linux noch einmal für Mac-ZIP arm64 durchlaufen: Signieren wird dort übersprungen, Build läuft)
- Minimal-App: `/home/user/work/research/testversionen-tmp/app/` (`node_modules` und `dist` wieder gelöscht)

## Offene Punkte (nicht geprüft)
- Echte Laufzeiten auf macOS-/Windows-Runnern und damit die Monatsrechnung.
- Ob die Ad-hoc-Signatur unter macOS 15 und 26 ohne „beschädigt“-Meldung startet (nur auf einem Mac prüfbar); ob ZIP oder DMG einen Unterschied macht.
- Ob ein Update dieselbe Bestätigung erneut verlangt.
- Ob `gh release create --draft --target <SHA>` mit einem noch nicht existierenden Tag im Workflow so funktioniert wie geschrieben.
- Preis von Azure Artifact Signing; Forge-Vergleich.
