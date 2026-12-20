# GitHub, Git und Git LFS – Faktenklärung für die Architektur

Stand der Recherche: 19.12.2026. Alle Quellen am 19.12.2026 abgerufen. Preise und Kontingente gelten zu diesem Datum.
Lokale Versuche: git 2.43.0, git-lfs 3.4.1, unter `/home/user/work/research/github-tmp/` (Unterordner `c`, `d`, `e`, `f`, `i`). Die lokalen Repositorys bekamen ein eigenes `HOME` (`github-tmp/c/home`), damit die Git-Konfiguration des Systems unberührt bleibt.
„Nicht geprüft“ heißt: Ich habe dafür keine Quelle geöffnet bzw. die Quelle sagt dazu nichts.

---

## A. GitHub Actions: Kosten und Kontingent

**Antwort:** GitHub nennt das Freikontingent für private Repositorys inzwischen in **US-Dollar statt in Minuten**: **GitHub Free 12 $ pro Monat, Pro 18 $ pro Monat**. Bei Linux 2-core (0,006 $/min) entspricht das 2.000 bzw. 3.000 Minuten. Windows kostet 0,010 $/min, macOS 0,062 $/min. Standard-Runner sind in öffentlichen Repositorys kostenlos. Ohne Zahlungsmittel wird Actions gesperrt, sobald das Freikontingent verbraucht ist.

### Freikontingent pro Monat (Stand Dez. 2026)
| Tarif | Rechenzeit inklusive | Artefakt-Speicher | Cache |
|---|---|---|---|
| GitHub Free | 12 $ | 500 MB | 10 GB pro Repository |
| GitHub Pro | 18 $ | 1 GB | 10 GB pro Repository |
| Team | 18 $ | 2 GB | – |
| Enterprise Cloud | 300 $ | 50 GB | – |

Zitat: „The included compute usage is expressed as a monetary amount, not a quantity of minutes or other usage units.“ Das Kontingent wird zu Beginn jedes Abrechnungszeitraums zurückgesetzt.

### Minutenpreise der Standard-Runner und daraus abgeleitete Faktoren
| Runner (SKU) | $/min | Faktor gegenüber Linux 2-core (selbst gerechnet) | Minuten mit 12 $ (Free) | Minuten mit 18 $ (Pro) |
|---|---|---|---|---|
| Linux 1-core x64 (`ubuntu-slim`) | 0,002 | 0,33 | 6.000 | 9.000 |
| Linux 2-core x64 | 0,006 | 1 | 2.000 | 3.000 |
| Linux 2-core arm64 | 0,005 | 0,83 | 2.400 | 3.600 |
| Windows 2-core x64 | 0,010 | 1,67 | 1.200 | 1.800 |
| Windows 2-core arm64 | 0,010 | 1,67 | 1.200 | 1.800 |
| macOS 3/4-core (M1 oder Intel) | 0,062 | ≈10,3 | ≈193 | ≈290 |
| macOS 12-core (`macos_l`, larger) | 0,077 | – | – | – |
| macOS 5-core M2 Pro (`macos_xl`, „xlarge“, larger) | 0,102 | – | – | – |

- Die Preisseite nennt nur Minutenpreise, keine Faktoren. Die Faktoren oben habe ich selbst ausgerechnet. Die früheren festen Faktoren (Windows 2×, macOS 10×) gehören zum alten Minutenmodell und sind **nicht geprüft**.
- Abgerechnet wird pro Job, angefangene Minuten werden aufgerundet: „GitHub rounds the minutes and partial minutes each job uses up to the nearest whole minute.“
- Larger Runner sind auch in öffentlichen Repositorys kostenpflichtig und brauchen ein Zahlungsmittel.

### Öffentliche Repositorys
Standard-Runner sind in öffentlichen Repositorys kostenlos und unbegrenzt. Linux- und Windows-Runner haben dort sogar 4 CPUs und 16 GB RAM, in privaten Repositorys 2 CPUs und 8 GB.

### Kontingent leer
- **Ohne Zahlungsmittel:** „usage is blocked once you consume the included compute usage.“ Bis zum nächsten Abrechnungszeitraum laufen keine Workflows mehr.
- **Mit Zahlungsmittel:** Die Mehrnutzung wird abgerechnet. Ein Budget kann die Ausgaben begrenzen. Warn-Mails kommen bei 90 % und 100 % des Freikontingents.
- Was genau passiert, wenn ein Budget erreicht ist, beschreibt die Actions-Seite nicht. Für LFS steht dort: Ein Budget von 0 $ sperrt die Nutzung bis Monatsende (siehe B). Für Actions **nicht geprüft**.

### Artefakte und Logs
- Aufbewahrung standardmäßig 90 Tage. Einstellbar 1–90 Tage in öffentlichen und 1–400 Tage in privaten Repositorys.
- Speicherkontingent: Free 500 MB, Pro 1 GB.
- Ein Job darf auf GitHub-Runnern höchstens 6 Stunden laufen. Gleichzeitige Jobs: Free 20 (davon 5 macOS), Pro 40 (davon 5 macOS).

### Runner-Labels (Stand Dez. 2026)
Dieselben Labels gibt es in öffentlichen und privaten Repositorys. In privaten Repositorys werden sie vom Kontingent abgezogen bzw. bezahlt.

| Plattform | Labels |
|---|---|
| Linux x64 | `ubuntu-latest`, `ubuntu-24.04`, `ubuntu-22.04`, `ubuntu-26.04`, `ubuntu-slim` (1 Kern, Container) |
| Linux arm64 | `ubuntu-24.04-arm`, `ubuntu-22.04-arm`, `ubuntu-26.04-arm` |
| Windows x64 | `windows-latest`, `windows-2025`, `windows-2025-vs2026`, `windows-2022` |
| Windows arm64 | `windows-11-arm`, `windows-11-vs2026-arm` |
| macOS Apple-Chip (M1, 3 Kerne, 7 GB) | `macos-latest`, `macos-15`, `macos-26`, `xcode-27` |
| macOS Intel (4 Kerne, 14 GB) | `macos-15-intel`, `macos-26-intel` |

`macos-13` steht nicht mehr in der Liste. Die Seite nennt einzelne Abkündigungen nicht.

**Quellen:**
- https://docs.github.com/en/billing/concepts/product-billing/github-actions
- https://docs.github.com/en/billing/reference/product-usage-included
- https://docs.github.com/en/billing/reference/actions-runner-pricing
- https://docs.github.com/en/actions/reference/runners/github-hosted-runners
- https://docs.github.com/en/actions/reference/limits
- https://docs.github.com/en/organizations/managing-organization-settings/configuring-the-retention-period-for-github-actions-artifacts-and-logs-in-your-organization

---

