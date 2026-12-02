# Selbsteinschätzung digitale Kompetenzen SZ – offene Punkte

Stand: 2. Dezember 2026 · Repository: github.com/Matthuf/DigitaleKompetenzenLP · Testinstanz: digitale-kompetenzen-lp.vercel.app

## Stand in Kürze

**Servervariante:**
- Schulträger (Gemeinde/Bezirk) mit Schulhäusern; Rollen AVS, Rektorat/Hauptschulleitung, Schulleitung und Lehrperson.
- Zyklen statt Schulstufen, pro Schulhaus einstellbar (innerhalb der Stufe des Trägers).
- Eine vom AVS vorgegebene Erhebung: «Digitale Kompetenzen von Lehrpersonen 2026/27» (bis 2.12. «Erhebung ICT-Kompetenzen Lehrpersonen Schwyz»), mit kantonalem Zeitfenster. Eine spätere zweite Vorgabe (z. B. zwei Jahre später, zum Vergleich) ist als Option offen (siehe Entscheid 15).
- Kantonale AVS-Auswertung ohne Bezug zu Schulen, nur aus der Vorgabe, ab Teilnahmen aus drei Schulträgern.
- Zugänge per Einladung: Das AVS importiert nur die Schulträger (oberste Ebene). Schulhäuser und weitere Zugänge erfassen Rektorat bzw. Hauptschulleitung selbst.
- Auswertungen: Netz, Balken, Verteilung, Boxplot, Wer braucht was?, Voraussetzungen, Gruppenvergleiche, Bericht als PDF, Bilder, CSV.
- Eigene Fragen der Schulen; fobizz-Themenbereiche als Empfehlung.
- Betrieb über Vercel und Neon (Frankfurt), auch für die Liveversion (Entscheid 4.11.). Ob deren Datensicherung genügt, ist offen (Entscheid 17).
- Mailkette AVS → Rektorat → Schulleitung → Lehrpersonen abgestimmt (2.12.), Regeln und Fundstellen in `docs/mailkette.md`.
- Feedback-Runde zu allen Mails (2.12.): Links am Zeilenende (Outlook-Abstand), Leerzeilen vor Aufzählungen, Mail 2 mit Ziel und drei Aufgaben, Mail 3a mit Aufgaben, Mail 4 mit Datum und Fragen im Text, Mail 5 (Code) ausführlich, Erinnerung in ganzen Sätzen, eigene Erhebungen klar vom AVS abgegrenzt, neue Passwort- und Einladungstexte. AVS-Kontakt überall schuleundunterricht.avs@sz.ch.

**Mailkette (2.12.):** Alle Mails in einem Durchgang aufeinander abgestimmt (Details `docs/mailkette.md`):
- Ein Name in allen Betreffzeilen: «Digitale Kompetenzen von Lehrpersonen: …». Vorgabe umbenannt in «Digitale Kompetenzen von Lehrpersonen 2026/27» («ICT» klang nach Anwendungsskills).
- Nur das AVS schreibt in Sie-Form, ab Rektorat/Hauptschulleitung per du; Lehrpersonen «Liebe Lehrpersonen». Die Oberfläche bleibt in Sie-Form.
- Einladung an Rektorate mit Aufgabenliste und kantonalem Zeitfenster (neu unter «Vorgabe AVS»: «Einrichten bis», «Ausfüllen bis»; ohne Datum sichtbar «[Datum]»). Serienbrief-CSV mit Betreff und Text.
- Einladung an Schulleitungen enthält den Auftrag (Link verteilen, Zieldatum), darum keine zweite Mail mehr an eingeladene Schulleitungen. «E-Mail an die Schulleitung» zeigt bei offener Einladung zuerst einen Hinweis; ohne Zugang eine kurze Notiz plus die Mail an die Lehrpersonen zum Weiterleiten.
- Mail an die Lehrpersonen mit Ablauf in vier Schritten (Knöpfe wie im Tool, Code ohne Login, Weiterfahren mit Code); Datum im Betreff.
- Neu: «Erinnerung an die Lehrpersonen» im Menü «E-Mail oder QR-Code», sobald ein Zieldatum gesetzt ist; ohne Rücklaufzahl (Entscheid 2.12.).
- Assistent schlägt «Ausfüllen bis» der Vorgabe als Zieldatum vor.
- Eigene Erhebungen der Schulen: Texte sagen «führt die Erhebung «[Titel]» durch» statt «kantonale Erhebung».
- Reiter «Vorgabe AVS»: Spalte «Erfasst» durch «Zeitfenster» ersetzt.

**Sicherheitsprüfung (29.9.):** Befunde umgesetzt: kein Ersatzschlüssel mehr, Sitzungen widerrufbar, Passwort-Links 24 Stunden, Rate Limits mit Warnung, AVS-Auswertung nur pro vorgegebener Erhebung, Protokoll. Die damals eingebaute Mindestgruppe 5 ist am 30.9. wieder entfernt worden (siehe unten).

**Schulleitungsseiten (30.9.):** Überarbeitet nach UX-Durchsicht:
- eigene Fragen direkt in der Erhebungskarte
- Zieldatum («Ausfüllen bis»)
- «Erste Schritte» für neue Rektorate, mit Schulhäusern direkt erfassen
- Schulhäuser nachträglich in eine laufende Erhebung aufnehmen
- Schulleitung direkt beim Schulhaus einladen, mit Status
- E-Mail-Vorlage «an die Schulleitung»
- Beschriftung «Rektorat/Hauptschulleitung», Rolle immer sichtbar
- keine «Runde» mehr gegenüber den Schulen, stattdessen «… (Vorgabe AVS)»

**Rektoratsseiten, Erhebungen (4.10.):** Zweite UX-Durchsicht:
- «Selbsteinschätzung einrichten»: Satz «Sie selbst füllen keinen Fragebogen aus …» entfernt; Schritte nummeriert statt leerer Kreise (sahen wie Ankreuzfelder aus).
- Assistent: Neues Schulhaus-Feld erhält sofort den Fokus. Der Abschluss («Einrichtung abgeschlossen») zeigt keine Teilnahmelinks mehr, sondern verweist auf die Erhebung im Adminbereich. Die Erhebung wird weiterhin im letzten Schritt eröffnet.
- Einleitung der Seite «Erhebungen»: erster Satz sichtbar, «Das können Sie hier tun» aufklappbar (Link weitergeben, Rücklauf, Zieldatum, eigene Fragen, Schliessen).
- Erhebungskarte: Schulhäuser als Übersichtstabelle (abgeschlossen, in Bearbeitung, Rücklauf, Total); URL nicht mehr sichtbar; pro Schulhaus «Link kopieren» und Menü «E-Mail oder QR-Code» mit je einer Zeile Erklärung. Bewusst keine Tooltips (Touch, Tastatur, Screenreader).
- Eigene Fragen stehen vor den Links (mit Hinweis «vor dem Verteilen der Links», solange änderbar) und sind ausgeblendet, wenn keine vorhanden und nicht mehr änderbar.
- «Erhebung schliessen» rechts; «durch Rektorat/Hauptschulleitung» nur in der Sicht der Schulleitung; «Weitere Erhebung eröffnen · nur für einen anderen Zeitpunkt oder Zweck».
- Geprüft bei 1280 und 390 Pixel als Rektorat und Schulleitung, axe ohne Befund.

