In der Zone: **Immer ausführen** anhaken → ohne Zeitfenster, sofern die übrigen Bedingungen passen.

Sonst Zeitfenster anlegen. Ohne **aktives** Fenster läuft die Zone nie.

| Feld | Pflicht | Beschreibung |
|------|:-------:|--------------|
| Aktiv | Ja | Dieses Fenster an/aus. Aus = der Adapter ignoriert es. **Weitere Optionen → Eingabe-Validierung** kann auch inaktive Zeilen prüfen. |
| Start / Ende | Ja | Sobald ein Auslöser feuert, muss die Uhrzeit in diesem Zeitraum liegen.<br>Uhr `08:25` / `23:30`, oder Astro plus Offset in Minuten, z. B. `goldenHourEnd+30`, `sunset-60`.<br>Aktuelle Astrozeiten: `smartcontrol.x.info.astroTimes`.<br>Über Mitternacht ist erlaubt (`sunset` → `03:00`). |
| Mo–So | Ja | Wochentage, an denen das Fenster gilt. |
| Zusätzliche Bedingungen | Nein | Müssen extra zutreffen (Anwesend, Feiertag, …). |
| Alle UND | Nein | Für zusätzliche Bedingungen: alle müssen passen. Aus: eine reicht. Bei nur einer Bedingung egal. |
| Nie einschalten wenn… | Nein | Trifft das zu, wird in diesem Fenster **nicht** eingeschaltet. |
| Alle UND (Nie) | Nein | Wie oben für *Nie einschalten*. |
