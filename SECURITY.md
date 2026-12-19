# Sicherheit

## Was öffentlich ist (und warum das in Ordnung ist)

In `config.js` stehen die Adresse des Supabase-Projekts und der **Publishable key**. Beides ist dafür gemacht, im Frontend zu stehen. Geschützt wird die Datenbank nicht durch Geheimhaltung des Schlüssels, sondern durch Row Level Security (RLS).

## Was nie im Repository steht

* Secret key
* service_role key
* Datenbank-Passwort

Wer so etwas im Repository findet, soll es bitte sofort melden.

## Wie die Datenbank geschützt ist

* RLS ist auf allen fünf Tabellen eingeschaltet (`profiles`, `subscriptions`, `classes`, `seating_plans`, `seating_history`).
* Gäste (nicht angemeldet) haben auf keine Tabelle Rechte.
* Angemeldete Nutzer sehen und ändern nur ihre eigenen Zeilen.
* Der Tarif (`subscriptions`) ist für Nutzer nur lesbar.
* Die Tabellen für Klassen und Pläne werden von der Seite aktuell nicht benutzt. Klassen und Pläne bleiben im Browser.

Die genauen Regeln stehen in `supabase/migrations/001_grundstruktur.sql`.

## Fremde Software

Die Bibliotheken für PDF und Anmeldung liegen als feste Versionen im Repository (siehe `THIRD_PARTY.md`). Beim Aufruf wird nichts von fremden Servern nachgeladen.

## Sicherheitslücke gefunden?

Bitte schreib eine E-Mail an Neuland.lap@proton.me. Beschreib kurz, was du gefunden hast und wie man es nachstellen kann. Bitte probier keine Angriffe auf echte Konten anderer Leute aus.