**Schulen und Zugänge (4.10.):** UX-Durchsicht und Umbau:
- Jede Person steht genau an einem Ort: Schulleitungen nur beim Schulhaus (Status, neues Passwort, Löschen, Einladung), darunter «Rektorat und Verwaltung» für die Trägerebene samt offenen Einladungen. Die Gesamttabelle «Personen mit Zugang» und der eigene Abschnitt «Offene Einladungen» entfallen.
- Liste statt Tabelle; auf dem Handy lagen die Aktionen der Tabelle ausserhalb des Bildschirms.
- Keine rote Schaltfläche, solange kein Formular offen ist: «Person einladen» und «Schulhaus hinzufügen» klappen ihr Formular auf.
- Kürzere Einführung; die Erklärung zu den Zyklen steht im Zyklen-Formular.
- Zyklen nur innerhalb der Stufe des Trägers (Primar 1–2, Sek 3, gesamt 1–3), auch serverseitig geprüft. Bei Sek-Trägern entfallen Zyklenangabe und «Zyklen ändern».
- Status der Einladung mit Ablaufdatum: «Eingeladen · gültig bis …» bzw. «Verschickt · gültig bis …» (vorher «Link erstellt»). Gilt auch im AVS-Bereich.
- Einladungs- und Passwort-Link nicht mehr gross im Kasten; aufklappbar «Link anzeigen» (Aktionen seit 5.10. siehe «Einladungen ohne Mailserver»).
- Geprüft bei 1280 und 390 Pixel als Rektorat und Schulleitung, axe ohne Befund.

**Rektoratsseiten, Feinschliff (5.10.):**
- Editor eigene Fragen: Überschrift und Einleitung stehen in einem grauen Kasten «Abschnitt im Fragebogen» (Feld «Überschrift des Abschnitts»), darunter die Liste «Fragen (n)». Vorher wirkten sie wie Felder der ersten Frage.
- Assistent Schritt 3: Felder heissen «Name Schulleitung» und «E-Mail Schulleitung».
- Menü «E-Mail oder QR-Code»: «E-Mail an die Schulleitung» steht zuerst (üblicher Ablauf beim Rektorat).
- E-Mail an die Schulleitung: Die Adresse aus einer offenen Einladung (z. B. aus dem Assistenten) steht bereits im Feld «An» und im mailto-Link, die Anrede nutzt den Namen. Der Text enthält den Teilnahmelink zum Weiterleiten, solange kein Zugang besteht.
- Beide Mail-Vorlagen: «Im E-Mail-Programm öffnen» als Hauptbutton zuerst, «Text kopieren» als schlichter Link.
- Geprüft bei 1280 und 390 Pixel, axe ohne Befund.

**Computer zuerst (10.11., Entscheid):** Kein «mobile first». Fragebogen und Adminbereich werden vor allem am PC bearbeitet. Gestaltet wird für einen normalen Computerbildschirm (Referenz 1280 Pixel, auch 1920 ansehen); 390 Pixel muss nur bedienbar bleiben. Festgehalten in `CLAUDE.md`.

**Schulleitungsansicht, Teilnahmelink (10.11.):** Nach Durchsicht von UX-Vorschlägen (ChatGPT, auf Basis von Screenshots des Rektorats). Viele Vorschläge waren bereits umgesetzt oder widersprachen Entscheiden (Schulleitung nur zum Verteilen, Mindestgruppe); übernommen:
- Knopf heisst «Teilnahmelink kopieren» (vorher «Link kopieren»), damit er klar vom Einladungslink unterschieden ist.
- Hat eine Erhebung nur ein Schulhaus (Sicht der Schulleitung, Träger mit einem Schulhaus), ist der Knopf die rote Hauptaktion; bei mehreren Schulhäusern bleibt er schlicht, sonst stünden viele rote Knöpfe untereinander.
- Kopieren wird zusätzlich über eine Live-Region angesagt («Teilnahmelink für … kopiert»), gilt für alle Kopierknöpfe. Der Knopftext allein wurde von Screenreadern nicht angesagt.
- Screenreader-Name beginnt mit dem sichtbaren Text («Teilnahmelink kopieren: Schulhaus …»); axe meldete vorher «label-content-name-mismatch».
- Geprüft als Schulleitung und Rektorat bei 1280, 1920 und 390 Pixel, kein Überlauf, axe ohne Befund.
- QR-Code: Hinweis «Der Fragebogen lässt sich am besten am Computer ausfüllen …», mit Verweis auf den persönlichen Code zum Weiterfahren am Computer.
- Behoben: In «Schulen im Vergleich» stand die Spaltenüberschrift «6» neben «5» statt über ihren Zahlen (CSS-Regel für die letzte Spalte war stärker).
- Offen: Kann eine Person mehrere Schulhäuser leiten?

**Bedienbarkeit am Computer (10.11.):** Durchsicht aller Hauptseiten bei 1280 und 1920 Pixel, umgesetzt:
- **Fragebogen kompakter:** Stufenschild einzeilig («IV Integrieren») statt zweizeilig, weniger Innenabstand. Eine Antwort ist 46 statt 74 Pixel hoch, eine ganze Frage samt Einleitung bei 1280 Pixel 573–678 statt rund 800 Pixel. Vorher passte auf einem Laptop (1366 × 768) keine Frage ganz auf den Bildschirm. Die Stufe bleibt farbig sichtbar (Entscheid 13 unverändert). Gilt auch für die Offline-Version.
- **Breitere Seiten:** Inhaltsbreite höchstens 1280 statt 1072 Pixel, Seitenrand wächst mit der Fensterbreite (24–48 Pixel). Die Diagramme bleiben gleich breit (feste Grösse, auch für «Als Bild speichern»).
- **Schulen im Vergleich:** Spaltenköpfe mit Namen der Bereiche statt nur «1» bis «6» (vorher nur als Tooltip).
- **AVS-Bereich:** Auswahllisten in Formularzeilen gleich hoch wie Textfelder; Überschriften der Zahlenspalten rechtsbündig.
- «Wer braucht was?»: Titel der Erklärung nennt alle drei Begriffe («einig», «gemischt», «gespalten»).
- Geprüft bei 1280, 1920 und 390 Pixel (Startseite, Adminbereich Schule alle Reiter, AVS-Bereich, Start und Fragebogen der Lehrpersonen): kein Überlauf, axe ohne Befund.
- Nicht angesehen: Assistent, Editor eigene Fragen, Profil der Lehrpersonen, Einladungsseite.
- Nebenbefund für das Gegenlesen der Kurzfassung: Mehrere Aussagen enthalten «Kollegium» (Begriffsregel: «Lehrpersonen»). Heute ist ein Zugang genau einem Schulhaus zugeordnet (sonst zwei Zugänge).

