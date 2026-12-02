# Mailkette vom AVS bis zur Lehrperson

Abgestimmt am 2.12.2026 in einem Durchgang durch alle Mails, danach Feedback-Runde mit den Mails im eigenen Outlook (ebenfalls 2.12.). Die Texte selbst stehen im Code (Fundstellen unten);
diese Datei hält fest, **wer was wann bekommt und nach welchen Regeln** die Texte geschrieben sind.
Wer einen Mailtext ändert, prüft ihn gegen diese Regeln.

## Regeln

- **Ein Name:** «Digitale Kompetenzen von Lehrpersonen». Nicht «ICT-Kompetenzen» (klingt nach Anwendungsskills;
  DigCompEdu meint mehr). Jede Betreffzeile beginnt mit «Digitale Kompetenzen von Lehrpersonen: …» (`UI.betreff`).
- **Titel der Vorgabe:** «Digitale Kompetenzen von Lehrpersonen 2026/27» (vorher «Erhebung ICT-Kompetenzen
  Lehrpersonen Schwyz», Migration `2026-12-02-titel-digitale-kompetenzen`).
- **Anrede:** Nur das AVS schreibt in Sie-Form («Guten Tag [Name]», «Freundliche Grüsse»). Ab Rektorat/Hauptschulleitung
  per du («Hallo [Vorname]», «Liebe Grüsse»). Vorname = erstes Wort des Namensfelds; ohne Namen nur «Hallo».
  Lehrpersonen als Gruppe: «Liebe Lehrpersonen», ihr. Die Oberfläche selbst bleibt in Sie-Form.
- **Links am Zeilenende:** «Zugang einrichten (gilt bis …, nur einmal): [Link]». Steht ein Link mitten in der Zeile,
  setzt Outlook danach einen grossen Abstand (im Feedback beobachtet).
- **Leerzeile vor jeder Aufzählung.** Zeilen innerhalb eines Blocks sind einfache Zeilenumbrüche; wer in Outlook
  nachbearbeitet, nimmt Shift+Enter, sonst entsteht ein Absatz mit Abstand.
- **Ganze Sätze statt Stichworte**, wo die Mail von einer Person kommt (Erinnerung). Listen nur für Aufgaben und Schritte.
- **Kontakt des AVS:** schuleundunterricht.avs@sz.ch (`UI.AVS_MAIL`), auch in Seitenfuss, Impressum, Hilfe,
  Offline-Version und Kurzanleitung. Telefonnummer unverändert.
- **Fragen:** Mails des AVS nennen die AVS-Adresse. Mails ab Rektorat «Bei Fragen melde dich bei mir» (Mail 2
  zusätzlich die AVS-Adresse). Mail 4 an die Lehrpersonen «meldet euch bei mir», im Weiterleitungsteil von Mail 3
  «bei eurer Schulleitung», dort ohne Unterschrift (die Schulleitung unterschreibt beim Weiterleiten).
- **Kein MAG in den Mails** (Entscheid 2.12.): Die Regel dazu ist offen und gehört mit Begründung ins Infoschreiben,
  ins Webinar und in die Hilfe.
- **Knöpfe** heissen in den Mails genau wie im Tool: «Selbsteinschätzung starten», «Weiter mit Code», «Jetzt einrichten».
- **Vorgabe oder eigene Erhebung:** Bei der Vorgabe «kantonale Erhebung «Digitale Kompetenzen von Lehrpersonen»».
  Bei eigenen Erhebungen «führt die Erhebung «[Titel]» durch» und ausdrücklich: eigene Erhebung, nicht die kantonale
  Erhebung des AVS, Ergebnisse nur beim Schulträger.
- **Einladungslink und Teilnahmelink** nie in derselben Mail (Grundsatz vom 5.10.2026).
- **Eine Mail pro Person und Schritt:** Eine eingeladene Schulleitung erhält nur die Einladung; darin steht der
  Auftrag gleich mit. Keine Querverweise zwischen Mails.
- **Hintergrund** liefert das Infoschreiben des AVS (mit freiwilligem Webinar) an Rektorate und Hauptschulleitungen.
  Schulleitungen erhalten es nicht direkt, darum hat die Einladung an sie einen Satz zur Erhebung.

## Wer bekommt was

