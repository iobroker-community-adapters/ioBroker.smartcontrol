These triggers fire when the time is reached.

| Column | Required | Description |
|--------|:--------:|-------------|
| Active | Yes | Row on/off. **Further options → Input validation** can also check inactive rows. |
| Name | Yes | Any name.<br><br>**Tip:** Dots, e.g. `Living.Sunset`. Grouped in **4. Zones**. |
| Time (cron/astro) | Yes | Clock `23:30`, astro `sunset` plus offset `goldenHourEnd+30` / `sunset-60`, or cron e.g. `5 4 * * *`. Cron help: [crontab.guru](https://crontab.guru/).<br>Live astro: `smartcontrol.x.info.astroTimes`.<br>Midnight cron (`0 0 * * *` or `0 0 * * 1-5`) runs; the adapter reschedules astro just after.<br><br>Clock or astro = **every day**. Weekdays and extra limits in **4. Zones**. |
| Extra conditions | No | Must also match (someone home, holiday, …). |
| AND | No | All extra conditions must match. Off: one is enough. |
| Never if… | No | If this matches, do not trigger (nobody home, radio on, …). |
| AND (never) | No | Same for *Never if*. |
| Target off | No | Switch targets **off** instead of on (1. Target devices → off state/value). |
