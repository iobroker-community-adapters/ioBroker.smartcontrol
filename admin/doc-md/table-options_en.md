The settings are **below** this box, in the same five blocks. After changes use **Check configuration** at the top, then save.

---

## 1. Motion sensors

**Do not verify brightness if zone is on**

For motion sensors with a brightness state: should brightness be **ignored** if the related zone is **already on**?

*Threshold* on the sensor table is the upper limit: above it, motion does not switch on. If the sensor turns lights on, brightness is then often **above** the threshold — no further motion would be seen.

With this option, brightness is **not** checked while the zone is already on.

---

## 2. Time schedule and astro

**Set 0:00/2:00 if night/nightEnd is not available**

Depending on coordinates in the ioBroker system settings, e.g. in Germany in summer there is often no `night` / `nightEnd`. If this option is on, the adapter sets `night = 00:00` and `nightEnd = 02:00`.

---

## 3. Trigger

**Trigger ACK** — states under `javascript.x`, `0_userdata.0`, `alias.x`, …

Changes under **adapter instances** only fire when `ack = true`. For **your own** states you can change that here:

- **ack:false only** — ignore `ack:true`
- **ack:true only** — ignore `ack:false`
- **Any** — `ack:true` or `ack:false`. May switch twice if unack and ack follow quickly. The next option mitigates that.

**Min. seconds between same trigger**

For stability: ignore a trigger if it already fired less than x seconds ago. Less than 1 second is not allowed.

---

## 4. Logging

**JSON log entries (0–500)**

The adapter writes `smartcontrol.x.info.log.zoneActivations.json` and `smartcontrol.x.info.log.switchedTargetDevices.json`. After a zone runs or a target switches, JSON is stored there (newest on top). Max 500, default 100. `0` disables the JSON log.

**Extended info log**

Off: Info level only a few lines on start/stop, rest in debug.  
On: more Info lines, still less than debug.

---

## 5. Input validation

**Also check deactivated table rows**

Validates inactive rows (e.g. whether the state exists). Useful because you can enable rows via `smartcontrol.x.options.` — validity is then known at adapter start, not only when you enable the row via the state.
