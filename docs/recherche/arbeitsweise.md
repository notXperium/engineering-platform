# Recherche zur Arbeitsweise mit leitender Sitzung und Agenten

Stand: 21.12.2026. Alle Seiten im Netz wurden am **20.12.2026** geöffnet und gelesen. Einige Stellen wurden am **21.12.2026** noch einmal nachgelesen; das steht dort jeweils dabei (R2, R11, R20). Gedacht als `docs/recherche/arbeitsweise.md` im Code-Repository.

Die Kürzel (R1, E1, A1 …) werden in `arbeitsweise.md`, `startanweisung-leitende-sitzung-vorschlag.md` und `aenderungen-am-repository-vorschlag.md` benutzt.

## Wie die Angaben eingeteilt sind

| Art | Bedeutung |
| --- | --- |
| **belegt** | Steht so auf der genannten Seite. Wörtliche Zitate stehen in Anführungszeichen, auf Englisch wie im Original |
| **beobachtet** | In der Architektur-Sitzung (Stufe 0) geschehen. Quelle: `docs/STATUS.md`, `docs/spikes/` und der Auszug des Gesprächs dieser Sitzung |
| **ausprobiert** | Von dieser Vorbereitung selbst ausgeführt, am 20. und 21.12.2026, auf einem Linux-Rechner ohne Verbindung zu GitHub |
| **geschätzt** | Aus belegten Zahlen gerechnet, mit Annahmen, die genannt sind |
| **vermutet** | Schluss ohne Beleg. Wird im Plan als Annahme geführt und hat einen Ausweichweg oder eine Probe |

Die Dokumentation von Claude Code ändert sich schnell. Mehrere der Seiten nennen Versionsnummern, ab denen etwas gilt. Vor jeder Stufe sollte die leitende Sitzung die Punkte nachlesen, auf die sie sich stützt.

---

## 1. Belegt: Dokumentation von Claude Code

Einstieg: https://code.claude.com/docs/llms.txt (Verzeichnis aller Seiten).

### R1 Mehrere Agenten zugleich: Überblick

https://code.claude.com/docs/en/agents.md

- Fünf Wege: Subagents, Agent View, Agent Teams, Projects, Dynamic Workflows. Dazu als Hilfen Worktrees und Nachrichten zwischen Sitzungen.
- „Running several sessions or subagents at once multiplies token usage.“
- Agent Teams: „Experimental and disabled by default“. Agent View: „Research preview“, wird mit `claude agents` im Terminal geöffnet. Projects: „Public beta on Pro, Max, Ultra, Team, and Enterprise“.

### R2 Dynamische Workflows und Ultracode

https://code.claude.com/docs/en/workflows.md

- Ein Workflow ist ein Skript, das viele Agenten startet; Claude schreibt es. Gedacht für „a codebase-wide audit, a 500-file migration, cross-checked research“.
- Ultracode: „Ultracode is a Claude Code setting that turns on automatic workflow orchestration for the session“. „With ultracode on, Claude decides when a task warrants a workflow. A single request can turn into several workflows in a row“. „On a subscription plan those tokens draw on your usage limits, so a session with ultracode on reaches a session or weekly limit sooner than the same work with it off.“
- Mit Ultracode entfallen: die Warnung „Large workflow“, die Obergrenze gleichzeitiger Agenten, die Rückfrage vor dem ersten Workflow im Auto-Modus.
- Das Wort `ultracode` in einer getippten Nachricht lässt diese eine Aufgabe als Workflow laufen. „Asking in your own words, for example ‚use a workflow‘ or ‚run a workflow‘, also works: Claude treats a direct request as the same opt-in.“
- Grenzen: „No mid-run user input“. Bis zu 16 Agenten zugleich, weniger bei wenigen Prozessorkernen. Höchstens 1.000 Agenten je Lauf.
- Ein Agent, dessen Ausgabe lange ausbleibt, „starts over from the same prompt“; höchstens fünf Neustarts.
- Nutzungsgrenze: Ein Lauf pausiert und setzt fort, aber nur in einer Sitzung im Terminal oder in einer lokalen Sitzung der Desktop-App. In anderen Sitzungen „the affected agent fails instead“. Cloud-Sitzungen sind in der Liste der Fälle, in denen pausiert wird, nicht genannt.
- Größen-Vorgabe: „small: Fewer than 5 agents“. Voreinstellung „medium“, im Pro-Tarif „small“.
- Einschalten (nachgelesen am 21.12.2026): „set `/effort ultracode` and Claude plans a workflow for every substantive task in the session“. „`/effort ultracode` lasts for the current session“. Aus: `/effort ultracode off`.
- Das Schlüsselwort wirkt nur in einer Nachricht, die der Nutzer selbst eingibt (nachgelesen am 21.12.2026): „The keyword is an opt-in only in a prompt you type yourself“. Es wirkt nicht in einer geplanten Aufgabe und nicht in einem weitergeleiteten Kommentar. Ob eine eingefügte Startnachricht in einer Cloud-Sitzung als „selbst eingegeben“ zählt, sagt die Seite nicht ausdrücklich; die Startnachrichten hier enthalten das Wort deshalb nicht.
- Kosten: „A workflow spawns many agents, so a single run can use meaningfully more tokens than working through the same task in conversation.“

