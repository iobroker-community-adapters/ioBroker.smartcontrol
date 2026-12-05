Ziel per HTTP, z. B. `http://192.168.10.20/relay/0?turn=on`. In den Zonen wie ein Zielgerät wählbar.

| Spalte | Pflicht | Beschreibung |
|--------|:-------:|--------------|
| Aktiv | Ja | Zeile an/aus. |
| Name | Ja | Verboten: ``[ ] * , ; ' " ` < > \ ?`` |
| URL AN | Ja | Wird beim Einschalten aufgerufen. |
| URL AUS | Nein | Leer = kein Ausschalten, keine AUS-Datenpunkte. |

Unter `smartcontrol.x.targetURLs.<Name>`:

| Datenpunkt | Bedeutung |
|------------|-----------|
| `.call_on` | `true` → URL AN aufrufen |
| `.response_on` | Antwort |
| `.call_off` / `.response_off` | nur wenn URL AUS gesetzt |

Die `.call_*`-Punkte kannst du auch aus Script/Blockly setzen.
