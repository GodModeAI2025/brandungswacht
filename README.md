# Brandungswacht

[**Spielen**](https://godmodeai2025.github.io/brandungswacht/)

[**Spielszene als GIF** · 3,0 s](bilder/spiel.gif) · [Vorher und nachher](PROMPT.md#bildvergleich) · [Steuerung](PROMPT.md#bedienung) · [Architektur](docs/ARCHITEKTUR.md)

Auf der Bohrplattform brennt noch das Arbeitslicht. Im ersten Blitz reckt sich der Leuchtturm aus dem Wasser. Schieß seine sechs Fenster ein, bevor er das Deck zerlegt.

## Start und Steuerung

„An Deck“ anklicken oder die Eingabetaste drücken. Für das Spiel genügen die Datei `index.html` und ein Browser mit WebGL 2. Three.js 0.180.0 ist eingebettet. Alleine kannst du auch ohne Netz spielen. Modelle, Texturen und Ton entstehen im Browser.

- WASD zum Gehen. Halte die Umschalttaste zum Rennen. Bewegung mit den Pfeiltasten verschiebt das Visier.
- Ziele mit der Maus und klicke für eine Leuchtkugel. J oder die Leertaste feuern ebenfalls. Q hilft beim Anvisieren. Jedes Fenster hält fünf Treffer aus.
- Renne vor der vollen Minute zu einem gelb gestreiften Griff. Steht dort „Bereit“, halte E gedrückt, bis die Welle durch ist. Solange du dich festhältst, kannst du nicht feuern.
- Am Handy bewegst du dich links und zielst rechts. Ziehe weit nach außen, um zu sprinten. „Halt“ sichert dich an einem Griff.
- Im Einzelspiel mit P oder Escape pausieren oder weiterspielen.
- Der Lautsprecher schaltet den Ton um.

## Online zu zweit

Zwei Leuchtpistolen schützen dieselbe Plattform. Beide haben einen eigenen Standort und müssen sich zur vollen Minute selbst festhalten. Wer über Bord geht, kann der anderen Person weiter zusehen.

1. Auf der Startseite „Online zu zweit“ wählen. „Raum erstellen“ anklicken und den Link an eine Person schicken. Den Tab geöffnet lassen.
2. Link auf dem zweiten Gerät öffnen und „Beitreten“ wählen. Sobald beide da sind, startet die erste Person die Runde.
3. Die Online-Anzeige öffnet die gemeinsame Pause. Nach einer kurzen Unterbrechung auf „Fortsetzen“ drücken. Für eine Revanche stimmen beide zu.

Die Leitung berechnet den gemeinsamen Spielstand. Die zweite Seite übermittelt ihre Eingaben. Das Spiel prüft Form, Werte und Rundenkennung der empfangenen Nachrichten. Die Reaktionszeit auf dem zweiten Gerät hängt von der Verbindung ab.

Den Link privat behandeln. Er öffnet den freien Platz. Für den Verbindungsaufbau werden PeerJS Cloud und Google STUN verwendet. Beim direkten Spielen kann die andere Person deine IP-Adresse sehen. Bei gesperrten Verbindungen hilft gegebenenfalls ein eigener TURN-Server. Einstellungen dafür bleiben im Tab. Wird der Tab mit dem Spielstand geschlossen, ist die Runde beendet. [Technik und Datenschutz](docs/ARCHITEKTUR.md)

Die Einstellung für den Ton bleibt lokal im Browser.

## Bildvergleich

Im Blitz steht der Turm auf, hebt die steinerne Faust und schwenkt sein Licht über das Deck. Zwei Aufnahmen halten die Bewegung fest. Beide Aufnahmen zeigen denselben Spielschritt 104 bei gleicher Eingabe und 1152 × 648 Pixeln.

| Vorher | Nachher |
| --- | --- |
| [![Erste Fassung](bilder/vorher.jpg)](bilder/vorher.jpg) | [![Geprüfte Fassung](bilder/nachher.jpg)](bilder/nachher.jpg) |

### Erster Durchgang

1. Auf dem nassen Boden fehlten die Spiegelungen. Ein Bauteil direkt unter dem Boden versperrte der zweiten Kamera die Sicht.
2. Der Himmel war violett und der Horizont zu hell. Ein kühles Blau trennt die Ferne von den Arbeitslampen.
3. Der Turm war glatt. Der innere Kegel überdeckte den größten Teil der einzelnen Steinlagen.
4. Der Blitz wusch die Fenster und das Eisen weiß. Die geringere Helligkeit erhält die warmen Farbtöne.
5. Beim ersten Blitz ragte die Faust über den Bildrand. Eine weitere Sicht und der steilere Bogen des Arms halten sie im Bild.

### Drei weitere Durchgänge

**Runde 1**

- Die Welle hatte regelmäßige schwarze Flecken. Zwei bewegte Rauschmuster zeichnen die Gischt.
- Die linke Hand verschwand hinter dem Rohr. Das Werkzeug sitzt weiter vorn, beide Hände liegen am Griff und unter dem Lauf.
- Der Lichtkegel endete in einer scharfen Linie. Sein Rand verblasst mit Winkel und Entfernung.

**Runde 2**

- Beim Festhalten griff die Hand ins Leere. Jetzt umfasst sie die gelbe Stange.
- Die Handgelenke sahen aus wie Rohre. Versetzte Steinstücke durchbrechen den Umfang.
- Nach einem Schlag wirkte das Deck unversehrt. Helle Bruchlinien bleiben an den Einschlagstellen zurück.

**Runde 3**

- Die Bruchlinien glichen aufliegenden Kabeln. Dünnere Risse liegen enger an der Fläche.
- Hinter der Plattform fehlte ein Maßstab. Positionslichter und Gerüste erscheinen im Dunst.
- Am hinteren Ende der Leuchtpistole war eine schwarze Scheibe. Verschluss und geriffelter Einsatz fassen sie ein.

## Prüfung und Grenzen

Der Test läuft und sprintet, zielt, übersteht die erste Welle und schießt alle sechs Fenster ein. Ein zweiter Lauf trifft mit der Maus ohne Hilfe, bleibt ungesichert und endet genau in Schritt 3600. Ein dritter übersteht zwei Wellen und verliert durch die Schläge auf die Plattform. Für die erste Sichtung, die drei Verbesserungsrunden und die Schlusskontrolle entstanden je zwölf Bilder in Chrome, davon jeweils mindestens zwei im beschriebenen Moment. Die Bildfolge lässt sich mit Node.js, Playwright und installiertem Google Chrome erneut erzeugen. Der Test steuert den Animationstakt und verwendet die Eingaben des Spiels.

```sh
npm ci --ignore-scripts
node test.cjs brandungswacht-bilder
```

Bei normalem Browser-Takt ergab die kurze Messung in Chrome auf einem Mac mit M5 Max 60 Bilder pro Sekunde bei 1440 × 810 Renderpixeln. 95 Prozent der Zeitabstände lagen bei höchstens 16,7 ms. Die Leistung auf anderen Geräten kann abweichen. Schmale Bildschirme und Touch wurden in Chrome emuliert. Eine verkleinerte zweite Ansicht spiegelt die Lampen und den Turm im Deck. Die Wellen laufen auf dem Grafikchip.

Die Kamera bleibt dem Turm zugewandt. Der Strom aus Regen und Blitzen kann empfindliche Personen stören. Die Trefferprüfung nutzt den Zeitpunkt des Schusses, die Leuchtkugel zeigt die Flugbahn danach.

## Nachbauen und prüfen

Für die Entwicklung braucht es Node.js, npm und Google Chrome. Firefox und WebKit werden für die zusätzliche Browserprüfung über Playwright installiert.

```sh
npm ci --ignore-scripts
npm run build
npm run check
npm test
npx playwright install firefox webkit
npm run test:browser
npm run test:online
```

Die Browserprüfung startet die Datei und eine lokale Website jeweils in Chrome, Firefox und WebKit. Sie kontrolliert in Chrome zusätzlich ausgewählte Hinweise zur Barrierefreiheit mit axe-core. Die Online-Prüfung benötigt Internet. Zwei getrennte Chrome-Prozesse öffnen einen echten Raum, unterbrechen die Verbindung und prüfen Fortsetzen, Ergebnis, Revanche und Verlassen. Das ist keine Prüfung an zwei physischen Geräten in verschiedenen Netzen.

[Projektauftrag und Erkenntnisse](PROMPT.md) · [Architektur](docs/ARCHITEKTUR.md)
