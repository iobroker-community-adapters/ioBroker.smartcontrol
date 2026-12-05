Statt einzelner Geräte: eine **Funktion** (`enum.functions`), optional auf **Räume** (`enum.rooms`) begrenzt. [Aufzählungen](https://www.iobroker.com/docs/admin/enums.md)

Alle Datenpunkte mit dieser Funktion müssen denselben Typ haben (boolean oder String), weil *Wert für an/aus* für alle gilt. Passt es nicht, steht ein Fehler im Log.

Es wird der **Anzeigename** der Aufzählung gespeichert (z. B. „Beleuchtung“), nicht `enum.functions.xxx`.

| Spalte | Pflicht | Beschreibung |
|--------|:-------:|--------------|
| Aktiv | Ja | Zeile an/aus. |
| Name | Ja | Verboten: ``[ ] * , ; ' " ` < > \ ?`` |
| Funktion | Ja | Welche Aufzählungs-Funktion geschaltet wird. |
| Räume | Nein | Leer = alle Räume. Sonst nur Datenpunkte, die auch in einem dieser Räume sind. |
| Wert für an / aus | Ja | Wie bei einzelnen Zielgeräten, in der Zone überschreibbar. |
| Prüfung deaktiv. | Nein | Immer schreiben, ohne vorher den Ist-Wert zu prüfen. |