**Lehrpersonen (30.9.):**
- Startseite mit einem Hauptweg «Selbsteinschätzung starten»; der Code ist ein aufklappbarer Nebenweg.
- Fehlt beim Code-Notieren das Häkchen, erscheint ein roter Hinweis.
- **Fragebogen im neuen Format:** Kurzfassung der Aussagen (das Konkrete fett), eine Einleitung pro Teilbereich («Beispiele: …» bzw. «Worum es geht: …») und rechts neben jeder Aussage die farbige Stufenbox (I Einsteigen … VI Weitergeben). Gilt für die Server- und die Offline-Version; Instrumentversion SZ-2026.1-entwurf. Die Originaltexte bleiben in der Excel und in den Daten erhalten.
- Der Knopf «Meine Daten löschen» ist aus der Auswertung entfernt. Die Funktion steht neu in der Hilfe unter «Kann ich meine Daten löschen?» und erscheint dort nur, wenn die Person mit ihrem Code angemeldet ist.
- Beim Drucken des Profils erscheinen die Farben automatisch, auch ohne «Hintergrundgrafiken» im Druckdialog.

**Mindestgruppe (30.9., Entscheid):** Die Schwelle von fünf abgeschlossenen Teilnahmen ist vollständig entfernt. Auswertungen erscheinen ab der ersten abgeschlossenen Teilnahme, ebenso Filter und Gruppenvergleiche. Grundlage: Rückmeldung des Datenschutzes, dass dies aktuell nicht nötig ist. Weggefallen sind damit auch die Variablen `MIN_GROUP_SIZE` und `TESTMODUS` sowie die Regel gegen Differenzbildung zwischen Runde und einzelner Erhebung. **Einzige verbleibende Schwelle:** Freitexte bei eigenen Fragen erscheinen erst ab drei Antworten (bis 5.10.: zehn), weil sie wörtlich wiedergegeben werden (`TEXT_MIN` in `lib/customblock.js`). Rückgängig machen wäre ein kleiner Eingriff.

**Eigene Fragen ohne Obergrenze (4.10., Entscheid):** Die frühere Grenze von 15 Fragen war eine unbegründete Setzung und ist entfernt. Rektorate legen den Umfang selbst fest. Server, Editor, Einleitung, Hilfe, README und Handout (inkl. PDF) sind nachgeführt.

**Vollständige kantonale Gesamtdaten (4.10., Entscheide):**
- **Vorgabe zuerst, strenge Variante:** Eine eigene, zusätzliche Erhebung ist für ein Schulhaus erst möglich, wenn es an der aktuellen Vorgabe teilgenommen hat **und** diese Erhebung abgeschlossen ist. So fehlt keine Schule in den Gesamtdaten, und Vorgabe und eigene Erhebung laufen nicht gleichzeitig. Server prüft beim Eröffnen und beim Aufnehmen eines Schulhauses; das Formular nennt den Grund pro Schulhaus. Aktuelle Vorgabe = neueste wählbare, sonst neueste.
- **Keine Vermischung:** Die kantonale Auswertung nimmt nur Erhebungen der Vorgabe, nie eigene Erhebungen (war schon so, jetzt mit Test abgesichert).
- **Schwelle drei Schulträger:** Kantonswerte erst ab Teilnahmen aus drei Trägern; Zyklusfilter und Vergleiche nur, wenn jede Gruppe aus drei Trägern stammt (sonst wäre z. B. «Zyklus 3» der Wert eines einzelnen Bezirks). Gilt nur für die AVS-Sicht, nicht für Schulen.
- **Vollständigkeit für das AVS:** Reiter «Vorgabe AVS» zeigt «X von Y Schulträgern dabei», davon mit Teilnahmen, Schulhäuser, abgeschlossene Teilnahmen. Teilnahme- und Erhebungszahlen pro Träger im AVS-Bereich entfernt.
- **Bezeichnung** «Erhebung ICT-Kompetenzen Lehrpersonen Schwyz» (mit Bindestrich), bestehende Vorgabe wird beim Deployment umbenannt. Seit 2.12. «Digitale Kompetenzen von Lehrpersonen 2026/27».
- Bekannte Grenzen: «Teilgenommen» heisst technisch «Vorgabe eröffnet und abgeschlossen», echte Teilnahme lässt sich nicht erzwingen. Das Protokoll im AVS-Bereich zeigt weiterhin, welcher Träger eine Erhebung eröffnet hat. Die Vorgabe lässt sich jederzeit wieder öffnen (auch nach einer eigenen Erhebung).

**Kein eigener Mailserver (5.10., Entscheid):** Einladungen und Erhebungs-Mails verschickt das Rektorat selbst über sein E-Mail-Programm (mailto mit eingesetzten Angaben). Der eingebaute SMTP-Versand (`lib/mail.js`) bleibt unkonfiguriert und wird nicht ausgebaut.

**Einladungen ohne Mailserver (5.10., umgesetzt):**
- Behobener Fehler: Der Assistent erzeugte in Schritt 3 Einladungen, verwarf aber die Links. Ohne Mailserver kamen diese Einladungen nie an; die Schulleitung stand trotzdem als «Eingeladen» da.
- Assistent: Der Abschluss zeigt «Einladungen verschicken», eine Zeile pro Schulleitung (Name, Schulhaus, Adresse) mit «Im E-Mail-Programm öffnen» und «Link kopieren»; nach dem Öffnen «✓ geöffnet» (ob tatsächlich verschickt wurde, ist nicht feststellbar). Darunter der Hinweis auf die Teilnahmelinks bei der Erhebung.
- Schulen und Zugänge sowie AVS-Bereich: immer «Erneut senden» (vorher ohne Mailserver «Neuer Link»). Erzeugt einen neuen Link (der alte wird ungültig) und zeigt «Im E-Mail-Programm öffnen» als Hauptaktion, «Link kopieren» als Nebenweg. Bewusst kein automatisches Öffnen des E-Mail-Programms: nach einer Serveranfrage unzuverlässig, und ohne eingerichtetes Mailprogramm passiert sonst einfach nichts.
- Einladungs-Mail: Betreff «Ihr persönlicher Zugang: Selbsteinschätzung digitale Kompetenzen (Schulleitung …)», Satz «Bitte leiten Sie diese E-Mail nicht weiter …»; bei Schulleitungen Hinweis, wo nach der Anmeldung Link, Rücklauf und Auswertung stehen. Die (unbenutzte) SMTP-Vorlage auf dem Server ist gleich angepasst.
- Erhebungs-Mail an die Schulleitung, eingeladen und noch ohne Zugang: Satz mit Verweis auf die separate Einladung (mit Betreff). Gilt auch für Einladungen ohne Adresse; bei abgelaufener Einladung entfällt der Satz. Der Einladungslink steht nie in dieser Mail (ein Test sichert ab, dass er nicht in den Daten der Seite steht).
- Hilfe (neue Frage «Wie verschicke ich Einladungen?»), README, Handout (weiterhin 3 Seiten) nachgeführt.
- Geprüft bei 1280 und 390 Pixel, axe ohne Befund.
- Bekannte Grenze: Wer den Assistenten schliesst, ohne die Einladungen zu öffnen, verliert die Links. Weg zurück: «Erneut senden» unter «Schulen und Zugänge» (steht im Block).

