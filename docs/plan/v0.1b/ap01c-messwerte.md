# AP1c Speicher der Stilprüfung: Rohdaten

Messzeilen des Prüf-Agenten von AP1c vom 01.01.2027 (Rechner der Sitzung, unter Last). Von der Leitung unverändert abgelegt, weil der Bericht des Bau-Agenten seine Messwerte nur als Tabelle nennt. Je Zeile: was gemessen wurde, Ausgang, Dauer, Spitze des Speichers.

```text
15:01:16 UTC | stufe-alt-lint | exit 0 | 83.8 s | peak sum 3224 MB | peak lint processes 3224 MB | largest process 3224 MB (node tools/checks/lint.ts) | load before 9.1
15:02:40 UTC | stufe-neu-lint | exit 0 | 86.2 s | peak sum 3433 MB | peak lint processes 3433 MB | largest process 1808 MB (217207265439/scratchpad/ap01c-pruefung/rein/tools/checks/lint-part.ts) | load before 8.4
15:04:06 UTC | stufe-alt-check | exit 0 | 105.5 s | peak sum 3564 MB | peak lint processes 3365 MB | largest process 3365 MB (/opt/node22/bin/node tools/checks/lint.ts) | load before 10.5
15:05:52 UTC | stufe-neu-check | exit 0 | 84.6 s | peak sum 3710 MB | peak lint processes 3461 MB | largest process 1806 MB (217207265439/scratchpad/ap01c-pruefung/rein/tools/checks/lint-part.ts) | load before 8.1
15:07:29 UTC | probe-alt-lint | exit 1 | 93.6 s | peak sum 4109 MB | peak lint processes 4109 MB | largest process 4109 MB (laude-0/s/217207265439/scratchpad/ap01c-pruefung/werkzeug/old-lint.ts) | load before 8.8
15:07:18 UTC | stufe-neu-check-mac | exit 0 | 156.9 s | peak sum 2842 MB | peak lint processes 1994 MB | largest process 1832 MB (217207265439/scratchpad/ap01c-pruefung/rein/tools/checks/lint-part.ts) | load before 7.6
15:09:04 UTC | probe-neu-lint | exit 1 | 86.4 s | peak sum 3374 MB | peak lint processes 3374 MB | largest process 1971 MB (17207265439/scratchpad/ap01c-pruefung/probe/tools/checks/lint-part.ts) | load before 7.9
15:09:55 UTC | stufe-neu-lint-mac | exit 0 | 119.2 s | peak sum 1969 MB | peak lint processes 1969 MB | largest process 1807 MB (217207265439/scratchpad/ap01c-pruefung/rein/tools/checks/lint-part.ts) | load before 8.9
15:10:31 UTC | probe-alt-lint-ci | exit 1 | 87.2 s | peak sum 3254 MB | peak lint processes 3254 MB | largest process 3254 MB (laude-0/s/217207265439/scratchpad/ap01c-pruefung/werkzeug/old-lint.ts) | load before 8.2
15:11:54 UTC | ap4b-alt-check | exit 0 | 102.3 s | peak sum 4439 MB | peak lint processes 4240 MB | largest process 4240 MB (/opt/node22/bin/node tools/checks/lint.ts) | load before 6.8
15:13:37 UTC | ap4b-neu-check | exit 0 | 137.9 s | peak sum 3944 MB | peak lint processes 3326 MB | largest process 1687 MB (217207265439/scratchpad/ap01c-pruefung/ap4b/tools/checks/lint-part.ts) | load before 7.3
15:15:55 UTC | ap4b-neu-check-mac | exit 0 | 157.0 s | peak sum 2895 MB | peak lint processes 1992 MB | largest process 1831 MB (217207265439/scratchpad/ap01c-pruefung/ap4b/tools/checks/lint-part.ts) | load before 10.5
15:16:26 UTC | wachstum-neu-lint-mac | exit 0 | 225.5 s | peak sum 2075 MB | peak lint processes 2075 MB | largest process 1913 MB (7207265439/scratchpad/ap01c-pruefung/probe2/tools/checks/lint-part.ts) | load before 12.
15:18:32 UTC | ap4b-neu-lint-mac | exit 0 | 112.4 s | peak sum 1928 MB | peak lint processes 1928 MB | largest process 1767 MB (217207265439/scratchpad/ap01c-pruefung/ap4b/tools/checks/lint-part.ts) | load before 7.4
15:20:24 UTC | ap4b-alt-lint-2048 | exit -6 | 180.4 s | peak sum 2278 MB | peak lint processes 2278 MB | largest process 2278 MB (node --max-old-space-size=2048 tools/checks/lint.ts) | load before 6.4
15:23:24 UTC | stufe-alt-lint-2048 | exit 0 | 198.6 s | peak sum 2272 MB | peak lint processes 2272 MB | largest process 2272 MB (node --max-old-space-size=2048 tools/checks/lint.ts) | load before 10.4
```
