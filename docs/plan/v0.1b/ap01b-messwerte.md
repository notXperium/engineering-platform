# AP1b Fristen der Prüfläufe: Rohdaten

Zusammengestellt vom Prüf-Agenten von AP1b am 01.01.2027 aus den Protokollen der Läufe bei GitHub (`gh api …/actions/runs/<Lauf>/jobs`; Dauer eines Auftrags ist `completed_at` minus `started_at`) und den Protokollen im Notizordner der Sitzung. Von der Leitung unverändert abgelegt, weil der Bericht des Bau-Agenten seine Zahlen auf Dateien im Notizordner stützt, der einen Neustart nicht sicher überlebt. Spalten: System, Lauf, Versuch, Commit, Ergebnis, Dauer des Auftrags in Minuten, Dauer der zwei Tests der Prüfregeln in Sekunden, Dauer von `pnpm test` in Sekunden, Name des Protokolls.

```text
Rohdaten der Pruefung AP1b. Quelle: gh api .../actions/runs/<Lauf>/jobs (Dauer = completed_at - started_at) und Protokolle.
System Lauf Versuch Commit Ergebnis Auftrag_min Test_passes_s Test_fails_s pnpm_test_s Protokoll
mac   52954311750 1 32d96f0 failure    27.8  150.1  131.3  426.0 mac-1.txt
mac   52954311750 2 32d96f0 cancelled  15.0      -      -      - -
mac   52954311750 3 32d96f0 failure    30.8  170.0  158.8  477.1 mac-3.txt
mac   52970779256 1 1167f73 cancelled  15.0      -      -      - -
mac   52975890473 1 38548e7 success    27.1  138.3  104.2  388.8 r2-macos.txt
mac   52980739665 1 95b720b success    27.3  126.0   97.3  382.0 mac-5.txt
mac   52991451355 1 5a13696 cancelled  15.0      -      -      - -
mac   52991451355 2 5a13696 success    23.7   87.9   75.3  256.3 mac-6.txt
mac   53020220043 1 3a2db04 success    30.2  137.8   94.8  380.9 ap02-mac.txt
mac   53033555759 1 1ebdf08 cancelled  15.0      -      -      - -
mac   53037357708 1 5193d26 success    34.2  158.2  151.3  475.1 ap02r1-mac.txt
mac   53049738689 1 a665d78 success    32.2  160.5  104.0  431.2 ap02r2-mac.txt
mac   53066165379 1 4f58e89 success    30.6  154.4  131.3  434.8 ap05b-mac.txt
mac   53075046670 1 38551a4 failure    30.2  129.9  120.2  378.8 ap03-mac.txt
mac   53076919605 1 f4ef229 failure    12.4  207.5  162.0  564.6 ap05br1-mac.txt
mac   53076919605 2 f4ef229 success    33.2  155.0  135.1  466.2 ap05br1-mac2.txt
mac   53083597259 1 cadceff success    32.1  157.4  120.4  438.7 ap03r1i-mac.txt
mac   53089831738 1 a7cc54c success    30.5  143.5  108.5  408.7 ap01b-pruefung-log-a7cc54c-mac.txt
win   52954311750 1 32d96f0 success    26.6  131.3  125.6  408.2 win-1.txt
win   52970779256 1 1167f73 success    20.1   81.8   93.6  265.1 win-2.txt
win   52975890473 1 38548e7 success    20.4   82.7   80.3  264.6 win-3.txt
win   52980739665 1 95b720b success    20.8   80.5   87.3  269.3 win-4.txt
win   52991451355 1 5a13696 success    23.9   95.4  103.7  322.2 win-5.txt
win   53020220043 1 3a2db04 success    26.4  106.6  102.7  324.7 ap02-win.txt
win   53033555759 1 1ebdf08 success    28.6  108.1  113.4  360.4 ap01b-pruefung-log-1ebdf08-win.txt
win   53037357708 1 5193d26 success    27.2      -      -      - -
win   53049738689 1 a665d78 success    27.8   98.5  107.5  370.7 ap02r2-windows.txt
win   53066165379 1 4f58e89 success    31.7  131.1  139.4  480.3 ap05b-win.txt
win   53075046670 1 38551a4 failure    33.1  150.3  144.7  490.0 ap03-win.txt
win   53076919605 1 f4ef229 success    28.4   99.3  128.5  370.8 ap05br1-win.txt
win   53083597259 1 cadceff success    27.0   99.8   99.9  332.6 ap03r1i-win.txt
win   53089831738 1 a7cc54c success    32.4  135.7  158.7  493.0 ap01b-pruefung-log-a7cc54c-win.txt
linux 52954311750 1 32d96f0 success    18.9   81.9   65.7  219.4 linux-1.txt
linux 52970779256 1 1167f73 success    19.1   86.9   67.0  229.7 r1-ubuntu.txt
linux 52975890473 1 38548e7 success    23.2  117.6   91.6  314.9 r2-ubuntu.txt
linux 52980739665 1 95b720b success    20.1   91.0   72.1  245.4 linux-4.txt
linux 52991451355 1 5a13696 success    18.9   81.1   65.7  222.7 linux-5.txt
linux 53020220043 1 3a2db04 success    21.1   82.6   67.1  224.1 ap02-linux.txt
linux 53033555759 1 1ebdf08 success    22.0   81.4   63.2  221.1 ap01b-pruefung-log-1ebdf08-linux.txt
linux 53037357708 1 5193d26 success    22.0      -      -      - -
linux 53049738689 1 a665d78 failure    24.6   98.2   77.7  265.6 ap02r2-linux.txt
linux 53049738689 2 a665d78 success    24.9  111.5   80.8  286.5 ap02r2-linux2.txt
linux 53066165379 1 4f58e89 success    23.6   92.1   75.1  255.5 ap05b-linux.txt
linux 53075046670 1 38551a4 success    22.3   82.0   61.2  213.4 ap03-linux.txt
linux 53076919605 1 f4ef229 success    22.1   81.4   63.5  224.5 ap05br1-linux.txt
linux 53083597259 1 cadceff success    22.8   92.5   64.1  239.9 ap03r1i-linux.txt
linux 53089831738 1 a7cc54c success    27.7  124.4   95.6  352.3 ap01b-pruefung-log-a7cc54c-linux.txt
```