**Schulen und Zugänge, Umbau (5.10.):** nach kritischer UX-Durchsicht:
- Übersicht oben (z. B. «4 Schulhäuser · 1 mit Zugang · 2 eingeladen, noch kein Zugang · 1 ohne Schulleitung»); Schulhäuser alphabetisch (Entscheid 5.10., kein Springen nach dem Einladen), solche mit Handlungsbedarf mit orangem Rand.
- Ein Kasten pro Schulhaus mit fettem Namen; Umbenennen, Zyklen ändern, Entfernen im Menü «Bearbeiten». «an Erhebungen beteiligt, entfernen nur über das AVS» steht nur noch dort (Entfernen ausgegraut).
- Aktionen direkt hinter dem Status statt am rechten Rand; «Erneut senden» sichtbar, Zurückziehen, Link für neues Passwort und Zugang löschen im Menü «Mehr», Rückfrage an Ort und Stelle.
- Status nach Handlungsbedarf: orange «Eingeladen · noch kein Zugang» (Gültigkeit in der Zeile darunter), rot «Einladung abgelaufen», grün «Zugang aktiv». Gilt auch im AVS-Bereich.
- Zweiter Einleitungsabsatz nur, solange noch kein Schulhaus erfasst ist; Zwischenlabel «Schulleitung» entfällt.
- «Rektorat und Verwaltung» ebenfalls im Kasten (ohne farbigen Rand), damit der Bereich nicht lose unter den Schulhäusern steht.
- Geprüft bei 1280 und 390 Pixel, axe ohne Befund.

**Eigene Stufenaussagen entfernt (5.10., Entscheid):** Bei den eigenen Fragen gibt es nur noch Zustimmungsskala, Auswahl und Freitext. Der Server lehnt neue Fragen dieser Form ab (Test). Bestehende Fragen dieser Form bleiben anzeig- und auswertbar; vor dem Pilot wird die Testdatenbank ohnehin geleert, danach liesse sich der Code dafür ganz entfernen.

**Eigene Fragen sichtbarer (5.10.):** Beim Testen übersehen. Solange keine eigenen Fragen erfasst und sie noch änderbar sind, steht in der Erhebungskarte ein Kasten mit rotem Rand: «Eigene Fragen (freiwillig) · Nur möglich, bevor die erste Lehrperson abschliesst, also am besten vor dem Verteilen der Links» und «Eigene Fragen hinzufügen». Danach wieder die ruhige Zeile. Im Pilot beobachten, ob der Bereich gefunden wird.

**Kurzanleitung für Rektorate (5.10.):** auf den aktuellen Stand gebracht (Einladungen über das eigene E-Mail-Programm, eigene Fragen vor dem Verteilen der Links, «Erneut senden», Bericht (PDF), Freitexte ab drei; Überschrift «In zwei Schritten»). Weiterhin drei Seiten. Neu öffentlich unter `/kurzanleitung-rektorate.pdf` und in der Einladung an Rektorate verlinkt (mailto kann keine Anhänge). Für den Serienbrief des AVS den Link in den Mailtext aufnehmen. Nach jeder Änderung `python3 docs/build_handout.py`, das aktualisiert beide Dateien.

Insgesamt 153 automatisierte Tests.

**Offline-Version:** nur noch persönliche Selbsteinschätzung (Profil, Drucken/PDF, Datei für den eigenen Gebrauch). Keine Schulauswertung und keine eigenen Fragen mehr.

**Briefing:** Das Word-Briefing für die externe Fachperson ist nachgeführt (Fassung 3). Die Änderungen ab dem 29.9. sind darin noch nicht enthalten.

**Itemtexte:** Die Excel `data/items_master.xlsx` im Repository ist die Datei mit Kurzfassung und Einleitungen (plus Blätter «Weiterbildung» und «Themen fobizz»). Textänderungen im Kapitelreiter, Spalte E vornehmen (Fettdruck wird übernommen); Spalte F enthält die Fassung Zyklus 1 (leere Zelle = wie Spalte E, wird eingelesen), danach `python3 data/excel_to_json.py` und `python3 build.py`, oder die Excel Claude geben.

---

## 1 Entscheide im AVS / Team