### R3 Agenten (Subagents)

https://code.claude.com/docs/en/sub-agents.md

- Eigene Agenten sind Dateien in `.claude/agents/` mit Kopfzeilen, unter anderem `model`, `effort`, `tools`, `disallowedTools`, `isolation`, `experimental`.
- Modell: Es gilt zuerst die Angabe beim Aufruf, dann die Datei, dann eine Umgebungsvariable, dann das Modell der Sitzung.
- Denkstufe: „On another model, that level doesn't apply. To choose its level, set the `effort` field.“ Beim Aufruf lässt sich eine Denkstufe mitgeben.
- „Each subagent starts with a fresh, isolated context window. It doesn't see your conversation history“. `CLAUDE.md` wird geladen.
- `isolation: worktree`: „By default, the copy branches from your default branch rather than the parent session's HEAD.“
- „A subagent starts in the main conversation's current working directory… `cd` commands don't persist between Bash or PowerShell tool calls“.
- Hintergrund ist die Voreinstellung: „a subagent other than web-fetch that Claude spawns from your main conversation starts in the background.“ Das Ergebnis kommt als Meldung in einem späteren Zug.
- Fortsetzen: „Resumed subagents retain their full conversation history“. Claude nutzt dafür `SendMessage` mit der Kennung. Namen von vor einer Zusammenfassung überleben einen Neustart nicht; die Kennung gilt weiter.
- Fehler: Bricht ein Agent im Hintergrund wegen der Nutzungsgrenze ab, „the subagent is marked failed, and when it ends, Claude receives a message that names the API error and includes the subagent's last output.“
- Obergrenze: „By default, at least 20 subagents can run at once in a session.“ Verschachtelung bis drei Ebenen.
- Verbrauch: „Each subagent sends its own requests, which count toward the same usage limits as your main conversation.“
- Agenten im Hintergrund haben weniger Werkzeuge; sie behalten unter anderem `Read`, `Grep`, `Glob`, `Bash`, `Edit`, `Write`, `SendMessage`. Sie haben kein `AskUserQuestion` und kein `Workflow`.
- Im Auto-Modus: Die Angabe `permissionMode` in der Datei wird ignoriert. Der Prüfer des Auto-Modus sieht sich auch die Arbeit und den Bericht eines fertigen Agenten an.

### R4 Modelle und Denkstufen

https://code.claude.com/docs/en/model-config.md

- `opus`: „the recommended starting point for most coding and other complex, multi-step work“. `sonnet`: „suits lighter, well-scoped tasks“. `haiku`: „for simple tasks“. `fable`: „for your hardest and longest-running tasks“.
- Stufen: `low`, `medium`, `high`, `xhigh`, `max`. Voreinstellung bei Fable 5.2, Opus 5.5, Sonnet 5.5, Haiku 5.5: `medium`.
- `high`: „Work where verification matters or edge cases are likely“. `xhigh`: „Deeper reasoning at higher token spend“. `max`: „may show diminishing returns and is prone to overthinking, so test before adopting it broadly“. `max` gilt nur für die laufende Sitzung.
- Fable: „Depending on your plan and seat tier, Fable usage can bill to usage credits instead of drawing on your plan's included limits. When it does, the `/model` picker shows ‚Requires usage credits‘ on the Fable row.“ Welche Tarife das betrifft, nennt die Seite nicht.
- Fable: „Describe the outcome, not the steps“; „Size up larger tasks“.
- Zusammenfassen des Gesprächs: bei Modellen mit großem Fenster in der Voreinstellung nahe 400.000 Token.

### R5 Kosten

https://code.claude.com/docs/en/costs.md

- „Agent teams use approximately 7x more tokens than standard sessions when teammates run in plan mode“.
- Hinweise für das Zusammenfassen dürfen in `CLAUDE.md` stehen („Compact instructions“).
- „Aim to keep CLAUDE.md under 200 lines“.
- Wird die Nutzungsgrenze erreicht: „a seat-based usage window on a subscription plan, shared across all models“.
- Lange Sitzungen: Jede Anfrage sendet das ganze Gespräch; bei warmem Zwischenspeicher zum günstigen Satz.

### R6 Sitzungen in der Cloud

https://code.claude.com/docs/en/claude-code-on-the-web.md

