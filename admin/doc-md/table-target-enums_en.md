Instead of single devices: a **function** (`enum.functions`), optionally limited to **rooms** (`enum.rooms`). [Enumerations](https://www.iobroker.com/docs/admin/enums.md)

All states with that function must share the same type (boolean or string), because *value for on/off* applies to all. Mismatch → error in the log.

The adapter stores the **display name** (e.g. “Lighting”), not `enum.functions.xxx`.

| Column | Required | Description |
|--------|:--------:|-------------|
| Active | Yes | Row on/off. |
| Name | Yes | Forbidden: ``[ ] * , ; ' " ` < > \ ?`` |
| Function | Yes | Which enum function to switch. |
| Rooms | No | Empty = all rooms. Else only states that are also in one of these rooms. |
| Value for on / off | Yes | Same as single targets; overridable in the zone. |
| Do not verify | No | Always write, do not check the current value first. |