| # | Frage | Hinweis |
|---|---|---|
| 2 | **Betriebsverantwortung:** Wer übernimmt Updates, Sicherheit und Backups? | Mit dem Entscheid für Vercel/Neon (4.11.) ist die Plattform geklärt, nicht aber, wer sie im AVS betreut (Konten, Abrechnung, Updates, Sicherheitsmeldungen, Stellvertretung). Ein «kleines PHP-Script» (Idee aus der Teammail) unterschätzt den Umfang. |
| 3 | **Datenschutz:** Die kantonale Datenschutzstelle früh einbeziehen. | Daten sind pseudonym, nicht anonym (Kontextangaben, Code verknüpft Erhebungen). Die kantonale Auswertung braucht eine klare Information an die Lehrpersonen. |
| 4 | **Freitext** bei eigenen Fragen behalten oder streichen? Schwelle 3 bestätigen? | In Abklärung mit dem Datenschutz. Heute: möglich, erscheint nur bei der Schule und **seit 5.10. ab drei Antworten** (vorher zehn; `TEXT_MIN`). Risiko: In kleinen Schulhäusern lassen sich drei wörtliche Antworten eher einer Person zuordnen (Schreibstil, Inhalt). Streichen oder Ändern wäre ein kleiner Eingriff. |
| 5 | **Aufbewahrung und Löschung:** Wie lange bleiben Erhebungen, Protokoll und Zähler gespeichert? Wer löscht? | In Abklärung mit dem Datenschutz. Danach automatische Löschung einbauen. |
| 6 | **Ansprache** Du oder Sie? | Der Webguide verlangt «Sie». Die Texte sind heute teils neutral formuliert. |
| 7 | **Lizenz der Itemtexte** (DigCompEdu Bavaria / ALP Dillingen) klären | Gilt auch für die Kurzfassung, weil sie auf den Originaltexten aufbaut. |
| 8 | **Vorgegebene Erhebung:** Zeitraum, Pilotschulen? Kommunikation an Rektorate? | Titel «Digitale Kompetenzen von Lehrpersonen 2026/27» (2.12., vorher «Erhebung ICT-Kompetenzen Lehrpersonen Schwyz»). Zeitraum: Der Kanton gibt ein Zeitfenster vor, noch nicht definiert; einzutragen unter «Vorgabe AVS» → «Zeitfenster». Kommunikation: Infoschreiben des AVS an Rektorate und Hauptschulleitungen plus freiwilliges Webinar, danach die Einladung aus dem Tool (2.12.). Im Admin unter «Vorgabe AVS» erfassen bzw. umbenennen. Kommunikation: Eigene Erhebungen erst nach Abschluss der Vorgabe. |
| 15 | **Zweite Vorgabe später** (z. B. zwei Jahre später, zum Vergleich)? | Technisch schon möglich, Daten bleiben pro Vorgabe getrennt. Vorher nötig: Zustand «Vorgabe abgeschlossen» (schliesst alle zugehörigen Erhebungen, kein Wiederöffnen), sonst ändern sich die Daten der ersten Vorgabe weiter; Vergleichsansicht zweier Vorgaben im AVS-Bereich; Items müssen gleich bleiben (`instrument_version`). |
| 16 | **Schwelle drei Schulträger** mit dem Datenschutz bestätigen | Umgesetzt 4.10. (`MIN_TRAEGER` in `api/router.js`). Betrifft nur die kantonale AVS-Sicht; Personen-Mindestgruppe bleibt entfallen. |
| 17 | **Datensicherung:** Genügt, was Vercel und Neon mitbringen? Sonst Speicherort, Aufbewahrung, tragbarer Datenverlust und Verantwortliche festlegen (5.10., Fragestellung präzisiert 4.11.) | **Zuerst abklären:** Welche Sicherung bietet Neon im gewählten Tarif (History Window, Snapshots, Dauer, Wiederherstellung durch uns selbst)? Vercel speichert keine Daten der Anwendung, nur Code und Umgebungsvariablen. Einschätzung: Das «History Window» von Neon (je nach Tarif 6 Stunden bis max. 30 Tage) liegt beim selben Anbieter und im selben Konto; es schützt vor Fehlern und versehentlichem Löschen, nicht vor Kontoverlust, Kündigung oder einem Ausfall beim Anbieter. Ob das genügt, ist ein Entscheid über das tragbare Risiko. **Pflicht vor dem Start der Vorgabe-Erhebung**, weil diese Daten nicht reproduzierbar sind. Falls nicht ausreichend, zu entscheiden: (a) Speicherort ausserhalb von Neon, z. B. Schweizer Cloud (Infomaniak, Exoscale) oder kantonaler Speicher, nicht GitHub; (b) Aufbewahrung, Vorschlag 7 tägliche, 4 wöchentliche, 3 monatliche Stände (kürzer, z. B. 30 Tage, falls der Datenschutz das verlangt); (c) tragbarer Datenverlust, Vorschlag max. 24 Stunden (tägliche Sicherung); (d) wer den Entschlüsselungsschlüssel verwahrt (mind. zwei Personen). Mit dem Datenschutz klären (Entscheid 3/5): Backups enthalten Namen und E-Mails der Zugänge und pseudonyme Antworten; gelöschte Daten bleiben bis zum Ablauf der Aufbewahrung im Backup – gehört in die Datenschutzerklärung. Technische Umsetzung siehe Abschnitt 3. |
| 9 | **Wer im AVS** sieht die kantonale Auswertung? Wie viele Admin-Konten? | Heute gibt es ein Admin-Konto aus der Umgebungsvariable. |
| 10 | Später: **Anmeldung über bestehende Konten** (Edulog, Microsoft 365) | Edulog bzw. kantonales Microsoft-365-Konto anbinden; mit dem Entscheid für Vercel/Neon unabhängig vom AFI-Betrieb, braucht aber dessen bzw. Edulogs Zustimmung |
| 11 | **Kurzfassung der Itemtexte** definitiv übernehmen? | Im Prototyp umgesetzt (30.9.), überarbeitete Fassung des Teams eingelesen und orthografisch korrigiert (30.11.). Texte weiterhin Entwurf. Zusammenlegen auf 3 Stufen wird nicht empfohlen. Offen: 17 Aussagen verwenden «Kollegium» (Begriffsregel: «Lehrpersonen»); 6.3-II «Lehrkräfte». |
| – | ~~**E-Mail-Versand der Einladungen vom Server freischalten?** (früher Nr. 12)~~ | Entschieden 5.10.: nein, kein eigener Mailserver. Das Rektorat verschickt Einladungen über das eigene E-Mail-Programm (mailto mit eingesetztem Link), umgesetzt 5.10. («Einladungen ohne Mailserver»). Der eingebaute SMTP-Versand (`lib/mail.js`) bleibt unkonfiguriert. Er liesse sich später ohne Code-Änderung über die Vercel-Variablen `SMTP_*`, `MAIL_FROM`, `APP_URL` aktivieren, setzt dann aber SMTP-Dienst, SPF/DKIM und eine Klärung mit dem Datenschutz voraus. |
| 13 | **Stufenbox neben den Aussagen** beibehalten? | Umgesetzt (30.9.). Vorteil: Stufenlogik sofort erkennbar, Wiedererkennung im Profil. Risiko: Die sichtbare Rangfolge kann Antworten nach oben ziehen (soziale Erwünschtheit). Im Pilot bzw. beim lauten Denken beobachten; Ausblenden wäre ein kleiner Eingriff. |
| 14 | **Löschrecht der Lehrpersonen:** Genügt der Weg über die Hilfe? | Umgesetzt (30.9.): Knopf aus der Auswertung entfernt, Funktion in der Hilfe. Beim Gespräch mit dem Datenschutz mitnehmen, ob dieser Weg für das Löschrecht ausreicht und ob er in der Datenschutzerklärung genannt sein muss. |
| – | ~~Zyklus nach der Wahl sperren?~~ | Entschieden 1.12.: Die Zyklus-Angabe ist ab der ersten gespeicherten Antwort gesperrt (nicht schon bei der Wahl), weil sie die Fassung der Aussagen bestimmt. Bei der Wahl ein deutlicher Hinweis darauf; Korrektur nur über «neu beginnen» (Antworten werden verworfen). Schulhäuser mit nur einem Zyklus: Angabe ohnehin fest. Umgesetzt 1.12. (siehe Abschnitt 3). |
| – | ~~Gleiche Aussagen für alle Zyklen?~~ | Entschieden 1.12.: nein. Zyklus 1 erhält eigene Aussagen, wo die heutigen nicht passen; Bereiche, Teilbereiche und Stufen bleiben gleich. Zyklus 1 → Fassung Zyklus 1, Zyklus 2 und 3 → heutige Fassung. Zyklus wird Pflichtangabe; «zyklusübergreifend» mit Folgefrage nach dem Hauptzyklus. Auswertung der Schule zeigt bei gemischten Antworten beide Fassungen, die persönliche Auswertung nur die eigene. Zweck: Weiterbildungsbedarf, kein Vergleich zwischen Zyklen. Umgesetzt 1.12. Präzisiert bei der Umsetzung: Da die Auswertung der Schule keine Aussagetexte zeigt, bleibt sie wie bisher (Gesamtansicht, Filter und Vergleich nach Zyklus) mit einem Hinweis auf die zwei Fassungen; Kantonswerte gleich. |
| – | ~~**Hosting:** beim AFI oder weiter bei Vercel/Neon? (früher Nr. 1)~~ | Entschieden 4.11.: Betrieb über Vercel und Neon (Region Frankfurt), auch für die Liveversion; kein Umzug zum AFI. Gehört so ins ISDS-Konzept und in die Datenschutzerklärung (US-Anbieter, Datenstandort EU). Eigene Adresse (z. B. Subdomain von sz.ch) weiterhin möglich, wäre separat zu klären. |
| – | ~~Mindestgruppe 5 beibehalten?~~ | Entschieden 30.9.: entfällt vollständig (Rückmeldung Datenschutz). |
| – | ~~Offline-Version behalten?~~ | Entschieden 29.9.: bleibt, aber nur für die persönliche Selbsteinschätzung. |
| – | ~~Schulhäuser durch das AVS vorgeben?~~ | Entschieden 30.9.: nein, das AVS erfasst nur die Schulträger. |
| – | ~~Obergrenze für eigene Fragen?~~ | Entschieden 4.10.: keine; Rektorate legen den Umfang selbst fest. |
| – | ~~Darf die Schulleitung bei Erhebungen des Rektorats die Anzahl Lehrpersonen ihres Schulhauses eintragen?~~ | Entschieden 4.10.: ja, bleibt so (die Schulleitung kennt die Zahl). |