- „The session keeps running after you close your laptop“. „It counts toward your plan's usage limits … and there's no separate charge for the cloud VM.“
- „Subagents defined in your repo's `.claude/agents/` directory load automatically.“
- Nach längerer Ruhe wird der Rechner der Sitzung ersetzt. Erhalten bleibt der Gesprächsverlauf. Nicht erhalten: laufende Befehle, Agenten („Claude Code tells Claude which subagents stopped, and which of those can be resumed“), geplante Aufgaben der Sitzung.
- „Rate limits: cloud sessions share rate limits with all other Claude and Claude Code usage within your account.“
- Eine Sitzung kann einen Pull Request beobachten („Auto-fix“): „Claude receives GitHub events for the PR including new review comments and CI check failures.“ Dafür muss die Claude-App für GitHub auf dem Repository eingerichtet sein.
- Eine Cloud-Sitzung kann über die Desktop-App einen Ordner auf dem Rechner des Nutzers nutzen; „commands start in the folder, but Claude can reach files outside it. In auto mode it runs commands and edits files without asking first.“

### R7 Umgebung der Cloud-Sitzung

https://code.claude.com/docs/en/cloud-environments.md

- Rechner: „4 vCPUs, 16 GB of RAM, 30 GB of disk“, „approximate resource ceilings that may change over time“.
- „Cloud sessions start from a fresh clone of your repository.“
- Zugang zu GitHub: „the proxy rejects branch deletions and pushes of anything other than a branch, such as a tag. It doesn't limit which branches a push can update.“ GraphQL ist gesperrt; `gh pr` und `gh issue` gehen nicht, `gh api repos/{owner}/{repo}/...` geht.
- Aus dem Repository werden geladen: `CLAUDE.md`, `.claude/settings.json` mit Vorrichtungen sowie Verboten und Rückfragen („in a session with one repository“), `.claude/agents/`. Erlaubnis-Regeln (`allow`) aus dem Repository gelten nicht.
- Vorhanden: Node.js 22 und 24 mit pnpm, `gh`, `jq`, Chrome.
- „after a few minutes without activity, a session's VM pauses with its files saved, and a paused VM can later be reclaimed.“
- Ein Befehl im Vordergrund wartet in der Voreinstellung 2 Minuten, höchstens 10.

### R8 Arbeitsverzeichnisse (Worktrees)

https://code.claude.com/docs/en/worktrees.md

- „Subagent worktrees use the same base branch as `--worktree`, so they branch from your repository's default branch unless `worktree.baseRef` is set to `"head"`.“
- `"head"`: „branch from your current local `HEAD`… Use this when isolating subagents that need to operate on in-progress work.“
- In einem solchen Verzeichnis blockiert Claude Code Änderungen am Hauptverzeichnis.
- Ein Verzeichnis mit Änderungen oder neuen Commits bleibt stehen, bis die regelmäßige Bereinigung es nach Ablauf der Frist entfernt.
- Empfehlung: `.claude/worktrees/` in `.gitignore`.
- Ein Arbeitsverzeichnis ist eine frische Kopie; Abhängigkeiten müssen dort installiert werden.

### R9 Projekte (Projects)

https://code.claude.com/docs/en/claude-projects.md

- „Projects are in public beta“. Für Pro, Max und Ultra: „rolling out gradually“, mit Warteliste.
- Jeder Thread ist eine eigene Cloud-Sitzung, arbeitet „on a new branch, started from the repository's default branch“ und kann einen Pull Request öffnen.
- Threads laden `CLAUDE.md`, aber „not the repositories' `.mcp.json` servers or `.claude/settings.json` hooks, permission rules, and `env`“.
- „You reach your usage limits sooner with a project than with a single session, especially on a Pro plan.“
- „A thread that stops at your plan's limit waits and by default continues on its own when the limit resets.“
- „If the sandbox can't be resumed, the thread continues from a fresh clone, so uncommitted changes can be lost. On long tasks, ask Claude to commit and push work in progress.“

### R10 Agent-Teams

https://code.claude.com/docs/en/agent-teams.md

- „Agent teams are experimental and disabled by default.“ Bekannte Schwächen bei Fortsetzen, Aufgabenstand und Beenden.
- Keine eigenen Arbeitsverzeichnisse: „Two teammates editing the same file leads to overwrites.“
- Teammitglieder lassen sich nur in einer Sitzung im Terminal starten.

### R11 Warten auf das Zurücksetzen der Nutzungsgrenze

https://code.claude.com/docs/en/interactive-mode.md

- „Claude Code waits in the open session and continues the task on its own after the limit resets. Automatic continue is on by default in interactive sessions“. „After three automatic continuations, automatic continue stops“.
- Die Seite beschreibt Sitzungen im Terminal. Für gewöhnliche Cloud-Sitzungen sagt sie nichts. Für Threads in Projekten ist das Fortsetzen in R9 belegt.
- Nachgelesen am 21.12.2026, https://code.claude.com/docs/en/errors (Abschnitt „You've hit your session limit“): „In the Code tab of the Desktop app, the session-limit card offers an **Auto-continue when limits reset** checkbox. When it's checked, the Desktop app retries the interrupted turn after the reset and shows the retry time on the card.“ Das passt zu E2. Ob das auch für eine Cloud-Sitzung gilt, die in der App geöffnet ist, sagt die Seite nicht. Für Workflows in lokalen Sitzungen des Code-Tabs heißt es an anderer Stelle „continues after 3:45 PM if the app stays open“ (R2).
- Nachgelesen am 21.12.2026, https://code.claude.com/docs/en/settings-reference (`autoContinueAtUsageLimit`): Voreinstellung `true`; gelesen wird die Einstellung nur aus den Einstellungen des Nutzers oder der Verwaltung, nicht aus dem Repository. In `.claude/settings.json` des Repositorys gehört sie deshalb nicht.
- „Usage counts against the session and weekly allowances at the same time. A single burst of heavy activity, such as a large workflow fanout, can exhaust the weekly allowance before the session window resets.“ (dieselbe Seite wie oben, 21.12.2026)

