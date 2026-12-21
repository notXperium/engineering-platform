# So änderst du etwas an der Anwendung

Für dich, wenn du eine neue Funktion willst, etwas anders haben möchtest oder einen Fehler gefunden hast. Du brauchst dafür keine Vorbereitung.

## In vier Schritten

1. **Neue Sitzung öffnen.** In Claude Code eine neue Cloud-Sitzung starten und das Repository `engineering-platform` auswählen, nur dieses. Einstellungen: Modell Fable 5.2, Denkstufe „high“ (hoch), Freigabe-Modus „Auto“. Der Modus Ultracode bleibt aus.
2. **Startnachricht einfügen.** Den ganzen Inhalt der Datei `PROMPT-aenderung.txt` (liegt neben dieser Anleitung) kopieren, einfügen, absenden.
3. **Warten, bis die Sitzung fragt.** Sie liest zuerst alles und sagt dir dann, dass du loslegen kannst.
4. **Sagen, was Sache ist.** In deinen eigenen Worten, so wie du es einem Kollegen sagen würdest. Zum Beispiel: „In der Tabelle der Anforderungen fehlt mir eine Spalte für den Verantwortlichen.“

## Was danach geschieht

| Die Sitzung | Du |
| --- | --- |
| sagt dir zurück, was sie verstanden hat, und wie groß die Änderung ist | sagst Ja oder berichtigst |
| zeigt dir eine Skizze, wenn sich am Bildschirm etwas ändert | sagst Ja oder sagst, was anders sein soll |
| baut und prüft | musst nichts tun |
| gibt dir eine Testversion und eine kurze Prüfliste | probierst es aus und sagst Ja |
| übernimmt die Änderung in den Hauptzweig und sagt dir, was jetzt anders ist | fertig |

## Gut zu wissen

- **Wird gerade eine Stufe gebaut,** baut die neue Sitzung nichts. Sie schreibt deinen Wunsch auf und gibt dir einen Satz, den du in die leitende Sitzung einfügst. So kommen sich zwei Sitzungen nicht in die Quere.
- **Mehrere Wünsche:** einen pro Sitzung, oder alle am Anfang nennen. Die Sitzung sagt dir, ob sie zusammen oder nacheinander gebaut werden.
- **Deine Projekte bleiben sicher.** Ändert eine neue Fassung das Dateiformat, rechnet sie alte Projekte beim Öffnen um und legt vorher eine Sicherungskopie an.
- **Die neue Fassung installierst du von Hand,** wie jede Testversion: bei GitHub herunterladen und öffnen. Ob die Anwendung später selbst nach Updates sucht, entscheidest du nach der ersten Baustufe.
- **Bleibt die Sitzung stehen,** schreib: „Mach dort weiter, wo du aufgehört hast. Lies zuerst docs/STATUS.md.“