## 2 Inhalt

- [x] **Kurzfassung und Einleitungen** in den Fragebogen übernommen (30.9.)
- [x] **Kurzfassung gegenlesen** im Team (Excel, Kapitelreiter Spalte E), danach neu einlesen (30.11.; Einleitungen im Format «Beispiele für …:» beibehalten)
- [x] **Entwurf Fassung Zyklus 1** in der Excel, Kapitelreiter Spalte F (1.12.); leere Zelle = wie Spalte E. Regeln im Blatt «Info». Im Tool seit 1.12.
- [x] **Fassung Zyklus 1 überarbeitet** (1.12., Durchgang mit Matt): 86 eigene Aussagen und 17 Einleitungen. Festgelegt: Spalte E bleibt unverändert (vom Team bestätigt), Anpassungen nur in Spalte F; Begriff in F: Bereiche 2–5 «digitale Technologien», Bereich 6 «digitale Medien», «Medienbildung» statt «Medienerziehung»; Stufe III mit «gezielt» statt «regelmässig»; Stufe VI gleich stark wie Spalte E (wo gleich: Zelle leer); keine Eltern in 4.3 und 6.5 (Beispiele in den Einleitungen bleiben).
- [x] **Spalte E, Änderungen vom 1.12.** (1.4-II, 4.2-III, 5.1-II, 5.3-I) eingelesen, fehlende Leerzeichen in drei Aussagen korrigiert (1.12.).
- [ ] **Fassung Zyklus 1 gegenlesen** im Team und mit Lehrpersonen aus Kindergarten und Unterstufe. Die Fassung ist auf der Testinstanz aktiv (Entscheid 1.12.: kein Schalter); zum Gegenlesen dort mit «Zyklus 1» teilnehmen.
- [ ] **Zyklus 1, Texte ausserhalb der Excel:** Die Kurzbeschreibungen der Bereiche (`DESC` in `excel_to_json.py`, z. B. «Digitale Medien im Unterricht einsetzen …») und der Titel von Bereich 6 («Medienkompetenz der Lernenden») gelten für beide Fassungen. Eigene Fassung nötig?
- [ ] **Zyklus 1, Spalte F wortgleich mit Spalte E** bei 2.2-I und 5.3-I (bei einer der beiden weicht nur der Fettdruck ab). Unschädlich; Zelle leeren, falls keine Abweichung gewollt.
- [ ] **Begriff in Zyklus 1:** Entwurf verwendet «Kinder»; Teilbereiche ohne eigene Fassung (z. B. 1.1, 5.1) sagen weiterhin «Lernende». Angleichen?
- [ ] **fobizz:** prüfen, ob es Angebote für Kindergarten und Unterstufe gibt; sonst laufen Empfehlungen für Zyklus 1 ins Leere
- [ ] **Redaktionsleitfaden Stufenlogik** festhalten (Kriterium pro Stufe; steht im Blatt «Info» der Excel)
- [ ] **KI-Aussagen** innerhalb der bestehenden Bereiche ergänzen, gleich in der gekürzten Form
- [ ] **Lautes Denken** mit 3–5 Lehrpersonen und Messung der Ausfülldauer im Pilot
- [ ] **fobizz-Zuordnung** (Excel, Blatt «Weiterbildung») im Team validieren
- [ ] **fobizz-Themenbereiche verlinken** – erst für die Endversion, im Prototyp bewusst ohne Links
- [ ] **Kontextfragen** prüfen: Kategorien für Funktion und Berufserfahrung. Achtung: Der Server akzeptiert nur die vorgegebenen Werte; neue Kategorien müssen im Code ergänzt werden.
- [ ] **MAG:** Regel klären (Profil gehört der Lehrperson, Mitnehmen ins Mitarbeitergespräch freiwillig, niemand verlangt es) und im Infoschreiben, im Webinar und in der Hilfe kommunizieren. In den Mails bewusst nicht erwähnt (2.12.): Hinweis an Schulleitungen läse sich als Auftrag und verleitet zu geschönten Selbsteinschätzungen.
- [ ] **Kurzanleitung zum Leitfaden umbauen** (2.12.): kein zweites, technisches PDF (veraltet am schnellsten, technische Hilfe steht schon in Mails, Assistent und Hilfeseite). Stattdessen das PDF ohne Klickschritte neu ausrichten: Ziel, sechs Stufen, wer sieht was, Datenschutz, Auswertung lesen und Weiterbildung ableiten, Zeitfenster. FAQ zu Passwort, Einladung, Code in die Hilfeseite. Vorher Inhalt des AVS-Infoschreibens klären (Überschneidung, evtl. Leitfaden als Beilage). Name z. B. «Leitfaden für Rektorate und Schulleitungen».
- [ ] **Rechte der Schulverwaltung:** Weitere Personen des Schulträgers sehen alle Auswertungen. Für Co-Rektorat richtig, für die Schulverwaltung zu klären.
- [ ] **Einladungsseite warnt nicht**, wenn im Browser schon jemand angemeldet ist; das Einlösen ersetzt die Anmeldung (beim Testen passiert, 2.12.). Vorschlag: Hinweis mit «Fortfahren»/«Abbrechen».
- [ ] **Outlook-Test:** Mail 3 (rund 2500 Zeichen im mailto-Link) im Outlook des Kantons vollständig? Sonst Text in die Zwischenablage und mailto nur mit Empfänger und Betreff.
- [ ] **Texte gegenlesen:** Hilfe/FAQ, Erste Schritte, Startseite. Die Mailvorlagen sind am 2.12. gemeinsam abgestimmt worden (`docs/mailkette.md`). Die Datenschutztexte sind am 30.9. angepasst worden, weil die Mindestgruppe entfällt. Einladungs-Mail und Hilfe zu Einladungen sind am 5.10. neu formuliert worden.
- [ ] **Handout:** Überschrift «In vier Schritten zur Erhebung», es folgen aber nur zwei nummerierte Schritte (bestand schon vor dem 5.10.). Überschrift oder Gliederung anpassen.
- [x] **Einleitung «Erhebungen» für Schulleitungen** zugeschnitten (4.10.): ein Satz plus «Das können Sie hier tun» (Link, Rücklauf, was das Rektorat festlegt, eigene Erhebung). Ohne Erhebung ist das Formular zu, mit Hinweis, zuerst beim Rektorat nachzufragen (Vorgabe AVS nur einmal pro Schulhaus).