### R12 Was eine Zusammenfassung des Gesprächs übersteht

https://code.claude.com/docs/en/context-window.md

- „Project-root CLAUDE.md and unscoped rules: Reloaded from disk“.
- „Background commands and background subagents: Keep running. Claude Code reminds Claude which ones are still running“.
- „SessionStart hooks that match the `compact` source: Claude Code runs them and adds their output to the compacted context“.

### R13 Einstellungen in Cloud-Sitzungen

https://code.claude.com/docs/en/settings.md

- `.claude/settings.json` des Repositorys: „read in a session with one repository outside a project's threads“.
- Mit mehreren Repositorys: Die Sitzung „starts above the clones and reads only the `enabledPlugins` and `extraKnownMarketplaces` keys … not permission rules, hooks, `env`, or other keys“.
- Einstellungen vom eigenen Rechner des Nutzers gelten in der Cloud nicht.

### R14 Empfehlungen zum Arbeiten

https://code.claude.com/docs/en/best-practices.md

- „ask Claude for *evidence*: the command it ran and its output… ‚All tests pass‘ on its own tells you very little“.
- Zwei Arten von Anweisungen: solche, die das Modell liest und meist befolgt, und solche, die Claude Code selbst ausführt (Vorrichtungen, Verbote). „For a rule you don't want left to Claude's judgment, use a hook, a deny rule, or a managed setting.“
- Prüfer: „A reviewer that's asked to find problems will always find *something*. If you fix every finding, you end up with extra abstraction layers and tests for cases that can't happen.“
- Agenten: „you get parallelism or a fresh pair of eyes out of it, but not a smarter answer“. „A fresh reviewer does help, because it hasn't seen your reasoning“.
- Vor einem Lauf ohne Aufsicht fünf Fragen: Weiß er, wie fertig aussieht? Kann er seine Arbeit prüfen? Was darf er anfassen? Was hält ihn auf? Wer gibt am Ende frei?
- `max`: „On ordinary tasks it tends to overthink, so the answer costs more and may be no better than `high` would have given you.“

### R15 Freigabe-Modi und der Auto-Modus

https://code.claude.com/docs/en/permission-modes.md

- Cloud-Sitzungen: „Accept edits, Plan, and Auto… Bypass permissions isn't available.“
- Von sich aus gesperrt, unter anderem: „Force push“; „Merging a pull request no human has approved, approving Claude's own pull request, or disabling CI checks“; Hochladen von Geheimnissen.
- Von sich aus erlaubt: „Pushing to any branch of the repository you're working in, including the default branch.“ Auch das Anlegen eines Pull Requests, „that matches your request“.
- Grenzen, die der Nutzer im Gespräch nennt, gelten, können aber verloren gehen, wenn eine Zusammenfassung die Nachricht entfernt.
- Nach drei Sperren hintereinander oder 20 insgesamt pausiert der Auto-Modus und fragt wieder nach.

### R16 Einstellungen des Auto-Modus

https://code.claude.com/docs/en/auto-mode-config.md

- Der Prüfer liest `CLAUDE.md`. Eigene Regeln für ihn (`autoMode`) liest er **nicht** aus dem Repository.
- „if the user's message directly and specifically describes the exact action Claude is about to take, the classifier allows it“. „General requests don't count as explicit intent.“
- Verbote und Rückfragen (`permissions.deny`, `permissions.ask`) gelten vor dem Prüfer.

### R17 Eingebaute Code-Prüfung

https://code.claude.com/docs/en/code-review-local.md und https://code.claude.com/docs/en/ultrareview.md

- `/code-review` prüft die Änderungen eines Zweigs auf Fehler, in einem eigenen Agenten, und zählt auf das Abo. Claude kann es auch selbst starten, wenn man darum bittet.
- Ultrareview (`/code-review ultra`): „a research preview feature“, läuft in der Cloud mit vielen Agenten. Pro, Max, Ultra: „3 free runs“, einmalig; danach „typically $5 to $25 depending on the size of the change“, über Zusatz-Guthaben. Grenze: 500 geänderte Dateien, 8.000 geänderte Zeilen.

### R18 Geplante Aufgaben in der Cloud

https://code.claude.com/docs/en/routines.md

