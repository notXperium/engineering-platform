# Anbindungen externer Programme: Leistungsumfang, Projektdateien, Hilfs- und Sperrdateien

Stand: 19.12.2026. Alle URLs unten habe ich in dieser Sitzung geöffnet (WebFetch oder curl). Was ich nur aus Suchergebnis-Zusammenfassungen kenne oder gar nicht belegen konnte, steht als **nicht geprüft**. Sekundärquellen (Foren, Blogs, Spiegel von Quellcode) sind als solche markiert. Die Kopien öffentlicher Beispieldateien liegen als reine Daten unter `/home/user/work/research/anbindungen-tmp/`; nichts daraus wurde ausgeführt.

Hinweis zu Quellen: Das FreeCAD-Wiki (`wiki.freecad.org`) war für mich hinter einer Bot-Schranke (Anubis, „Access Denied") nicht abrufbar. Ersatz: das offizielle Dokumentations-Repo `FreeCAD/FreeCAD-documentation` auf GitHub und ein HTML-Spiegel des Wikis.

---

## Teil 1: Leistung der Anbindung je Programm

### Tabelle

| Programm | Erste Stufe | Spätere Stufe | Aufwand | Voraussetzung |
|---|---|---|---|---|
| **KiCad 9/10** (festgelegt) | Installation finden, `kicad-cli`; SVG je Schaltplanblatt und Platine; Stückliste per `sch export bom` (CSV) importieren; Projektgruppe aus `.kicad_pro` + `.kicad_sch` (hierarchisch) + `.kicad_pcb` | ERC/DRC als JSON-Bericht; STEP/GLB-Vorschau; Netzliste; Render-PNG; Umbenennen eines Projekts mit Dateiinhalts-Anpassung (siehe unten) | gering → mittel | KiCad ≥ 9 installiert; für 10 kommen u. a. `--variant`, `pcb export stats` dazu |
| **FreeCAD 1.x** | `.FCStd` als ZIP öffnen, `thumbnails/thumbnail.png` als Vorschau, falls vorhanden; Sicherungsdateien erkennen und ausschließen | `freecadcmd`-Skript für STEP/STL-Export und Auslesen von Objekten; `Document.xml` parsen (Objektnamen, Eigenschaften) | gering (1) / mittel–hoch (2) | Vorschaubild nur, wenn die Einstellung dafür aktiv ist (Standard **nicht geprüft**); für Stufe 2 FreeCAD installiert |
| **Autodesk Fusion** | Nur „Datei bleibt ein Anhang": Änderungen erkennen, Fassungen sichern; Link zum Cloud-Dokument als Feld speichern und im Browser öffnen; STEP-Schnappschuss als zusätzliche Datei erwarten | Lokale `.f3d` mit `fusion360://`-Protokoll öffnen; STEP als „Schnappschuss" verknüpfen und daraus Vorschau erzeugen (z. B. über FreeCAD/OCC, nicht Teil von Fusion) | gering (1) / hoch (2) | Aufbau von `.f3d`/`.f3z` ist **nicht geprüft**, keine Vorschau ohne Fusion belegt; Cloud-Link nicht per Protokoll öffenbar belegt |
| **PlatformIO** | `platformio.ini` lesen (Umgebungen, Board, Framework, `lib_deps`) über `pio project config --json-output`; Ordner `.pio/` ausschließen | `pio run`, `pio test --junit-output-path`, `pio project metadata --json-output-path` für Include-Pfade, Flags; Bibliotheksliste | gering → mittel | `pio` (Python-basiert) installiert; Erkennung der Installation **nicht geprüft** |
| **PrusaSlicer** | `.3mf` als ZIP lesen: `Metadata/thumbnail.png` (256×256), `Metadata/Slic3r_PE.config` (Düse, Schichthöhe, Material, Drucker) | G-Code/`.bgcode`-Metadaten (Druckzeit, Verbrauch); CLI `--info`, `--export-gcode` zum Slicen | gering → mittel | Slicer nur für Stufe 2; Pfade der Programme **nicht geprüft** |
| **OrcaSlicer** | `.3mf` als ZIP lesen: `Metadata/project_settings.config` (JSON), `Metadata/plate_N.png`, `Metadata/slice_info.config` (XML, Zeit/Filament, wenn geslict) | CLI `--info`, `--slice 0`, `--export-settings`, `--export-statistics` | gering → mittel | Aufbau nur aus Sekundärquelle (keine eigene echte Orca-Datei geprüft) |
| **VS Code** (und Forks) | `code --goto datei:zeile`, Ordner/Workspace öffnen, `--new-window`, `--wait` | Erkennung mehrerer Editoren (VS Code, VSCodium `codium`, Cursor) mit Auswahl in den Einstellungen | gering | `code` im PATH oder Pfad zur Binärdatei |
| **Excel / Tabellen** | CSV-Import/Export (UTF-8 mit BOM, Trennzeichen erkennen/wählen, Zahlenformat wählbar) | XLSX lesen/schreiben (ExcelJS oder SheetJS oder `read-/write-excel-file`) | gering → mittel | Entscheidung zur Bibliothek, siehe Abschnitt 7 |
| **GitHub** | Issues lesend (REST `GET /repos/{owner}/{repo}/issues`, Pull Requests herausfiltern), Token optional | Releases lesen/anlegen, Dateien als Release-Asset | gering | Token mit passender Berechtigung (Details **nicht geprüft**) |

---

### 1. KiCad 9/10

**(a) Installation und Aufruf.** Auf macOS liegt `kicad-cli` in `/Applications/KiCad/KiCad.app/Contents/MacOS/kicad-cli`; die Doku nennt 6 Unterbefehle: `fp`, `jobset`, `pcb`, `sch`, `sym`, `version` (https://docs.kicad.org/9.0/en/cli/cli.html). Einen Windows-Pfad nennt diese Seite nicht (nicht geprüft; Vorschlag: `kicad-cli.exe` im `bin`-Ordner der Installation und `PATH` prüfen, `kicad-cli version` ausführen).

**(b) Ohne Oberfläche lesbar.** Das Dateiformat ist offenes Text-S-Ausdruck-Format (UTF-8, mm; https://dev-docs.kicad.org/en/file-formats/sexpr-intro/). Das ZIP-/Bildformat gibt es nicht; Vorschaubild ist nicht eingebettet. Echte Beispieldatei (KiCad-10-Spiegel, `demos/pic_programmer`, `generator_version "10.0"`): `.kicad_pro` ist JSON, `.kicad_sch`/`.kicad_pcb` S-Ausdrücke mit `(title_block …)`.

**(c) Kommandozeile (KiCad 9, https://docs.kicad.org/9.0/en/cli/cli.html).**
- Schaltplan: `kicad-cli sch export svg -o DIR [-t THEME] [-b] [-e] [-n] [-p PAGES] DATEI.kicad_sch` (ein SVG je Blatt); `sch export pdf -o DATEI.pdf` (alle Blätter in einer Datei).
- Platine: `pcb export svg -o DATEI.svg -l LAYER,LAYER [--mode-single|--mode-multi] [--fit-page-to-board] [-t THEME] DATEI.kicad_pcb`.
- 3D: `pcb export step -o X.step` (`--no-dnp`, `--board-only`, `--no-components`, `--subst-models` …), `pcb export glb -o X.glb`, `pcb export vrml -o X.wrl`; Render: `pcb render -o X.png -w 1600 -h 900 --side top --quality basic|high …` (Zielformat PNG/JPG).
- Stückliste: `sch export bom -o X.csv --fields 'Reference,Value,Footprint,${QUANTITY},${DNP}' --labels 'Refs,Value,Footprint,Qty,DNP' --group-by Value,Footprint --sort-field Reference --sort-asc --exclude-dnp [--include-excluded-from-bom] [--field-delimiter ',' --string-delimiter '"' --ref-delimiter ',' --ref-range-delimiter '-'] DATEI.kicad_sch`. Standard-Felder laut Doku: `Reference,Value,Footprint,${QUANTITY},${DNP}`; `*` = alle Felder. Für die „Stücklistenzeile mit Menge an einem Element" taugt `--group-by` auf Wert+Footprint oder eine eigene Teilenummer-Spalte.
- Netzliste: `sch export netlist -f kicadsexpr|kicadxml|spice|…`.
- Prüfungen: `sch erc --format json -o erc.json [--severity-all] [--exit-code-violations]` und `pcb drc --format json -o drc.json [--schematic-parity] [--all-track-errors]`; Rückgabewert 5 bei Verstößen, sonst 0.
- Änderungen KiCad 10 (https://docs.kicad.org/10.0/en/cli/cli.html, per Befehlsliste verglichen): neu u. a. `--variant` bei `sch export bom`, `pcb export stats`, `pcb export stpz`, `pcb export 3dpdf`, `pcb import`, `sch upgrade`, `pcb upgrade`; `--sort-asc` nimmt dort einen Wert. Optionen daher beim Start per `kicad-cli … --help` bzw. Version prüfen.

**(d) Projektdateien** (https://docs.kicad.org/9.0/en/kicad/kicad.html):
- `.kicad_pro` Projekteinstellungen (gehört dazu), `.kicad_prl` lokale Einstellungen („needs not be distributed or under version control"), `sym-lib-table` / `fp-lib-table` Bibliothekstabellen, `fp-info-cache` Zwischenspeicher („Does not need to be distributed … or under version control").
- Hierarchische Schaltpläne: Unterblätter sind eigene `.kicad_sch`, die im Elternblatt als Unterblatt referenziert werden; projektlokale Bibliotheken (`*.kicad_sym`, `*.pretty/`) werden über die Tabellen mit `${KIPRJMOD}` eingebunden (echte Beispieldateien `sym-lib-table`, `fp-lib-table` geprüft).
- Automatische Sicherungen: ZIP-Archive in einem „subfolder of the project folder", „created when saving files in the project" (Doku, ohne Ordnernamen). Der Ordnername `<projekt>-backups` kommt nur aus einer Sekundärquelle (Suchtreffer auf eine Community-`.gitignore`; **nicht geprüft**).
- Sperrdatei: Aus dem Quelltext `include/lockfile.h` und `common/wildcards_and_files_ext.cpp` (KiCad-Spiegel auf GitHub): Präfix `~`, Dateiendung wird um `.lck` verlängert, d. h. für `foo.kicad_pcb` entsteht `~foo.kicad_pcb.lck` (gleicher Ordner). Die Klasse nutzt zusätzlich eine echte Betriebssystem-Dateisperre (`FILE_LOCK`) und nimmt herrenlose Sperren wieder an sich. Das heißt: Vorhandensein der Datei allein beweist nicht, dass KiCad gerade offen ist (nach Absturz bleibt sie liegen).
- Sicherungs-Suffix im Quelltext: `-bak` (`FILEEXT::BackupFileSuffix`), Dateiendung der lokalen Einstellungen `kicad_prl`. Der Präfix `_autosave-` wurde **nicht** im Quelltext bestätigt (nur über Community-Vorlage).

**Was ändert sich beim Umbenennen („Speichern unter")?** Die offizielle Doku beschreibt „Save As" des Projekts nicht (Suche in kicad/eeschema/pcbnew-Handbuch ergab nur Symbol-/Footprint-Save-As und das Anlegen einer Platine; im PCB-Editor wird dabei eine gleichnamige `.kicad_pro` angelegt). Beobachtung an echten Dateien (Beispiel `pic_programmer`): Der Projektname steckt in
1. `.kicad_pro`: `meta.filename`, Ausgabenamen (z. B. `netlist`, `step`) und der Blatteintrag `sheets` (`filename`, `name`),
2. jedem Bauteil der `.kicad_sch`: `(instances (project "pic_programmer" (path "/<Wurzel-UUID>" …)))` — 106 Treffer in einer Datei,
3. den Bibliothekstabellen (`${KIPRJMOD}/pic_programmer.kicad_sym`, `…/pic_programmer_fp.pretty`),
4. Dateinamen selbst (`.kicad_pro`, `.kicad_sch`, `.kicad_pcb`, Unterblätter).

Eine reine Umbenennung der Dateien reicht deshalb nicht verlässlich. Forum (Sekundärquelle, https://forum.kicad.info/t/save-project-as-destroys-schematic/70214): In 9.0.8 trennte „Save Project As" im Projektmanager bei einer Person alle Symbole von den Leitungen; Fehler #22564 auf GitLab, in 10 als behoben berichtet, Rückportierung in 9.0.9 vermutet (ohne offizielle Aussage im Thread). **Empfehlung:** die App benennt nie selbst um, sondern sagt „im KiCad umbenennen, dann Projekt neu verknüpfen"; erkennt umbenannte Projekte über die `.kicad_pro`-Gruppe und prüft nach dem Umbenennen, ob `instances.project`-Namen zum neuen Namen passen.

**(e) Vorschlag.** Stufe 1 (festgelegt): SVG-Vorschau, Stücklistenimport; dazu Projektgruppe (`*.kicad_pro` als Anker, `*.kicad_sch` rekursiv per Unterblatt, `*.kicad_pcb`) und Ausnahmeliste unten. Stufe 2: ERC/DRC-JSON als „Probleme"/„Tests", STEP/GLB, Netzliste, Versionsprüfung. Aufwand: gering bis mittel.

### 2. FreeCAD 1.x

**(a) Installation/Aufruf.** Zwei Programme: GUI `FreeCAD` und ohne Oberfläche `FreeCADCmd` („runs a script, then exits"; https://reqrefusion.github.io/FreeCAD-Documentation-html/wiki/Headless_FreeCAD.html, HTML-Spiegel des Wikis). Genannte Orte: Windows `C:\Program Files\FreeCAD\bin`, macOS `/Applications/FreeCAD.app/Contents/Resources/lib` (Bibliothek). Der genaue macOS-Pfad der `freecadcmd`-Datei: nur Suchtreffer (`…/Contents/Resources/bin/freecadcmd`), **nicht geprüft**.

**(b) Ohne Oberfläche lesbar.** `.FCStd` ist ein ZIP-Archiv mit `Document.xml` (Objekte, Eigenschaften), `GuiDocument.xml` (Darstellung), pro Formkörper eine `.brp/.brep` und `thumbnails/thumbnail.png` (128×128, „captured when the file is saved"; „only created if the matching option is enabled in the preferences"). Quelle: https://raw.githubusercontent.com/FreeCAD/FreeCAD-documentation/main/wiki/File_Format_FCStd.md. Ob die Option standardmäßig aktiv ist: **nicht geprüft**. Im Konsolenbetrieb wird nur `Document.xml` benutzt (HTML-Spiegel). Wiki-Schreibweise `thumbnails/thumbnail.png` vs. `Thumbnail.png` ist uneinheitlich → beim Lesen Groß-/Kleinschreibung ignorieren.

**(c) Kommandozeile.** `FreeCADCmd skript.py`. Offiziell gezeigtes Beispiel erzeugt neu und exportiert per `Part.export([obj], "x.step")`. Dokument öffnen (`FreeCAD.openDocument`) und STL (`Mesh.export`) stehen auf dieser Seite **nicht** → nicht geprüft.

**(d) Projektdateien.** In der Regel eine `.FCStd`; bei Mehr-Dokument-Baugruppen verweisen Dokumente auf andere `.FCStd` (**nicht geprüft**).

**Sicherungsdateien** (Quelltext `src/App/BackupPolicy.cpp`, Spiegel https://huggingface.co/AbdulElahGwaith/FreeCAD/blob/main/src/App/BackupPolicy.cpp, also nur Spiegel): Standard-Richtlinie hängt eine Zahl an (`datei.FCStd1`, `.FCStd2` …); Zeitstempel-Richtlinie mit Option erzeugt `Name.<Zeitstempel>.FCBak` (Standardformat `%Y-%m-%d_%H-%M-%S`, Punkte→Bindestriche). Gespeichert wird über eine **temporäre Datei, die danach auf den Zielnamen umbenannt wird** (Fehlertext „Cannot rename temporary file to project file") — „atomares Speichern". Die Community-Vorlage `community/FreeCAD.gitignore` (github/gitignore) nennt `*.FC.lock`, `*.bak`, `*.FCBak`, `*.tmp` — `*.FC.lock` habe ich nicht an der FreeCAD-Quelle bestätigt (**nicht geprüft**).

**(e) Vorschlag.** Stufe 1: Vorschaubild aus ZIP lesen (wenn nicht vorhanden → Platzhalter), Sicherungsdateien ausschließen. Stufe 2: `FreeCADCmd` mit eigenem Skript (STEP-Export, Auslesen von Objektliste); Aufwand mittel–hoch, weil Skript-Gerüst, Zeitüberschreitung und Fehlerbehandlung nötig sind. Keine eigene Pflicht, Maße zu lesen: Parametrik gehört in die Datei.

### 3. Autodesk Fusion

**(a)/(b)** Offizielle Seite „Export designs" (https://help.autodesk.com/cloudhelp/ENU/Fusion-Designs/files/ASM-EXPORT-DESIGN.htm): lokaler Export über Datei → Exportieren mit Typen u. a. Fusion (`.f3d`, `.f3z`), STEP (`.stp`, `.step`), IGES, SAT, STL, OBJ, 3MF, DXF; Exporte behalten keine Assoziativität; Entwürfe mit externen Referenzen (`.f3z`) lassen sich nicht als `.f3d` exportieren. Interner Aufbau von `.f3d`/`.f3z` (ZIP? Vorschaubild?): **nicht geprüft** (keine offizielle Beschreibung gefunden). Lizenzseite: laut https://help.autodesk.com/cloudhelp/ENU/Fusion-Designs/files/TPD-SUPPORTED-FILE-FORMATS.htm ist `.f3d` Export-fähig auch in der persönlichen Nutzung (Lizenz-Details klärt der andere Agent).

**(c) CLI.** Keine Kommandozeile zum Auslesen/Exportieren gefunden (**nicht geprüft**).

**Cloud-Link.** Autodesk beschreibt für Fusion einen Protokoll-Handler `fusion360://host/?command=open&file=…` (https://help.autodesk.com/cloudhelp/ENU/Fusion-360-API/files/OpeningFilesFromWebPage_UM.htm; nur als Suchtreffer gesehen, die Seite selbst nicht geöffnet → **nicht geprüft**). Freigabelinks öffnen laut Hilfeseiten einen Browser-Viewer, nicht die Desktop-App (Suchtreffer, nicht geöffnet).

**(e) Vorschlag.** Stufe 1: Link-Feld, ggf. lokale `.f3d`/`.f3z`/`.step` als Datei sichern, STEP als Schnappschuss neben der Original-Datei erwarten und verknüpfen. Stufe 2: Vorschau über STEP erzeugen (Viewer-Komponente), nicht über das Fusion-Format.

### 4. PlatformIO

(Dokumentation inzwischen unter https://docs.piolabs.com; alte `docs.platformio.org`-Adressen leiten dorthin um.)

**(a)** Befehle `pio` / `platformio`; Erkennung der Installation: **nicht geprüft** (Hinweis: Python-Umgebung des Benutzers).

**(b)** `platformio.ini` ist INI-Text mit `[platformio]`, `[env]` (gemeinsam), `[env:NAME]`, eigenen Abschnitten und `${abschnitt.option}`/`${sysenv.NAME}` (https://docs.piolabs.com/reference/platformio-ini). `board`, `framework`, `lib_deps` sind Optionen in `[env:NAME]`, `lib_deps` mehrzeilig oder kommagetrennt. `extends` steht dort **nicht** erwähnt (nicht geprüft). Besser den Befehl nutzen, der Interpolation und `extra_configs` auflöst.

**(c)** `pio project config [-d DIR] [--lint] [--json-output]` (https://docs.piolabs.com/reference/cli/pio-project/config; JSON-Aufbau dort nicht beschrieben → selbst prüfen). `pio pkg list [-d DIR] [-e ENV] [--only-libraries] [-v]` — **ohne** JSON-Option (https://docs.piolabs.com/reference/cli/pio-pkg/list). `pio boards [QUERY] [--installed] [--json-output]` (https://docs.piolabs.com/reference/cli/pio-boards). `pio run -e ENV [-t TARGET] [--list-targets]`: **keine** maschinenlesbare Ausgabe dokumentiert (https://docs.piolabs.com/reference/cli/pio-run). `pio test [--json-output] [--junit-output-path PFAD] [--list-tests] [--without-uploading]` (https://docs.piolabs.com/reference/cli/pio-test). `pio project metadata [-e ENV] [--json-output-path PFAD]` liefert Toolchain, Flags, Defines, Include-Pfade, Programmpfad (https://docs.piolabs.com/reference/cli/pio-project/metadata).

**(d)** `pio project init` legt an: `platformio.ini`, `include/`, `src/`, `lib/`, `test/` und `.gitignore` („Excludes the build output from version control") (https://docs.piolabs.com/reference/cli/pio-project/init). Der Inhalt dieser `.gitignore` und der Name `.pio/` stehen dort nicht (nicht bestätigt); `.pio/` als Build-Ausgabe ist die Annahme der Aufgabe.

**(e)** Stufe 1: `pio project config --json-output` → Umgebungen und Board anzeigen, `.pio/` ausschließen. Stufe 2: `pio test --junit-output-path` als Testergebnis; Fehler aus `pio run`-Text nur grob (Exit-Code). Aufwand gering/mittel.

### 5. PrusaSlicer und OrcaSlicer

**PrusaSlicer (eigene Prüfung an echter Datei).** Öffentliche Beispiel-3MF (MIT-Kurs, erzeugt von PrusaSlicer 2.9.3 am 2025-12-10; https://fab.cba.mit.edu/classes/863.25/people/TylerJensenHill/CAD/FinalProject/BoxStandPrintProject.3mf), per `unzip -l` und Lesen der Textdateien geprüft:
`[Content_Types].xml`, `_rels/.rels`, `3D/3dmodel.model`, `Metadata/thumbnail.png` (PNG 256×256 RGBA), `Metadata/Slic3r_PE.config` (Textzeilen `; schluessel = wert`: `layer_height = 0.2`, `nozzle_diameter = 0.4`, `filament_type = PLA`, `filament_settings_id`, `print_settings_id`, `printer_model = MK4S`, `printer_settings_id`, `temperature = 225`, `binary_gcode = 1`), `Metadata/Slic3r_PE_model.config` (XML mit Objekt-/Volumennamen, `source_file`), `Metadata/Prusa_Slicer_wipe_tower_information.xml`. **Druckzeit/Filamentverbrauch standen nicht in dieser 3MF**, sie stehen im G-Code (siehe unten). Eine Plattenbild-Datei `plate_1.png` gibt es bei Prusa-3MF nicht.

CLI (Debian-Handbuchseite zu 2.9.2, https://dyn.manpages.debian.org/trixie/prusa-slicer/prusa-slicer.1): `--export-3mf`, `--export-stl`, `--export-gcode`/`-g`, `--slice`/`-s`, `--info` (schreibt Modell-Info auf die Konsole), `--load KONFIG` (mehrfach), `--output`/`-o`, `--datadir`. Pfad/Programmname unter macOS und Windows (`prusa-slicer-console.exe`?): **nicht geprüft** (offizielle Seite war nicht abrufbar).

**`.bgcode`** (libbgcode-Spezifikation, https://github.com/prusa3d/libbgcode/blob/main/doc/specifications.md): Blöcke „File metadata", „Printer metadata", „Print metadata" („such as print time or material consumed"), „Slicer metadata", Thumbnails (PNG/JPG/QOI); INI-kodiert, ggf. Deflate/Heatshrink-komprimiert. Konkrete Schlüsselnamen: **nicht geprüft**. Klassischer G-Code: Kommentare am Ende/Anfang der Datei — **nicht geprüft**.

**OrcaSlicer.** CLI (https://github.com/SoftFever/OrcaSlicer/wiki/cli_mode, `cli_actions`, https://www.orcaslicer.com/wiki/cli/cli_misc): `orca-slicer DATEI.3mf [--info] [--slice 0|N] [--export-3mf X] [--export-settings x.json] [--export-statistics] [--outputdir DIR] [--load-settings "a.json;b.json"] [--load-filaments f.json] [--datadir DIR]`; `--info` gibt Objekt-/Instanzanzahl und Maße aus; `--export-statistics` schreibt `plate_N.statistics.json`. Aufbau der 3MF nur aus Sekundärquelle (https://dev.to/joyfunc/whats-actually-inside-a-bambuorca-3mf-24p0): `Metadata/project_settings.config` (JSON, viele Werte als Text, z. B. `"layer_height": "0.2"`, Schlüssel `filament_colour`, `filament_type`), `Metadata/model_settings.config` (XML: Objekte, Teile, Platten), `Metadata/slice_info.config` (XML, nur wenn geslict: `prediction` = Sekunden, `weight` = g, je Filament `used_m`, `used_g`), `Metadata/plate_N.png`, `Metadata/plate_N.json`, optional `plate_N.gcode`. Das sind geschätzte Werte aus dem Slicen. Ich habe keine echte Orca-3MF geöffnet → **Dateinamen im Einzelfall prüfen**.

**(e)** Stufe 1: nur ZIP lesen (kleine Bibliothek wie `fflate`): Vorschau + wenige Felder; Aufwand gering. Stufe 2: G-Code/`.bgcode` Metadaten; Slicen per CLI nur auf Anfrage (Profile-Abhängigkeiten, hoch).

### 6. VS Code

Offizielle Doku https://code.visualstudio.com/docs/editor/command-line: `--goto`/`-g datei:zeile[:zeichen]`, `--new-window`/`-n`, `--reuse-window`/`-r`, `--wait`/`-w`, `--diff a b`, `--add ORDNER`, ein Ordner → öffnet ihn, mehrere → Mehrfach-Arbeitsbereich; `--version`, `--list-extensions`. macOS: Befehl `code` im PATH über „Shell Command: Install 'code' command in PATH"; Binärdatei laut https://code.visualstudio.com/docs/setup/mac in `/Applications/Visual Studio Code.app/Contents/Resources/app/bin`. Windows (https://code.visualstudio.com/docs/setup/windows): Benutzer-Installation `%LOCALAPPDATA%\Programs\Microsoft VS Code` (`…\bin` im PATH), System-Installation `C:\Program Files\Microsoft VS Code\bin`. Die Datei `code.cmd` wird dort nicht namentlich genannt.
Varianten: VSCodium-Befehl `codium` (Befehl „Install 'codium' command in PATH", https://github.com/VSCodium/vscodium/blob/master/docs/usage.md). Cursor: **nicht geprüft** (Doku-Seite leitete weiter, nicht gelesen).
Vorschlag: Der Aufruf geht über `child_process.spawn` mit Argumentliste (keine Shell), zuerst `code` im PATH, dann die genannten Pfade; Fehlerfall → Meldung. Aufwand gering.

### 7. Excel / Tabellen (Node)

Versionen und Lizenzen aus der npm-Registry (JSON per `curl`, 19.12.2026):

| Paket | Neueste Version | Datum | Lizenz | Hinweis |
|---|---|---|---|---|
| `exceljs` | 4.4.0 | 19.10.2023 | MIT | Letzte Veröffentlichung über 3 Jahre alt (Registry „modified" 20.12.2024); GitHub-Seite zeigt 673 offene Issues/166 PRs → **Pflege eingeschränkt**, kein Beleg für Aufgabe |
| `xlsx` (SheetJS) | `latest` auf npm: 0.18.5 (24.03.2022) | – | Apache-2.0 | Doku: npm-Kopie veraltet („known registry bug"), maßgeblich ist das CDN-Paket |
| SheetJS CDN | 0.20.3 (laut Doku) | nicht geprüft | Apache-2.0 (CDN-Seite) | Bezug: `npm i https://cdn.sheetjs.com/xlsx-0.20.3/xlsx-0.20.3.tgz` |
| `read-excel-file` / `write-excel-file` | 9.3.30 / 4.1.21 | 19.12.2026 | MIT | Sehr aktiv, nur lesen bzw. nur schreiben; Funktionsumfang **nicht geprüft** |
| `papaparse` | 5.7.2 | 14.12.2026 | MIT | CSV |
| `csv-parse` | 7.0.3 | 25.09.2026 | MIT | CSV |
| `iconv-lite` | 0.7.3 | 03.07.2026 | MIT | Zeichensätze (z. B. Windows-1252) |

Quellen: https://registry.npmjs.org/<paket> (je Paket), https://docs.sheetjs.com/docs/getting-started/installation/nodejs, https://cdn.sheetjs.com/, https://github.com/exceljs/exceljs. SheetJS-Sicherheitslage und Funktionsvergleich: **nicht geprüft**.

Stolperfallen: Excel in deutscher Region speichert CSV mit **Semikolon** als Trennzeichen (Listentrennzeichen aus den Windows-Regionseinstellungen; offiziell bestätigt nur „…using Windows Region settings", https://support.microsoft.com/en-us/office/import-or-export-text-txt-or-csv-files-5250ac4c-663c-47ce-937b-339e391393ba). Dass dazu „CSV UTF-8 (durch Trennzeichen getrennt)" mit BOM nötig ist, damit Umlaute stimmen, und das Dezimalkomma stammen nur aus Microsoft-Q&A-Beiträgen (Suchtreffer, **nicht geprüft**). Datumsformate: **nicht geprüft**; Vorschlag: eigene Spalten als ISO-8601-Text, beim Import immer Format abfragen. Empfehlung: CSV mit Auswahl Trennzeichen/Zeichensatz, XLSX erst in Stufe 2 mit `read-excel-file`/`write-excel-file` prüfen oder SheetJS vom CDN (alte ExcelJS nur, wenn ein Stand-Check positiv ist).

### 8. GitHub (kurz)

Issues: `GET /repos/{owner}/{repo}/issues` (Standard nur offene; `state=open|closed|all`, `labels`, `since`, `per_page` ≤ 100, `page`); Pull Requests erscheinen ebenfalls — herausfiltern über Schlüssel `pull_request` (https://docs.github.com/en/rest/issues/issues?apiVersion=2022-11-28). Releases: `GET/POST /repos/{owner}/{repo}/releases` (Anlegen mit Push-Recht; `tag_name` Pflicht; Entwürfe nur mit Push-Recht sichtbar; Datei-Upload über `upload_url`, dort nicht dokumentiert) (https://docs.github.com/en/rest/releases/releases?apiVersion=2022-11-28). Sinnvoll: nur lesen (Issues als „Probleme"-Quelle, verknüpfbar), Releases für Fassungsstände später. Benötigte Token-Berechtigungen: **nicht geprüft**.

---

## Teil 2: Von der Sicherung auszunehmende Muster

### Bewertungsgrundlage
Für jedes Muster: Erzeuger/Grund; „Q" = Quelle. „(T)" = steht in der Community-Vorlage `github/gitignore` (Dateien unter `Global/…`, `community/FreeCAD.gitignore`, https://raw.githubusercontent.com/github/gitignore/main/…), also Sammelwissen, **nicht** eine Aussage des Programmherstellers. „(N)" = nicht geprüft.

### Vorlage (direkt als `.gitignore` nutzbar)

```gitignore
# ===== Betriebssystem =====
# macOS: Finder-Anzeigedaten, Ressourcengabeln auf Fremdlaufwerken (T Global/macOS)
.DS_Store
.AppleDouble
.LSOverride
._*
.Spotlight-V100
.fseventsd
.TemporaryItems
.Trashes
__MACOSX/
# Windows: Vorschau-Zwischenspeicher, Ordnerkonfiguration, Papierkorb auf Freigaben (T Global/Windows; desktop.ini: Microsoft Learn)
Thumbs.db
ehthumbs.db
ehthumbs_vista.db
[Dd]esktop.ini
$RECYCLE.BIN/

# ===== Office / Tabellen =====
# Microsoft Office Besitzerdatei, Name beginnt mit ~$ (Microsoft KB 313472)
~$*
# LibreOffice-Sperrdatei .~lock.NAME# (nur aus Sekundärquelle/Suchtreffer, N)
.~lock.*#

# ===== KiCad =====
# Sperrdatei ~NAME.ENDUNG.lck (KiCad-Quelltext include/lockfile.h)
~*.lck
# lokale Einstellungen laut KiCad-Doku "nicht mitliefern / nicht versionieren"
*.kicad_prl
# Cache der Footprintbibliotheken (KiCad-Doku)
fp-info-cache
# automatische ZIP-Sicherungen in Unterordner des Projekts (Ordnername N, Sekundärquelle)
*-backups/
# Sicherungs-Suffix -bak im Quelltext (FILEEXT::BackupFileSuffix); Autosave-Präfix N
*-bak
_autosave-*

# ===== FreeCAD =====
# Sicherungsdateien: Zahl-Suffix und Zeitstempel .FCBak (Quelltext BackupPolicy.cpp, Spiegel)
*.FCStd[0-9]
*.FCStd[0-9][0-9]
*.FCBak
# Sperrdatei laut Community-Vorlage (N)
*.FC.lock

# ===== Fusion (nur exportierte Dateien; keine Hilfsdateien des Programms geprüft, N) =====
# bewusst leer: .f3d/.f3z/.step werden gesichert

# ===== Slicer (PrusaSlicer / OrcaSlicer) =====
# Hilfsdateien der Slicer wurden nicht geprüft (N); .3mf/.gcode/.bgcode sind Nutzdaten
# optional, wenn Slicen nur der Zwischenschritt ist:
# *.gcode
# *.bgcode

# ===== PlatformIO / VS Code =====
# Build-Ausgabe (Annahme der Aufgabe; Ordnername in der Doku nicht bestätigt)
.pio/
.vscode/*
!.vscode/settings.json
!.vscode/tasks.json
!.vscode/launch.json
!.vscode/extensions.json
!.vscode/*.code-snippets
!*.code-workspace
*.vsix

# ===== Allgemeine Editor-Sicherungen =====
*.bak
*.back
*.backup
*.orig
*.ori
*.original
*.tmp
*.temp
*.temporary
*~
# Vim: Swapdateien (.NAME.swp, bei Absturz .swo/.swn …)
[._]*.s[a-v][a-z]
[._]*.sw[a-p]
[._]s[a-rt-v][a-z]
[._]ss[a-gi-z]
[._]sw[a-p]
[._]*.un~
# Emacs: Autosave #NAME#, Sperre .#NAME
\#*\#
.\#*
```

### Begründungstabelle (Auswahl)

| Muster | Erzeuger | Warum nicht in die Sicherung | Q |
|---|---|---|---|
| `.DS_Store`, `.AppleDouble`, `._*`, `.Spotlight-V100`, `.fseventsd`, `.Trashes`, `__MACOSX/` | macOS (Finder, Spotlight, Papierkorb) | Anzeige- und Indexdaten, keine Nutzdaten; `._*` entsteht auf Fremdlaufwerken (T); eigene Herstellerseite von Apple nicht gefunden | (T) |
| `Thumbs.db`, `ehthumbs*.db`, `$RECYCLE.BIN/` | Windows Explorer / Papierkorb | Vorschau-Zwischenspeicher, Papierkorb auf Freigaben | (T) |
| `[Dd]esktop.ini` | Windows Explorer | Ordneranpassung (Symbol, Info-Text); „hidden + system" empfohlen | https://learn.microsoft.com/en-us/windows/win32/shell/how-to-customize-folders-with-desktop-ini |
| `~$*` | Word/Excel/PowerPoint | Besitzerdatei: temporär, enthält nur Anmeldenamen, kein Inhalt; bleibt nach Absturz liegen | https://support.microsoft.com/en-us/kb/313472 |
| `.~lock.*#` | LibreOffice | Sperre; Muster nur Suchtreffer | (N) |
| `~*.lck` | KiCad | Sperrdatei mit Eigentümerangaben; wird auch zur Erkennung genutzt | KiCad `lockfile.h` |
| `*.kicad_prl`, `fp-info-cache` | KiCad | lokale Einstellungen/Cache, laut Doku weder weitergeben noch versionieren | https://docs.kicad.org/9.0/en/kicad/kicad.html |
| `*-backups/`, `*-bak`, `_autosave-*` | KiCad | automatische Sicherungen/Autosave; sonst riesige Redundanz in Git | Doku (Sicherungsordner ohne Namen); Namen (N) |
| `*.FCStd1…`, `*.FCBak` | FreeCAD | eigene Sicherungskopien der Vorversion | BackupPolicy.cpp (Spiegel) |
| `*.FC.lock` | FreeCAD (laut Vorlage) | Sperrdatei | (T, N) |
| `.pio/` | PlatformIO | Build-Ausgabe, regenerierbar | N (init-Seite: `.gitignore` „Excludes the build output") |
| `.vscode/*` (mit Ausnahmen) | VS Code | persönliche Einstellungen; gemeinsame Dateien (`settings.json`, `tasks.json`, `launch.json`, `extensions.json`) bleiben | (T) |
| `*.bak`, `*.tmp`, `*~` | diverse Editoren | Kopien/Zwischenstände | (T) |
| `*.swp`/`.swo`/`.swn` | Vim | Swapdatei; „deleted as soon as Vim stops editing"; bei Absturz alt | https://vimhelp.org/recover.txt.html |

**Wichtig für Git LFS:** Die Muster gehören in die Ausnahmeliste der App-Sicherung, nicht in `.gitattributes`. Keine Ausnahme für `*.3mf`, `*.f3d`, `*.FCStd`, `.kicad_*`.

### Erkennen, dass ein Programm gerade in eine Datei schreibt

Belegte Bausteine:

1. **Sperrdateien der Programme.** KiCad: `~NAME.EXT.lck` (Quelltext) neben der Datei; zusätzlich echte OS-Dateisperre, herrenlose Sperren werden übernommen (`lockfile.h`) → die Datei beweist „offen" nicht zuverlässig. Office: `~$NAME` neben der Datei, nach Absturz verwaist (https://support.microsoft.com/en-us/kb/313472; „The Definitive 'Locked File' Post", https://learn.microsoft.com/en-us/archive/blogs/the_microsoft_excel_support_team_blog/the-definitive-locked-file-post-updated-772014). Vim: `.NAME.swp` bis Programmende (vimhelp). FreeCAD/LibreOffice/Fusion: keine belegte Sperre (N).
2. **Exklusive Sperren unter Windows.** `CreateFile` mit `dwShareMode = 0` verhindert alle weiteren Öffnungen; ohne passende Freigabe schlägt ein Öffnen mit `ERROR_SHARING_VIOLATION` fehl (https://learn.microsoft.com/en-us/windows/win32/api/fileapi/nf-fileapi-createfilew). Eine App kann daher beim Sichern „versuchen, die Datei mit Lese-Freigabe zu öffnen"; Fehler → Programm schreibt oder hält sie. In Node: `EBUSY`/`EPERM` behandeln. Unter macOS gibt es keine solche Pflichtsperre (N).
3. **Atomares Speichern.** Programme schreiben in eine Temp-Datei und benennen um; FreeCAD tut das nachweisbar (BackupPolicy.cpp), Excel laut Kommentar im oben genannten Microsoft-Beitrag über temporäre Datei (Kommentar, **nicht geprüft**). Der Watcher chokidar bildet das ab: „Editors that save through a temp file and rename produce `unlink` then `add`"; Option `atomic` fasst das (Standard 100 ms) zu einem `change` zusammen; `awaitWriteFinish` hält Ereignisse, „until the file size has stayed constant for `stabilityThreshold` ms" (`pollInterval`) (https://github.com/paulmillr/chokidar; Version laut npm 6.0.1, Node ≥ 20.19 laut README).

**Abgeleitete Regel für das automatische Sichern**
1. Ereignis (Änderung/Anlegen/Umbenennen) nur als Hinweis „vielleicht geändert" werten; Sichern startet erst nach **Ruhezeit** (Vorschlag 2–5 s; bei großen Dateien länger), gemessen an gleichbleibender Größe **und** Änderungszeit in zwei Messungen.
2. **Kein Sichern, solange eine zugehörige Sperrdatei existiert**, deren Eigentümer nicht als „abgestürzt" erkannt wird (Hinweis: bei KiCad die Datei plus die Prüfung, ob die Sperre noch gehalten wird, wäre der saubere Weg — als Näherung reicht „Sperrdatei vorhanden und jünger als X Stunden"; ältere melden als „verwaist", Benutzer entscheidet). Sperrdateien selbst nie sichern.
3. Unter Windows zusätzlich **Öffnungsprüfung** mit Lese-Freigabe; bei Sharing-Fehler erneut versuchen (z. B. 3× mit wachsender Pause), dann „später" melden.
4. **Nach dem Lesen prüfen:** Größe/Änderungszeit vor und nach dem Kopieren/Hashen gleich; bei ZIP-Formaten (`.FCStd`, `.3mf`, `.xlsx`, `.f3z`) zusätzlich, dass das Archiv vollständig lesbar ist, bevor die Fassung zählt.
5. Beim Umbenennen-Erkennen (unlink+add in kurzer Zeit) denselben Pfad als **eine** Änderung behandeln; Temp-/Sicherungsmuster aus der Vorlage vorher herausfiltern.
6. Nach Absturz verwaiste Sperren und Sicherungsdateien nie löschen, nur ignorieren und anzeigen.

---

## Offene Punkte (alles „nicht geprüft")
- FreeCAD: Standard der Vorschaubild-Einstellung, `.FC.lock`, Mehr-Dokument-Verknüpfung, macOS-Pfad von `freecadcmd`.
- Fusion: Aufbau von `.f3d`/`.f3z`, Cloud-Link per Protokoll.
- PlatformIO: Erkennung der Installation, JSON-Aufbau von `pio project config --json-output`, `.pio/` in offizieller Doku.
- Slicer: G-Code-Kommentare/Schlüssel im `.bgcode`, Programmpfade macOS/Windows, echte Orca-3MF.
- Excel: UTF-8/BOM und Datumsformate (nur Foren), LibreOffice-Sperrdatei, Cursor.
- KiCad: Ordnername der Sicherungen und Präfix der Autosave-Dateien (Quelltext nicht gefunden), Windows-Pfad von `kicad-cli`.
- GitHub: Token-Berechtigungen.