## 3 Technik vor einem Pilotbetrieb

- [x] `SESSION_SECRET` und Datenbankverbindung (TLS) nach dem Deployment geprüft: funktionieren (30.9.).
- [x] `TESTMODUS` und `MIN_GROUP_SIZE` entfallen (30.9.). In Vercel können beide Variablen gelöscht werden; sie werden nicht mehr gelesen.
- [ ] Für den Echtbetrieb neue Secrets (`SESSION_SECRET`, `CODE_PEPPER`) und ein neues Admin-Passwort. `CODE_PEPPER` danach nie mehr ändern.
- [x] Rate Limits für Anmeldung, Codes, Einladungs- und Erhebungslinks, mit Warnung bei mehr Teilnahmen als erwartet (29.9.)
- [x] Automatisierte Tests im Repository (`npm test`, 153 Prüfungen) (29./30.9., 4./5.10.)
- [x] Protokoll (Reiter «Protokoll» im Admin) (29.9.)
- [x] **Mailversand vom Server:** verworfen (5.10.), bleibt unkonfiguriert
- [x] **Einladungen ohne Mailserver** (umgesetzt 5.10., Ergebnis siehe «Stand in Kürze»). Konzept zur Nachvollziehbarkeit:
  - **Grundsatz:** Einladungslink (persönlicher Zugang, einmalig, 30 Tage) und Teilnahmelink (für die Lehrpersonen, zum Weiterleiten) bleiben in getrennten Mails. Grund: Die Erhebungs-Mail wird weitergeleitet; ein mitgeschickter Einladungslink könnte von einer Lehrperson eingelöst werden, die damit den Schulleitungszugang übernimmt.
  - **Ende des Assistenten:** Block «Einladungen verschicken» mit einer Zeile pro Schulleitung. Grund: Der Klartext-Link existiert nur bei der Erzeugung (danach nur als Hash), und dort richtet das Rektorat ohnehin gerade ein.
  - **Schulen und Zugänge:** «Erneut senden» = neuer Link (der alte wird ungültig), danach im E-Mail-Programm öffnen.
  - **Erhebungs-Mail an die Schulleitung:** bei «eingeladen, noch kein Zugang» ein Satz mit Verweis auf die separate Einladung.
  - **Betreffzeilen** klar unterschieden («Ihr persönlicher Zugang …» vs. «Erhebung … eröffnet»).
- [ ] **Datensicherung einrichten** (Konzept 5.10., Entscheide siehe Nr. 17). Zu sichern ist nur die Datenbank plus die Schlüssel; Code liegt auf GitHub, Vercel lässt sich neu deployen. Geplante Umsetzung:
  - [ ] **Täglicher Dump:** GitHub-Actions-Workflow mit `pg_dump` gegen Neon, vor dem Hochladen verschlüsselt (z. B. `age`, öffentlicher Schlüssel im Workflow, privater Schlüssel offline beim AVS). Ablage im Speicher gemäss Entscheid 17, nicht als GitHub-Artefakt oder im Repository.
  - [ ] **Aufbewahrungsregel** automatisch (Vorschlag 7 täglich / 4 wöchentlich / 3 monatlich), ältere Stände werden gelöscht.
  - [ ] **Schlüssel und Konfiguration sichern:** alle Umgebungsvariablen aus Vercel (v. a. `CODE_PEPPER`, `SESSION_SECRET`, Admin-Zugang; nicht nötig: `DATABASE_URL`) im Passwortmanager des AVS, mind. zwei berechtigte Personen. Ohne `CODE_PEPPER` ist ein Backup für die persönlichen Codes wertlos: Lehrpersonen könnten ihre Resultate nicht mehr abrufen.
  - [ ] **Wiederherstellung testen:** einmal nach dem Einrichten, danach halbjährlich Dump in leere Test-Datenbank einspielen und eine Auswertung öffnen. Anleitung ins README.
  - [ ] **Datenschutzerklärung** ergänzen: Backups und Dauer, bis gelöschte Daten auch aus Backups und dem Neon-History-Window verschwunden sind.
  - Hinweis: Dieser Plan gilt nur, falls die Abklärung zu Entscheid 17 ergibt, dass die Sicherung von Neon nicht genügt.
