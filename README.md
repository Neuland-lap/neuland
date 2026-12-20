# Neuland

Kleine Werkzeuge für den Alltag. Online: https://neuland-lap.github.io/neuland/

Neuland ist eine statische Webseite (HTML, CSS und JavaScript, kein Build-System) und läuft auf GitHub Pages. Man kann alles als Gast nutzen. Klassen, Namen und Pläne bleiben im Browser des Geräts.

## Werkzeuge

* **Sitzplan-Auslosung** (`sitzplan.html`): Namen eintragen, Tische verschieben und drehen, Plätze auslosen, Verlauf, PDF, Sicherung als Datei.
* **Zufallswerkzeuge** (`werkzeuge.html`): Wer ist dran?, Würfel und Münze, Glücksrad, Ämter verteilen.
* **Gruppen bilden** (`zufall.html`): Klasse aus dem Sitzplan wählen, Anwesende antippen, Gruppen auslosen, mit Regeln, Gruppennamen, Sprechern und zufälligen Animationen.

## Dateien

| Datei | Inhalt |
|---|---|
| `index.html` | Startseite mit Kacheln und Anmeldung |
| `sitzplan.html`, `app.js` | Sitzplan-Auslosung |
| `zufall.html`, `zufall.js`, `zufall.css` | Gruppen bilden |
| `werkzeuge.html`, `werkzeuge.js`, `werkzeuge.css` | Zufallswerkzeuge |
| `cloud.js`, `config.js`, `supabase.umd.js` | Konto (nur Anmeldung) |
| `start.js` | Hell/Dunkel-Schalter (Startseite und Gruppen bilden) |
| `sicherung.js` | Sichern und Laden auf der Startseite |
| `feedback.js` | Feedback-Formular auf der Startseite |
| `tour.js` | Kurzanleitung für die neuen Seiten |
| `style.css` | Aussehen für alle Seiten |
| `impressum.html`, `datenschutz.html` | Rechtliche Seiten |
| `jspdf.umd.min.js` | PDF-Bibliothek, selbst ausgeliefert |
| `supabase/migrations/001_grundstruktur.sql` | Datenbank-Befehle für Supabase |
| `THIRD_PARTY.md` | Lizenzen der zwei Bibliotheken |
| `SECURITY.md` | Sicherheit und Meldung von Lücken |

## Aktualisieren

Geänderte Dateien hochladen und die Versionsnummer (`?v=`) in den HTML-Seiten erhöhen, sonst zeigt der Browser die alte Datei aus dem Zwischenspeicher.

## Datenschutz und Sicherheit

Siehe `datenschutz.html` und `SECURITY.md`. Keine Geheimnisse im Code: Secret key, service_role key und Datenbank-Passwort gehören nie ins Repository.
