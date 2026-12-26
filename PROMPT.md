# Projektauftrag für Brandungswacht

## Spielidee und Umsetzung

13. The lighthouse that fights back

Build me a 3D browser game on an oil platform in a storm, where a lighthouse comes alive.
What I do: I walk, run and shoot in first person. I see my wet gloves and my tool that shoots burning flares.
The moment: lightning. The lighthouse in the sea in front of me stands up, lifts an arm of stone, and its light turns to me.
The enemy: as big as a house, stone and rusty iron, windows that glow like eyes, water runs down its body. It hits the platform with its arms. The glowing windows are its weak points.
The world: night, a black sea with huge waves, rain from the side, a wet steel floor that shows all the lights, orange work lamps.
The waves: every minute one comes over the platform and I must hold on to something.
The goal: break all windows before the platform breaks.

How to build it:
- Make one page, index.html, in this folder. Use three.js from a CDN. Build every model, picture and sound in code. Nothing to download, nothing to pay for.
- Light comes first, and it fits the weather and the time of day: soft shadows, a real sky that also lights the world, fog that gets thicker far away, film colours and a little glow.
- Nothing may look like clean plastic. Every surface gets small bumps, dirt and a change of colour. No boxes and balls as bodies: round shapes that grow into each other, with joints that move.
- The camera follows softly, gets wider with speed and shakes for a moment on a hit.
- Sound from code: the thing we ride or hold, the wind, every hit.
- It starts with one click and shows the keys for a few seconds. It works with a keyboard and a mouse, and with a finger on a phone.
- 60 pictures a second on a normal laptop. Draw grass, trees and stones as instances, and lower the resolution if it gets slow.
- Now play it yourself. Open it in a hidden Chrome window, press the keys, take 12 screenshots from start to end, two of them exactly in the moment I described, and look at them. Name the three ugliest things and fix them. Do this three times.
- At the end tell me how to start the game and what is still weak.

## Ergänzender Grafikauftrag

17. Make my game look good

Make my browser game look much better. The game is in this folder.
What must stay: how it plays, the keys, the speed, the levels and all rules. Do not make the world bigger and do not add new modes.
First look: start the game, play it and take 12 screenshots. Write down the five things that make it look cheap, the worst first.
Then fix them in this order: light and shadows, the sky and the air far away, the surfaces, the colours of the picture, the camera. Small things like grass, dust and sparks come last.
Show me one picture from before and one from after, from the same place in the game.
If something would make the game slower than 60 pictures a second on a normal laptop, leave it out and tell me.

## Ergänzungen zum Einzelspiel

Veröffentliche das Spiel in einem eigenen öffentlichen Git-Repository mit GitHub Pages. Die gesamte Anwendung öffnet sich direkt als `index.html`. Behalte beim Verbessern der Grafik die ursprünglichen Regeln und Eingaben bei. Ergänze ausdrücklich den Online-Modus für zwei getrennte Geräte per Einladungslink.

Zwei Leuchtpistolen schützen dieselbe Plattform. Beide haben einen eigenen Standort und müssen sich zur vollen Minute selbst festhalten. Wer über Bord geht, kann der anderen Person weiter zusehen.

Prüfe vor eigener Physik, Gelände, Navigation oder Effekten geeignete Bibliotheken. Bewerte Jolt Physics, Godot, Terrain3D, Godot Voxel, Recast Navigation und Effekseer nach der konkreten Aufgabe und der Browserplattform. Nutze eine festgelegte Three.js-Fassung vom CDN und bette sie beim Bau mit der Lizenz ein. Die Entscheidung und ihre Kosten stehen im [Bauplan](docs/ARCHITEKTUR.md).

## Erkenntnisse aus den Proben

Three.js prüft über Raycaster und sechs Kugeln an den bewegten Fensterrahmen, ob das Visier ein Fenster trifft. Platz eins rechnet auch für die Sichtbreite des Gastes. So zählt ein Treffer nur einmal. Die Beleuchtung auf dem Deck stammt aus einer zweiten, gespiegelten Kamerasicht ohne Hände und Wasserfläche.

- Auf dem nassen Boden fehlten die Spiegelungen. Ein Bauteil direkt unter dem Boden versperrte der zweiten Kamera die Sicht.
- Der Himmel war violett und der Horizont zu hell. Ein kühles Blau trennt die Ferne von den Arbeitslampen.
- Der Turm war glatt. Der innere Kegel überdeckte den größten Teil der einzelnen Steinlagen.
- Der Blitz wusch die Fenster und das Eisen weiß. Die geringere Helligkeit erhält die warmen Farbtöne.
- Beim ersten Blitz ragte die Faust über den Bildrand. Eine weitere Sicht und der steilere Bogen des Arms halten sie im Bild.

**Sichtung 1**

