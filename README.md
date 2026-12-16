# Orbit Browser im Modul Human-Centered Design

[Präsentation öffnen](https://orbit-praesentation.vercel.app/)

Die Folien laufen auch offline. Dazu `index.html` direkt öffnen und den Ordner `assets` sowie die Dateien `slides.css`, `slides.js` und `live.js` daneben belassen. Die gemeinsame Steuerung steht auf der Website zur Verfügung.

## Gemeinsam präsentieren

1. Öffnet die [Präsentation](https://orbit-praesentation.vercel.app/). Ohne aktive Sitzung blättert jede Person unabhängig.
2. Wählt auf einem Gerät die erste gewünschte Folie. Klickt unten links auf **Gemeinsam** (auf dem Handy das Personensymbol) und dann auf **Gemeinsam starten**. Bereits geöffnete Seiten folgen nach wenigen Sekunden. Wer den Link später öffnet, sieht den aktuellen Stand.
3. Sobald **Live** erscheint, können **alle mit dem öffentlichen Link** blättern, über die Übersicht springen, Bildansichten wählen und Bilder vergrößern oder schließen. Das Öffnen von Notizen, Übersicht und Vollbild wirkt nur auf dem eigenen Gerät. Die Notizen sind für alle über **N** zugänglich.
4. Unter **Live** könnt ihr den Link kopieren, die Sitzung nur für euch verlassen und später wieder beitreten oder **Für alle beenden** wählen. Nach 30 Minuten ohne gemeinsame Aktion erlischt die Sitzung.

Es gibt eine gemeinsame Sitzung ohne Anmeldung oder Raumcode. Wer die Seite öffnet, kann auch die Sitzung beenden. Bei einer Verbindungsunterbrechung kann man lokal blättern. Nach dem Wiederverbinden hat die gemeinsame Ansicht Vorrang.

### Technik

Die Vercel Function `/api/live` speichert im flüchtigen Runtime Cache die Sitzungskennung, die Version mit Ablaufzeit, die Foliennummer, die vier Bildauswahlen und den Zoomstatus. Die Region in `vercel.json` muss für alle Geräte dieselbe sein. Ein Cache-Verlust kann die Sitzung vorzeitig beenden. Dann einfach auf der gewünschten Folie neu starten.

Mit Node.js ab Version 22 lassen sich nach `npm ci` die Tests über `npm test` ausführen. Für einen lokalen Funktionstest im Browser mit `vercel dev` starten. Ein rein statischer Webserver stellt die gemeinsame Steuerung nicht bereit.

## Vortragen

- Mit den Pfeiltasten oder per Wischgeste zwischen Folien wechseln. Pos1 und Ende führen an den Anfang und zum Schluss.
- **F** schaltet das Vollbild ein oder aus. **Ü** oder **O** öffnet die Übersicht.
- **N** öffnet die Sprechnotizen und Quellen auf demselben Bildschirm. Die Pfeiltasten wechseln dabei auch die Notizen. **Esc** schließt den Dialog.
- Für die Demo auf [Folie 5](https://orbit-praesentation.vercel.app/#5) den [Vortrag von Scott Jenson](https://www.youtube.com/watch?v=1fZTOjd_bOQ) pausieren und einen zweiten Tab im selben Orbit-Fenster offen lassen. Im Rahmen „Browser-UX“ die Notiz „Welche Aufgabe soll ein Tab für mich festhalten?“ vorbereiten. Die Zeitmarken in den Sprechnotizen zählen ab Beginn der Folie.
- Die [Fokusgruppe](https://orbit-praesentation.vercel.app/#4) behandelt die bisherige Tab-Nutzung. [Folie 6](https://orbit-praesentation.vercel.app/#6) stellt beide Szenarien vor. [Folie 7](https://orbit-praesentation.vercel.app/#7) zeigt, wie die beiden Konzepte in einem Prototyp zusammenspielen.
- **Konzept A – Recherche** (Mint) umfasst [Lisa A.](https://orbit-praesentation.vercel.app/#8), [ihre Recherche](https://orbit-praesentation.vercel.app/#9) und [das Speichern einer Notiz mit Quelle](https://orbit-praesentation.vercel.app/#10).
- **Konzept B – Projektarbeit** (Orange) umfasst [Jonas Weber](https://orbit-praesentation.vercel.app/#11), [seinen Projektwechsel](https://orbit-praesentation.vercel.app/#12) und [die Navigation mit dem Tab-Rad](https://orbit-praesentation.vercel.app/#13).
- Die Bilder auf den Folien 9, 10, 12 und 13 lassen sich per Klick vergrößern. Die Beschriftungen unter dem Bild wechseln die Ansicht. Über die Druckansicht lassen sich die Folien im Querformat als PDF sichern.
- Nach dem [Vergleich](https://orbit-praesentation.vercel.app/#14) folgen die [nächsten Schritte](https://orbit-praesentation.vercel.app/#15) und die [Diskussionsfragen](https://orbit-praesentation.vercel.app/#16).

## Inhalte ändern

Jedes `section.slide` in `index.html` entspricht einer Folie. `data-chapter` bestimmt die Kopfzeile und `data-title` den Titel in der Übersicht. Im jeweiligen `template` stehen die Sprechnotizen und Quellen. Die Nummerierung entsteht automatisch.

Die Folie zur Fokusgruppe stützt sich auf die Fragen zum bisherigen Tab-Verhalten und den Verbesserungswünschen auf den Seiten 1 bis 4 des Berichts. Beide Personas entstanden unabhängig von der Fokusgruppe. Einige der für die Personas befragten Personen nahmen auch an der Fokusgruppe teil. Lisas Profil beruht auf einer offenen Befragung von drei Personen. Die Zahlen zu geöffneten Tabs stammen aus den jeweiligen Profilen oder Szenarien. Die Notizen auf dem Canvas sind fiktive Beispiele.

## Bild- und Schriftquellen

- Das Logo, das Canvas und das Tab-Rad stammen aus [Orbit Browser](https://github.com/Marvinhaemke/orbit-browser/tree/78da9c78cbed89e77c6125762af14351b787195e/overlay/browser) unter der [MPL 2.0](assets/licenses/orbit.txt). Die Ansichten zeigen die originale Oberfläche mit eigens angelegten Beispieldaten.
- Das Titelmotiv ist eine KI-Illustration auf Basis des Orbit-Logos.
- Die SVG-Symbole stammen aus [Lucide](https://lucide.dev/) und sind direkt in die HTML-Datei eingebettet. [Lizenz](assets/licenses/lucide.txt)
- Die lokal eingebundene Schrift [DM Sans](https://github.com/googlefonts/dm-fonts) steht unter der [SIL Open Font License](assets/licenses/dm-sans.txt).