- „in research preview“. Jeder Lauf ist eine Cloud-Sitzung und zählt auf das Abo. Auslöser: Zeitplan, Aufruf, Ereignisse bei GitHub.

### R19 Vorrichtungen (Hooks)

https://code.claude.com/docs/en/hooks.md und https://code.claude.com/docs/en/hooks-guide.md

- `PreToolUse`: „Exit with code 2 to block the action“. Vorrichtungen gelten auch für Agenten: „When a subagent calls a tool, tool events such as `PreToolUse` and `PostToolUse` fire the same configured hooks as in the main conversation“.
- `SessionStart` mit den Auslösern `startup`, `resume`, `clear`, `compact`, `fork`. Beispiel der Dokumentation: nach einer Zusammenfassung Text wieder einblenden; die Ausgabe des Befehls kommt in den Verlauf.

### R20 Zwischenspeicher (Prompt Caching)

https://code.claude.com/docs/en/prompt-caching.md

- Hauptgespräch im Abo: eine Stunde. Agenten: „they get five minutes even on a subscription until you choose a longer one“. In der Agenten-Datei: `experimental: cacheTtl: 1h`.
- Nachgelesen am 21.12.2026: Das Feld `cacheTtl` im Kopf einer Agenten-Datei gilt ab Claude Code v2.1.248. „Claude Code ignores a `1h` there while your Claude subscription is using usage credits“. Dasselbe für alle Agenten auf einmal geht mit der Einstellung `subagentPromptCacheTtl`; sie geht dem Feld in der Agenten-Datei vor. „The API bills 1-hour cache writes at a higher rate.“
- Ein Wechsel des Modells mitten in der Sitzung liest das ganze Gespräch neu ohne Zwischenspeicher.

### R21 Eine Cloud-Sitzung starten

https://code.claude.com/docs/en/web-quickstart.md

- Repository unter dem Eingabefeld wählen; der Zweig lässt sich daneben ändern. „You can add multiple repositories“.
- Freigabe-Modus: „select the **Permission mode** option in the input box's **+** menu“. „Cloud sessions don't offer Manual or Bypass permissions.“
- „Closing the tab or navigating away doesn't stop the session.“
- Private Repositorys: nur, wenn die Claude-App für GitHub darauf eingerichtet ist.

### R22 Listenpreise der Modelle

https://platform.claude.com/docs/en/about-claude/pricing

| Modell | Eingabe je Million Token | Ausgabe je Million Token | Lesen aus dem Zwischenspeicher |
| --- | --- | --- | --- |
| Claude Fable 5.2 | 8 US-Dollar | 40 US-Dollar | 0,20 US-Dollar |
| Claude Opus 5.5 | 4 US-Dollar | 20 US-Dollar | 0,20 US-Dollar |
| Claude Sonnet 5.5 | 2 US-Dollar | 10 US-Dollar | 0,10 US-Dollar |
| Claude Haiku 5.5, bis 100.000 Token Eingabe | 0,10 US-Dollar | 0,50 US-Dollar | 0,01 US-Dollar |

Das sind Preise der Schnittstelle, nicht des Abos. Wie das Abo den Verbrauch je Modell zählt, steht auf keiner der gelesenen Seiten.

## 2. Belegt: GitHub

### R23 Tarife

https://docs.github.com/en/get-started/learning-about-github/githubs-plans

- GitHub Free für persönliche Konten: „unlimited private repositories with a limited feature set“; „$12 USD of included compute usage per month“.
- „Protected branches“ und „Required pull request reviewers“ in privaten Repositorys stehen erst unter GitHub Pro.

### R24 Pull Requests über die Schnittstelle

https://docs.github.com/en/rest/pulls/pulls?apiVersion=2022-11-28

- Anlegen: `POST /repos/{owner}/{repo}/pulls`. Zusammenführen: `PUT /repos/{owner}/{repo}/pulls/{pull_number}/merge`.
- „Draft pull requests are available in public repositories with GitHub Free and GitHub Free for organizations, GitHub Pro, and legacy per-repository billing plans, and in public and private repositories with GitHub Team and GitHub Enterprise Cloud.“ Also nicht in privaten Repositorys des kostenlosen Tarifs.

### R25 Auslöser für Läufe

https://docs.github.com/en/actions/reference/workflows-and-actions/events-that-trigger-workflows

- `pull_request`: „By default, a workflow only runs when a `pull_request` event's activity type is `opened`, `synchronize`, or `reopened`.“ Weitere Arten, etwa `labeled`, lassen sich wählen. Der Lauf prüft den Stand nach dem Zusammenführen (`refs/pull/…/merge`).
- „Workflows will not run on `pull_request` activity if the pull request has a merge conflict.“
- `workflow_dispatch` (Start von Hand): „This event will only trigger a workflow run if the workflow file exists on the default branch.“

### R26 Läufe überspringen

https://docs.github.com/en/actions/how-tos/manage-workflow-runs/skip-workflow-runs

