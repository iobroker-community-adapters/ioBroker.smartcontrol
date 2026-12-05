Enter every target that should switch when a trigger fires and zone conditions match.

*Why separate ON and OFF states?*  
Usually they are the same (`true`/`false`). Sometimes you need two, e.g. `….commands.screenOn` and `….commands.screenOff`. Values may be boolean, number or text.

Each row gets mirrors under `smartcontrol.x.targetDevices.xxx`. Changing those changes the real target and vice versa.

Clone (two pages) appends `_1` so the name stays unique.

| Column | Required | Description |
|--------|:--------:|-------------|
| Active | Yes | Enables/disables the row. If off, the adapter ignores it. **Further options → Input validation** can also check inactive rows. |
| Device name | Yes | Forbidden: ``[ ] * , ; ' " ` < > \ ?``<br><br>**Tip:** Dots to group, e.g. `Living.Lights.Ceiling`. In **4. Zones** targets then appear grouped. |
| State to switch on | Yes | State written when the zone turns on. |
| Value for on | Yes | `true`, `false`, numbers like `144`, or text. Outer spaces/quotes are stripped.<br><br>In **4. Zones** under *Per target* you can override the ON value **for that zone only**. |
| Delay ON (s) | No | Wait these seconds before ON. Empty or `0` = immediately. Zone extra delay is **added**. |
| Do not verify (on) | No | Otherwise the adapter skips write if the value already matches. Tick: always write (e.g. button state). |
| State to switch off | Yes | Off state (timeout, no more motion, or mirror `smartcontrol.x.targetDevices.xxx` changed). |
| Value for off | Yes | Like value for on, for off. |
| Do not verify (off) | No | Same as ON verify, for off. |