- Die Welle hatte regelmäßige schwarze Flecken. Zwei bewegte Rauschmuster zeichnen die Gischt.
- Die linke Hand verschwand hinter dem Rohr. Das Werkzeug sitzt weiter vorn, beide Hände liegen am Griff und unter dem Lauf.
- Der Lichtkegel endete in einer scharfen Linie. Sein Rand verblasst mit Winkel und Entfernung.

**Sichtung 2**

- Beim Festhalten griff die Hand ins Leere. Jetzt umfasst sie die gelbe Stange.
- Die Handgelenke sahen aus wie Rohre. Versetzte Steinstücke durchbrechen den Umfang.
- Nach einem Schlag wirkte das Deck unversehrt. Helle Bruchlinien bleiben an den Einschlagstellen zurück.

**Sichtung 3**

- Die Bruchlinien glichen aufliegenden Kabeln. Dünnere Risse liegen enger an der Fläche.
- Hinter der Plattform fehlte ein Maßstab. Positionslichter und Gerüste erscheinen im Dunst.
- Am hinteren Ende der Leuchtpistole war eine schwarze Scheibe. Verschluss und geriffelter Einsatz fassen sie ein.

## Erneute Abnahme

Der Test läuft und sprintet, zielt, übersteht die erste Welle und schießt alle sechs Fenster ein. Ein zweiter Lauf trifft mit der Maus ohne Hilfe, bleibt ungesichert und endet genau in Schritt 3600. Ein dritter übersteht zwei Wellen und verliert durch die Schläge auf die Plattform. Im Blitz steht der Turm auf, hebt die steinerne Faust und schwenkt sein Licht über das Deck. Zwei Aufnahmen halten die Bewegung fest. Prüfe den Vergleich bei identischer Eingabefolge. Miss die Bildrate mit laufender Uhr. Prüfe Start und Steuerung bei 320 Pixeln Breite, Hoch- und Querformat. Spiele zu zweit bis zur Wertung, trenne den Datenkanal und prüfe Wiederaufnahme und Revanche. Protokolliere, was wirklich auf Geräten und was in Browserprozessen geprüft wurde.

Die Kamera bleibt dem Turm zugewandt. Der Strom aus Regen und Blitzen kann empfindliche Personen stören. Die Trefferprüfung nutzt den Zeitpunkt des Schusses, die Leuchtkugel zeigt die Flugbahn danach.

## Grafik und Steuerung · 26. Dezember 2026

Bringe vom Deck aus alle sechs Fenster des Leuchtturms zum Erlöschen. Überstehe die Welle am gelben Griff. Erhalte Regeln, Spielstände und vorhandene Spielarten. Nutze die bestehende Darstellung und Eingabesteuerung. Zeige die nächste Aktion vor dem Auslösen und gib nach der Eingabe eine sichtbare Rückmeldung. Bewahre das Solospiel ohne Netz und den zweiten Platz per Einladungslink.

### Bedienung

WASD – Gehen · Maus / Pfeile – Zielen · J / Klick – Feuern · Q halten – Zielhilfe · E halten – Am gelben Griff festhalten · Umschalt – Rennen

Links laufen, rechts auf ein Fenster tippen. Vor der Welle am gelben Griff „Halt“ halten.

### Was sich im Spiel gezeigt hat

Für den Griff muss die Hand frei bleiben. Der Hinweis zum Festhalten steht deshalb bei der Bewegungshilfe, der Zustand „Bereit“ auf einem dunklen Grund.

Auf den nassen Deckplatten fängt die Kante das Arbeitslicht. Ein kalter Saum hebt die bewegte Wasseroberfläche von der Plattform ab.

### Wiederholbare Prüfung

Prüfe das Querformat auch mit eingeblendeter Safari-Leiste. Bei 852 × 283 Pixeln bleiben links und rechts je 59 Pixel und unten 20 Pixel für den Geräterand frei. Kontrolliere die Bildschirme in beiden Drehrichtungen.

Drehe das Gerät nach dem Start. Prüfe, dass der Spielhinweis und im Duell die Anzeige für den zweiten Platz die Steuerung frei lassen. Zwischen dem Steuerknüppel und den drei Aktionstasten bleibt bei geringer Höhe ein eigener Platz für die Hilfe.

Beim Erwachen das Ziel erfassen, vor der Welle festhalten und danach wieder feuern. Beim Loslassen muss sich die Figur sofort bewegen lassen.

Mit eingerichteter Testumgebung laufen `npm test`, `npm run test:browser`, `npm run test:online`. Für die letzte Prüfung brauchen die beiden Browser eine Netzverbindung. Die [Architektur](docs/ARCHITEKTUR.md) nennt die verwendeten Bausteine und die Grenzen der Prüfung.

### Bildvergleich

Bild 4 von 12, Spielschritt 104 im selben Ablauf. [Spielszene als GIF ansehen](bilder/spiel.gif).

| Vorher | Nachher |
| --- | --- |
| ![Brandungswacht vor der Änderung](bilder/steuerung-vorher.jpg) | ![Brandungswacht nach der Änderung](bilder/steuerung-nachher.jpg) |