- Steht `[skip ci]` in der Commit-Nachricht, starten Läufe mit den Auslösern `push` und `pull_request` nicht.

### R27 Zweige nach dem Zusammenführen löschen

https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/configuring-pull-request-merges/managing-the-automatic-deletion-of-branches

- Einstellung „Automatically delete head branches“ in den Einstellungen des Repositorys.

### R32 Preise der Läufe (aus dem Repository)

`docs/recherche/github.md`, Abschnitt A, Stand 19.12.2026, mit den dort genannten Quellen bei GitHub. Von dieser Vorbereitung nicht erneut geöffnet.

- Linux 0,006, Windows 0,010, macOS 0,062 US-Dollar je Minute. 12 US-Dollar je Monat frei. Jeder Auftrag wird auf volle Minuten aufgerundet.
- Ohne Zahlungsmittel: „usage is blocked once you consume the included compute usage.“
- In privaten Repositorys haben die Rechner für Linux und Windows 2 Kerne, der Mac 3.

### Geöffnet, ohne brauchbare Angabe

- https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-protected-branches/about-protected-branches: nennt die Tarife nicht.
- https://docs.github.com/en/pull-requests/collaborating-with-pull-requests/proposing-changes-to-your-work-with-pull-requests/about-pull-requests: nennt die Tarife für Entwürfe nicht.
- https://docs.github.com/en/repositories/configuring-branches-and-merges-in-your-repository/managing-rulesets/about-rulesets: nennt die Tarife für persönliche Konten nicht.

## 3. Belegt: Berichte von Anthropic über lange Arbeit mit Agenten

### R28 „How we built our multi-agent research system“

https://www.anthropic.com/engineering/multi-agent-research-system, erschienen am 13.06.2025

- Jeder Agent braucht „an objective, an output format, guidance on the tools and sources to use, and clear task boundaries“. Ohne das: „agents duplicate work, leave gaps, or fail to find necessary information“.
- Mehrere Agenten „use about 15× more tokens than chats“. Programmierarbeit hat „fewer truly parallelizable tasks than research“.
- Ergebnisse in Dateien ablegen und nur den Verweis zurückgeben.

### R29 „Effective harnesses for long-running agents“

https://www.anthropic.com/engineering/effective-harnesses-for-long-running-agents, erschienen am 26.11.2025

- Jede neue Sitzung „begins with no memory of what came before“. Abhilfe: eine Liste der Funktionen mit Stand, eine Fortschrittsdatei, Commits.
- „It is unacceptable to remove or edit tests because this could lead to missing or buggy functionality.“
- Ohne ausdrückliche Bitte prüft Claude eher mit Einzeltests; „Claude mostly did well at verifying features end-to-end once explicitly prompted to use browser automation tools.“

### R30 „Harness design for long-running application development“

https://www.anthropic.com/engineering/harness-design-long-running-apps, erschienen am 24.03.2026

- Agenten, die ihre eigene Arbeit bewerten, „tend to respond by confidently praising the work“. „Separating the agent doing the work from the agent judging it proves to be a strong lever“.
- Auch der Prüfer war anfangs zu milde: er fand echte Fehler und „talk[ed] itself into deciding they weren't a big deal“; er „tended to test superficially“. Abhilfe: die Anweisung des Prüfers in mehreren Runden nachschärfen.
- Vor der Arbeit einigen sich Bauer und Prüfer darauf, „what ‚done‘ looked like“.
- Kosten im Bericht: allein 20 Minuten und 9 US-Dollar, mit dem ganzen Aufbau 6 Stunden und 200 US-Dollar.
- „every component in a harness encodes an assumption about what the model can't do on its own“; solche Annahmen veralten.

### R31 „Building a C compiler with parallel Claudes“

https://www.anthropic.com/engineering/building-c-compiler, erschienen am 05.02.2026

- „it's important that the task verifier is nearly perfect, otherwise Claude will solve the wrong problem.“
- Ausgaben kurz halten, Einzelheiten in Dateien. Fortschrittsdateien aktuell halten.
- „New features often broke existing functionality“; deshalb automatische Läufe.
- „it is easy to see tests pass and assume the job is done, when this is rarely the case.“
- Rund 2.000 Sitzungen, knapp 20.000 US-Dollar. Stützt hier nur die Größenordnung, dass viel Arbeit mit Agenten viel kostet.

---

## 4. Beobachtet in der Architektur-Sitzung

Quellen: `docs/STATUS.md` (Zweig `pruefung`), `docs/spikes/01` bis `04`, Auszug des Gesprächs.

