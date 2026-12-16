# Orbit Browser im Modul Human-Centered Design

[Präsentation öffnen](https://orbit-praesentation.vercel.app/)

Die statische Website läuft direkt im Browser. Lokal genügt es, `index.html` zu öffnen und den Ordner `assets` sowie die Dateien `slides.css` und `slides.js` daneben zu belassen. Sie benötigt keinen Build und ruft im Vortrag keine externen Ressourcen ab.

## Vortragen

- Mit den Pfeiltasten oder per Wischgeste zwischen Folien wechseln. Pos1 und Ende führen an den Anfang und zum Schluss.
- **F** schaltet das Vollbild ein oder aus. **Ü** oder **O** öffnet die Übersicht.
- **N** öffnet die Sprechnotizen und Quellen auf demselben Bildschirm. Die Pfeiltasten wechseln dabei auch die Notizen. **Esc** schließt den Dialog.
- Die Bilder auf den Folien 9, 10, 12 und 13 lassen sich per Klick vergrößern. Die Beschriftungen unter dem Bild wechseln die Ansicht.
- [Fokusgruppe](https://orbit-praesentation.vercel.app/#4) behandelt die bisherige Tab-Nutzung. Konzept A (Mint) folgt Lisa auf den Folien 7, 9 und 12. Konzept B (Orange) folgt Jonas auf den Folien 8, 10 und 13.
- [Lisas Szenario](https://orbit-praesentation.vercel.app/#9) und [Jonas’ Szenario](https://orbit-praesentation.vercel.app/#10) zeigen jeweils den bisherigen Ablauf und den geplanten Ablauf mit Orbit. Auf [Folie 12](https://orbit-praesentation.vercel.app/#12) führen die Ansichten vom Seitenrad über die Auswahl des Rahmens zur Notiz mit Quellenadresse.
- Folie 11 zeigt, wie das Canvas und die Navigation im gemeinsamen Orbit-Prototyp zusammenwirken. Über die Druckansicht lassen sich die Folien im Querformat als PDF sichern.

## Inhalte ändern

Jedes `section.slide` in `index.html` entspricht einer Folie. `data-chapter` bestimmt die Kopfzeile und `data-title` den Titel in der Übersicht. Im jeweiligen `template` stehen die Sprechnotizen und Quellen. Die Nummerierung entsteht automatisch.

Die Folie zur Fokusgruppe stützt sich auf die Fragen zum bisherigen Tab-Verhalten und den Verbesserungswünschen auf den Seiten 1 bis 4 des Berichts. Beide Personas entstanden unabhängig von der Fokusgruppe. Einige der für die Personas befragten Personen nahmen auch an der Fokusgruppe teil. Lisas Profil beruht auf einer offenen Befragung von drei Personen. Die Zahlen zu geöffneten Tabs stammen aus den jeweiligen Profilen oder Szenarien. Die Notizen auf dem Canvas sind fiktive Beispiele.

## Bild- und Schriftquellen

- Das Logo, das Canvas und das Tab-Rad stammen aus [Orbit Browser](https://github.com/Marvinhaemke/orbit-browser/tree/78da9c78cbed89e77c6125762af14351b787195e/overlay/browser) unter der [MPL 2.0](assets/licenses/orbit.txt). Die Ansichten zeigen die originale Oberfläche mit eigens angelegten Beispieldaten.
- Das Titelmotiv ist eine KI-Illustration auf Basis des Orbit-Logos.
- Die SVG-Symbole stammen aus [Lucide](https://lucide.dev/) und sind direkt in die HTML-Datei eingebettet. [Lizenz](assets/licenses/lucide.txt)
- Die lokal eingebundene Schrift [DM Sans](https://github.com/googlefonts/dm-fonts) steht unter der [SIL Open Font License](assets/licenses/dm-sans.txt).
