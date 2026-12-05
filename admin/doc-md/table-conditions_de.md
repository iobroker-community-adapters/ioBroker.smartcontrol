Optional. Bedingungen, die in Zonen und Zeit-Auslösern wählbar sind (Anwesend, Feiertag, …).

| Spalte | Pflicht | Beschreibung |
|--------|:-------:|--------------|
| Aktiv | Ja | Zeile an/aus. **Weitere Optionen**: auch inaktive prüfen. |
| Name | Ja | z. B. `Feiertag heute`. |
| State der Bedingung | Ja | z. B. `javascript.0.Holiday.isHolidayToday`. |
| State-Wert | Ja | `true`/`false`, Zahl oder Text. Vor Zahlen: `<`, `>`, `>=`, `<=`. Leerzeichen/Anführungszeichen außen werden entfernt. |
