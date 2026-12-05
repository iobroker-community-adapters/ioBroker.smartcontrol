Under **Per target** you can set an ON value and extra delay for each device **in this zone**. The fields sit under the target list — no extra dialog.

- **ON value for this device only:** overrides *value for on* from **1. Target devices**. Empty = unchanged.
- **extra delay for this device only (s):** added to the zone *delay before ON*. `0` or empty = no extra wait for this device.

Examples:

- TV: ON value `Radio Chillout`, extra delay `20` — power immediately (zone), TV 20 s later with another value.
- Delay `30` only — same ON value as in 1. Target devices, device 30 s later.

The old `{val:…, delay:…}` tree editor is gone; these two fields store the same data.
