On the zone: tick **Always execute** → no time windows, as long as the other conditions match.

Otherwise add time windows. With no **active** window the zone never runs.

| Field | Required | Description |
|-------|:--------:|-------------|
| Active | Yes | This window on/off. Off = adapter ignores it. **Further options → Input validation** can also check inactive rows. |
| Start / end | Yes | When a trigger fires, the clock must be inside this range.<br>Time `08:25` / `23:30`, or astro plus offset in minutes, e.g. `goldenHourEnd+30`, `sunset-60`.<br>Live astro: `smartcontrol.x.info.astroTimes`.<br>Overnight is allowed (`sunset` → `03:00`). |
| Mon–Sun | Yes | Weekdays this window applies. |
| Extra conditions | No | Must also match (someone home, holiday, …). |
| All AND | No | Extra conditions: all must match. Off: one is enough. Irrelevant with a single condition. |
| Never on if… | No | If this matches, do **not** switch on in this window. |
| All AND (never) | No | Same for *Never on*. |