| # | Von → An | Wann | Fundstelle |
|---|---|---|---|
| 1 | AVS → Rektorat/Hauptschulleitung (Sie) | Start, nach dem Infoschreiben | `UI.inviteMail` (Zweig Rektorat), AVS-Import `admin.js`; Serienbrief-CSV enthält Betreff und Text |
| 2 | Rektorat/HSL → Schulleitung (du) | Ende Assistent bzw. «Schulen und Zugänge» | `UI.inviteMail` (Zweig Schulleitung). Mit laufender Erhebung: Auftrag und Zieldatum; sonst nur Zugang |
| 3 | Rektorat/HSL → Schulleitung ohne Zugang (du) | nach dem Eröffnen | `leaderMail` in `leitung.js`: kurze Notiz plus Mail 4 zum Weiterleiten (mit deren Betreff) |
| 3a | Rektorat/HSL → Schulleitung mit Zugang (du) | neue Erhebung, Schulleitung schon angemeldet | `leaderMail`: Aufgaben wie Mail 2 (anmelden, Mail an die Lehrpersonen, Erinnerung) |
| 4 | Schulleitung oder Rektorat/HSL → Lehrpersonen | nach dem Eröffnen | `mailText` in `leitung.js`; Betreff mit Zieldatum |
| 5 | Lehrperson → sich selbst | nach dem Start | `codeCardText` in `teilnahme.js`: wofür der Code dient, Weg über `/mein-profil`, was bei Verlust passiert; gleicher Text in «Code als Datei speichern» |
| 6 | Link für ein neues Passwort | nur auf Nachfrage | `UI.inviteMail` mit `reset`: «angefordert», Sie vom AVS, du vom Rektorat/HSL |
| 7 | Schulleitung oder Rektorat/HSL → Lehrpersonen | einige Tage vor dem Zieldatum | `reminderText` in `leitung.js`; Menüpunkt nur mit Zieldatum |

Ist eine Schulleitung eingeladen, hat den Zugang aber noch nicht eingerichtet, zeigt «E-Mail an die Schulleitung»
zuerst einen Hinweis (die Einladung enthält den Auftrag in der Regel schon) und erst auf Wunsch Mail 3.

Weitere Zweige von `UI.inviteMail`: Rektorat/HSL → weitere Person für den ganzen Schulträger (Co-Rektorat,
Stellvertretung, Schulverwaltung; nennt die Rechte), AVS → Schulleitung (nur auf Anfrage, «Auf Wunsch Ihres
Schulträgers»), AVS → AVS-Konto (Stellvertretung im AVS).
Die SMTP-Vorlage in `api/router.js` (`mailInvite`, nicht eingerichtet) folgt denselben Regeln in vereinfachter Form.

## Kantonales Zeitfenster

Unter «Vorgabe AVS» → «Zeitfenster»: «Rektorate richten ein bis» und «Lehrpersonen füllen aus bis»
(`rounds.setup_by`, `rounds.due_by`). Beide stehen in Mail 1; ohne Datum steht dort sichtbar «[Datum]».
«Ausfüllen bis» ist zugleich der Vorschlag für das Zieldatum im Assistenten.

## Offen

- **Rechte der Schulverwaltung:** Eine weitere Person des Schulträgers sieht alle Auswertungen. Für Co-Rektorat richtig,
  für die Schulverwaltung offen. Eine eigene Rolle mit weniger Rechten wäre eine grössere Änderung.
- **Warnung auf der Einladungsseite**, wenn im Browser schon jemand angemeldet ist (sonst wird die Anmeldung beim
  Einlösen ohne Hinweis ersetzt; beim Testen passiert).

- **Länge der mailto-Links:** Mail 3 ergibt mit Weiterleitungsteil rund 2500 Zeichen. Manche Mailprogramme
  (ältere Outlook-Versionen unter Windows) kürzen sehr lange mailto-Links. Vor dem Start mit dem Outlook des Kantons
  prüfen; Ausweichweg ist «Text kopieren».
- **Gültigkeit der Einladung (30 Tage) und Zeitfenster:** Verschickt das AVS die Einladungen früher als 30 Tage vor
  «Einrichten bis», laufen sie vorher ab. Dann «Erneut senden» oder Versand zeitlich abstimmen.