- [x] **AVS-Konto:** Passwort-Wiederherstellung und mehrere Admin-Konten (1.12.): Reiter «AVS-Konten» (Stellvertretung einladen, «Link für neues Passwort», löschen; nie das eigene Konto). Notfallzugang über die Vercel-Variable `ADMIN_RECOVERY_PASSWORD` und Redeploy, jeder Wert wirkt nur einmal, Daten bleiben unberührt (README). Verworfen: «Passwort vergessen» per E-Mail (kein Mailserver, öffentlicher Zugang zum heikelsten Konto), Wiederherstellungscodes. Offen: eine Stellvertretung im AVS bestimmen und einladen. Tests: `test/konten.test.mjs`.
- [ ] **Schemaänderungen:** Migrationswerkzeug statt automatischer Anpassung beim Start
- [ ] **Screenreader-Test**. Die automatische Prüfung (axe, WCAG 2.1 AA) ist ohne Befund.
- [ ] **Datenschutzerklärung** speziell für dieses Angebot. Heute führt der Link zur allgemeinen Seite von sz.ch. Neu zu erwähnen: Auswertungen ab der ersten Teilnahme, Weg zum Löschen über die Hilfe.
- [ ] **Bericht auch als Word** (Wunsch 5.10., später umsetzen, Weg festgelegt): Die Word-Datei (.docx) entsteht im Browser durch ein eigenes Skript ohne Fremdbibliothek (z. B. `public/assets/docx.js`, ZIP ohne Kompression plus Word-XML). Inhalt wie der Bericht: Überschriften und Listen als Word-Formate, Kennzahlen und «Anzahl pro Stufe» als Word-Tabellen, Diagramme als PNG (wie «Als Bild speichern»), Legenden als farbige Quadrate im Text. Layout einfacher als im PDF (Netz und Listen untereinander); Diagramme nur als Bilder, nicht bearbeitbar. Keine Daten über den Server. Bedienung: im Dialog «Bericht zusammenstellen» zwei Schaltflächen «Als PDF drucken» und «Als Word herunterladen», gleiche Auswahl; für Rektorat und Schulleitung. Aufwand rund ein halber Tag inkl. Prüfen in Word. Verworfen: Server mit Bibliothek `docx` (zusätzlicher Datenfluss, kein Vorteil), HTML mit .doc-Endung (Warnung in Word, Diagramme fehlen).
- [x] **Fassung Zyklus 1 umgesetzt** (1.12.): `excel_to_json.py` liest Spalte F (nur abweichende Texte als `z1`, Spalte E unverändert), `DKCore.forFassung` liefert den Fragensatz. Versionen `SZ-2026.1-entwurf` (Zyklus 2 und 3) und `SZ-2026.1-Z1-entwurf` (Zyklus 1); Fassung und Version pro Teilnahme gespeichert (`responses.fassung`, bestehende Teilnahmen mit Antworten = heutige Fassung). Zyklus Pflicht vor den Fragen, «zyklusübergreifend» mit Folgefrage (`context.hauptzyklus`, nur Zyklen des Schulhauses); im Filter bleiben diese Personen unter «Zyklusübergreifend». Sperre ab der ersten Kompetenzantwort (der Server ignoriert danach Änderungen am Zyklus); «Zyklus ändern (neu beginnen)» im Fragebogen löscht die Kompetenzantworten, Antworten auf eigene Fragen bleiben, auch nach dem Abschliessen möglich, solange die Erhebung offen ist. Bei einer neuen Erhebung mit dem Code wird der übernommene Zyklus vor den Fragen bestätigt. Persönliches Profil, PDF und Offline-Version mit der eigenen Fassung; Vergleich mit einer früheren Teilnahme in anderer Fassung mit Hinweis. Offline gleiche Regeln (Sperre, Korrektur über «Löschen und neu beginnen»), ältere Dateien = heutige Fassung. Auswertung der Schule und Kantonswerte: wie bisher, Hinweis mit Anzahl pro Fassung (auch im Bericht). Handout nachgeführt (Zyklus Pflicht). Entscheide dazu (1.12.): sofort aktiv ohne Schalter, Darstellung wie oben. Tests: `test/fassung.test.mjs`.
- [ ] Optional: in der Auswertung sichtbar machen, wie oft Personen fast überall dieselbe Stufe wählen (ohne Einzelpersonen zu zeigen)
- [ ] Optional: Auswertung eigener Fragen einklappbar machen, falls Schulen sehr viele Fragen erfassen
- [ ] Optional: AVS-Bereich (`admin.js`) bei Schulhäusern ebenfalls nur die Zyklen der Trägerstufe anbieten. Der Server lehnt andere bereits ab (4.10.), die Oberfläche zeigt aber noch alle drei.
- [ ] Bekannt und akzeptiert: Ein verlorener Code lässt sich nicht wiederherstellen. Wer neu beginnt, wird doppelt gezählt.
- [ ] Hinweis: Teilnahmen vor dem 30.9. wurden mit den Originaltexten ausgefüllt (Version SZ-2026.0). Für Testdaten unerheblich; vor dem Pilot die Testdatenbank leeren.

## 4 Offline-Version

- [x] Auf persönliche Selbsteinschätzung reduziert (29.9.). Hilfe und README nachgeführt.
- [x] Neues Frageformat und farbiger Druck übernommen (30.9.)

## 5 Als Nächstes testen (Testinstanz)

1. Im Admin unter «Vorgabe AVS» prüfen, dass die Erhebung «Digitale Kompetenzen von Lehrpersonen 2026/27» heisst (wird beim Deployment automatisch umbenannt), ein Test-Zeitfenster eintragen und die Spalten «Schulträger dabei» und «mit Teilnahmen» stimmen.
2. Unter «Liste importieren» 2–3 Test-Träger einfügen (ohne Schulhäuser) und die Einladung annehmen.
3. Als Rektorat den «Ersten Schritten» folgen: Schulhäuser erfassen, Schulleitungen im Assistenten einladen (eigene Adresse verwenden), die vorgegebene Erhebung eröffnen (mit Zieldatum). Am Schluss pro Schulleitung «Im E-Mail-Programm öffnen»: Kommen Empfänger, Betreff «Digitale Kompetenzen von Lehrpersonen: Dein Zugang …», Auftrag mit Zieldatum und Link im eigenen Mailprogramm richtig an (Outlook, Apple Mail, Handy)? Link einlösen. Die Teilnahmelinks stehen danach in der Erhebungskarte.
3a. Unter «Schulen und Zugänge» bei einer offenen Einladung «Erneut senden»: alter Link ungültig, neuer im E-Mail-Programm. In der Erhebungskarte «E-Mail an die Schulleitung» für ein Schulhaus mit offener Einladung öffnen: zuerst der Hinweis, dann «E-Mail zum Weiterleiten erstellen», kein Einladungslink. **Mit dem Outlook des Kantons prüfen, ob diese längste Mail (rund 2300 Zeichen im mailto-Link) vollständig ankommt.** Auch «Erinnerung an die Lehrpersonen» ansehen.
4. Erhebungskarte ansehen (Computer und Handy): Übersicht der Schulhäuser, «Link kopieren», Menü «E-Mail oder QR-Code», Rücklauf eintragen, eigene Fragen vor dem Verteilen.
5. «Schulen und Zugänge» ansehen (Computer und Handy): Schulleitungen beim Schulhaus (Passwort-Link, Löschen, Einladung), «Rektorat und Verwaltung», Zyklen nur passend zur Stufe des Trägers.
6. Als Lehrpersonen über die Links teilnehmen (Gemeinde: Zyklus wählen; Bezirk: Zyklus 3 fest). Neues Frageformat am Computer und am Handy ansehen, Profil drucken (Farben sollten ohne Zutun erscheinen).
7. Die Auswertungen als Rektorat, Schulleitung und AVS (kantonal) vergleichen. Schulen sehen sie ab der ersten Teilnahme, das AVS erst ab Teilnahmen aus drei Schulträgern.
7a. «Eigene, zusätzliche Erhebung» prüfen: ausgegraut, solange die Vorgabe läuft; nach dem Schliessen der Vorgabe für dieses Schulhaus wählbar.
8. Reiter «Protokoll» im Admin ansehen; bei einem Link die erwartete Anzahl tiefer setzen und die Warnung prüfen.
9. Konto aus dem ersten Prototyp prüfen: Zeigt es oben «Schulleitung · Musterschule», ist es kein Rektoratskonto. Für Tests als Rektorat im Admin beim Schulträger eine Einladung ohne Schulhaus erstellen.

## 6 Kommunikation

- [ ] Gespräch mit der externen Fachperson anhand des Briefings (Fassung 3, Nachtrag Sicherheit, Offline, Schulleitungs- und Rektoratsseiten, Frageformat, Wegfall der Mindestgruppe und der Obergrenze für eigene Fragen, Einladungen ohne Mailserver)
- [ ] Antwort an den Teamkollegen auf die Mail «lokales HTML oder gehosteter Webdienst»: Vieles ist umgesetzt. Hosting ist entschieden (Vercel/Neon, 4.11.); offen sind Datensicherung, Datenschutz und Freitext.
- [ ] Rückmeldung des Teams zur Kurzfassung der Itemtexte einholen (jetzt direkt im Fragebogen ansehbar)
- [ ] **Datensicherung** bei der Abklärung mit Neon (Entscheid 17) und beim Datenschutz (Entscheid 3/5) mit aufnehmen (siehe Entscheid 17)
