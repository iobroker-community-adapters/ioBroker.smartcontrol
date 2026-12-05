Target via HTTP, e.g. `http://192.168.10.20/relay/0?turn=on`. Selectable in zones like a device.

| Column | Required | Description |
|--------|:--------:|-------------|
| Active | Yes | Row on/off. |
| Name | Yes | Forbidden: ``[ ] * , ; ' " ` < > \ ?`` |
| URL ON | Yes | Called on switch-on. |
| URL OFF | No | Empty = no off, no off states. |

Under `smartcontrol.x.targetURLs.<Name>`:

| State | Meaning |
|-------|---------|
| `.call_on` | `true` → call URL ON |
| `.response_on` | Response |
| `.call_off` / `.response_off` | only if URL OFF is set |

You can also set `.call_*` from scripts/Blockly.
