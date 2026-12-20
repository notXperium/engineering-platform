# KI-Anbindung und Fusion: Klärung für die Architektur

Stand der Recherche: 19.12.2026. Alle Belege wurden an diesem Tag geöffnet. „Nicht geprüft“ heißt: keine offizielle Quelle gefunden oder die Seite war nicht abrufbar (autodesk.com und forums.autodesk.com haben automatische Abrufe mit 403 abgewiesen; help.autodesk.com und aps.autodesk.com gingen).
Zitate sind wörtlich aus der jeweiligen Seite übernommen (englisch), sonst sinngemäß.

---

## Teil 1: KI-Anbindung

### 1a. Abo oder API-Schlüssel?

#### (i) Direkte API-Nutzung aus der eigenen App

**Antwort:** Bei Anthropic reicht ein Chat-Abo nicht. Die API wird getrennt abgerechnet (Console, Prepaid), allerdings enthalten Max/Ultra/Team monatliche API-Guthaben. Bei OpenAI wird die API ebenfalls getrennt abgerechnet. **Neu ist aber „Sign in with ChatGPT“ (SIWC) mit „Plan usage“**: Eine App kann damit die Responses API über das Plus/Pro-Kontingent des Nutzers aufrufen. Das ist ausdrücklich für Open-Source-Projekte, lokal laufende persönliche Projekte und ausgewählte private Apps freigegeben.