| Nr. | Beobachtung | Wo es steht |
| --- | --- | --- |
| E1 | Um 23:26 Uhr starteten neun Agenten, um 23:49 Uhr ein zehnter; sechs waren bis 23:42 Uhr fertig. Um 00:02 Uhr: „You've hit your 5-hour limit · resets 1:40am (UTC)“. Vier Agenten brachen mitten in der Arbeit ab. Das Fenster hatte demnach um etwa 20:40 Uhr begonnen, vor der Sitzung (Beginn 23:10 Uhr). `docs/STATUS.md` nennt für das Erreichen der Grenze „gegen 01:00 UTC“; der Auszug des Gesprächs nennt 00:02 Uhr | Auszug des Gesprächs; `docs/STATUS.md`, „Unterbrechungen“ |
| E2 | Um 01:41 Uhr, eine Minute nach dem Zurücksetzen, kam eine Nachricht im Namen des Nutzers mit festem Wortlaut („Ich habe mein Nutzungslimit erreicht, während du gearbeitet hast, aber es wurde inzwischen zurückgesetzt. Bitte mache dort weiter, wo du aufgehört hast.“). Die Sitzung lief mit Fable 5.2 und stieß an eine Grenze des Abos | Auszug des Gesprächs |
| E3 | Die Agenten der Versuche liefen mit Opus 5.5 („entspricht dem Modell, das tatsächlich gearbeitet hat“) und lieferten Code, Messungen und Berichte | Bericht zu Versuch 1 im Auszug des Gesprächs |
| E4 | Der Git-Zugang der Sitzung erlaubt je Repository zwei Vorgänge zugleich; sonst Fehler 429, „wait 5 s, retry once“. Das stand in den Vorgaben der Sitzungsumgebung | Auszug des Gesprächs, Zusammenfassung des Systems |
| E5 | Das Prüfwerkzeug erkennt neun absichtlich eingebaute Fehler | `docs/STATUS.md`, „Selbst nachgeprüft“ |
| E6 | Das Gespräch wurde mehrmals zusammengefasst. Die Sitzung arbeitete aus `docs/STATUS.md` weiter | `docs/STATUS.md`, „Unterbrechungen“ |
| E7 | Ein Agent nannte ein falsches Datum; ein anderer schlug als Ausweg etwas vor, das im Code schon eingebaut war und nicht reichte. Beides fiel nur auf, weil die Sitzung an den Dateien und im Code nachlas | `docs/STATUS.md`, „Selbst nachgeprüft“; `docs/spikes/01-graph-editor.md` |
| E8 | Die Sitzung hat den Versuch mit der Electron-Anwendung auf ihrem eigenen Linux-Rechner nachlaufen lassen | `docs/spikes/01-graph-editor.md`, „Selbst nachgeprüft“ |
| E9 | Am Ende von Stufe 0 hat die Sitzung den Zweig `stufe-0` selbst in den Hauptzweig zusammengeführt und hochgeladen. Die Abrechnung bei GitHub konnte sie nicht einsehen; Zweige und Releases konnte sie nicht löschen | `docs/STATUS.md` |

## 5. Ausprobiert von dieser Vorbereitung

Auf einem Linux-Rechner, ohne Verbindung zu GitHub, nicht in einer leitenden Sitzung. Das Testskript liegt bei: `dateien-fuers-repository/tools/dev/guards.test.sh`. Ergebnis am 21.12.2026: „passed: 52, failed: 0“.

| Nr. | Was | Ergebnis |
| --- | --- | --- |
| A1 | Die zwei Schutzvorrichtungen als Skripte, mit der Eingabe, die Claude Code laut R19 liefert. `block-main-push.sh`: 15 Befehle, die durchgehen müssen, 15, die gesperrt sein müssen, 2 kaputte Eingaben. `show-status.sh`: mit und ohne Datei | Alle wie erwartet |
| A2 | `tools/dev/git-remote.sh` gegen ein Repository auf der Platte: fünf gleichzeitige Uploads aus fünf Arbeitsverzeichnissen; ein nachgestellter Fehler 429 (zweimal, dann Erfolg; und dauerhaft); Hochladen in den Hauptzweig ohne und mit Freigabe; erzwungenes Hochladen | Alle wie erwartet |

Nicht ausprobiert: ob Claude Code die Vorrichtungen in einer Cloud-Sitzung so aufruft; ob der echte Git-Zugang einer Sitzung mit „429“ in der Fehlermeldung antwortet, an der das Skript die Wiederholung erkennt.

## 6. Geschätzt