## B. Git LFS bei GitHub

**Antwort:** Die Angabe im Konzept stimmt noch: **10 GiB Speicher und 10 GiB Übertragung pro Monat** bei Free und Pro (Team und Enterprise Cloud: je 250 GiB). Jede hochgeladene Fassung zählt mit voller Größe. Einzelne LFS-Objekte lassen sich nicht löschen, nur das ganze Repository (oder über den Support). Ohne Zahlungsmittel liefert GitHub nach Überschreiten nur noch Zeigerdateien aus bzw. sperrt LFS bis zum Folgemonat.

### Einzelheiten
- **Kontingent (Stand Dez. 2026):** Free 10/10 GiB, Pro 10/10 GiB, Free for organizations 10/10, Team 250/250, Enterprise Cloud 250/250 (Übertragung/Speicher).
- **Abrechnung:** Speicher wird stündlich als GiB-Stunden gemessen. Das Beispiel der Doku rechnet in GiB-Monate um, indem es durch 720 Stunden teilt. Übertragung wird pro heruntergeladenem GiB berechnet, Uploads zählen nicht. Preise laut Preisrechner: **0,07 $ pro GiB Speicher und 0,0875 $ pro GiB Übertragung** (https://github.com/pricing/calculator?feature=lfs; der Rechner nennt das Schätzwerte ohne Freikontingent).
- **Überschreitung ohne Zahlungsmittel:**
  - Speicher: Klonen geht weiter, aber man bekommt nur Zeigerdateien und kann keine neuen Dateien pushen.
  - Übertragung: LFS ist für das Konto bis zum nächsten Monat abgeschaltet.
  - Budget 0 $: Die Nutzung ist für den Rest des Kalendermonats gesperrt.
  - Budget gelöscht: Alles über dem Freikontingent wird abgerechnet.
- **Jede Version zählt voll:** Beispiel der Doku: Eine 500-MB-Datei, zweimal gepusht mit 1 Byte Änderung, belegt 1 GB. Es gibt keine Delta-Speicherung.
- **Objekte löschen:** „To remove Git LFS objects from a repository, delete and recreate the repository.“ Sonst bleibt nur der Support. Auch wenn eine Datei nicht mehr per LFS verfolgt wird, zählen die gespeicherten Objekte weiter zum Kontingent. Wird mitten im Monat gelöscht, wird nicht neu gerechnet, erst ab dem Folgemonat.
- **Maximale Größe je LFS-Datei:** Free 2 GB, Pro 2 GB, Team 4 GB, Enterprise Cloud 5 GB.
- **GitHub Actions:** Downloads durch Actions zählen zur Übertragung des Repository-Eigentümers („A 500 MB Git LFS file downloaded by Actions uses 500 MB“).

**Quellen:**
- https://docs.github.com/en/billing/concepts/product-billing/git-lfs
- https://docs.github.com/en/billing/reference/product-usage-included
- https://docs.github.com/en/billing/using-the-new-billing-platform/about-billing-for-git-large-file-storage
- https://github.com/pricing/calculator?feature=lfs
- https://docs.github.com/en/repositories/working-with-files/managing-large-files/about-git-large-file-storage
- https://docs.github.com/en/repositories/working-with-files/managing-large-files/removing-files-from-git-large-file-storage

---

## C. Große Dateien erst bei Bedarf laden

**Antwort:** Zuverlässig funktioniert so: **dauerhaft `git lfs install --local --skip-smudge`** (bzw. beim Klonen `GIT_LFS_SKIP_SMUDGE=1`), dann gezielt **`git lfs pull --include=<pfad>`** oder `git lfs fetch --include` + `git lfs checkout <pfad>`. Eine geladene Datei gibt man wieder frei, indem man die Arbeitskopie-Datei löscht und mit `GIT_LFS_SKIP_SMUDGE=1 git checkout -- <pfad>` den Zeiger zurückholt. Danach ist `git status` sauber. Den lokalen Speicher räumt `git lfs prune --force --verify-remote` auf. Einfach die Zeigerdatei darüberzuschreiben führt dagegen zu einer Falle (siehe unten).

### Mechanismen (Doku plus Versuch)
| Mechanismus | Wirkung | Belegt |
|---|---|---|
| `GIT_LFS_SKIP_SMUDGE=1` | Umgebungsvariable: Smudge lädt nichts, Zeiger bleiben. Wirkt nur für den jeweiligen Prozess. | Doku `git-lfs-smudge`, Versuch 1 |
| `git lfs install --local --skip-smudge` | Schreibt `filter.lfs.smudge=git-lfs smudge --skip -- %f` und `filter.lfs.process=git-lfs filter-process --skip` in `.git/config`. Wirkt dauerhaft, auch bei `checkout` und `pull`. | Versuch 2 |
| `lfs.fetchinclude` / `lfs.fetchexclude` | Kommagetrennte Pfadmuster. Beschränken fetch/pull **und** Smudge („pointer files will only be replaced …“). | Doku `git-lfs-config`, `git-lfs-smudge`, Versuch 3 |
| `git lfs pull --include=…` | fetch + checkout nur für passende Pfade | Versuch 1 |
| `git lfs fetch --include=…` + `git lfs checkout <pfad>` | Lädt erst in `.git/lfs/objects` und ersetzt dann den Zeiger in der Arbeitskopie | Versuch 3 |
| `git lfs prune` | Behält Objekte von aktuellem Checkout, Stashes, „recent“ Refs/Commits, ungepushten Commits und anderen Worktrees. `--force` (auch in 3.4.1 vorhanden) löscht alles außer Ungepushtem, **auch Objekte des aktuellen Checkouts**. `--verify-remote` prüft vorher, ob der Server das Objekt hat. | Doku `git-lfs-prune`, Versuch 4 |
| `git lfs ls-files` | `*` = Inhalt in der Arbeitskopie, `-` = nur Zeiger. Gut, um den Zustand „geladen/nicht geladen“ anzuzeigen. | Versuch 1/3 |

### Versuche (Ordner `github-tmp/c`)
Aufbau: Bare-Repository `origin.git` als `file://`-Remote; `cad/a.stl` (300 KB, zwei Fassungen) und `cad/b.pdf` (200 KB) in LFS; `.platform/data.jsonl` normal in Git.

1. Klonen ohne LFS-Inhalte, dann eine Datei nachladen:
   ```
   GIT_LFS_SKIP_SMUDGE=1 git clone file://…/origin.git c1
   wc -c cad/*            → 131 cad/a.stl, 131 cad/b.pdf   (Zeigerdateien)
   git status --short     → (leer)
   git lfs ls-files       → 288a7ca8e5 - cad/a.stl ; 5d239afd47 - cad/b.pdf
   git lfs pull --include="cad/a.stl"
   wc -c cad/*            → 300000 cad/a.stl, 131 cad/b.pdf
   git status --short     → (leer);  ls-files → a.stl "*"
   ```
2. Smudge dauerhaft abschalten:
   ```
   git lfs install --local --skip-smudge
   git checkout HEAD~1 ; git checkout main   → a.stl bleibt Zeiger (131 B), status sauber
   ```
3. `lfs.fetchinclude` sowie `fetch` + `checkout`:
   ```
   git config lfs.fetchinclude "cad/b.pdf"; git lfs pull   → nur b.pdf geladen (200000), a.stl bleibt 131
   git lfs fetch --include="cad/a.stl"                     → Objekt lokal, Datei noch Zeiger (131)
   git lfs checkout cad/a.stl                              → 300000, status sauber
   ```
4. Datei „freigeben“ (zurück zum Zeiger):
   - **Falsch:** Zeiger mit `git lfs pointer --file=cad/a.stl > cad/a.stl` darüberschreiben, also nur den Inhalt ersetzen. Ergebnis: `git status` → ` M cad/a.stl`, obwohl `git diff` leer ist. Git sieht im Index eine andere Dateigröße (300000 statt 131) und meldet die Datei als geändert. `git update-index --refresh` hilft nicht („needs update“). Erst `git add cad/a.stl` macht den Status wieder sauber (gleicher Blob, Index aktualisiert). Dasselbe passiert mit `git show HEAD:pfad > pfad`.
   - **Richtig:**
     ```
     rm cad/a.stl
     GIT_LFS_SKIP_SMUDGE=1 git checkout -- cad/a.stl   → 131 B, git status sauber
     ```
     (Ist Skip-Smudge dauerhaft eingestellt, reicht `git checkout -- pfad`.)
   - Speicher freigeben: Das Objekt bleibt in `.git/lfs/objects`. `git lfs prune` behält es, solange HEAD es referenziert (auch mit `pruneoffsetdays=0`). Gelöscht hat es erst:
     ```
     git lfs prune --force --verify-remote
     → prune: 1 local object, 0 retained, 1 verified with remote, done.
     ```
     `--force` wirkt auf **alle** gepushten Objekte, nicht auf einzelne. Um gezielt nur ein Objekt zu löschen, müsste man `.git/lfs/objects/<oid[0:2]>/<oid[2:4]>/<oid>` selbst entfernen. Das geht, aber danach meldet `git lfs fsck` einen `openError` (versucht). Diesen Weg gibt die Doku nicht her, er ist also **App-Eigenlogik**.

### Bekannte Fallen
- **Datei ohne LFS-Filter committet** (z. B. wenn Git ohne LFS-Konfiguration läuft): Der Binärinhalt landet in normalem Git. Versuch: `git -c filter.lfs.clean= … add cad/c.stl` committet 1000 Byte roh. `git lfs fsck --pointers` meldet: `pointer: unexpectedGitObject: "cad/c.stl" … should have been a pointer but was not` → eignet sich als Prüfung vor dem Push.
- **Zeigerdatei als „Inhalt“:** Ist Skip-Smudge aktiv, liegt in der Arbeitskopie ein Zeiger. Committet man ihn wieder, ist das harmlos: Der Clean-Filter erkennt gültige Zeiger und reicht sie durch, der Blob bleibt gleich. Kaputt wird es, wenn das Programm einen Zeiger **verändert** oder den Zeiger-Text als echte Datei öffnet bzw. weitergibt (z. B. an einen CAD-Viewer). Die App sollte `git lfs ls-files` bzw. das Zeigerformat (`version https://git-lfs.github.com/spec/v1`) prüfen.
- **`git status` nach Smudge:** Nach `git lfs pull` bzw. `git lfs checkout` war der Status in allen Versuchen sauber. Ein falsches ` M` entsteht nur, wenn man die Arbeitskopie-Datei an Git vorbei überschreibt (siehe oben).
- **Zeilenenden:** `git lfs track` schreibt `-text` in `.gitattributes`. Damit gibt es keine CRLF-Umwandlung für LFS-Dateien (gesehen in `.gitattributes`: `*.stl filter=lfs diff=lfs merge=lfs -text`). Für die JSONL-Dateien sollte die App `*.jsonl text eol=lf` setzen, damit Mac und Windows identische Blobs erzeugen. Das ist eine Empfehlung aus der `gitattributes`-Logik; den Mac/Windows-Wechsel habe ich nicht ausprobiert.
- **`.lfsconfig` und Git-Konfiguration:** Lokale Git-Konfiguration hat Vorrang vor `.lfsconfig`.

**Quellen:**
- https://github.com/git-lfs/git-lfs/blob/main/docs/man/git-lfs-smudge.adoc
- https://github.com/git-lfs/git-lfs/blob/main/docs/man/git-lfs-config.adoc
- https://github.com/git-lfs/git-lfs/blob/main/docs/man/git-lfs-prune.adoc
- lokal `git lfs prune --help` (3.4.1)

---

## D. LFS-Speicher später umziehen

**Antwort:** Ja, das geht **ohne die Git-Historie umzuschreiben**. LFS-Objekte sind nur über ihre SHA-256-ID in den Zeigern adressiert, der Ort steht in `lfs.url` (Git-Konfiguration oder `.lfsconfig`). Man holt mit `git lfs fetch --all` alles und schiebt es mit `git lfs push --all` zum neuen Ort. Im Versuch blieben die Commit-IDs gleich, und alle alten Fassungen waren vom neuen Speicher abrufbar. `git lfs migrate import/export` dagegen schreibt die Historie um, weil sich der Inhalt der Blobs ändert (Zeiger ↔ Datei) und damit alle Tree- und Commit-IDs.

### Versuch (Ordner `github-tmp/d`)
`origin.git` = Git + alter LFS-Speicher; `lfs2.git` = neuer, leerer LFS-Speicher (beide `file://`).
```
git --git-dir=origin.git log --format=%H main   → 86acf8c2…, 03758cb8…
git clone file://…/origin.git mig && cd mig
git lfs fetch --all origin                      → 3 Objekte lokal (alle Fassungen)
git config lfs.url file://…/lfs2.git
git lfs push --all origin                       → lfs2.git/lfs/objects: 3 Dateien
# frischer Klon, alter Speicher wird versteckt (mv origin.git/lfs …)
GIT_LFS_SKIP_SMUDGE=1 git clone file://…/origin.git fresh && cd fresh
git config lfs.url file://…/lfs2.git
git lfs pull                                    → a.stl 300000, b.pdf 200000
git lfs fetch --all                             → 3 Objekte (auch die alte Fassung von a.stl)
git checkout HEAD~1 && git lfs checkout         → alte a.stl wiederhergestellt
git log --format=%H main                        → 86acf8c2…, 03758cb8…  (unverändert)
```
Dauerhafte Variante über eine eingecheckte `.lfsconfig`:
```
git config -f .lfsconfig lfs.url file://…/lfs2.git; git add .lfsconfig; git commit -m "LFS-Speicher umziehen"; git push
git log → 2d9041df (neu), 86acf8c2, 03758cb8 (alte IDs unverändert)
git clone file://…/origin.git fresh2            → Inhalte kommen aus lfs2 (alter Speicher war versteckt)
```
**Hinweise:**
- `.lfsconfig` darf nur bestimmte Schlüssel enthalten, darunter `lfs.url`, `lfs.pushurl`, `remote.<name>.lfsurl`, `lfs.fetchinclude/exclude`.
- Wer einen alten Commit **ohne** `.lfsconfig` auscheckt, bekommt wieder die Standard-URL. Deshalb ist es robuster, wenn die App `lfs.url` in `.git/config` setzt. Wie sich das beim Auschecken alter Commits verhält, habe ich nicht ausprobiert.
- Der GitHub-Speicher bleibt nach dem Umzug belegt und kostet weiter, bis das Repository gelöscht wird (siehe B).
- Ein eigener Server muss die LFS-Batch-API sprechen. Getestet habe ich nur `file://`, kein HTTP-Server eines Drittanbieters (**nicht geprüft**).

### Dateien nachträglich in LFS hinein oder heraus (`git lfs migrate`)
```
git lfs migrate import --include="*.bin" --everything   → Commit-IDs: fddf708 2d9041d 86acf8c 03758cb → 5143127 1fd6f1e 0f03683 a86bf85
git lfs migrate export --include="*.pdf" --everything   → wieder neue IDs; b.pdf ist danach ein 200000-Byte-Blob; .gitattributes bekommt "*.pdf !text !filter !merge !diff"
```
- Laut Doku schreiben `import` und `export` die Historie um („changing commits and generating new commit SHAs“). Danach ist ein Force-Push aller betroffenen Branches nötig.
- Grund: Ein Commit-Hash deckt den Tree ab, der Tree die Blob-Hashes. Wird ein Blob vom Dateiinhalt zum Zeiger (oder umgekehrt), ändert sich sein Hash und damit jeder Commit ab dieser Stelle.
- Ohne Umschreiben: `git lfs migrate import --no-rewrite` (ein neuer Commit, nur aktueller Branch) bzw. `git lfs track` + `git add --renormalize .`. Dann liegen nur **künftige** Fassungen in LFS, alte große Blobs bleiben in der Git-Historie. Bei GitHub zählen LFS-Objekte weiter, auch wenn die Datei nicht mehr verfolgt wird.

**Quellen:**
- https://github.com/git-lfs/git-lfs/blob/main/docs/man/git-lfs-config.adoc
- https://github.com/git-lfs/git-lfs/blob/main/docs/man/git-lfs-migrate.adoc

---

## E. Anmeldung per Gerätecode (Device Flow)

**Antwort:** Der Device Flow braucht eine **registrierte OAuth-App oder GitHub-App**, bei der **„Enable Device Flow“** angehakt ist. Danach genügt die **Client-ID, ein Client-Secret ist nicht nötig** (darf also in der App stecken). Für unseren Fall ist die **OAuth-App mit Scope `repo`** am einfachsten: Sie kann alles Nötige und braucht keine Installation. Die **GitHub-App** ist feiner und sicherer (Tokens laufen 8 h, Erneuerung 6 Monate). Dafür muss sie auf dem Konto des Nutzers mit „All repositories“ installiert sein, und für Topics braucht sie das weitreichende Recht `Administration: write`.

### Ablauf und Voraussetzungen
- `POST https://github.com/login/device/code` mit `client_id` (bei OAuth-Apps dazu `scope`). Der Nutzer gibt den Code unter `https://github.com/login/device` ein. Die App fragt `POST https://github.com/login/oauth/access_token` mit `grant_type=urn:ietf:params:oauth:grant-type:device_code` ab und hält dabei das Intervall `interval` ein (bei `slow_down` +5 s). Der Code verfällt nach 900 s.
- „The `client_secret` is not needed for the device flow.“ Ist Device Flow nicht freigeschaltet, kommt der Fehler `device_flow_disabled`.

### Vergleich der vier Wege
| | (1) OAuth-App + Device Flow, Scope `repo` | (2) GitHub-App + Device Flow (Nutzer-Token) | (3) Fine-grained PAT | (4) Klassischer PAT |
|---|---|---|---|---|
| Wer registriert | Einmal der App-Herausgeber (oder der Nutzer selbst) | Einmal der App-Herausgeber | Jeder Nutzer selbst | Jeder Nutzer selbst |
| Repository anlegen (`POST /user/repos`) | Ja (`repo` für privat) | Ja, Recht **Administration** oder **Repository creation** (write), UAT erlaubt. Neu angelegte Repositorys bekommt die App automatisch: „If the app creates any repositories, the app will automatically be granted access“ | Ja, Recht **Administration** oder **Repository creation** (write) | Ja (`repo`) |
| Lesen/Schreiben, git + LFS | Ja | **Contents: write** | Contents: write | `repo` |
| Releases anlegen | Ja | Contents: write | Contents: write (oder Workflows) | `repo` |
| Topics setzen (`PUT …/topics`) | Ja | **Administration: write** | Administration: write | `repo` |
| Alle eigenen Repositorys auflisten (`GET /user/repos`) | Ja | Nur Repositorys, auf denen die App installiert ist, Metadata: read | Metadata: read (nur freigegebene Repositorys) | Ja |
| Installation nötig | Nein | **Ja**: Zugriff nur auf Konten bzw. Repositorys, auf denen sie installiert ist („The app can only access resources in an account where it is installed“). Autorisieren geht auch ohne Installation, bringt dann aber keinen Repository-Zugriff | – | – |
| Laufzeit | Standard: läuft nicht ab. Optional mit Ablauf (8 h + Refresh-Token 6 Monate, `offline_access`). **Neu registrierte OAuth-Apps müssen ab 5.1.2027 ablaufende Tokens verwenden** | 8 h, Refresh-Token 6 Monate. Ab 5.1.2027 lässt sich der Ablauf bei neuen Apps nicht mehr abschalten | Wählbar, Standard 30 Tage, `expires_in` 1–366 Tage oder `none` („Infinite lifetimes are allowed“, sofern keine Richtlinie) | Wählbar. GitHub entfernt Tokens, die ein Jahr nicht genutzt wurden |
| Aufwand für den Nutzer | Code eingeben, fertig | Code eingeben + App installieren (bei „Only on this account“ nur der Eigentümer) | Rund 13 Klicks, Rechte korrekt wählen, Token einfügen | Einfacher als (3), aber voller Kontozugriff |

Zu (2): Ob „All repositories“ auch **künftig** angelegte Repositorys umfasst, sagt die Installationsseite nicht ausdrücklich. Sie sagt nur, dass von der App selbst angelegte Repositorys automatisch freigegeben werden. Für unseren Fall reicht das. Der Rest ist **nicht geprüft**.
Zu (3): Ob es bei Fine-grained PATs eine Option „All repositories“ für künftige Repositorys gibt, steht nicht auf der geöffneten Seite (**nicht geprüft**). Fine-grained PATs haben außerdem Einschränkungen, z. B. keine Projects eines Nutzerkontos und keine Packages.

**Bewertung für uns:** Eine private App mit einem Nutzer → **(1) OAuth-App + Device Flow, Scope `repo`** ist am wenigsten fehleranfällig. Da neue OAuth-Apps ab 5.1.2027 ablaufende Tokens haben müssen, sollte die App **Refresh von Anfang an einbauen** (Token 8 h, Refresh-Token 6 Monate). Laut Doku ist beim Refresh von Device-Flow-Tokens kein Secret nötig: Das Secret wird nur bei Tokens verlangt, die nicht per Device Flow ausgestellt wurden. Ausprobiert habe ich das nicht. (2) lohnt sich, wenn engere Rechte wichtiger sind als die zusätzliche Installation.

### Token für git und git-lfs über HTTPS (lokal ausprobiert, `github-tmp/e`)
Test-HTTP-Server auf 127.0.0.1, der den `Authorization`-Header protokolliert (Platzhalter-Token, kein echtes):
```
git -c http.extraHeader="Authorization: Basic $(printf 'x-access-token:TOKEN'|base64)" ls-remote http://127.0.0.1:8765/r.git
  → Server sieht beim 1. Request: Authorization=Basic eC1hY2Nlc3MtdG9rZW46…
git -c credential.helper= -c credential.helper='!f() { test "$1" = get && echo username=x-access-token && echo password=TOKEN; }; f' ls-remote …/r2.git
  → 1. Request ohne Header (401), 2. Request mit Basic-Header
git -c http.extraHeader=… lfs fetch origin
  → POST /r3.git/info/lfs/objects/batch mit demselben Authorization-Header  ⇒ git-lfs übernimmt http.extraHeader
```
- **Credential-Helper** (aus Git-Sicht sauberste Lösung): Die App gibt beim Aufruf `get` die Zeilen `username=…` und `password=<token>` aus. Git und git-lfs nutzen denselben Helper. Mit `credential.helper=` (leer) lassen sich vorher eingestellte System-Helper ausschalten, sonst greift z. B. der macOS-Schlüsselbund oder der Windows-Credential-Manager.
- **`GIT_ASKPASS`:** Git fragt nacheinander `GIT_ASKPASS`, `core.askPass`, `SSH_ASKPASS` und zuletzt das Terminal.
- **`http.extraHeader`** pro Aufruf mit `-c`: Das Token landet nicht in Dateien, ist aber in der Prozessliste sichtbar.
- Falle im Versuch: Antwortet der Server immer mit 401, wiederholte git-lfs mit dem Shell-Helper die Batch-Anfrage endlos. Nach rund 2 Minuten waren es über 13.000 Requests, ich habe abgebrochen. Ob GitHub das Gleiche auslöst, ist **nicht geprüft**. Die App sollte Timeouts setzen und bei 401 das Token erneuern.
- Für GitHub-Tokens funktioniert der Benutzername `x-access-token` (üblich). Belegt habe ich das nur dafür, dass PATs als Passwort statt des Kontopassworts dienen („enter the token instead“), für `x-access-token` selbst **nicht geprüft**.

### Registrierung (einmalig, durch den App-Herausgeber)
- **OAuth-App:** Settings → Developer settings → OAuth apps → New OAuth App → Name, Homepage-URL, Callback-URL (Pflicht, bei Device Flow egal) → „Enable Device Flow“ anhaken → Register. Die Client-ID kommt in die App. Das sind 5 Minuten, für Laien machbar. Höchstens 100 OAuth-Apps je Konto.
- **GitHub-App:** Settings → Developer settings → GitHub Apps → New GitHub App → Name (≤ 34 Zeichen, weltweit eindeutig), Homepage-URL, Webhook „Active“ abwählen, „Enable Device Flow“ anhaken, Rechte setzen (Contents RW, Administration RW, Metadata R), „Only on this account“ → Create → danach **Install** auf dem eigenen Konto, „All repositories“. Etwas aufwendiger, wegen der Rechtewahl fehleranfälliger.

**Quellen:**
- https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/authorizing-oauth-apps
- https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/creating-an-oauth-app
- https://docs.github.com/en/apps/creating-github-apps/authenticating-with-a-github-app/generating-a-user-access-token-for-a-github-app
- https://docs.github.com/en/apps/creating-github-apps/authenticating-with-a-github-app/authenticating-with-a-github-app-on-behalf-of-a-user
- https://docs.github.com/en/apps/creating-github-apps/registering-a-github-app/registering-a-github-app
- https://docs.github.com/en/apps/using-github-apps/installing-your-own-github-app
- https://docs.github.com/en/rest/authentication/permissions-required-for-github-apps
- https://docs.github.com/en/rest/authentication/permissions-required-for-fine-grained-personal-access-tokens
- https://docs.github.com/en/rest/repos/repos
- https://docs.github.com/en/authentication/keeping-your-account-and-data-secure/managing-your-personal-access-tokens
- https://git-scm.com/docs/gitcredentials

---

## F. Portfolio: eigene Repositorys finden und Datendateien sparsam lesen

**Antwort:** Die App erkennt ihre Repositorys am besten an einem **Topic** (z. B. `hw-platform-project`): Sie listet `GET /user/repos?affiliation=owner&per_page=100` auf (die Antwort enthält `topics`) und filtert lokal. **Custom Properties gibt es nur für Organisationen.** Für die Datendateien nicht geladener Projekte empfehle ich **eine GraphQL-Anfrage pro Seite mit bis zu 100 Repositorys**, die per `object(expression:"HEAD:.platform")` die Einträge samt `Blob.text` liefert. Schneller Weg für Änderungsprüfungen: zuerst nur die Tree-OID von `.platform` abfragen und den Inhalt nur bei Änderung holen. Werden die Dateien groß, ist ein flacher, blobloser Sparse-Klon von `.platform` sehr günstig (im Versuch ~90 KiB Pack).

### Repositorys finden
- `GET /user/repos`: Parameter `affiliation` (Eigentümer/Mitarbeiter/Org), `visibility` (all/public/private), `per_page` max. 100. Jedes Repository bringt ein `topics`-Array mit.
- Suche: `user:<login> topic:<x> is:private` funktioniert laut Doku für private Repositorys, auf die man Zugriff hat. Archivierte Repositorys lassen sich mit `archived:true|false` filtern. Für ein einzelnes Konto ist die Liste zuverlässiger als die Suche; die Suche hat einen Index-Verzug (**nicht geprüft**).
- Custom Properties: „add metadata to repositories in your organization“, also nur für Organisationen und nicht für ein persönliches Konto.

### Datendateien holen – Möglichkeiten
| Weg | Grenzen | Bewertung |
|---|---|---|
| REST Contents `GET /repos/{o}/{r}/contents/.platform` | Verzeichnis ≤ 1.000 Einträge; Dateien ≤ 1 MB voll, 1–100 MB nur raw, > 100 MB nicht. Eine Anfrage pro Datei | Einfach, aber viele Anfragen |
| Git Trees (`recursive=1`) + Blobs | Tree ≤ 100.000 Einträge / 7 MB, sonst `truncated` | Gut für Änderungserkennung über SHA |
| **GraphQL** `repository{ object(expression:"HEAD:.platform"){ ... on Tree { oid entries{ name object{ ... on Blob{ byteSize isTruncated text }}}}}}` für viele Repositorys in einer Anfrage | 5.000 Punkte/h, ≤ 500.000 Knoten, `first` ≤ 100, 10 s Timeout. `Blob.text` ist „UTF8 text data or null if the Blob is binary“, `isTruncated` zeigt Abschneiden an. **Die genaue Grenze für das Abschneiden ist nicht dokumentiert (nicht geprüft).** | **Empfohlen** für wenige kleine Dateien |
| Tarball `GET /repos/{o}/{r}/tarball/{ref}` | Ganzes Repository ohne LFS-Inhalte (vermutlich nur Zeiger, **nicht geprüft**) | Zu groß, nicht sinnvoll |
| Flacher Teil-Klon | Eigene Git-Übertragung, kein REST-Kontingent | Gut, wenn `.platform` größer wird oder das Projekt sowieso bald geöffnet wird |

### Rate-Limits
- REST: 5.000 Anfragen/h für angemeldete Nutzer (auch GitHub-App-Nutzertoken, OAuth-Token), 60/h ohne Anmeldung. Sekundär: ≤ 100 gleichzeitige Anfragen, ≤ 900 Punkte/min, ≤ 80 erzeugende Anfragen/min und ≤ 500/h.
- **Bedingte Anfragen:** ETag speichern und mit `If-None-Match` senden. Ein `304` zählt **nicht** gegen das primäre Limit, sofern die Anfrage mit `Authorization`-Header kam.
- GraphQL: 5.000 Punkte/h. Kosten ≈ Summe der Verbindungen / 100, mindestens 1. Sekundär 2.000 Punkte/min. Die tatsächlichen Kosten liefert `rateLimit { cost }`.

### Versuch Teil-Klon (öffentliches Repository `git-lfs/git-lfs`, `github-tmp/f`)
```
GIT_LFS_SKIP_SMUDGE=1 git clone --depth 1 --filter=blob:none --sparse --no-checkout https://github.com/git-lfs/git-lfs.git p   → 0,36 s
git count-objects -v   → in-pack: 162, size-pack: 34 KiB   (Commit + Trees, keine Blobs)
git sparse-checkout set docs/man ; git checkout          → 0,47 s
git count-objects -v   → in-pack: 201, size-pack: 90 KiB   (38 Dateien in docs/man nachgeladen)
Vergleich: git clone --depth 1 (voll)                    → .git 1,2 MB
```
Pro Projekt fallen also ein Commit, alle Trees und nur die Blobs unter `.platform` an. Die Trees eines ganzen Projekts sind klein. Ein `git fetch --depth 1` aktualisiert später nur die Unterschiede (nicht gemessen).
**Nicht gemessen:** Antwortgrößen der REST- und GraphQL-API. Die API-Aufrufe wurden in dieser Umgebung vom Proxy mit 403 abgewiesen, ohne Kontakt zu GitHub.

### Empfehlung
1. Liste mit `GET /user/repos` (ETag, 304 kostenlos) und Filter auf Topic.
2. Pro Portfolio-Aktualisierung **eine** GraphQL-Anfrage über alle Projekte: `pushedAt`, `defaultBranchRef.target.oid` und die Tree-OID von `.platform`. Inhalte nur für geänderte Repositorys holen, per GraphQL `Blob.text` (bei `isTruncated=true` auf raw-Contents oder einen Teil-Klon ausweichen).
3. Berechnete Werte lokal pro Commit-OID zwischenspeichern.
Damit kostet eine Aktualisierung für ein paar Dutzend Projekte nur einige Punkte von 5.000/h.

**Quellen:**
- https://docs.github.com/en/rest/repos/repos
- https://docs.github.com/en/search-github/searching-on-github/searching-for-repositories
- https://docs.github.com/en/organizations/managing-organization-settings/managing-custom-properties-for-repositories-in-your-organization
- https://docs.github.com/en/rest/repos/contents
- https://docs.github.com/en/rest/git/trees
- https://docs.github.com/en/graphql/reference/git
- https://docs.github.com/en/rest/using-the-rest-api/rate-limits-for-the-rest-api
- https://docs.github.com/en/graphql/overview/rate-limits-and-query-limits-for-the-graphql-api
- https://docs.github.com/en/rest/using-the-rest-api/best-practices-for-using-the-rest-api

---

## G. Releases und Tags

**Antwort:** Annotierte Tags entstehen per API in zwei Schritten: `POST /git/tags` (Tag-Objekt) und `POST /git/refs` (`refs/tags/<name>`). Einfacher ist ein lokales `git tag -a` + Push. Ein Release legt man mit `POST /repos/{o}/{r}/releases` an; existiert der Tag nicht, erzeugt GitHub ihn aus `target_commitish`. Release-Dateien müssen kleiner als **2 GiB** sein, bis zu 1.000 pro Release. Aus privaten Repositorys lädt man sie per API mit Token und `Accept: application/octet-stream`.

### Einzelheiten
- Tag-API: „creating a tag object does not create the reference … create the refs/tags/[tag] reference.“ Leichtgewichtige Tags brauchen nur den Ref.
- Ob ein Release automatisch einen annotierten oder leichtgewichtigen Tag anlegt, sagt die Doku nicht (**nicht geprüft**, vermutlich leichtgewichtig). Wer annotierte Tags will, legt sie vorher an.
- Parameter `draft`, `prerelease`, `make_latest`. Das Anlegen löst Benachrichtigungen aus und unterliegt den sekundären Limits.
- Rechte: Contents: write (GitHub-App/Fine-grained), `repo` (OAuth/klassisch).
- Hochladen: `POST https://uploads.github.com/repos/{o}/{r}/releases/{id}/assets?name=…`, rohe Bytes als Body. Gleicher Name → 422, also vorher löschen.
- Herunterladen: `GET /repos/{o}/{r}/releases/assets/{id}` mit `Authorization` und `Accept: application/octet-stream`. Die Antwort ist 200 (Stream) oder 302 (Weiterleitung), beide müssen behandelt werden.
- Browser-Download aus privaten Repositorys: Ein Release sehen kann, wer Lesezugriff hat („Anyone with read access … can view“). Daraus folgt, dass `browser_download_url` nur mit angemeldeter Browser-Sitzung funktioniert. Ausdrücklich steht das nicht in der Doku (**nicht geprüft**).
- Größe: „Each file included in a release must be under 2 GiB.“ Gesamtgröße und Bandbreite der Releases sind nicht begrenzt und zählen **nicht** zum LFS-Kontingent.

**Quellen:**
- https://docs.github.com/en/rest/git/tags
- https://docs.github.com/en/rest/releases/releases
- https://docs.github.com/en/rest/releases/assets
- https://docs.github.com/en/repositories/releasing-projects-on-github/about-releases
- https://docs.github.com/en/repositories/working-with-files/managing-large-files/about-large-files-on-github

---

## H. Grenzen

**Antwort:** Empfohlen sind Repositorys unter 1 GB, dringend unter 5 GB. Git warnt ab 50 MiB je Datei, GitHub blockt ab 100 MiB. Ein Push darf höchstens 2 GB groß sein. Pro Konto sind bis zu 100.000 Repositorys erlaubt. Archivieren (`PATCH /repos/{o}/{r}` mit `archived: true`) macht ein Repository schreibgeschützt und lässt sich mit `archived: false` umkehren.

| Grenze | Wert |
|---|---|
| Empfohlene Repository-Größe | „ideally less than 1 GB, and less than 5 GB is strongly recommended“ |
| Größe auf der Festplatte (Richtwert) | 10 GB |
| Datei in normalem Git | Warnung ab 50 MiB, Blockade über 100 MiB; empfohlen ≤ 1 MB |
| Upload im Browser | ≤ 25 MiB |
| Push | „This limit is enforced at 2GB.“ |
| Verzeichnis | ≤ 3.000 Einträge, Tiefe ≤ 50 |
| Branches | 5.000 |
| Repositorys je Konto | max. 100.000, Hinweisbanner ab 50.000 |
| LFS-Datei | Free/Pro 2 GB (siehe B) |

Archivieren: Code, Commits, Tags, Branches, Issues, PRs usw. werden schreibgeschützt. Mitarbeiter lassen sich dann nicht mehr hinzufügen oder entfernen. Für Änderungen muss man erst entarchivieren. Wie sich das auf Actions und LFS auswirkt, sagt die Seite nicht (**nicht geprüft**). Per API: Parameter `archived` bei `PATCH /repos/{o}/{r}`, Recht Administration: write.

**Quellen:**
- https://docs.github.com/en/repositories/working-with-files/managing-large-files/about-large-files-on-github
- https://docs.github.com/en/repositories/creating-and-managing-repositories/repository-limits
- https://docs.github.com/en/repositories/archiving-a-github-repository/archiving-repositories
- https://docs.github.com/en/rest/repos/repos

---

## I. Zusammenführen mit eigener Logik

**Antwort:** Mit `merge=binary` (oder `-merge`) in `.gitattributes` führt Git beidseitig geänderte Dateien nicht zeilenweise zusammen. Es behält „unsere“ Fassung in der Arbeitskopie, markiert den Konflikt und hinterlässt **Stufe 1/2/3 im Index**. Das Programm liest `git show :1:pfad` (Basis), `:2:` (unsere) und `:3:` (deren), schreibt das Ergebnis und ruft `git add` auf. Alternative: ein eigener Merge-Treiber (`merge.<name>.driver = prog %O %A %B %P`), den Git direkt aufruft. **Achtung:** Das von `git lfs track` gesetzte `merge=lfs` ist ohne Treiber-Definition wirkungslos. Git fällt dann auf den Text-Merge zurück und schreibt Konfliktmarker **in die Zeigerdatei**.

### Doku
- `-merge` (Unset): „Take the version from the current branch as the tentative merge result, and declare that the merge has conflicts.“
- `binary`: „Keep the version from your branch in the work tree, but leave the path in the conflicted state.“
- Eigener Treiber: Das Ergebnis kommt in `%A`. Exit 0 = sauber, ≠ 0 = Konflikt, > 128 = Absturz. `%O`/`%A`/`%B` sind temporäre Dateien, `%P` ist der Pfad. `merge.*.recursive` regelt interne Merges mehrerer Basen. Die Definition steht in `.git/config`, **nicht** im Repository; die App muss sie also auf jedem Rechner setzen.

### Versuch 1 (`github-tmp/i/r`): `merge=binary` und LFS
`.gitattributes`: `*.jsonl merge=binary` und `*.stl filter=lfs diff=lfs merge=lfs -text`. Beide Seiten ändern `x.jsonl` (main Zeile 1, other Zeile 5), `y.txt` (ohne Attribut, gleiche Änderungen) und `m.stl` (LFS).
```
git merge other   → exit 1
  warning: Cannot merge binary files: x.jsonl (HEAD vs. other)
  CONFLICT (content): Merge conflict in x.jsonl
  CONFLICT (content): Merge conflict in m.stl
  Auto-merging y.txt  (sauber zeilenweise zusammengeführt)
git status --short → UU m.stl / UU x.jsonl / M y.txt
git ls-files -u    → je 3 Einträge (Stufe 1,2,3) für x.jsonl und m.stl
cat x.jsonl        → Fassung von main ohne Marker
git show :1:x.jsonl | head -1 → a ; :2: → A-main ; :3: | tail -1 → E-other
git show :1:m.stl  → Zeigertext (version/oid/size)
git show :3:m.stl | git lfs smudge  → "theirs"  (Inhalt über den Zeiger der Stufe 3)
cat m.stl          → Zeigerdatei MIT Konfliktmarkern (<<<<<<< HEAD …)
# Programm führt zusammen:
{ git show :2:x.jsonl | head -4; git show :3:x.jsonl | tail -1; } > x.jsonl
echo merged > m.stl ; git add x.jsonl m.stl y.txt ; GIT_EDITOR=true git merge --continue → Merge-Commit 6d9299a
git check-attr merge -- x.jsonl m.stl → x.jsonl: binary ; m.stl: lfs
```
Befehlsfolge für die App:
1. `git merge --no-edit <ref>` (oder `git pull --no-rebase`).
2. `git diff --name-only --diff-filter=U` bzw. `git ls-files -u`.
3. Pro Pfad `git show :1:p` / `:2:p` / `:3:p` lesen (Stufe 1 fehlt, wenn beide Seiten die Datei neu angelegt haben; Stufe 2 oder 3 fehlt, wenn eine Seite gelöscht hat).
4. Ergebnis schreiben, dann `git add p`.
5. `git commit --no-edit` (bzw. `git merge --continue`).

### LFS-Dateien im Konflikt
- Die Index-Stufen enthalten **Zeiger**. Den Inhalt bekommt man mit `git show :3:p | git lfs smudge`; das Objekt muss dazu lokal vorhanden oder ladbar sein.
- Mit dem Standardattribut `merge=lfs` und ohne definierten Treiber `merge.lfs.driver` führt Git den Zeigertext zeilenweise zusammen. Im Versuch entstand eine **kaputte Zeigerdatei mit Konfliktmarkern**, und git-lfs meldete „Encountered 1 file that should have been a pointer, but wasn't“. Im ungünstigen Fall könnte ein „sauberer“ Text-Merge zweier Zeiger eine falsche oid/size-Kombination ergeben. Sehr unwahrscheinlich, weil die Zeilen benachbart sind, aber **nicht geprüft**.
- **Empfehlung:** Für LFS-Muster `merge=binary` setzen, z. B. `*.stl filter=lfs diff=lfs merge=binary -text`. Für Binärdateien entscheidet ohnehin die App bzw. der Nutzer (unsere / deren / beide behalten).
- git-lfs 3.4.1 bringt `git lfs merge-driver` mit („Merge text-based LFS files“, Optionen `--ancestor/--current/--other/--program`). Das ist nützlich für **Text**-Dateien in LFS, für CAD-Binärdateien aber nicht. Siehe `git lfs merge-driver --help`.

### Versuch 2 (`github-tmp/i/r2`): eigener Merge-Treiber
```
.gitattributes: *.jsonl merge=platform
git config merge.platform.name "Platform JSONL"
git config merge.platform.driver "/…/drv.sh %O %A %B %P"
git merge -q o   → stderr: "driver: base=3 ours=2 theirs=4 path=x.jsonl", exit 0, Status sauber
```
Der Treiber bekommt alle drei Stände als Dateien und entscheidet selbst. Mein Testtreiber (`sort -u` aus ours+theirs) war bewusst naiv: Er hat eine auf main gelöschte Zeile wieder eingefügt, weil er die Basis ignoriert. Ein echter Treiber muss die Basis auswerten.
**Abwägung:** Der Treiber läuft **innerhalb** von `git merge`, also auch bei Rebase/Cherry-Pick, und braucht keinen Zwischenzustand. Dafür muss er ein ausführbares Programm sein, das per `.git/config` registriert wird (bei Electron: Pfad zur App-Binärdatei, plattformabhängig). Der Weg über `merge=binary` mit anschließender Auswertung der Index-Stufen bleibt vollständig in der App-Logik (TypeScript) und ist leichter zu testen.

**Quellen:**
- https://git-scm.com/docs/gitattributes (Abschnitt „Performing a three-way merge“)
- lokal `git lfs merge-driver --help` (3.4.1)

---

## Folgen für die Architektur

1. **Kontingente sind knapp, die App muss sparsam sein:** 10 GiB LFS-Speicher und 10 GiB Download pro Monat (Free/Pro). Jede Fassung zählt voll, und nichts lässt sich einzeln löschen. Die App sollte große Dateien nur bei echten Änderungen sichern (kein Auto-Commit halbfertiger CAD-Stände im Minutentakt), den Verbrauch pro Projekt anzeigen und vor 90 % warnen. Ohne Zahlungsmittel bekommt man sonst nur noch Zeiger bzw. kein LFS bis Monatsende.
2. **Lazy Loading per `--skip-smudge` als Grundeinstellung**, Laden über `git lfs pull --include`. Freigeben über „Datei löschen + `GIT_LFS_SKIP_SMUDGE=1 git checkout -- pfad`“, Platz schaffen über `git lfs prune --force --verify-remote` (oder gezielt per eigener Logik). Status „geladen/nicht geladen“ aus `git lfs ls-files`. Vor jedem Push `git lfs fsck --pointers` prüfen.
3. **Den LFS-Speicherort jederzeit austauschbar halten:** `lfs.url` in `.git/config` bzw. `.lfsconfig` und `fetch --all` + `push --all` ohne Umschreiben der Historie (im Versuch bestätigt). Ein späterer eigener Speicher ist damit möglich. Was in LFS liegt, muss **von Anfang an** richtig in `.gitattributes` stehen, weil `migrate` die Historie umschreibt.
4. **Anmeldung:** OAuth-App mit Device Flow (nur Client-ID, Scope `repo`). Refresh-Tokens von Anfang an einbauen (ab 5.1.2027 Pflicht für neue OAuth-Apps). Das Token über einen eigenen Credential-Helper (`credential.helper=` leeren, dann App-Helper) an git und git-lfs geben, Timeouts und 401-Behandlung einbauen. Die App einmal durch den Herausgeber registrieren lassen, nicht durch jeden Nutzer.
5. **Merge:** Alle Pfade (JSONL **und** LFS-Muster) mit `merge=binary` markieren. Die App führt mit eigener Logik über die Index-Stufen `:1:/:2:/:3:` zusammen. Das von `git lfs track` erzeugte `merge=lfs` sollte die App überschreiben, weil es zu Zeigern mit Konfliktmarkern führt. Für JSONL `text eol=lf` setzen.
6. **Portfolio:** Projekte am Topic erkennen (Custom Properties gibt es nur für Organisationen). Eine GraphQL-Anfrage für Metadaten und Tree-OIDs von `.platform`, Inhalte nur bei Änderung, ETags für REST. Bei großen `.platform`-Ordnern auf einen flachen, blobloses Sparse-Klon ausweichen.
7. **Größen:** Datendateien in `.platform/` klein halten (GitHub empfiehlt ≤ 1 MB je Datei; ab 1 MB liefert die Contents-API nur noch raw). Pushes stückeln (< 2 GB). Zum „Abschließen“ eines Projekts Releases (< 2 GiB je Datei, nicht im LFS-Kontingent) und Archivieren (umkehrbar) nutzen.
8. **CI:** Wenn überhaupt, nur Linux-Runner in privaten Repositorys. macOS kostet etwa das 10-Fache, und das Freikontingent reicht dort für rund 190 Minuten (Free). Actions-Jobs, die LFS auschecken, verbrauchen LFS-Übertragung.
