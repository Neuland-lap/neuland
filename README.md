# Neuland

Kleine Werkzeuge für den Alltag. Online: https://neuland-lap.github.io/neuland/

Neuland ist eine statische Webseite (HTML, CSS und JavaScript, kein Build-System) und läuft auf GitHub Pages. Man braucht kein Konto. Klassen, Namen und Pläne bleiben im Browser des Geräts.

## Werkzeuge

* **Sitzplan-Auslosung** (`sitzplan.html`): Namen eintragen, Tische verschieben und drehen, Plätze auslosen, Verlauf, PDF, Sicherung als Datei.
* **Zufallswerkzeuge** (`werkzeuge.html`): Wer ist dran?, Würfel und Münze, Glücksrad, Ämter verteilen.
* **Gruppen bilden** (`zufall.html`): Klasse aus dem Sitzplan wählen, Anwesende antippen, Gruppen auslosen, mit Regeln, Gruppennamen, Sprechern und zufälligen Animationen.

## Dateien

| Datei | Inhalt |
|---|---|
| `index.html` | Startseite mit Kacheln |
| `sitzplan.html`, `app.js` | Sitzplan-Auslosung |
| `zufall.html`, `zufall.js`, `zufall.css` | Gruppen bilden |
| `werkzeuge.html`, `werkzeuge.js`, `werkzeuge.css` | Zufallswerkzeuge |
| `noten.html`, `noten.js`, `exceljs.min.js` | Fragt ab und erzeugt eine Excel-Notentabelle |
| `kurzbefehle.html`, `Schulmodus.zip`, `Stiller_Schulmodus.zip` | Kurzbefehle zum Herunterladen |
| `nav.js` | Schnellwechsel zwischen den Werkzeugen |
| `klasse.js` | Namen der Klasse aus den Werkzeugen speichern |
| `wach.js` | Bildschirm bleibt an |
| `start.js` | Hell/Dunkel-Schalter (Startseite und Gruppen bilden) |
| `sicherung.js` | Sichern und Laden auf der Startseite |
| `feedback.js` | Feedback-Formular auf der Startseite |
| `tour.js` | Kurzanleitung für die neuen Seiten |
| `style.css` | Aussehen für alle Seiten |
| `impressum.html`, `datenschutz.html` | Rechtliche Seiten |
| `jspdf.umd.min.js` | PDF-Bibliothek, selbst ausgeliefert |
| `THIRD_PARTY.md` | Lizenzen der zwei Bibliotheken |
| `SECURITY.md` | Sicherheit und Meldung von Lücken |

## Aktualisieren

Geänderte Dateien hochladen und die Versionsnummer (`?v=`) in den HTML-Seiten erhöhen, sonst zeigt der Browser die alte Datei aus dem Zwischenspeicher.

## Datenschutz und Sicherheit

Siehe `datenschutz.html` und `SECURITY.md`. Keine Passwörter oder geheimen Schlüssel ins Repository legen.
