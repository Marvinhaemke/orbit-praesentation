# Orbit Browser im Modul Human-Centered Design

[Präsentation öffnen](https://orbit-praesentation.vercel.app/)

Die statische Website läuft direkt im Browser. Lokal genügt es, `index.html` zu öffnen und den Ordner `assets` sowie die Dateien `slides.css` und `slides.js` daneben zu belassen. Sie benötigt keinen Build und ruft im Vortrag keine externen Ressourcen ab.

## Vortragen

- Mit den Pfeiltasten oder per Wischgeste zwischen Folien wechseln. Pos1 und Ende führen an den Anfang und zum Schluss.
- **F** schaltet das Vollbild ein oder aus. **Ü** oder **O** öffnet die Übersicht.
- **N** öffnet die Sprechnotizen und Quellen auf demselben Bildschirm. Die Pfeiltasten wechseln dabei auch die Notizen. **Esc** schließt den Dialog.
- Ein Klick auf eine Canvas-Ansicht vergrößert sie. Auf Folie 8 sind die Projektnamen anklickbar. Auf Folie 12 führen die drei Schritte durch die Beispielansichten.
- Der URL-Zusatz `#8` führt direkt zum Projektwechsel. Über die Druckansicht lassen sich die Folien im Querformat als PDF sichern.

## Inhalte ändern

Jedes `section.slide` in `index.html` entspricht einer Folie. `data-chapter` bestimmt die Kopfzeile und `data-title` den Titel in der Übersicht. Im jeweiligen `template` stehen die Sprechnotizen und Quellen. Die Nummerierung entsteht automatisch.

Die Vorbefragung umfasst die Fragen zum bisherigen Tab-Verhalten und den Verbesserungswünschen auf den Seiten 1 bis 4 des Fokusgruppenberichts. Die Altersangaben und die Zahl der geöffneten Tabs in den Personenprofilen sind Modellannahmen.

## Bild- und Schriftquellen

- Das Logo und die Canvas-Ansichten stammen aus [Orbit Browser](https://github.com/Marvinhaemke/orbit-browser/tree/78da9c78cbed89e77c6125762af14351b787195e/overlay/browser/base/content/orbit) unter der [MPL 2.0](assets/licenses/orbit.txt). Die Ansichten zeigen die originale Canvas-Oberfläche mit eigens angelegten Beispieldaten. Die Folien enthalten keine Browsersitzungen der Befragten.
- Das Titelmotiv und die vier fiktiven Porträts sind KI-Illustrationen.
- Die SVG-Symbole stammen aus [Lucide](https://lucide.dev/) und sind direkt in die HTML-Datei eingebettet. [Lizenz](assets/licenses/lucide.txt)
- Die lokal eingebundene Schrift [DM Sans](https://github.com/googlefonts/dm-fonts) steht unter der [SIL Open Font License](assets/licenses/dm-sans.txt).