| Nr. | Schätzung | Gerechnet aus | Annahmen |
| --- | --- | --- | --- |
| G1 | Rechenzeit bei GitHub für die ganze Stufe v0.1a: rund 20 US-Dollar, Spanne 15 bis 30 | Minutenpreise aus R32 | Prüflauf auf Linux 8 bis 10 Minuten; voller Lauf: Mac 10 bis 12, Windows 12 bis 16, Linux 8 bis 10 Minuten; 13 Pakete; je Paket 3 Prüfläufe und 1,3 volle Läufe; 3 Testversionen mit Zeitgrenzen auf drei Systemen. Die Laufzeiten sind angenommen; gemessen ist nur der Bau der Probe-Testversion (4 Minuten 16 Sekunden auf dem Mac, 1 Minute 46 Sekunden auf Windows, `docs/testversionen.md`) |
| G2 | Zeit des Nutzers für die Stufe: zwei bis drei Stunden | Anlässe aus `arbeitsweise.md`, Abschnitt 9 | Sechs Skizzen zu je 2 bis 5 Minuten; Abnahme 60 bis 90 Minuten |
| G3 | Ein Prüf-Agent mit Fable 5.2 kostet wenig gegen das Bauen | R22 | Prüfen liest rund 150.000 bis 300.000 Token und schreibt wenige tausend; Bauen läuft Stunden mit vielen hundert Schritten |
| G4 | `cacheTtl: 1h` in den Agenten-Dateien spart, sobald ein Agent wenigstens einmal länger als fünf Minuten auf einen Befehl wartet | R20, R22 | Schreiben in den Zwischenspeicher für eine Stunde kostet das Doppelte der Eingabe statt des 1,25-Fachen; ein verfallener Zwischenspeicher kostet das Neuschreiben des ganzen Verlaufs. Wie das Abo das zählt, ist nicht belegt |
| G5 | Die erste Antwort der leitenden Sitzung dauert 10 bis 20 Minuten | Umfang der Texte | Konzept-Dokument rund 145.000 Zeichen, Architektur rund 200.000 Zeichen |

## 7. Vermutet

| Nr. | Vermutung | Warum | Was geschieht, wenn sie nicht stimmt |
| --- | --- | --- | --- |
| V1 | Fable 5.2 ist im Abo des Nutzers enthalten | E2 | Die Modell-Auswahl zeigt es an. Ausweichen auf Opus 5.5 (`SO-STARTEST-DU.md`, Schritt 2) |
| V2 | Das Abo zählt den Verbrauch je Modell grob nach den Listenpreisen | R22 | Nach den ersten zwei Arbeitspaketen zeigt sich der wirkliche Verbrauch. Die Besetzung lässt sich in den Agenten-Dateien ändern |
| V3 | Eine Cloud-Sitzung liest `worktree.baseRef` aus `.claude/settings.json` des Repositorys | R13 sagt, die Datei werde gelesen; R7 nennt Ausnahmen nur für Erlaubnis-Regeln | Probe K2; Ausweichweg mit selbst angelegtem Arbeitsverzeichnis |
| V4 | Der Prüfer des Auto-Modus lässt das Hochladen eines Merge-Commits in den Zweig der Stufe zu, auch wenn dadurch ein Pull Request als zusammengeführt gilt | R15: Hochladen in Zweige des eigenen Repositorys ist erlaubt; gesperrt ist das Zusammenführen eines Pull Requests | Probe K3; sonst ohne Pull Requests arbeiten |
| V5 | Nach dem Zurücksetzen der Nutzungsgrenze setzt eine Cloud-Sitzung von selbst fort | E2; belegt für Sitzungen im Terminal und für den Code-Tab der Desktop-App (Karte mit Häkchen „Auto-continue when limits reset“, R11), nicht ausdrücklich für Cloud-Sitzungen | Die Datei `PROMPT-weiter-nach-unterbrechung.txt` |
| V6 | Zwei Bau-Agenten zugleich lasten den Rechner der Sitzung aus, vier überlasten ihn | R7 (4 Kerne) | In Welle 3 messen; Regel in `arbeitsweise.md`, Abschnitt 7.1 |
| V7 | Die Stufe v0.1a dauert ein bis drei Wochen | Zwölf Arbeitspakete, viele davon groß; Unterbrechungen durch die Nutzungsgrenze | Hochrechnung nach AP2 |
| V8 | Der Rechner der Sitzung bleibt wach, solange Agenten im Hintergrund arbeiten | In der Architektur-Sitzung liefen Agenten über Stunden (E1, E3) | Alles Hochgeladene bleibt; Abschnitt 10 in `arbeitsweise.md` |
| V9 | Eine neu geöffnete Sitzung holt das Repository nur mit einem Teil des Verlaufs | Das Werkzeug zum Anlegen von Sitzungen nennt eine Voreinstellung von 50 Commits | Probe K6 |

## 8. Nicht belegt, nicht geprüft

- Welchen Tarif der Nutzer bei Claude hat und wie groß seine Nutzungsgrenze ist.
- Wie viel der Nutzungsgrenze ein Arbeitspaket verbraucht.
- Ob „Projects“ für das Konto des Nutzers freigeschaltet ist.
- Ob die Claude-App für GitHub auf dem Repository so eingerichtet ist, dass Ereignisse eines Pull Requests in die Sitzung kommen.
- Ob im privaten Repository automatische Läufe starten. Dort lief bisher keiner (`docs/STATUS.md`).
- Wie die Bedienelemente für Modell, Denkstufe und Freigabe-Modus in der App des Nutzers genau heißen und wo sie sitzen.
- Die neue Startnachricht ist nicht mit einem frischen Agenten durchgespielt worden. Diese Vorbereitung konnte keine Agenten starten.
- Die Agenten-Dateien sind nach der Dokumentation geschrieben und in keiner Sitzung geladen worden.
