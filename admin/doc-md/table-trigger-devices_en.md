**Other devices as triggers**: wall switch, front door, kitchen window, “someone sat down”, etc.

| Column | Required | Description |
|--------|:--------:|-------------|
| Active | Yes | Enables/disables the row. If off, the adapter ignores it. **Further options → Input validation** can also check inactive rows. |
| Name | Yes | Any name.<br><br>**Tip:** Dots to group, e.g. `Living.Switch`, `Kitchen.Window`. In **4. Zones** they appear grouped. |
| SC user state | — | See **State** below. |
| State | Yes | **Without** SC user state: an **existing** datapoint (`…` picker).<br><br>**With** SC user state: **short name only**, not an object ID. After save the adapter creates `smartcontrol.x.userstates.<shortname>`. Example: `CinemaOn` → `smartcontrol.0.userstates.CinemaOn`. Set that to the **State value** to fire.<br>Type **boolean** if the value is `true`/`false`, else **string**.<br><br>Use case: a trigger such as “cinema on” (e.g. Alexa) without creating a state by hand. |
| State value | Yes | Fires when the state **equals this value**. `true`, `false`, numbers like `144`, or text like `ABCDEF`.<br>Before numbers: `<`, `>`, `>=`, `<=`, `!=` or `<>`. Temperature above 20 °C: `>20`.<br>Outer spaces and quotes are stripped. |
| Target off | No | Normally the trigger switches targets **on** (1. Target devices → on state/value). With this tick they switch **off**.<br>If **Toggle** is on, **Target off** is ignored. |
| Toggle | No | Push-button: targets off → trigger turns **on**; targets on → turns **off**. “On” is taken from *state to switch on* under **1. Target devices**.<br>**Target off** + **Toggle**: **Target off** is ignored. |