Belege:
- Anthropic, Hilfe-Artikel 9876003 (https://support.claude.com/en/articles/9876003): Die Claude API werde „billed separately“ vom Abo, und: „Claude Max, Ultra, and Team plans include monthly credits for the Claude API.“ Laut Suchauszug lassen sich diese API-Guthaben nicht in Claude Code oder den Claude-Apps nutzen (diesen Satz habe ich auf der Seite nicht selbst gesehen).
- OpenAI, Hilfe-Artikel 9039756 (https://help.openai.com/en/articles/9039756): „ChatGPT and the API platform have separate billing systems.“ Außerdem: „Eligible subscriptions may offer promotional credits for a linked API organization; ChatGPT and API billing remain separate.“
- OpenAI Cookbook „Sign in with ChatGPT“ (https://developers.openai.com/cookbook/articles/sign-in-with-chatgpt):
  - „ChatGPT plan usage is available to open-source projects, personal projects that run locally, and selected private apps.“
  - Berechtigt sind Plus- und Pro-Abonnenten.
  - Die Anfragen gehen an die öffentliche Responses API (`https://api.openai.com/v1`) mit dem OAuth-Token des Nutzers. Ein API-Schlüssel ist nicht nötig („OpenAI registers the client during this flow, so you don't need a client secret or an API key“). Der Nutzer muss den Scope `chatgpt.tokens.use.direct` genehmigen.
  - „If you're building a paid or remotely hosted app, join the waitlist“.
  - Das Beispiel ist eine Electron-App: Anmeldung, Token-Speicher und API-Aufrufe laufen im Main-Prozess, die Oberfläche bekommt keine Tokens.
- OpenAI, SIWC-Bedingungen, gültig ab 4.11.2026 (https://openai.com/policies/sign-in-with-chatgpt-terms/):
  - Abschnitt 1: Tokens nur „through OpenAI's supported sign-in flow“; die Speicherung muss „local and under the user's control“ sein.
  - Abschnitt 3.1 (Plan-Scope): „Requests must originate from the user's local runtime or a remote runtime only that user controls“ und „Do not provide general-purpose API access for other tools“. Verboten sind auch das Bündeln oder Weiterverkaufen von Kontingent.
- OpenAI-Hilfe zu SIWC (https://help.openai.com/en/articles/20001410-sign-in-with-chatgpt): „Some partner apps enable you to use ChatGPT subscription rates, limits, and credits for usage on the partner's tools.“ Die Nutzung des Abos ist optional, und der Nutzer kann Grenzen setzen.
- Ein vergleichbares Programm von Anthropic, das ein Claude-Abo für die API in Dritt-Apps öffnet: **nicht gefunden** (siehe 1a-ii, dort ist das Gegenteil ausdrücklich geregelt).

#### (ii) Agenten-Werkzeug des Anbieters in einer fremden Desktop-App, Anmeldung mit dem Abo

**Antwort (Anthropic):** Für Produkte auf Basis des **Claude Agent SDK** ist die Abo-Anmeldung ausdrücklich **nicht erlaubt**, es sei denn, Anthropic hat zugestimmt. Vorgeschrieben ist ein API-Schlüssel (oder Bedrock/Vertex/Foundry). Erlaubt bleibt, dass ein Endnutzer sich im **unveränderten Claude-Code-Programm** selbst über Anthropics eigenen Ablauf mit seinem Abo anmeldet. Ein Produkt, das Claude Code mitbringt oder startet, braucht dafür aber die Commercial Terms, und es darf keine Zugangsdaten sammeln oder durchreichen.
Daraus folgt: Der saubere Abo-Weg bei Claude ist, dass der Nutzer Claude Code oder Claude Desktop **selbst** betreibt und diese auf die App als MCP-Server zugreifen. Dass die App den vom Nutzer installierten `claude`-Prozess startet, liegt in einer Grauzone.

**Antwort (OpenAI):** Die Codex-Dokumentation sagt zur Anmeldung im **app-server** (darüber laufen das SDK und eigene Clients): „App-server authentication has never been permitted for commercial or hosted services“. Lokale und Open-Source-Apps dürfen sie weiter nutzen, empfohlen wird aber der Umstieg auf SIWC. Für eine private, lokal laufende Einzelnutzer-App ist das nach Wortlaut zulässig. Bei Verbreitung als Produkt gilt SIWC mit Warteliste.

Belege:
- Claude Agent SDK, Übersicht (https://code.claude.com/docs/en/agent-sdk/overview): „Unless previously approved, Anthropic does not allow third party developers to offer claude.ai login or rate limits for their products, including agents built on the Claude Agent SDK. Use the API key authentication methods described in the Quickstart instead.“ Das SDK ist „a library that runs the Claude Code binary“. Lizenz: Commercial Terms.
- Claude Code, Legal and compliance (https://code.claude.com/docs/en/legal-and-compliance), Abschnitt „Authentication and credential use“:
  - „OAuth authentication is intended exclusively for purchasers of Claude Free, Pro, Max, Ultra, Team, and Enterprise subscription plans and is designed to support ordinary use of Claude Code and other native Anthropic applications.“
  - „Developers building products or services that interact with Claude's capabilities, including those using the Agent SDK, should use API key authentication … Anthropic does not permit third-party developers to offer Claude.ai login into their own applications, or to route requests through Free, Pro, Max, or Ultra plan credentials on behalf of their users. Moreover, developers may not collect, store, or intermediate Claude.ai credentials or session tokens — sign-in to a Claude account must complete through Anthropic's own flow.“
  - „Nor does it prevent an end user from signing in to the unmodified Claude Code binary with their own Claude subscription, including where a platform hosts Claude Code …“
  - Abschnitt „Can customers offer Claude Code in their products?“: Wer Claude Code im Produkt vorinstalliert oder ausführt, muss die Commercial Terms akzeptieren. „The Claude Code binary must not be modified“, und „Each end user must authenticate with their own Anthropic API key, Claude subscription plan credentials, or 3P inference provider credential“.
  - „Advertised usage limits for Pro, Max, and Ultra plans assume ordinary, individual usage of Claude Code and the Agent SDK.“
- Codex app-server (https://learn.chatgpt.com/docs/app-server):
  - Anmeldearten `apiKey`, `chatgpt` (Codex führt OAuth selbst durch, mit lokalem Callback) und `chatgptAuthTokens` („experimental and intended for host apps that already own the user's ChatGPT auth lifecycle“).
  - Die Aussage „App-server authentication has never been permitted for commercial or hosted services.“ steht dort zusammen mit der Empfehlung, auf SIWC umzusteigen.
  - Unternehmen sollen „contact OpenAI to get it added to a known clients list“.
- Codex-Authentifizierung (https://learn.chatgpt.com/docs/auth):
  - „Sign in with ChatGPT for subscription access“ / „Sign in with an API key for usage-based access“.
  - Zugangsdaten liegen in `~/.codex/auth.json` oder im Schlüsselbund des Betriebssystems.
  - Für CI wird ein API-Schlüssel empfohlen.
  - Zu Dritt-Apps sagt die Seite nichts.
- Ob ein privat genutztes, nicht verbreitetes Programm des Nutzers selbst unter „third-party developer“ fällt: **nicht geprüft** (dazu gibt es keine Aussage). Vor einer Verbreitung sollte man das bei den Anbietern klären.

### 1b. Technische Einbettungswege

**Antwort:** Alle drei Agenten-Wege (Claude Agent SDK, Codex app-server/SDK, ACP) haben dasselbe Grundmuster: Ein fremder Prozess führt die Agentenschleife, die App bekommt einen Ereignisstrom und Berechtigungsanfragen und gibt eigene Werkzeuge über MCP herein. MCP ist damit der gemeinsame Nenner für die Werkzeuge der App. ACP taugt als generische Agenten-Schnittstelle. Claude und Codex sprechen es aber nur über Adapter.

**Claude Agent SDK (TypeScript, `@anthropic-ai/claude-agent-sdk`)**
- Authentifizierung: API-Schlüssel, Bedrock, Vertex oder Foundry, nicht das Abo (siehe 1a-ii). Quelle: https://code.claude.com/docs/en/agent-sdk/overview
- Eigene Werkzeuge: `tool()` mit Zod-Schema plus `createSdkMcpServer()` laufen „in-process inside your application, not as a separate process“. Dazu kommen stdio- und HTTP/SSE-MCP-Server. Werkzeugnamen haben die Form `mcp__<server>__<tool>`. Annotationen wie `readOnlyHint`/`destructiveHint` gibt es, sie sind aber „metadata, not enforcement“. Quellen: https://code.claude.com/docs/en/agent-sdk/custom-tools, https://code.claude.com/docs/en/agent-sdk/mcp
- Berechtigungen:
  - Prüfreihenfolge: Hooks → Deny-Regeln → Ask-Regeln → Modus → Allow-Regeln → `canUseTool`-Callback.
  - Modi: `default`, `dontAsk`, `acceptEdits`, `bypassPermissions`, `plan`, `auto`.
  - Mit `tools: []` werden alle eingebauten Werkzeuge entfernt, sodass nur noch MCP-Werkzeuge übrig bleiben.
  - Eine Deny-Regel wie `Edit(/daten/**)` sperrt die Dateiwerkzeuge für einen Pfad. Wörtlich: „A script that Claude runs and that opens files itself can still write under /secrets“. Hier hilft nur Bash entfernen oder Sandbox mit `denyWrite`.
  - `permission_policy: "always_ask"` je eigenem Werkzeug (nur TypeScript) erzwingt den Callback.
  - Quelle: https://code.claude.com/docs/en/agent-sdk/permissions
- Streaming: `query()` liefert einen asynchronen Nachrichtenstrom (system/init, assistant mit `tool_use`, result). Das zeigen die Beispiele in den obigen Quellen. Token-genaues Teil-Streaming (`includePartialMessages`): **nicht geprüft**.
- Projektkontext: Das SDK lädt CLAUDE.md, Skills und `.mcp.json` aus `.claude/` bzw. dem Projekt „same as Claude Code“ (Übersicht).

**Codex (OpenAI)**
- SDK: TypeScript `@openai/codex-sdk` (nur Server/Node 18+) und Python `openai-codex`. Für eigene Clients mit „auth, history, approvals, and streamed events“ wird ausdrücklich der **app-server** empfohlen. `codex mcp-server` wurde entfernt. Quelle: https://learn.chatgpt.com/docs/codex-sdk
- app-server:
  - Transport: JSON-RPC 2.0 über stdio (JSONL); WebSocket ist „experimental and unsupported“.
  - Anmeldung: `account/login/start` mit `apiKey` | `chatgpt` | `chatgptDeviceCode`.
  - Freigaben: Der Server fragt den Client, z. B. über `item/permissions/requestApproval`.
  - Eigene Werkzeuge: `dynamicTools` mit `item/tool/call` (experimentell, braucht `experimentalApi`) oder MCP-Server aus der Konfiguration.
  - Quelle: https://learn.chatgpt.com/docs/app-server
- MCP: Codex unterstützt stdio- und Streamable-HTTP-Server (`~/.codex/config.toml` oder projektbezogen `.codex/config.toml`, `codex mcp add`). „The ChatGPT desktop app, Codex CLI, and IDE extension share this configuration.“ Quelle: https://learn.chatgpt.com/docs/extend/mcp?surface=cli

**Agent Client Protocol (ACP)**
- Zweck: „standardizes communication between code editors/IDEs and coding agents“, analog zu LSP. Lokal läuft es als Unterprozess mit JSON-RPC über stdio und nutzt die JSON-Darstellungen von MCP mit. Remote-Agenten sind „work in progress“. Quelle: https://agentclientprotocol.com/get-started/introduction
- In `session/new` übergibt der Client `mcpServers` an den Agenten. stdio ist Pflicht, HTTP/SSE optional. `protocolVersion: 1`. Quelle: https://agentclientprotocol.com/protocol/session-setup
- Agenten: Gemini CLI, GitHub Copilot CLI (Public Preview), OpenCode, Kimi, Mistral Vibe, Junie und rund 70 weitere. **Claude nur über den Adapter `claude-agent-acp` (zed-industries), Codex nur über `codex-acp`.** Quelle: https://agentclientprotocol.com/get-started/agents
- Bewertung: ACP eignet sich als *dritte, generische* Agenten-Adapterart. Weil die beiden Hauptanbieter nur über Fremdadapter angebunden sind, eignet es sich nicht als alleinige Schnittstelle. Die Authentifizierung bleibt beim Agenten bzw. Adapter, und die Abo-Fragen aus 1a-ii gelten unverändert. Eine Garantie für Stabilität oder Versionierung über `protocolVersion: 1` hinaus habe ich nicht gefunden (**nicht geprüft**).

**Model Context Protocol (MCP)**
- Aktuelle Spezifikation ist 2026-07-28. Versionen werden pro Anfrage über `_meta` ausgehandelt, die handshake-basierten Versionen bis 2025-11-25 bleiben kompatibel. Quelle: https://modelcontextprotocol.io/specification/versioning
- Wenn die App ihre Befehle als MCP-Server anbietet, erreichen sie:
  - Claude Agent SDK (in-process oder stdio),
  - Claude Code,
  - Codex CLI, IDE-Erweiterung und die ChatGPT-Desktop-App (gemeinsame Konfiguration, siehe oben),
  - Claude Desktop über lokale MCP-Server/Desktop-Extensions (`.mcpb`, macOS/Windows; https://support.claude.com/en/articles/10949351),
  - ACP-Agenten über `mcpServers`.
- Freigabe-Hinweis: MCP-Werkzeuge mit `_meta["anthropic/requiresUserInteraction"]` laufen bei Claude immer über die Nutzerfreigabe (Berechtigungs-Doku oben). Ob andere Hosts das beachten: **nicht geprüft**.

### 1c. Websuche

**Antwort:** Ja, auf beiden Wegen. Über die API buchen beide Anbieter ein serverseitiges Such-Werkzeug zu, grob **10 USD pro 1.000 Suchen plus Tokens für die Suchinhalte**. Die Agenten-Werkzeuge haben eine eingebaute Suche: Claude Code mit `WebSearch`/`WebFetch`, Codex standardmäßig mit „cached“-Suche, live auf Wunsch.

Belege:
- Anthropic Web Search Tool (https://platform.claude.com/docs/en/agents-and-tools/tool-use/web-search-tool): serverseitig, mit `allowed_domains`/`blocked_domains` (z. B. auf Hersteller-Domains für Datenblätter beschränkbar). „$10 USD per 1,000 searches, plus standard token costs for search-generated content.“ Es gibt außerdem ein Web-Fetch-Werkzeug (verlinkt, Preise nicht geprüft).
- OpenAI Responses API (https://developers.openai.com/api/docs/guides/tools-web-search) aktiviert die Suche mit `{ "type": "web_search" }`. Preise (https://developers.openai.com/api/docs/pricing): „$10.00 / 1k calls + Search content tokens billed at model rates.“ Bei SIWC-Planutzung zählt das vermutlich gegen das Abo-Kontingent (**nicht geprüft**).
- Claude Code `WebSearch` (https://code.claude.com/docs/en/tools-reference): nutzt Anthropics Such-Backend und liefert Titel und URLs. Seiten liest erst `WebFetch`. Auf Amazon Bedrock nicht verfügbar.
- Codex (https://learn.chatgpt.com/docs/web-search): „Codex enables cached search by default“. Live-Suche mit `web_search = "live"` oder `--search`. Weitere Modi sind „indexed“ und „disabled“.

### 1d. Lokale Modelle

**Antwort:** Ollama bietet eine OpenAI-kompatible Schnittstelle (`http://localhost:11434/v1/`) mit Chat Completions und einer zustandslosen Responses API, beide mit Werkzeugaufrufen. Lokal ist kein Schlüssel nötig. Architektonisch ist das nur ein weiterer **API-Adapter**, bei dem die App die Schleife führt. Ob die Qualität der Werkzeugaufrufe kleiner lokaler Modelle reicht, hängt vom Modell ab (**nicht geprüft**). Websuche gibt es nur in der Ollama-Cloud.
Beleg: https://docs.ollama.com/api/openai-compatibility

### Folgen für die Architektur (Teil 1)

1. **Zwei Adapterarten sind nötig, eine reicht nicht.**
   - *Modell-Adapter* (die App führt die Schleife): Anthropic Messages API, OpenAI Responses API (mit API-Schlüssel oder SIWC-Planutzung), OpenAI-kompatibel/Ollama. Schnittstelle etwa: `stream(messages, tools) → Ereignisse {text, tool_call, server_tool (Suche), done}`.
   - *Agenten-Adapter* (ein fremder Agent führt die Schleife): Claude Agent SDK, Codex app-server, ACP generisch. Schnittstelle etwa: `startSession(cwd, mcpServers, policy) → Ereignisse {text, tool_call, permission_request, done}` plus `respondPermission()` und `cancel()`.
   - Beide liefern **dasselbe UI-Ereignismodell**, damit das Chat-Fenster nur eine Darstellung braucht.
2. **Eine einzige Werkzeugquelle:** eine Befehls- und Werkzeug-Registry mit einem Schema je Befehl (z. B. Zod). Daraus entstehen (a) die Werkzeug-Definitionen für Modell-Adapter, (b) ein In-Process-MCP-Server für das Agent SDK und (c) ein lokaler MCP-Server (stdio, später Streamable HTTP) für Codex, Claude Code, Claude Desktop und ACP. Die Schemaprüfung findet **in der App** statt, in jedem Werkzeug-Handler, unabhängig vom Weg.
3. **Vorschau vor dem Übernehmen als Protokoll, nicht als UI-Trick:** Schreibende Werkzeuge ändern nichts, sondern legen einen *Änderungsvorschlag* (ChangeSet mit ID, Diff, Schemaergebnis) an und geben dessen Zusammenfassung zurück. Übernommen wird nur durch die Nutzeraktion in der App über den normalen Befehlsbus. Damit gelten Undo/Redo und Journal unverändert, und es funktioniert auch bei fremden Agenten, deren Freigabedialog die App nicht kontrolliert. Zusätzlich lassen sich, wo vorhanden, Host-Freigaben nutzen (`canUseTool`/`always_ask`, Codex-Approvals, `requiresUserInteraction`).
4. **Die Regel „die KI schreibt nicht direkt in die Datendateien“ lässt sich nur bei *eigenen* Sitzungen durchsetzen:**
   - Agent SDK: `tools: []` oder `disallowedTools` für Write/Edit/Bash, Deny-Regel auf den Datenpfad.
   - Codex: Sandbox read-only bzw. Freigabe-Callback.
   - Bei Agenten, die der Nutzer selbst im Projektordner startet, geht das nicht. Dafür braucht es einen **Dateiwächter**: Fremde Änderungen an JSONL erkennen, validieren, als „externe Änderung“ markieren und Rücknahme anbieten (Schnappschuss/Journal). Die Kontextdatei (CLAUDE.md/AGENTS.md) sollte zusätzlich sagen „Daten nur über MCP-Werkzeuge ändern“. Das ist nur eine weiche Absicherung.
5. **Zugangsdaten:**
   - Eigene API-Schlüssel (Anthropic, OpenAI, Ollama-Cloud) und SIWC-Tokens liegen im Schlüsselbund des Betriebssystems und nur im Main-Prozess. SIWC verlangt lokale, nutzerkontrollierte Speicherung.
   - Abo-Anmeldungen von Claude Code und Codex fasst die App **nicht** an: Sie bleiben beim jeweiligen Werkzeug (Codex: `auth.json` oder OS-Speicher), und die Anmeldung läuft über den Ablauf des Anbieters. Anthropic verbietet das Sammeln oder Durchreichen ausdrücklich.
   - Mit welcher Electron-API die Schlüssel in den Schlüsselbund kommen, ist eine Implementierungsfrage (**nicht geprüft**).
6. **Kosten- und Rechtslage pro Adapter als Metadaten** (z. B. „Abo“, „API-Abrechnung“, „nur private Nutzung“), damit die UI das anzeigen kann und sich die App später ohne Umbau verbreiten lässt.
7. **Empfohlene Reihenfolge, bezogen auf die Architektur:** Zuerst die Werkzeug-Registry und den MCP-Server, die Agenten wie Claude Code und Codex sofort nutzen können (Abo, legal unkritisch). Dann einen Modell-Adapter für das Chat-Fenster. Agenten-Adapter im Fenster kommen zuletzt.

---

## Teil 2: Autodesk Fusion, Lizenz „Personal Use“

### 2a. Grenzen der Personal-Use-Lizenz

**Antwort:**
- **Dokumente:** 10 aktive, also gleichzeitig bearbeitbare, Dokumente. Alle weiteren bleiben gespeichert, sind aber schreibgeschützt.
- **Lokaler Export:** STEP, STL, OBJ, F3D, F3Z, IPT, FBX, SMT, SKP sowie DXF nur aus Skizzen. Die Formatliste nennt zusätzlich 3MF und USDZ. IGES/SAT gibt es nicht; der Cloud-Export über Fusion Team endete am 19.01.2021.
- **Nutzung:** nur nicht kommerziell. Die Laufzeit beträgt 1 Jahr mit automatischer Verlängerung. Die Umsatzgrenze von 1.000 USD steht in keiner der geöffneten Seiten: **nicht geprüft**.

Belege:
- Autodesk-Hilfe „Changes to Autodesk Fusion for personal use“, Seite datiert 2026-10-05 (https://help.autodesk.com/view/fusion360/ENU/?caas=caas%2Fsfdcarticles%2Fsfdcarticles%2FFusion-360-Free-License-Changes.html):
  - „An active document is any current editable document“, 10 Plätze. PDFs, Bilder usw. zählen nicht mit. Eine Baugruppe zählt als ein Dokument, inaktive Referenzen sind schreibgeschützt.
  - Lokaler Export: „STEP, STL, OBJ, F3D, F3Z, IPT, FBX, SMT, SKP, DXF-(from sketch)“. „DXF will not be a supported file format from File > Export.“
  - IGES/SAT über Fusion Team nur bis 19.01.2021.
  - „Fusion for personal use is available for a 1-year term for qualifying users“, „Subscriptions are set to auto-renewal“.
  - Zusammenarbeit „Basic Access“. Öffentliche Freigabelinks: „View only, no download option“.
  - Keine Extensions, keine Simulation, kein Generative Design, kein Cloud-Rendering.
- Autodesk-Hilfe „File formats supported“, Seite datiert 2026-10-16 (https://help.autodesk.com/view/fusion360/ENU/?caas=caas%2Fsfdcarticles%2Fsfdcarticles%2FFile-formats-supported-by-Fusion-360.html): Personal Use darf STEP, SMT, F3D, STL, 3MF, OBJ, FBX, USDZ und SKP öffnen und exportieren. „Fusion for Personal use cannot export 3D models as a DXF file“.
- Autodesk-Hilfe „Do I qualify …“, datiert 2026-03-16 (https://help.autodesk.com/view/fusion360/ENU/?caas=caas%2Fsfdcarticles%2Fsfdcarticles%2FDo-I-qualify-for-free-use-of-Fusion-360.html): „Individuals with non-commercial personal design projects“ und „home-based non-commercial manufacturing and fabrication“. Keine Umsatzgrenze genannt.
- Ob es aus dem Fusion-Webclient eine Cloud-Übersetzung (z. B. STEP-Download) für Personal-Konten gibt: **nicht geprüft**.

### 2b. Add-ins und Skripte

**Antwort:** Ja. Personal Use behält Skripte und Add-ins, die Fusion API steht zur Verfügung. Die API kann über `ExportManager` STEP, IGES, SAT, SMT, F3D und STL exportieren und meldet Dokument-Ereignisse wie `documentSaved`. Ob die API unter Personal Use Exportformate sperrt (vermutlich dieselben wie in der Oberfläche, also IGES/SAT nicht) oder Ereignisse einschränkt, ist offiziell **nicht dokumentiert, also nicht geprüft**.

Belege:
- Personal-Use-FAQ (Link wie oben, Abschnitt 2a): „No, personal use still has access to scripts and add-ins downloaded from the Autodesk App Store, there is no change here.“ Selbst geschriebene Add-ins sind dort nicht ausdrücklich erwähnt. Dass sie gehen, ist in der Praxis anzunehmen, aber in diesem Text **nicht geprüft**.
- API-Beispiel „Export to other formats“ (https://help.autodesk.com/cloudhelp/ENU/Fusion-360-API/files/ExportToOtherFormats_Sample.htm): IGES, STEP, SAT, SMT, F3D (Python/C++/TypeScript), STL (C++). Ein Hinweis zur Lizenz fehlt.
- `ExportManager.createSTEPExportOptions` (https://help.autodesk.com/cloudhelp/ENU/Fusion-360-API/files/fusion_ExportManager_createSTEPExportOptions.htm): Der Export erfolgt erst mit `execute`. Laut Suchauszug gibt `execute` true/false zurück, was auch stille Fehlschläge erkennbar macht.
- API-Beispiel „Application Events“ (https://help.autodesk.com/cloudhelp/ENU/Fusion-360-API/files/ApplicationEventSample_Sample.htm): `documentCreated`, `documentOpened`, `documentSaving`, `documentSaved`, `documentClosed`, `documentActivated` usw. sowie `startupCompleted` und `onlineStatusChanged`.
- Speichern und Ereignis zum Abschluss des Cloud-Uploads: Das Beispiel „Save and Insert“ (https://help.autodesk.com/cloudhelp/ENU/Fusion-360-API/files/SaveAndInsertSample_Sample.htm) nutzt `saveAs` und das Ereignis `dataFileComplete`.

### 2c. Cloud-Zugriff von außen (Autodesk Platform Services)

**Antwort:** Technisch kann die Data Management API persönliche Hubs („A360 Personal hub“) mit einem 3-legged-OAuth-Token des Nutzers lesen, und Model Derivative kann F3D nach STEP, STL, OBJ und IGES übersetzen. Seit dem 8.12.2025 gilt ein neues Geschäftsmodell: Es gibt eine kostenlose Stufe mit Monatsgrenzen für „rated“ APIs (darunter Model Derivative), Data Management ist offenbar nicht „rated“. Eine App braucht dafür einen „Developer Hub“, den ein Team-Administrator mit einem APS-Angebot anlegt. **Ob ein Personal-Use-Konto das darf und ob die APS-Bedingungen die Nutzung mit Personal-Use-Daten erlauben, ist nicht geprüft.** Als Architekturgrundlage ist APS deshalb zu unsicher.

Belege:
- APS Data Management, API Basics (https://aps.autodesk.com/en/docs/data/v2/overview/basics): „end users need to provide a 3-legged OAuth token for your app to access the data.“ Hub-Typen sind u. a. „Fusion Team hub … or A360 Personal hub“.
- Model Derivative, Supported Translations (https://aps.autodesk.com/en/docs/model-derivative/v2/developers_guide/supported-translations/): „F3D | - DWG - FBX - IGES - OBJ - STEP - STL - SVF - SVF2 - Thumbnail“.
- APS Business Model Evolution (https://aps.autodesk.com/blog/aps-business-model-evolution):
  - „The Free tier provides monthly access to cloud APIs“.
  - „Rated“ sind Automation, Model Derivative, Flow Graph Engine und Reality Capture; „All other APS APIs will not be rated“.
  - Wer mehr braucht, wechselt in den Paid Tier (Flex Tokens oder Pay as You Go).
  - Start war am 8.12.2025.
- APS Developer Hub (https://aps.autodesk.com/blog/aps-developer-hub-setup-and-app-migration): Der Hub soll „created by a Team Administrator who manages Autodesk product subscriptions“ werden, nachdem ein Free- oder Paid-Angebot erworben und einem Team zugeordnet wurde. Zu Personal-Konten sagt die Seite nichts.
- Manufacturing Data Model API (https://aps.autodesk.com/blog/data-model-apis-included-subscriptions-plus-flexible-ways-scale): bepreist seit 17.08.2026. Kostenlose Stufe „to explore and experiment“, Kontingent inklusive bei bezahlten Fusion-Abos. Personal Use wird nicht erwähnt.
- Die genauen Freigrenzen (Preisseite leitet auf autodesk.com um, 403): **nicht geprüft**.

### 2d. Links und URL-Schemata zum Öffnen

**Antwort:** Offiziell dokumentiert ist `fusion360://host/?command=open|insert&file=<URL-kodierter Pfad oder URL>`. Damit wird aber eine **Datei** geöffnet bzw. eingefügt („used as a template when creating a new design“), nicht ein bestehendes Cloud-Dokument. Ein dokumentiertes Schema, das ein vorhandenes Cloud-Dokument per ID im Desktop öffnet, habe ich nicht gefunden (**nicht geprüft**). Belegt ist nur der Weg über den Fusion-Webclient mit „Open in Desktop“.

Belege:
- „Opening Files from a Web Page“ (https://help.autodesk.com/cloudhelp/ENU/Fusion-360-API/files/OpeningFilesFromWebPage_UM.htm):
  - Parameter `command` („open“/„insert“), `file`, `Extension`, `properties`, `privateInfo` (wird an Add-ins durchgereicht) und `id` (nur insert).
  - Beispiel: `fusion360://host/?command=open&file=c%3A%2Ftemp%2FSampleGear.f3d`.
  - Add-ins können über die Ereignisse `openedFromURL`/`openingFromURL` reagieren.
- „Open designs“ (https://help.autodesk.com/cloudhelp/ENU/Fusion-Designs/files/ASM-OPEN-FUSION-DESIGN.htm): „Open in Desktop“ im Fusion-Webclient (Navigation Panel, Overview, View).
- Web-URL eines Hubs (`DataHub.fusionWebURL`) laut Suchauszug vorhanden. Die Referenzseite war 404, eine URL je Datei ist **nicht geprüft**. Die API kann Cloud-Dateien per URN finden (`findFileById` laut Suchauszug aus Beispielen), Referenzseite **nicht geprüft**.
- Laut Suchtreffer gibt es einen Autodesk-Artikel „Editable Fusion documents open on web browser instead of Fusion application for personal license“ (autodesk.com, 403): **nicht geprüft**.

### Folgen für die Architektur (Teil 2)

1. **Erster Schritt (Verweis + Schnappschuss) ist sicher machbar:**
   - Der Verweis speichert den Dokumentnamen, die vom Nutzer eingefügte Web-URL (als undurchsichtige Zeichenkette), optional die URN bzw. Lineage-ID und eine Versionsangabe.
   - Der Schnappschuss besteht aus einem vom Nutzer exportierten **STEP** (Austausch, Archiv) und **STL oder 3MF** (Vorschau, Druck), optional F3D als Sicherung, jeweils mit Hash, Datum und Fusion-Version als Metadaten.
   - Alles davon ist mit Personal Use lokal exportierbar.
2. **Kein automatischer Abgleich im ersten Schritt:** Dass ein Schnappschuss veraltet ist, erkennt die App nur über Datum und Hash bzw. den Hinweis des Nutzers. Ein „Öffnen in Fusion“ ist nur als Web-Link verlässlich, nicht als `fusion360://` zum bestehenden Dokument.
3. **Späteres Add-in (Python, läuft in Fusion):**
   - Reagiert auf `documentSaved`/`dataFileComplete`, exportiert STEP, STL bzw. 3MF und F3D per `ExportManager` in den Projektordner (oder eine Eingangs-Ablage) und schreibt eine Metadatei mit URN, Version und Zeitstempel. Die App übernimmt das über den Dateiwächter.
   - Die einfachste Kopplung ist die Datei-Ablage, weil sie keinen Port und keine Anmeldung braucht. Eine lokale Socket-/HTTP-Verbindung ist optional.
   - `fusion360://…&privateInfo=` kann Befehle von der App an das Add-in übergeben, etwa „exportiere jetzt“. Ob das ohne Öffnen einer Datei geht, ist **nicht geprüft**.
4. **Harte Grenzen:**
   - Höchstens 10 bearbeitbare Dokumente.
   - Kein IGES/SAT und kein 3D-DXF.
   - Das Add-in arbeitet nur bei laufendem Fusion mit angemeldetem Nutzer.
   - Öffentliche Links erlauben keinen Download.
   - Der Lizenzstatus wird jährlich verlängert und kann sich ändern (2020 wurde STEP fast gestrichen), deshalb Exportformate konfigurierbar halten.
   - Keine kommerzielle Nutzung, d. h. die App sollte keine Funktionen voraussetzen, die einen kommerziellen Kontext implizieren.
5. **APS (Cloud von außen) nicht einplanen,** solange nicht geklärt ist, ob ein Personal-Konto einen Developer Hub anlegen darf und die Bedingungen das abdecken. Falls ja, käme es als optionaler dritter Weg dazu: Data Management (lesen) plus Model Derivative (F3D→STEP/STL) mit 3-legged OAuth, Token im Schlüsselbund. In der Datenstruktur die URN deshalb jetzt schon mitführen.
6. **Datenmodell:** Die Fusion-Verknüpfung als eigenes Objekt (`cadLink`: Quelle=Fusion, Verweis, Schnappschüsse[]). Die Schnappschüsse sind unveränderliche Dateien mit Metadaten, damit es egal ist, ob sie manuell, vom Add-in oder später über APS kommen.
