Diese Auslöser feuern, sobald die Zeit eintritt.

| Spalte | Pflicht | Beschreibung |
|--------|:-------:|--------------|
| Aktiv | Ja | Zeile an/aus. **Weitere Optionen → Eingabe-Validierung** kann auch inaktive Zeilen prüfen. |
| Name | Ja | Beliebiger Name.<br><br>**Tipp:** Punkte, z. B. `Wohnzimmer.Sonnenuntergang`. In **4. Zonen** gruppiert. |
| Zeit (Cron/Astro) | Ja | Uhr `23:30`, Astro `sunset` plus Offset `goldenHourEnd+30` / `sunset-60`, oder Cron z. B. `5 4 * * *`. Cron-Hilfe: [crontab.guru](https://crontab.guru/).<br>Aktuelle Astrozeiten: `smartcontrol.x.info.astroTimes`.<br>Cron um Mitternacht (`0 0 * * *` bzw. `0 0 * * 1-5`) wird ausgeführt; der Adapter plant Astro-Zeiten erst kurz danach neu.<br><br>Uhr oder Astro = **jeden Tag**. Wochentage und weitere Limits in **4. Zonen**. |
| Zusätzliche Bedingungen | Nein | Müssen extra zutreffen (Anwesend, Feiertag, …). |
| UND | Nein | Alle zusätzlichen Bedingungen müssen zutreffen. Aus: eine reicht. |
| Nie wenn… | Nein | Trifft das zu, kein Auslösen (niemand zu Hause, Radio läuft, …). |
| UND (Nie) | Nein | Wie oben für *Nie wenn*. |
| Ziele aus | Nein | Statt einschalten die Ziele **ausschalten** (1. Zielgeräte → State/Wert für aus). |
